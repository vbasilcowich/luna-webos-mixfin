// MPL-2.0. Exercise the packaged UI with isolated, simulated accounts.
import assert from 'node:assert/strict';

export async function identity({ page, entry, press, capture, errors }) {
    const route = (path) => page.waitForFunction((p) => window.__moonfin?.router.state.path === p, path);
    const open = (path) => page.evaluate((p) => window.__moonfin.router.to(p), path);
    const files = new Set();
    page.on('response', (r) => {
        if (r.ok()) files.add(new URL(r.url()).pathname);
    });
    await page.goto(entry + '?welcome');
    await route('/login');
    await page.waitForSelector('#mixfin-welcome', { state: 'detached' });
    await page.waitForFunction(() =>
        performance.getEntriesByType('resource').some((r) => r.name.endsWith('resources/logo-and-text.webp'))
    );
    await page.waitForTimeout(1000);
    await capture('Welcome');
    assert(files.has('/interface/resources/mixfin-tide.webp'));
    assert(files.has('/interface/resources/logo-and-text.webp'));
    await page.goto(entry + '?profiles');
    await route('/login');
    await capture('Profiles');
    for (const [id, label] of [
        ['mixfin', 'Mixfin'],
        ['mixfin_laguna', 'Laguna'],
        ['mixfin_cobre', 'Cobre']
    ]) {
        await page.goto(
            entry + '?profile=' + encodeURIComponent(JSON.stringify({ visualTheme: id, customThemeId: id }))
        );
        await route('/home');
        await page.waitForFunction(() => window.__moonfin.getStore().libraries.length > 0);
        if (id === 'mixfin') {
            await page.waitForTimeout(4400);
            await capture('Home');
        }
        await open('/settings');
        await route('/settings');
        await page.waitForTimeout(4500);
        await capture(label);
        if (id === 'mixfin') {
            for (let i = 0; i < 6; i++) await press('ArrowRight');
            await page.waitForTimeout(4200);
            await capture('About');
        }
    }
    await page.goto(entry + '?idle&mark');
    await route('/home');
    await page.waitForTimeout(7000);
    await capture('Saver');
    await press('ArrowDown');
    await route('/home');
    assert.deepEqual(errors, []);
    console.log('OK: Mixfin welcome, profiles, home, settings, three palettes and idle');
}
// Follow the six-step first-run tour with the D-pad. No changes to language or playback controls.
export async function tour({ page, entry, press, capture, errors }) {
    const route = (path) => page.waitForFunction((p) => window.__moonfin?.router.state.path === p, path);
    await page.goto(entry + '?firstRun');
    await route('/setup');
    await page.waitForTimeout(1250);
    await capture('Setup');
    for (let i = 0; i < 5; i++) {
        await press('ArrowRight');
        await press('Enter');
        await page.waitForTimeout(550);
    }
    await capture('ThemeOptions');
    for (const id of ['mixfin_laguna', 'mixfin_cobre', 'moonfin']) {
        await press('ArrowDown');
        await press('Enter');
        await page.waitForFunction(
            (expected) => JSON.parse(localStorage.getItem('mixfin_settings')).visualTheme === expected,
            id
        );
        await capture('Theme-' + id);
    }
    await press('ArrowRight');
    await press('Enter');
    await route('/home');
    await page.waitForFunction(
        () => Object.keys(JSON.parse(localStorage.getItem('mixfin_setupWizard') || '{}')).length > 0
    );
    assert.deepEqual(errors, []);
    console.log('OK: six wizard steps, theme persistence and return to Home');
}

// Hold the bundle so the red button can be tested reliably on fast desktops.
export async function boot({ page, entry, capture }) {
    let resume;
    const hold = new Promise((resolve) => {
        resume = resolve;
    });
    await page.route('**/polyfills-legacy-*.js', async (route) => {
        await hold;
        await route.fallback();
    });
    try {
        await page.goto(entry + '?welcome', { waitUntil: 'commit' });
        await page.locator('#mixfin-welcome').waitFor();
        await capture('Boot');
        await page.evaluate(() =>
            document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, keyCode: 403 }))
        );
    } finally {
        resume();
    }
    await page.waitForURL(new URL('../index.html', entry).href);
    await page.locator('.login-logo-container img[alt=Mixfin]').waitFor();
    await page.waitForFunction(() => document.title.endsWith('Mixfin'));
    assert.match(await page.title(), /Mixfin$/);
    await capture('Alternate');
    console.log('OK: boot, red button, alternate sign-in');
}

// Simulate one public Jellyfin response without seeding a server, user or session.
export async function discovery({ page, entry, capture, errors }) {
    const endpoint = 'http://luna.test/System/Info/Public';
    const requests = [];
    await page.route(endpoint, async (route) => {
        requests.push(route.request());
        await route.fulfill({
            json: { ServerName: 'Jellyfin de prueba', ProductName: 'Jellyfin', Id: 'demo', Version: '10.11.0' }
        });
    });
    await page.goto(entry + '?welcome');
    await page.waitForFunction(() => window.__moonfin?.router.state.path === '/login');
    await page.waitForSelector('#mixfin-welcome', { state: 'detached' });
    await capture('Discovered');
    assert.ok(requests.length > 0);
    for (const request of requests) {
        assert.equal(request.method(), 'GET');
        const headers = await request.allHeaders();
        for (const key of ['authorization', 'x-emby-token', 'x-mediabrowser-token', 'cookie']) {
            assert.equal(headers[key], undefined);
        }
    }
    assert.equal(await page.evaluate(() => localStorage.getItem('mixfin_jellyfin_active_user')), null);
    assert.deepEqual(errors, []);
    console.log('OK: simulated public discovery without a saved user or login');
}
