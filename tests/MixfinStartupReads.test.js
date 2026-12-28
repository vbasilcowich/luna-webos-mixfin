// MPL-2.0. Temporary reads share work, never mutable settings or edited credentials.
import assert from 'node:assert/strict';
import test from 'node:test';
import { persistentStorage } from '../integration/moonfin/persistence.js';
import { startupReads } from '../integration/moonfin/startupReads.js';

function setup(t) {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const files = new Map();
    const rows = new Map();
    const finds = [];
    const storage = persistentStorage(
        {
            read: (key) => files.get(key),
            write: (key, value) => !!files.set(key, value),
            remove: (key) => {
                files.delete(key);
                return true;
            }
        },
        {
            find(key) {
                finds.push(key);
                return { value: rows.get(key) };
            },
            write: (key, value) => !!rows.set(key, value),
            remove: (key) => {
                rows.delete(key);
                return true;
            }
        }
    );
    const boot = startupReads(storage);
    return { boot, files, rows, finds, storage };
}

test('repeated profile queries share one DB read per key and give callers independent copies', async (t) => {
    const { boot, rows, finds, files } = setup(t);
    files.set('settings', { showClock: false });
    rows.set('settings', { showClock: true });
    rows.set('jellyfin_servers', { demo: { name: 'Original' } });
    boot.start();
    boot.start();
    const [a, b] = await Promise.all([boot.read('jellyfin_servers'), boot.read('jellyfin_servers')]);
    a.demo.name = 'Edited';
    assert.equal(b.demo.name, 'Original');
    assert.equal((await boot.read('jellyfin_servers')).demo.name, 'Original');
    assert.equal((await boot.read('settings')).showClock, true);
    assert.deepEqual(finds.sort(), [
        '_deviceId',
        'jellyfin_active_server',
        'jellyfin_active_user',
        'jellyfin_servers',
        'settings',
        'setupWizard'
    ]);
});

test('the wizard consumes its prefetched answers only once and rechecks after a write', async (t) => {
    const { boot, rows, finds } = setup(t);
    rows.set('setupWizard', { one: 1 });
    boot.start();
    await boot.read('settings');
    assert.equal(finds.filter((key) => key === 'setupWizard').length, 1);
    assert.deepEqual(await boot.read('setupWizard'), { one: 1 });
    assert.equal(finds.filter((key) => key === 'setupWizard').length, 1);
    boot.start();
    await boot.save('setupWizard', { two: 1 });
    assert.deepEqual(await boot.read('setupWizard'), { two: 1 });
    boot.start();
    await boot.save('setupWizard', null);
    assert.equal(await boot.read('setupWizard'), null);
});

test('saves and sign-outs invalidate the corresponding read even during prefetch', async (t) => {
    const { boot, rows } = setup(t);
    rows.set('jellyfin_active_user', 'a');
    rows.set('settings', { showClock: false });
    boot.start();
    const saving = boot.save('settings', { showClock: true });
    const removing = boot.save('jellyfin_active_user', null);
    assert.equal((await boot.read('settings')).showClock, true);
    assert.equal(await boot.read('jellyfin_active_user'), null);
    await Promise.all([saving, removing]);
    assert.ok(!rows.has('jellyfin_active_user'));
});

test('pending local deletions and edits keep priority over old DB rows', async (t) => {
    const { boot, files, rows } = setup(t);
    files.set('pending.jellyfin_servers', 'delete');
    files.set('pending.settings', 'save');
    files.set('settings', { visualTheme: 'mixfin_cobre' });
    rows.set('jellyfin_servers', { previous: {} });
    rows.set('settings', { visualTheme: 'old' });
    boot.start();
    assert.equal(await boot.read('jellyfin_servers'), null);
    assert.equal((await boot.read('settings')).visualTheme, 'mixfin_cobre');
    assert.ok(!rows.has('jellyfin_servers'));
    assert.equal(rows.get('settings').visualTheme, 'mixfin_cobre');
});

for (const end of ['setupWizard', 'timeout', 'reset']) {
    test('startup snapshots expire on ' + end, async (t) => {
        const { boot, rows, storage } = setup(t);
        rows.set('jellyfin_active_user', 'a');
        boot.start();
        assert.equal(await boot.read('jellyfin_active_user'), 'a');
        if (end === 'setupWizard') await boot.read('setupWizard');
        if (end === 'timeout') t.mock.timers.tick(8000);
        if (end === 'reset') {
            boot.finish();
            await storage.drain();
        }
        rows.set('jellyfin_active_user', 'b');
        assert.equal(await boot.read('jellyfin_active_user'), 'b');
    });
}

test('a failed prefetched query does not poison later queries', async (t) => {
    const { storage } = setup(t);
    let fail = true;
    const boot = startupReads({
        read: async (key) => {
            if (key === 'settings' && fail) {
                fail = false;
                throw new Error('test failure');
            }
            return storage.read(key);
        }
    });
    boot.start();
    await assert.rejects(boot.read('settings'), /test failure/);
    assert.equal(await boot.read('settings'), null);
});
