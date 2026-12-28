// MPL-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    recentServers,
    rememberServer,
    forgetServer,
    clearRecentServers
} from '../integration/moonfin/discoveryCache.js';
import { persistentStorage } from '../integration/moonfin/persistence.js';

const disk = new Map();
globalThis.localStorage = {
    get length() {
        return disk.size;
    },
    key: (i) => [...disk.keys()][i],
    setItem: (key, value) => disk.set(key, String(value)),
    getItem: (key) => disk.get(key) ?? null,
    removeItem: (key) => disk.delete(key)
};
globalThis.window = { addEventListener() {} };
globalThis.document = { addEventListener() {}, createElement: () => ({ canPlayType: () => '' }) };

test('discovery hints expire, deduplicate, omit secrets and never include a saved server', () => {
    const now = 1000000000;
    for (let i = 0; i < 10; i++)
        rememberServer(
            {
                address: 'http://nas' + i + '.test:8096/',
                username: 'test',
                password: 'discard',
                accessToken: 'discard'
            },
            now
        );
    for (const address of [
        'http://a:b@nas.test',
        'https://nas.test/?api_key=discard',
        'https://nas.test/#discard',
        'file:///x',
        'https://nas.test/private'
    ])
        rememberServer({ address }, now);
    rememberServer({ address: 'https://plex.test', serverType: 'plex' }, now);
    rememberServer({ address: 'http://nas9.test:8096', name: 'New' }, now);
    assert.doesNotMatch(disk.get('mixfin_discovery_v1'), /discard|username|password|accessToken/);
    const entries = recentServers([], now);
    assert.equal(entries.length, 8);
    assert.equal(entries[0].name, 'New');
    assert.equal(entries[0].cached, true);
    assert.equal(recentServers([entries[0].address + '/'], now).length, 7);
    assert.deepEqual(recentServers([], now + 7 * 86400000), []);
    rememberServer({ address: 'https://nas.test/jellyfin' });
    forgetServer('https://nas.test/jellyfin/');
    assert.deepEqual(recentServers(), []);
    disk.set('mixfin_discovery_v1', '{');
    assert.deepEqual(recentServers(), []);
    clearRecentServers();
});

function fixture() {
    const backup = new Map();
    const rows = new Map();
    const local = {
        read: (key) => backup.get(key),
        write: (key, value) => !!backup.set(key, value),
        remove: (key) => {
            backup.delete(key);
            return true;
        }
    };
    const db = {
        online: true,
        find: (key) => (db.online ? rows.get(key) || {} : null),
        remove: (key) => {
            if (db.online) rows.delete(key);
            return db.online;
        },
        write: (key, value) => db.online && !!rows.set(key, { value })
    };
    return { db, rows, local, backup, boot: () => persistentStorage(local, db) };
}

test('same namespace update recovers Alpha settings, wizard, device and profiles when DB8 is empty', async () => {
    const { boot, backup, rows } = fixture();
    const initial = {
        settings: { visualTheme: 'dark', subtitleLanguage: 'spa', preferTranscode: false },
        setupWizard: { s_u: 1 },
        _deviceId: 'device',
        jellyfin_active_server: 's',
        jellyfin_active_user: 'u',
        jellyfin_servers: { s: { users: { u: { username: 'tester', accessToken: 'synthetic' } } } }
    };
    for (const [key, value] of Object.entries(initial)) {
        backup.set(key, value);
        const app = boot();
        assert.ok(app.handles(key));
        assert.deepEqual(await app.read(key), value);
        assert.deepEqual(rows.get(key).value, value);
        backup.clear();
        assert.deepEqual(await boot().read(key), value);
    }
});

test('migration drops password fields in both copies while preserving revocable tokens', async () => {
    const { boot, backup, rows } = fixture();
    const key = 'jellyfin_servers';
    rows.set(key, { value: { s: { password: 'discard', users: { u: { Pw: 'discard', accessToken: 'synthetic' } } } } });
    const clean = { s: { users: { u: { accessToken: 'synthetic' } } } };
    assert.deepEqual(await boot().read(key), clean);
    assert.deepEqual(backup.get(key), clean);
    assert.deepEqual(rows.get(key).value, clean);
});

test('offline logout wins against stale DB8, and queued settings writes preserve the last value', async () => {
    const { boot, rows, db } = fixture();
    const key = 'jellyfin_servers';
    const app = boot();
    await app.save(key, { s: { users: { u: { accessToken: 'synthetic' } } } });
    await app.save('jellyfin_active_user', 'u');
    db.online = false;
    await app.save(key, {});
    await app.save('jellyfin_active_user', null);
    await Promise.all([1, 2, 3].map((n) => app.save('settings', { n })));
    db.online = true;
    const updated = boot();
    assert.deepEqual(await updated.read(key), {});
    assert.equal(await updated.read('jellyfin_active_user'), null);
    assert.equal(rows.has('jellyfin_active_user'), false);
    assert.deepEqual(rows.get(key).value, {});
    assert.deepEqual(await updated.read('settings'), { n: 3 });
    assert.deepEqual(rows.get('settings').value, { n: 3 });
});

test('Litefin migration strips host duplicates and old passwords without losing audio or subtitle preferences', async () => {
    disk.clear();
    const key = 'litefin:user_settings_a';
    disk.set('mixfin_jellyfin_servers', '{}');
    disk.set(
        key,
        JSON.stringify({
            mixfin_jellyfin_servers: 'obsolete',
            mixfin_auth: 'obsolete',
            'player:enableDts': 'enable',
            'player:subtitleLanguage': 'spa'
        })
    );
    disk.set('litefin:sessions', JSON.stringify([{ userId: 'a', password: 'discard', accessToken: 'synthetic' }]));
    const { storage } = await import('../src/utils/StorageService.js');
    storage.init();
    assert.equal(storage.getItem('mixfin_jellyfin_servers'), null);
    assert.deepEqual(JSON.parse(disk.get(key)), { 'player:enableDts': 'enable', 'player:subtitleLanguage': 'spa' });
    assert.deepEqual(JSON.parse(disk.get('litefin:sessions')), [{ userId: 'a', accessToken: 'synthetic' }]);
    storage._initializeUserSettings('b');
    storage.flush();
    assert.doesNotMatch(disk.get('litefin:user_settings_b'), /mixfin_|synthetic/);
});
