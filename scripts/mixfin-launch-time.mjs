// MPL-2.0. Use only with the synthetic profile and isolated routes in luna-smoke.
import assert from 'node:assert/strict';
import process from 'node:process';

export async function launchTime({ page, entry, errors }) {
    const db = process.env.MIXFIN_DB || 'local';
    const cpu = Number(process.env.MIXFIN_CPU || 1);
    const server = Number(process.env.MIXFIN_SERVER_MS || 0);
    assert.ok(['local', 'silent', 'probe'].includes(db) || /^\d+$/.test(db));
    assert.ok(Number.isFinite(cpu) && cpu >= 1 && Number.isFinite(server) && server >= 0);
    if (cpu > 1) {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
    }
    if (server) {
        await page.route('http://jellyfin.test/**', async (route) => {
            await new Promise((resolve) => setTimeout(resolve, server));
            await route.fallback();
        });
    }
    const hangGames = process.argv.includes('--stall-games');
    const savedDevice = process.argv.includes('--saved-device');
    const serial = process.argv.includes('--serial-db');
    const migrated = process.argv.includes('--migrated-settings');
    const slowLatest = process.argv.includes('--slow-latest');
    // Poll the renderer without sending more keys. A second press can skip a newly mounted row.
    const singleDown = !process.argv.includes('--repeat-down');
    if (process.argv.includes('--single-down')) assert.ok(singleDown, 'Conflicting Down modes');
    const doubleDown = process.argv.includes('--double-down');
    const cancelDown = process.argv.includes('--cancel-down');
    if (doubleDown) assert.ok(singleDown && !cancelDown, 'Two separate moves require the first row');
    if (cancelDown) assert.ok(singleDown && slowLatest, 'Exercise cancellation with --single-down --slow-latest');
    let latestRequests = 0;
    let latestDelivered = 0;
    if (slowLatest) {
        // Titles may also feed the featured bar. Never condition their delivery on a key press.
        await page.route('http://jellyfin.test/Items/Latest*', async (route) => {
            if (route.request().method() === 'GET') {
                latestRequests++;
                await new Promise((resolve) => setTimeout(resolve, 1200));
                latestDelivered++;
            }
            await route.fallback();
        });
    }
    if (serial) assert.ok(Number(db) > 0, 'Use a positive MIXFIN_DB delay for serialized DB8 requests');
    const device = 'mixfin-benchmark-tv';
    let restoredDevice = false;
    if (savedDevice) {
        await page.addInitScript((id) => {
            if (window === window.top) localStorage.setItem('mixfin__deviceId', JSON.stringify(id));
        }, device);
    }
    let indexReads = 0;
    page.on('request', (request) => {
        if (request.method() === 'GET' && request.url() === 'http://jellyfin.test/Moonfin/Games/Libraries')
            indexReads++;
        if (savedDevice && request.method() === 'GET' && request.url().startsWith('http://jellyfin.test/Users/')) {
            const headers = request.headers();
            const auth = headers.authorization || headers['x-emby-authorization'] || '';
            if (auth.includes('DeviceId="' + device + '"')) restoredDevice = true;
        }
    });
    if (hangGames) {
        await page.route('http://jellyfin.test/Moonfin/Games/Libraries', (route) => {
            if (route.request().method() !== 'GET') return route.fallback();
            // The browser keeps waiting until its own timeout or context close.
        });
    }
    await page.addInitScript(
        ({ mode, queue }) => {
            if (window !== window.top) return;
            const stats = { calls: 0, finds: 0, cancels: 0, browseReads: 0 };
            let nextAvailable = 0;
            window.mixfinBench = stats;
            if (mode === 'local') return;
            const rows = new Map();
            // Delay each operation separately. Never read or report a real profile.
            window.PalmServiceBridge = class {
                call(uri, data) {
                    if (!/com[.](webos[.]service|palm)[.]db[/]/.test(uri)) {
                        this.onservicecallback(JSON.stringify({ returnValue: false }));
                        return;
                    }
                    const method = uri.split('/').pop();
                    this.isDatabase = true;
                    if (stats.calls++ === 0) {
                        for (const name of Object.keys(localStorage)) {
                            if (!name.startsWith('mixfin_')) continue;
                            const key = name.slice(7);
                            rows.set(key, { key, value: JSON.parse(localStorage[name]), _id: key, _rev: 1 });
                        }
                    }
                    if (method === 'find') stats.finds++;
                    if (mode === 'silent' || (mode === 'probe' && method === 'find')) return;
                    const { query, objects } = JSON.parse(data);
                    const key = query?.where?.[0]?.val;
                    if (method === 'find' && key === 'browse_cache_v7') stats.browseReads++;
                    // Model a busy bridge servicing one request at a time, including cleanup.
                    const now = performance.now();
                    const delay = (Number(mode) || 0) + (queue ? Math.max(0, nextAvailable - now) : 0);
                    nextAvailable = now + delay;
                    this.timer = setTimeout(() => {
                        this.done = true;
                        if (method === 'del') {
                            if (key) rows.delete(key);
                            else rows.clear();
                        }
                        if (method === 'put') for (const row of objects) rows.set(row.key, row);
                        const results = key ? (rows.has(key) ? [rows.get(key)] : []) : [...rows.values()].slice(0, 1);
                        this.onservicecallback(JSON.stringify({ returnValue: true, results }));
                    }, delay);
                }
                cancel() {
                    if (this.isDatabase && !this.done) stats.cancels++;
                    clearTimeout(this.timer);
                }
            };
        },
        { mode: db, queue: serial }
    );

    // Time from document navigation through the first visible focus move, not the splash or route.
    const url = new URL(entry);
    if (migrated) url.searchParams.set('profile', JSON.stringify({ blurScale: 25 }));
    await page.goto(url.href);
    await page.waitForFunction(() => {
        if (document.getElementById('mixfin-welcome')) return false;
        const app = window.__moonfin;
        if (app?.router.state.path !== '/home' || !app.getStore().libraries.length) return false;
        const node = app.activeElement();
        if (!node?.onEnter || !node.onRight || !node.lng?.worldAlpha) return false;
        window.mixfinBench.hero = node;
        window.mixfinBench.home = Math.round(performance.now());
        return true;
    });
    let ready;
    let attempts = 0;
    if (singleDown && slowLatest) {
        assert.ok(latestRequests && !latestDelivered, 'Press while Latest is still pending');
    }
    for (let poll = 0; poll < (hangGames ? 350 : 75) && !ready; poll++) {
        if (!singleDown || !attempts) {
            attempts++;
            await page.keyboard.press('ArrowDown');
            if (cancelDown) {
                await page.keyboard.press('ArrowUp');
                await page.waitForFunction(() => {
                    const node = window.__moonfin.activeElement();
                    if (!node || node === window.mixfinBench.hero) return false;
                    window.mixfinBench.nav = node;
                    return true;
                });
                await page.waitForTimeout(1700);
                assert.ok(latestDelivered > 0);
                assert.ok(
                    await page.evaluate(() => window.__moonfin.activeElement() === window.mixfinBench.nav),
                    'Late rows must not steal focus from navigation'
                );
                assert.deepEqual(errors, []);
                console.log('OK: Down followed by Up keeps navigation focus when the first row arrives');
                return;
            }
        }
        ready = await page.evaluate(async () => {
            // Let the renderer present the changed selection.
            const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
            await frame();
            await frame();
            const current = window.__moonfin.activeElement();
            if (current !== window.mixfinBench.hero && current?.lng?.worldAlpha > 0)
                return Math.round(performance.now());
            return null;
        });
        if (!ready) await page.waitForTimeout(100);
    }
    if (!ready) {
        const elapsed = await page.evaluate(() => Math.round(performance.now()));
        assert.fail('No visible focus change by ' + elapsed + ' ms. Games requests: ' + indexReads);
    }
    const result = await page.evaluate(() => {
        const { home, calls, finds, cancels, browseReads } = window.mixfinBench;
        const renderer = window.__moonfin.renderer.stage.renderer.mode;
        return { renderer, home, calls, finds, cancels, browseReads };
    });
    const afterHome = ready - result.home;
    if (singleDown && slowLatest) assert.ok(latestDelivered > 0, 'Only real titles should receive focus');
    if (slowLatest) assert.ok(latestRequests > 0, 'Expected Latest to supply the first titles');
    console.log(
        JSON.stringify({
            db,
            cpu,
            server,
            ...result,
            ready,
            indexReads,
            afterHome,
            attempts,
            savedDevice,
            serial,
            migrated,
            slowLatest
        })
    );
    if (savedDevice) assert.ok(restoredDevice, 'Expected the stored device ID on the synthetic user request');
    if (hangGames || process.argv.includes('--no-plugin')) assert.ok(indexReads > 0);
    if (process.env.MIXFIN_INDEX_READS) assert.equal(indexReads, Number(process.env.MIXFIN_INDEX_READS));
    if (process.env.MIXFIN_BROWSE_READS) assert.equal(result.browseReads, Number(process.env.MIXFIN_BROWSE_READS));
    if (doubleDown) {
        await page.evaluate(() => {
            window.mixfinBench.first = window.__moonfin.activeElement();
        });
        await page.keyboard.press('ArrowDown');
        await page.waitForFunction(() => {
            const node = window.__moonfin.activeElement();
            return node?.lng?.worldAlpha > 0 && node !== window.mixfinBench.first && node !== window.mixfinBench.hero;
        });
        await page.keyboard.press('ArrowUp');
        await page.waitForFunction(() => window.__moonfin.activeElement() === window.mixfinBench.first);
    }
    await page.keyboard.press('ArrowUp');
    await page.waitForFunction(() => window.__moonfin.activeElement() === window.mixfinBench.hero);
    assert.equal(await page.evaluate(() => window.__moonfin.router.state.path), '/home');
    assert.deepEqual(errors, []);
    if (process.env.MIXFIN_LIMIT_MS) assert.ok(ready < Number(process.env.MIXFIN_LIMIT_MS), 'Launch target missed');
}
