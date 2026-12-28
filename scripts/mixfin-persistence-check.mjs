// MPL-2.0. Run against a prepared UI source tree, with no network or device.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';

const root = pathToFileURL(resolve(process.argv[2], 'src') + '/');
const files = new Map();
const rows = new Map();
const events = {};
globalThis.localStorage = {
    get length() {
        return files.size;
    },
    key: (i) => [...files.keys()][i],
    setItem: (key, value) => files.set(key, value),
    getItem: (key) => files.get(key) ?? null,
    removeItem: (key) => files.delete(key)
};
let online = true;
let denyPut = false;
let nextId = 0;
class Bridge {
    call(uri, params) {
        const method = uri.split('/').pop();
        const { id, query, objects } = JSON.parse(params);
        const kind = 'io.github.vbasilcowich.luna:1';
        assert.equal(id || query?.from || objects[0]._kind, kind);
        const result = { returnValue: online };
        const key = query?.where?.[0].val;
        if (online && method === 'find') result.results = rows.has(key) ? [rows.get(key)] : [];
        if (online && method === 'del') key ? rows.delete(key) : rows.clear();
        if (online && method === 'put') {
            const record = objects[0];
            const old = rows.get(record.key);
            if (denyPut || (old && (record._id !== old._id || record._rev !== old._rev))) result.returnValue = false;
            else rows.set(record.key, { ...record, _id: old?._id || String(++nextId), _rev: (old?._rev || 0) + 1 });
        }
        queueMicrotask(() => this.onservicecallback(JSON.stringify(result)));
    }
    cancel() {}
}
globalThis.window = {
    PalmServiceBridge: Bridge,
    localStorage,
    addEventListener: (name, fn) => {
        events[name] = fn;
    }
};
globalThis.document = {
    addEventListener: (name, fn) => {
        events[name] = fn;
    }
};
let n = 0;
async function boot() {
    const storage = await import(new URL('platform/webos/storage.js?boot=' + ++n, root));
    await storage.initStorage();
    return storage;
}
files.set('mixfin_settings', JSON.stringify({ visualTheme: 'dark', hideDetailsMediaDescription: true }));
files.set('mixfin_auth', '{"token":"obsolete"}');
rows.set('auth', { value: { token: 'obsolete' } });
const app = await boot();
assert.ok(!files.has('mixfin_auth') && !rows.has('auth'));
const platform = new URL('platform/webos/storage.js?boot=1', root).href;
registerHooks({
    resolve(specifier, ctx, next) {
        if (specifier.startsWith('.')) {
            const url = new URL(specifier, ctx.parentURL);
            if (/\/services\/storage(\.js)?$/.test(url.pathname)) return { url: platform, shortCircuit: true };
            if (/\/state\/store.js$/.test(url.pathname))
                return {
                    url: 'data:text/javascript,const s={settingsVersion:0};export const getStore=()=>s',
                    shortCircuit: true
                };
            if (/\/services\/secureFetch$/.test(url.pathname))
                return {
                    url: 'data:text/javascript,export function platformFetch(){throw Error()}',
                    shortCircuit: true
                };
            if (existsSync(new URL(url.href + '.js'))) return { url: url.href + '.js', shortCircuit: true };
        }
        return next(specifier, ctx);
    }
});
const settings = await import(new URL('state/settings.js', root));
await settings.loadSettings();
assert.equal(settings.get('hideDetailsMediaDescriptionMovie'), true);
assert.equal(settings.get('visualTheme'), 'dark');
const original = rows.get('settings')._id;
settings.set('showClock', false);
await events.pagehide();
assert.equal(rows.get('settings').value.showClock, false);
assert.equal(rows.get('settings')._id, original);
denyPut = true;
await app.saveToStorage('settings', { showClock: true });
assert.equal(rows.get('settings').value.showClock, false);
denyPut = false;
const upgraded = await boot();
assert.equal((await upgraded.getFromStorage('settings')).showClock, true);
const profiles = await import(new URL('services/multiServerManager.js', root));
const { serverId } = await profiles.addServer('https://nas.test', 'Example', 'u', 'Example', 'synthetic');
assert.equal((await profiles.getActiveServer()).accessToken, 'synthetic');
online = false;
await profiles.removeServer(serverId, 'u', { keepServer: true });
online = true;
const restart = await boot();
assert.deepEqual((await restart.getFromStorage('jellyfin_servers'))[serverId].users, {});
assert.equal(await restart.getFromStorage('jellyfin_active_user'), null);
assert.doesNotMatch(JSON.stringify([...rows, ...files]), /synthetic|obsolete/);
online = false;
await restart.clearAllStorage();
online = true;
assert.equal(await (await boot()).getFromStorage('settings'), null);
assert.equal(rows.size, 0);
console.log('Mixfin webOS storage, settings, profile and reset checks passed');
