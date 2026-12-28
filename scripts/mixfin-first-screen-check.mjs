// MPL-2.0. Use the prepared UI's router, Solid runtime and first-screen signal.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setImmediate, setTimeout } from 'node:timers/promises';
import process from 'node:process';

const src = pathToFileURL(resolve(process.argv[2], 'src') + '/');
const { defineRoutes, router } = await import(new URL('app/router.js', src));
const { shell } = await import(new URL('state/shell/shellState.js', src));
const { markHomeReady } = await import(new URL('utils/homeReady.js', src));
const { watchFirstScreen } = await import(new URL('mixfin/firstScreen.js', src));
const renderer = new EventEmitter();
const shown = [];
const failed = [];
globalThis.window = {
    mixfinStarted: () => shown.push(router.state.path),
    mixfinStartupFailed: () => failed.push(router.state.path)
};

let finishLogin;
const login = new Promise((resolve) => {
    finishLogin = resolve;
});
defineRoutes([
    { path: '/', component: {} },
    { path: '/login', component: { preload: () => login } },
    { path: '/pin', component: { preload: () => Promise.resolve() } },
    { path: '/error', component: { preload: () => Promise.reject(new Error('missing chunk')) } },
    { path: '/home', component: {} }
]);
async function draw() {
    await setImmediate();
    renderer.emit('frameTick');
    await setTimeout(5);
    assert.equal(renderer.listenerCount('frameTick'), 0);
}
await router.to('/');
watchFirstScreen(renderer);
await draw();
await router.to('/login');
await draw();
assert.deepEqual(shown, []);
await router.to('/pin');
finishLogin();
await draw();
assert.deepEqual(shown, ['/pin']);

await router.to('/home');
watchFirstScreen(renderer);
await draw();
assert.deepEqual(shown, ['/pin']);
shell.offline = true;
await draw();
assert.deepEqual(shown, ['/pin', '/home']);
shell.offline = false;
watchFirstScreen(renderer);
await draw();
assert.equal(shown.length, 2);
markHomeReady();
await draw();
assert.deepEqual(shown, ['/pin', '/home', '/home']);

await router.to('/error');
watchFirstScreen(renderer);
await draw();
assert.deepEqual(failed, ['/error']);
await router.to('/home');
await draw();
assert.equal(shown.length, 3);
console.log('OK: startup, stale login, PIN, offline, Home readiness, lazy failure and cleanup');
