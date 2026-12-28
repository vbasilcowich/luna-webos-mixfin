// MPL-2.0. Exercise the exact launcher inserted before the webOS application bundle.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const launcher = readFileSync(new URL('../integration/launch.js', import.meta.url), 'utf8');

function start() {
    const listeners = {};
    const state = { imports: [], reloads: 0, welcome: true, alert: null };
    const window = {
        mixfinPlayerDocument: '<base href="../"><script src="js/player.js"></script>',
        System: {
            import(entry) {
                state.imports.push(entry);
                return Promise.resolve();
            }
        },
        addEventListener(type, cb) {
            listeners[type] = cb;
        },
        removeEventListener(type, cb) {
            if (listeners[type] === cb) delete listeners[type];
        }
    };
    const document = {
        querySelector(selector) {
            assert.equal(selector, '#app canvas');
            return state.canvas;
        },
        baseURI: 'file:///apps/mixfin/interface/index.html',
        body: {
            appendChild(el) {
                state.alert = el;
            }
        },
        getElementById(id) {
            if (id === 'vite-legacy-entry')
                return {
                    getAttribute() {
                        return './assets/app.js';
                    }
                };
            if (id === 'mixfin-welcome')
                return {
                    setAttribute(name) {
                        if (name === 'data-error') state.error = true;
                    },
                    remove() {
                        state.welcome = false;
                    }
                };
        },
        createElement() {
            return {
                style: {},
                setAttribute(key, value) {
                    this[key] = value;
                },
                remove() {
                    state.alert = null;
                }
            };
        }
    };
    runInNewContext(launcher, {
        URL,
        window,
        document,
        navigator: { language: 'es-ES' },
        location: {
            reload() {
                state.reloads++;
            }
        },
        setTimeout() {
            assert.fail('startup must not time out');
        }
    });
    state.canvas = {};
    state.loseContext = (target = state.canvas) => listeners.webglcontextlost?.({ target });
    state.key = (keyCode) => listeners.keydown?.({ keyCode, preventDefault() {}, stopImmediatePropagation() {} });
    return Object.assign(state, { window });
}

test('launch loads the packaged interface and resolves the player assets at the app root', () => {
    const app = start();
    app.window.mixfinLoad();
    assert.deepEqual(app.imports, ['./assets/app.js']);
    assert.match(app.window.mixfinPlayerDocument, /src="file:\/\/\/apps\/mixfin\/js\/player.js"/);
    app.window.mixfinStarted();
    assert.equal(app.welcome, false);
    app.window.mixfinStartupFailed();
    assert.equal(app.alert, null);
});

test('a slow launch has no timer, menu or remote shortcut to another interface', () => {
    const app = start();
    app.window.mixfinLoad();
    for (const code of [403, 82, 13, 461]) app.key(code);
    assert.equal(app.alert, null);
    assert.equal(app.welcome, true);
    assert.equal(app.reloads, 0);
    app.window.mixfinStarted();
    assert.equal(app.welcome, false);
});

test('a stopped WebGL loop cannot dismiss the retry when Home data arrives late', () => {
    const app = start();
    app.window.mixfinLoad();
    app.loseContext();
    const alert = app.alert;
    assert.equal(alert.role, 'alert');
    app.loseContext();
    app.window.mixfinStarted();
    assert.equal(app.welcome, true);
    assert.equal(app.alert, alert);
    assert.equal(app.reloads, 0);
    app.key(13);
    assert.equal(app.reloads, 1);
});

test('ignore probes and stop watching the main canvas after startup', () => {
    const app = start();
    app.window.mixfinLoad();
    app.loseContext({});
    assert.equal(app.alert, null);
    app.window.mixfinStarted();
    app.loseContext();
    app.key(13);
    assert.equal(app.alert, null);
    assert.equal(app.reloads, 0);
});

test('missing boot dependencies allow only a retry of the same URL', () => {
    for (const dependency of ['System', 'mixfinPlayerDocument']) {
        const app = start();
        delete app.window[dependency];
        app.window.mixfinLoad();
        assert.equal(app.error, true);
        assert.equal(app.alert.role, 'alert');
        assert.match(app.alert.textContent, /Pulsa OK/);
        app.key(403);
        assert.equal(app.reloads, 0);
        app.key(13);
        assert.equal(app.reloads, 1);
    }
});

test('rejected imports do not expose error details or keep listening after startup', async () => {
    const app = start();
    app.window.System.import = () => Promise.reject(new Error('private details'));
    app.window.mixfinLoad();
    await Promise.resolve();
    assert.doesNotMatch(app.alert.textContent, /private details/);
    const alert = app.alert;
    app.window.mixfinStartupFailed();
    assert.equal(app.alert, alert);
    app.window.mixfinStarted();
    app.key(13);
    assert.equal(app.alert, null);
    assert.equal(app.reloads, 0);
});
