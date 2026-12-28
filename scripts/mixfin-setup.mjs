// MPL-2.0. Use only a synthetic server and a disposable browser profile.
import assert from 'node:assert/strict';

export async function setup({ page, entry, capture, press, errors }) {
    const route = (path) => page.waitForFunction((p) => window.__moonfin?.router.state.path === p, path);
    await page.goto(entry + '?firstRun');
    await route('/setup');
    await page.waitForTimeout(1000);
    await capture('Wizard');
    await press('ArrowDown');
    await capture('WizardPreview');
    await press('Escape');
    await press('Escape');
    await route('/home');
    await page.waitForFunction(
        () => Object.keys(JSON.parse(localStorage.getItem('mixfin_setupWizard') || '{}')).length > 0
    );
    await page.goto(entry + '?profiles');
    await route('/login');
    await capture('Profiles');
    await page.goto(entry + '?idle');
    await route('/home');
    await page.waitForTimeout(6800);
    await capture('Screensaver');
    await press('ArrowDown');
    await route('/home');
    await capture('Awake');
    assert.deepEqual(errors, []);
    console.log('OK: setup, skip, profile chooser and return from idle');
}
