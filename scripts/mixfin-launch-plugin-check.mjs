// MPL-2.0. Exercise the optional game index against the prepared webOS code.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { mock } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';

const root = pathToFileURL(resolve(process.argv[2], 'src') + '/');
const calls = [];
const session = {
    user: 'one',
    platform: 'webos',
    type: 'jellyfin',
    getLibraries: () => new Promise((resolve) => calls.push(resolve))
};
globalThis.mockSession = session;
const stubs = new Map([
    ['../platform.js', "export const isWebOS = () => mockSession.platform === 'webos'"],
    ['../services/gamesApi', 'export const getLibraries = () => mockSession.getLibraries()'],
    [
        '../services/jellyfinApi',
        "export const getApiKey = () => mockSession.user, getServerUrl = () => 'https://test.invalid', getServerType = () => mockSession.type"
    ]
]);
registerHooks({
    resolve(specifier, ctx, next) {
        if (stubs.has(specifier))
            return { url: 'data:text/javascript,' + encodeURIComponent(stubs.get(specifier)), shortCircuit: true };
        if (specifier === './sharePending')
            return { url: new URL('utils/sharePending.js', root).href, shortCircuit: true };
        return next(specifier, ctx);
    }
});
const { refreshGameLibraries, isGameLibrary } = await import(new URL('utils/gameLibrary.js', root));
const { markHomeReady } = await import(new URL('utils/homeReady.js', root));
mock.timers.enable({ apis: ['setTimeout'] });
try {
    const realRead = session.getLibraries;
    const rejected = [];
    let status = 404;
    session.getLibraries = async () => {
        rejected.push(session.user);
        throw Object.assign(new Error('synthetic HTTP response'), { status });
    };
    session.user = 'missing';
    await refreshGameLibraries();
    await refreshGameLibraries();
    await refreshGameLibraries();
    assert.deepEqual(rejected, ['missing']);
    assert.ok(isGameLibrary('roms', 'mixed', 'Games'));
    mock.timers.tick(10000);
    await refreshGameLibraries();
    assert.deepEqual(rejected, ['missing', 'missing']);
    session.user = 'next';
    await refreshGameLibraries();
    assert.equal(rejected.length, 3);
    for (status of [401, 403, 500]) {
        session.user = 'error-' + status;
        await refreshGameLibraries();
        await refreshGameLibraries();
        assert.equal(rejected.filter((user) => user === session.user).length, 2);
    }
    session.getLibraries = realRead;
    session.user = 'one';
    const first = refreshGameLibraries();
    let done = false;
    first.then(() => {
        done = true;
    });
    mock.timers.tick(1199);
    await setImmediate();
    assert.equal(done, false);
    assert.equal(refreshGameLibraries(), first);
    mock.timers.tick(1);
    await first;
    assert.equal(refreshGameLibraries(), first);
    assert.equal(calls.length, 1);
    calls[0]([{ id: 'later', name: 'Arcade' }]);
    await setImmediate();
    assert.ok(isGameLibrary('later', 'mixed', 'Arcade'));

    session.user = 'two';
    const old = refreshGameLibraries();
    mock.timers.tick(1200);
    await old;
    session.user = 'three';
    const fast = refreshGameLibraries();
    calls[2]([{ id: 'current' }]);
    await fast;
    calls[1]([{ id: 'previous' }]);
    await setImmediate();
    assert.ok(isGameLibrary('current'));
    assert.ok(!isGameLibrary('previous'));

    // Explicit game access and other targets still await the full registry.
    for (const other of ['plex', 'tizen', 'after-home']) {
        session.user = other;
        session.type = other === 'plex' ? 'plex' : 'jellyfin';
        session.platform = other === 'tizen' ? 'tizen' : 'webos';
        if (other === 'after-home') {
            session.getLibraries = async () => {
                throw Object.assign(new Error('synthetic 404'), { status: 404 });
            };
            await refreshGameLibraries();
            session.getLibraries = realRead;
            markHomeReady();
            await setImmediate();
        }
        let answered = false;
        const registry = refreshGameLibraries().then(() => {
            answered = true;
        });
        mock.timers.tick(2000);
        await setImmediate();
        assert.equal(answered, false);
        calls.at(-1)([{ id: other }]);
        await registry;
        assert.ok(isGameLibrary(other));
    }
} finally {
    mock.timers.reset();
}
console.log(
    'OK: one wait for optional discovery, absence, retries, account isolation and normal access after Home'
);
