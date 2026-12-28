// MPL-2.0. Stop the packaged scripts and the mock server separately.
import assert from 'node:assert/strict';

export async function splash({ page, entry, errors, capture }) {
    const welcome = page.locator('#mixfin-welcome');
    const pulse = welcome.locator('.mixfin-pulse i');
    const route = (path) => page.waitForFunction((p) => window.__moonfin?.router.state.path === p, path);
    const hold = async (pattern) => {
        let resume;
        const pending = new Promise((resolve) => {
            resume = resolve;
        });
        // A profile sync can replan Home and start another read of the same
        // section. Hold every matching request until the test releases it.
        await page.route(pattern, async (request) => {
            await pending;
            await request.fallback();
        });
        return resume;
    };
    const login = await hold('**/Login-legacy-*.js');
    const start = await hold('**/mixfin-player.js');
    try {
        await page.goto(entry + '?welcome', { waitUntil: 'commit' });
        await welcome.waitFor();
        assert.equal(await page.evaluate(() => typeof window.mixfinPlayerDocument), 'undefined');
        assert.equal(await pulse.count(), 3);
        assert.equal(await welcome.locator('svg').first().isVisible(), true);
        assert.equal(await welcome.evaluate((node) => getComputedStyle(node).pointerEvents), 'none');
        const transforms = () => pulse.evaluateAll((dots) => dots.map((dot) => getComputedStyle(dot).transform));
        const first = await transforms();
        await page.waitForTimeout(330);
        assert.notDeepEqual(await transforms(), first, 'The launch dots must move before scripts finish');
        await capture('Splash');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.waitForFunction(() =>
            Array.from(document.querySelectorAll('.mixfin-pulse i')).every((n) => getComputedStyle(n).animationName === 'none')
        );
        await page.emulateMedia({ reducedMotion: 'no-preference' });
    } finally {
        start();
    }
    try {
        await route('/login');
        await page.waitForTimeout(300);
        assert.equal(await welcome.isVisible(), true, 'Keep the logo until the lazy sign-in screen loads');
    } finally {
        login();
    }
    await welcome.waitFor({ state: 'detached' });

    const user = await hold('http://jellyfin.test/Users/*');
    const rows = await hold('http://jellyfin.test/UserItems/Resume*');
    try {
        await page.goto(entry);
        await route('/');
        await page.waitForTimeout(600);
        assert.equal(await welcome.isVisible(), true);
        assert.equal(await page.evaluate(() => window.__moonfin.router.state.path), '/');
    } finally {
        user();
    }
    try {
        await route('/home');
        await page.waitForTimeout(600);
        assert.equal(await welcome.isVisible(), true, 'An empty Home route is not a finished first screen');
    } finally {
        rows();
    }
    await welcome.waitFor({ state: 'detached' });
    await page.waitForFunction(() => {
        const node = window.__moonfin.activeElement();
        return node?.onRight && node.onEnter && node.lng?.worldAlpha > 0 && window.__moonfin.getStore().libraries.length;
    });
    await page.evaluate(() => {
        window.firstSelection = window.__moonfin.activeElement();
    });
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(() => {
        const node = window.__moonfin.activeElement();
        return node !== window.firstSelection && node?.lng?.worldAlpha > 0;
    });
    await page.keyboard.press('ArrowUp');
    await page.waitForFunction(() => window.__moonfin.activeElement() === window.firstSelection);
    assert.equal(await welcome.count(), 0);
    assert.deepEqual(errors, []);
    console.log('OK: initial motion, reduced motion, login, held session, Home and D-pad');
}
