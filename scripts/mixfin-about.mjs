// MPL-2.0. Exercise both About screens against the local Jellyfin fixture.
import assert from 'node:assert/strict';
import { links, origins } from '../src/utils/Mixfin.js';

export async function about({ page, entry, press, capture, errors }) {
    await page.goto(entry);
    await page.waitForFunction(() => window.__moonfin?.router.state.path === '/home');
    await page.evaluate(() => window.__moonfin.router.to('/settings'));
    await page.waitForFunction(() => window.__moonfin.router.state.path === '/settings');
    await page.waitForTimeout(1400);
    for (let i = 0; i < 6; i++) await press('ArrowRight');
    await page.waitForTimeout(4600);
    await capture('About');
    // Move from the category pill to the source entry, then down through the legal section.
    for (const [name, steps] of [
        ['Source', 5],
        ['Issues', 1],
        ['Notices', 3],
        ['Privacy', 1]
    ]) {
        for (let i = 0; i < steps; i++) await press('ArrowDown');
        if (name === 'Notices') await capture('Origins');
        await press('Enter');
        await page.waitForTimeout(3500);
        await capture('QR-' + name);
        await press('Enter');
        await page.waitForTimeout(450);
    }
    assert.deepEqual(errors, []);
    console.log('OK: About navigation. Check the captured QR codes against the project links.');
}

export async function playerDocumentAbout({ page, capture, errors }) {
    await page.evaluate(() => {
        location.hash = '#/settings';
    });
    await page.locator('[data-tab="about"]').click();
    await page.locator('#btn-about-github').waitFor();
    assert.equal(await page.locator('.about-credits').innerText(), origins('es'));
    assert.equal(await page.locator('.about-action-card').count(), 4);
    await capture('PlayerDocumentAbout');
    for (const [id, targets] of [
        ['github', [links.repo, links.issues]],
        ['legal', [links.notices, links.privacy]]
    ]) {
        await page.locator('#btn-about-' + id).click();
        await page.locator('.about-qr-img').first().waitFor();
        assert.deepEqual(
            await page.locator('.about-qr-url-chip').allTextContents(),
            targets.map((url) => url.slice(8))
        );
        await capture('QR-' + id);
        await page.locator('#btn-about-modal-close').click();
        await page.waitForTimeout(650);
    }
    assert.deepEqual(errors, []);
    console.log('OK: player document About, project links and QR dialogs');
}
