// MPL-2.0. Exercise the packaged WebGL renderer with an isolated account.
import assert from 'node:assert/strict';

export async function startupContext({ page, entry, errors }) {
    let navigations = 0;
    page.on('request', (request) => {
        if (request.isNavigationRequest() && request.frame() === page.mainFrame()) navigations++;
    });
    const resume = () =>
        page.evaluate(() => {
            document.dispatchEvent(new CustomEvent('webOSRelaunch', { detail: {} }));
        });
    const home = () => page.waitForFunction(() => window.__moonfin?.router.state.path === '/home');
    const welcome = page.locator('#mixfin-welcome');
    const alert = page.locator('[role="alert"]');
    const ready = async () => {
        await home();
        await welcome.waitFor({ state: 'detached' });
        await page.waitForFunction(() => window.__moonfin.activeElement()?.lng?.worldAlpha > 0);
        assert.equal(await alert.count(), 0);
    };

    for (const loseContext of [false, true]) {
        let release;
        const held = new Promise((resolve) => {
            release = resolve;
        });
        const user = 'http://jellyfin.test/Users/*';
        const pause = async (route) => {
            await held;
            await route.fallback();
        };
        await page.route(user, pause);
        const before = navigations;
        try {
            await page.goto(entry);
            await page.waitForFunction(() => window.__moonfin?.router.state.path === '/');
            await page.waitForSelector('#app canvas');
            assert.equal(await welcome.isVisible(), true);
            if (loseContext) {
                const lost = await page.evaluate(() => {
                    const canvas = document.querySelector('#app canvas');
                    const gl =
                        canvas.getContext('webgl2') ||
                        canvas.getContext('webgl') ||
                        canvas.getContext('experimental-webgl');
                    const control = gl?.getExtension('WEBGL_lose_context');
                    if (!control) return false;
                    control.loseContext();
                    return true;
                });
                assert.ok(lost, 'The fixture needs WebGL with WEBGL_lose_context');
                await alert.waitFor();
            }
            await resume();
            assert.equal(await alert.isVisible(), loseContext);
            assert.equal(navigations, before + 1);
        } finally {
            release();
            await page.unroute(user, pause);
        }
        if (loseContext) {
            // The late Home signal and the renderer draw fallback must not remove the error.
            await home();
            await page.waitForTimeout(1500);
            assert.equal(await welcome.isVisible(), true);
            assert.equal(await alert.isVisible(), true);
            assert.equal(navigations, before + 1);
            await Promise.all([page.waitForEvent('domcontentloaded'), page.keyboard.press('Enter')]);
        }
        await ready();
        assert.equal(navigations, before + (loseContext ? 2 : 1));
    }
    assert.deepEqual(errors, []);
    console.log('OK: slow sign-in, relaunch without reload, WebGL loss and explicit retry');
}
