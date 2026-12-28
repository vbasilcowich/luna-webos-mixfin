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
