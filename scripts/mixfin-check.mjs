// MPL-2.0. Shared simulated server and media fixtures are in luna-smoke.mjs.
import assert from 'node:assert/strict';

// Exercise the whole round trip using keys only, including restoring the selected title.
export async function remote({ page, entry, movies, press, requests, errors }) {
    const focused = (path) =>
        page.waitForFunction((p) => {
            const app = window.__moonfin;
            const node = app?.activeElement?.();
            return (
                !document.getElementById('mixfin-welcome') &&
                app?.router.state.path === p &&
                node?.lng?.worldAlpha > 0 &&
                !!node.onEnter
            );
        }, path);
    const id = movies[1].Id;
    const details = '/details/' + id;
    await page.goto(entry);
    await focused('/home');
    await page.evaluate(() => {
        window.homeBar = window.__moonfin.activeElement();
    });
    await press('ArrowDown');
    await page.waitForFunction(() => {
        const node = window.__moonfin.activeElement();
        return node !== window.homeBar && node?.lng?.worldAlpha > 0 && !!node.onRight;
    });
    await press('ArrowRight');
    await press('Enter');
    await focused(details);
    await press('Enter');
    await page.waitForFunction(
        (path) =>
            window.__moonfin.router.state.path === path &&
            document.getElementById('mixfin-player')?.contentDocument?.querySelector('video')?.currentTime > 1,
        '/player/' + id
    );
    assert.ok(requests.some((r) => r.path === '/Videos/' + id + '/stream.mp4' && r.static?.toLowerCase() === 'true'));
    await page
        .frameLocator('#mixfin-player')
        .locator('body')
        .evaluate(() =>
            document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, keyCode: 461, cancelable: true }))
        );
    await focused(details);
    await press('Back');
    await focused('/home');
    await press('Enter');
    await focused(details);
    assert.deepEqual(errors, []);
    console.log('OK: D-pad to second title, playback, Back twice and re-open the same title');
}

export async function exercise({ page, entry, movies, direct, press, capture, requests, selections, errors, library }) {
    const route = (path) => page.waitForFunction((p) => window.__moonfin?.router.state.path === p, path);
    const open = (path, data) => page.evaluate(([p, d]) => window.__moonfin.router.to(p, d), [path, data]);
    const back = () => page.evaluate(() => window.__moonfin.router.back());
    const frame = page.frameLocator('#mixfin-player');
    await page.goto(entry);
    await route('/home');
    await page.waitForFunction(() => window.__moonfin.getStore().libraries.length > 0);
    await capture('Inicio');
    await open('/library/' + library.Id);
    await capture('Biblioteca');
    const movie = movies[1];
    await open('/details/' + movie.Id);
    await capture('Ficha');
    if (direct || process.argv.includes('--tracks')) {
        await page.waitForTimeout(1250);
        if (!direct) {
            for (const key of ['ArrowUp', 'ArrowRight', 'Enter']) await press(key);
            await capture('Audio');
            for (const key of ['ArrowDown', 'Enter', 'ArrowDown', 'Enter']) await press(key);
            await capture('Subtitles');
            for (const key of ['ArrowDown', 'Enter', 'ArrowDown']) await press(key);
            await capture('Selected');
        }
        await press('Enter');
        await route('/player/' + movie.Id);
    } else
        await open('/player/' + movie.Id, {
            resume: false,
            mediaSourceId: movie.Id,
            audioStreamIndex: direct ? 1 : 2,
            subtitleStreamIndex: direct ? -1 : 3
        });
    await frame.locator('#app').waitFor({ state: 'attached' });
    await page.waitForFunction(() => document.getElementById('mixfin-player')?.contentDocument?.querySelector('video'));
    if (direct) {
        await page.waitForFunction(
            () => document.getElementById('mixfin-player').contentDocument.querySelector('video')?.currentTime > 1
        );
    } else {
        assert.ok(selections.some(([audio, subs]) => audio === 2 && subs === 3));
    }
    for (let i = 0; i < 50 && !requests.length; i++) await page.waitForTimeout(100);
    assert.equal(requests[0]?.path, '/Videos/' + movie.Id + '/stream.' + (direct ? 'mp4' : 'mkv'));
    assert.equal(requests[0]?.static?.toLowerCase(), 'true');
    assert.equal(await page.evaluate(() => localStorage.getItem('litefin:serverSessions')), null);
    if (direct) {
        await frame
            .locator('body')
            .evaluate(() =>
                document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, keyCode: 461, cancelable: true }))
            );
    } else await page.keyboard.press('Escape');
    await route('/details/' + movie.Id);
    await back();
    await route('/library/' + library.Id);
    await back();
    await route('/home');
    await open('/settings');
    await capture('Ajustes');
    await page.waitForTimeout(700);
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'Enter']) await press(key);

    await frame.locator('.settings-menu-btn.active[data-tab="player"]').waitFor();
    const description = await frame
        .locator('#truehd-force-select-btn')
        .evaluate((el) => el.closest('.setting-item').querySelector('.setting-description').textContent);
    assert.match(description, /canPlayType\(mlpa\)/);
    assert.doesNotMatch(description, /Device supports|No funciona en WebOS/i);
    await capture('Player');
    await page.keyboard.press('Escape');
    await route('/settings');
    await page.waitForTimeout(900);
    for (const key of ['ArrowRight', 'ArrowDown', 'ArrowDown', 'Enter']) await press(key);
    await capture('Reloj');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('mixfin_settings')).showClock === false);
    assert.deepEqual(errors, []);
    console.log('OK: Mixfin interface and player', direct ? 'H.264/AAC' : 'track handoff');
}
