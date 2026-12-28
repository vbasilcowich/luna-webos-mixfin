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
    await page
        .waitForResponse((r) => r.url().endsWith('resources/logo-and-text.webp') && r.ok(), { timeout: 5000 })
        .catch(() => {});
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
        if (id === 'mixfin') await capture('Home');
        await open('/settings');
        await route('/settings');
        await capture(label);
        if (id === 'mixfin') {
            for (let i = 0; i < 6; i++) await press('ArrowRight');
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
