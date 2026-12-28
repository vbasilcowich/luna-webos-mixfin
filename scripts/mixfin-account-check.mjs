// MPL-2.0. Exercise the extracted IPKs on one simulated origin with synthetic profiles.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import process from 'node:process';

const manifest = (root) => JSON.parse(readFileSync(resolve(root, 'appinfo.json'), 'utf8'));
const account = /^http:\/\/jellyfin\.test\/Users\/(Me|[a-f0-9]{32})(\?|$)/i;
const route = (page, path) => page.waitForFunction((p) => window.__moonfin?.router.state.path === p, path);
const visible = (page) => page.locator('#mixfin-welcome').waitFor({ state: 'detached' });

async function home(page, url) {
    await page.goto(url);
    await route(page, '/home');
    await visible(page);
    await page.waitForFunction(() => window.__moonfin.getStore().libraries.length > 0);
}

export async function upgrade({ page, entry, errors, root, userId }) {
    assert.ok(process.env.MIXFIN_PREVIOUS_ROOT, 'Set MIXFIN_PREVIOUS_ROOT to the previous extracted app directory');
    const old = resolve(process.env.MIXFIN_PREVIOUS_ROOT);
    const previous = manifest(old);
    const current = manifest(root);
    for (const key of ['id', 'type', 'main', 'title']) assert.equal(previous[key], current[key]);
    assert.equal(current.id, 'io.github.vbasilcowich.luna');
    assert.equal(current.main, 'interface/index.html');
    assert.ok(current.version.localeCompare(previous.version, 'en', { numeric: true }) > 0);
    const oldFiles = 'http://luna.test/**';
    await page.route(oldFiles, (request) => {
        const path = resolve(old, '.' + new URL(request.request().url()).pathname);
        return path.startsWith(old + sep) && existsSync(path) ? request.fulfill({ path }) : request.abort();
    });
    const settings = {
        visualTheme: 'moonfin',
        customThemeId: 'moonfin',
        showClock: false,
        subtitleLanguage: 'spa',
        navbarPosition: 'left'
    };
    await home(page, entry + '?profile=' + encodeURIComponent(JSON.stringify(settings)));
    await page.evaluate(() => {
        localStorage.setItem('player:enableDts', 'enable');
        localStorage.setItem('player:enableTrueHd', 'enable');
    });
    await page.goto('about:blank');
    await page.unroute(oldFiles);
    const stored = async () => {
        const origins = (await page.context().storageState()).origins;
        const { localStorage } = origins.find(({ origin }) => origin === 'http://luna.test');
        const items = Object.fromEntries(localStorage.map(({ name, value }) => [name, value]));
        const get = (key) => JSON.parse(items['mixfin_' + key] || 'null');
        const prefs = get('settings');
        assert.equal(get('jellyfin_active_user'), userId);
        assert.equal(get('jellyfin_active_server'), 'local');
        assert.equal(get('jellyfin_servers')?.local?.users?.[userId]?.accessToken === 'mock', true);
        assert.equal(get('setupWizard')?.['local_' + userId], 1);
        for (const key of Object.keys(settings)) assert.equal(prefs?.[key], settings[key], key);
        for (const key of ['enableDts', 'enableTrueHd']) assert.equal(items['player:' + key], 'enable', key);
    };
    await stored();
    let authenticated;
    page.on('request', (req) => {
        if (req.method() !== 'GET' || !account.test(req.url())) return;
        const h = req.headers();
        const auth = h.authorization || h['x-emby-authorization'] || '';
        if (
            auth.includes('Version="' + current.version + '"') &&
            (auth.includes('Token="mock"') || h['x-emby-token'] === 'mock')
        )
            authenticated = true;
    });
    for (let i = 0; i < 2; i++) {
        authenticated = false;
        await home(page, entry + '?existing');
        assert.ok(authenticated, 'Expected authenticated account read from the new version');
        await page.goto('about:blank');
        await stored();
    }
    assert.deepEqual(errors, []);
    console.log('OK: in-place simulation', previous.version, 'to', current.version, 'over two launches');
}

// A late profile can defer setup past the first launch. A migration must not answer the questions.
export async function deferredSetup({ page, entry, errors, press, userId }) {
    const profile = 'http://jellyfin.test/Moonfin/Settings*';
    let delayed = false;
    await page.route(profile, async (req) => {
        if (req.request().method() === 'GET') {
            delayed = true;
            await new Promise((resolve) => setTimeout(resolve, 4400));
        }
        await req.fallback();
    });
    const settings = { navbarPosition: 'left', visualTheme: 'mixfin_laguna' };
    const response = page.waitForResponse(
        (res) => res.url().startsWith(profile.slice(0, -1)) && res.request().method() === 'GET'
    );
    await home(page, entry + '?firstRun&profile=' + encodeURIComponent(JSON.stringify(settings)));
    await response;
    assert.ok(delayed);
    await page.unroute(profile);
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('mixfin_settings')));
    const snapshot = await saved();
    assert.equal(snapshot.blurScale, 25);
    assert.equal(snapshot.navbarPosition, settings.navbarPosition);
    assert.equal(snapshot.visualTheme, settings.visualTheme);
    assert.ok(!Object.hasOwn(snapshot, 'featuredBarStyle'), 'An implicit default was saved as an answer');
    await page.goto(entry + '?existing');
    await route(page, '/setup');
    await visible(page);
    await page.waitForTimeout(1000);
    await press('Escape');
    await press('Escape');
    await route(page, '/home');
    await page.waitForFunction(
        (id) => JSON.parse(localStorage.getItem('mixfin_setupWizard') || '{}')['local_' + id] === 1,
        userId
    );
    await home(page, entry + '?existing');
    assert.equal((await saved()).navbarPosition, settings.navbarPosition);
    assert.deepEqual(errors, []);
    console.log('OK: delayed setup resumes once, preserves explicit choices and respects Skip on relaunch');
}

export async function access({ page, entry, errors }) {
    await page.addInitScript(() => {
        window.seen = [];
        const sample = () => {
            const path = window.__moonfin?.router.state.path;
            if (path && path !== window.seen.at(-1)) window.seen.push(path);
            requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
    });
    async function denied(path) {
        await route(page, path);
        await visible(page);
        const seen = await page.evaluate(() => window.seen);
        assert.ok(!seen.includes('/home') && !seen.includes('/setup'), 'Blocked profile reached protected routes');
        assert.equal(await page.evaluate(() => window.__moonfin.router.state.path), path);
    }
    const response = (req, status, json) =>
        req.fulfill({
            status,
            json,
            headers: { 'Access-Control-Allow-Origin': '*' }
        });
    // The optional games lookup can time out. The PIN check cannot be bypassed.
    const pin = 'http://jellyfin.test/Moonfin/Pin';
    let pinChecked = false;
    await page.route(pin, async (req) => {
        if (req.request().method() !== 'GET') return req.fallback();
        await new Promise((resolve) => setTimeout(resolve, 2400));
        pinChecked = true;
        await response(req, 200, { enabled: true });
    });
    await page.goto(entry);
    await denied('/pin');
    assert.ok(pinChecked);
    await page.unroute(pin);
    console.log('OK: delayed PIN check remains mandatory');

    let failed = false;
    const server = 'http://jellyfin.test/**';
    await page.route(server, (req) => {
        failed = true;
        return req.abort('connectionrefused');
    });
    await page.goto(entry);
    await denied('/login');
    assert.ok(failed);
    await page.unroute(server);
    await home(page, entry + '?existing');
    console.log('OK: unreachable server, sign-in screen and recovery on relaunch without reseeding');

    let rejected = false;
    await page.route(account, async (req) => {
        if (req.request().method() !== 'GET') return req.fallback();
        rejected = true;
        await response(req, 401, { message: 'Expired test session' });
    });
    await page.goto(entry + '?existing');
    await denied('/login');
    assert.ok(rejected);
    assert.deepEqual(errors, []);
    console.log('OK: a rejected session never opens Home');
}
