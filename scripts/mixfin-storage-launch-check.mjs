// MPL-2.0. Exercise the prepared webOS storage module without contacting a device.
import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setImmediate } from 'node:timers/promises';
import process from 'node:process';

const moduleURL = pathToFileURL(resolve(process.argv[2], 'src/platform/webos/storage.js'));
const files = new Map();
globalThis.localStorage = {
    setItem: (key, value) => files.set(key, value),
    getItem: (key) => files.get(key) ?? null,
    removeItem: (key) => files.delete(key)
};

for (const mode of ['silent', 'probe', 'secondary']) {
    files.clear();
    files.set('mixfin_settings', JSON.stringify({ visualTheme: 'local' }));
    const calls = [];
    let cancelled = 0;
    let started;
    const firstCall = new Promise((resolve) => {
        started = resolve;
    });
    globalThis.window = {
        PalmServiceBridge: class {
            call(uri, data) {
                const method = uri.split('/').pop();
                const key = JSON.parse(data).query?.where?.[0]?.val;
                calls.push({ method, key });
                started();
                if (mode === 'silent' || (mode === 'probe' && method === 'find')) return;
                const success = mode !== 'secondary' || uri.includes('com.palm.db');
                const results = key === 'settings' ? [{ value: { visualTheme: 'database' } }] : [];
                queueMicrotask(() => {
                    this.answered = true;
                    this.onservicecallback(JSON.stringify({ returnValue: success, results }));
                });
            }
            cancel() {
                if (!this.answered) cancelled++;
            }
        }
    };
    mock.timers.enable({ apis: ['setTimeout'] });
    try {
        const storage = await import(moduleURL.href + '?' + mode);
        const first = storage.initStorage();
        const second = storage.initStorage();
        assert.equal(first, second);
        await firstCall;
        await setImmediate();
        if (mode === 'silent' || mode === 'probe') {
            mock.timers.tick(1500);
            await setImmediate();
            assert.equal(cancelled, 1);
            if (mode === 'silent') mock.timers.tick(1500);
        }
        await first;
        const settings = await Promise.all([storage.getFromStorage('settings'), storage.getFromStorage('settings')]);
        const expected = mode === 'secondary' ? 'database' : 'local';
        assert.deepEqual(
            settings.map((item) => item.visualTheme),
            [expected, expected]
        );
        assert.equal(calls.filter((call) => call.method === 'putKind').length, mode === 'probe' ? 1 : 2);
        assert.equal(cancelled, { silent: 2, probe: 1, secondary: 0 }[mode]);
        if (mode === 'secondary') assert.equal(calls.filter((call) => call.key === 'settings').length, 1);
    } finally {
        mock.timers.reset();
    }
}
console.log('OK: shared webOS initialization, both DB8 addresses, probe timeout and local recovery');
