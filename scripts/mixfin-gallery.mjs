// MPL-2.0. Exercise persisted layout choices with the same server fixture as the player checks.
import assert from 'node:assert/strict';

export async function gallery({ page, entry, movies, capture, errors, library, press }) {
    const start = entry;
    const route = (path) => page.waitForFunction((p) => window.__moonfin?.router.state.path === p, path);
    const open = (path) => page.evaluate((p) => window.__moonfin.router.to(p), path);
    const frames = new Set();
    const hero = ['moonfin', 'makd', 'bookshelf', 'gallery', 'banner', 'aya'];
    const themes = ['moonfin', 'glass', 'neon_pulse', '8bit_hero'];
    const layout = ['classic', 'modern', 'docked'];
    const bars = ['classic', 'tabline', 'atlas'];
    const side = ['classic', 'reel', 'mosaic'];
    const rows = ['carousel', 'v2', 'v1'];
    const keyboard = ['native', 'classic', 'glass', 'docked'];
    for (let i = 0; i < 10; i++) {
        const profile = {
            detailScreenStyle: 'v' + (i + 1),
            featuredBarStyle: hero[i % hero.length],
            visualTheme: themes[i % themes.length],
            libraryStyle: layout[i % 3],
            navbarPosition: i % 2 ? 'left' : 'top',
            sidebarStyle: side[i % 3],
            topNavbarStyle: bars[i % 3],
            homeRowsStyle: rows[i % 3],
            keyboardStyle: keyboard[i % 4],
            autoAdvance: false
        };
        await page.goto(start + '?profile=' + encodeURIComponent(JSON.stringify(profile)));
        await route('/home');
        await page.waitForFunction(() => window.__moonfin.getStore().libraries.length > 0);
        await page.waitForTimeout(1000);
        if (i < 6) await capture('Home-' + (i === 0 ? 'classic' : hero[i]));
        if (i < 3) {
            await open('/library/' + library.Id);
            await route('/library/' + library.Id);
            await capture('Library-' + layout[i]);
        }
        const target = '/details/' + movies[1].Id;
        await open(target);
        // Quick Look opens over the current route.
        if (i !== 7) await route(target);
        await page.waitForTimeout(1450);
        await capture('Detail-' + profile.detailScreenStyle);
        const screenshot = await page.screenshot();
        assert.ok(screenshot.length > 18000, 'empty view ' + profile.detailScreenStyle);
        frames.add(screenshot.toString('base64'));
        assert.deepEqual(errors, []);
        console.log('Rendered', profile.detailScreenStyle, profile.featuredBarStyle, profile.visualTheme);
    }
    assert.equal(frames.size, 10);
    await page.goto(start);
    await route('/home');
    for (const path of ['/favorites', '/search', '/settings']) {
        await open(path);
        await route(path);
        await capture(path.slice(1));
        await press('Escape');
        await page.waitForTimeout(380);
    }
    assert.deepEqual(errors, []);
}

// Frost draws its tab icons as textures. Check the movie and episode against
// identical chapter metadata, with a fresh page for each set of textures.
export async function chapters({ page, entry, movies, capture, errors }) {
    const loaded = new Set();
    page.on('response', (r) => {
        if (r.ok()) loaded.add(new URL(r.url()).pathname.split('/').pop());
    });
    for (const index of [1, 2, 3]) {
        const { Type, Id } = movies[index];
        const profile = { detailScreenStyle: 'v9' };
        await page.goto(entry + '?profile=' + encodeURIComponent(JSON.stringify(profile)));
        await page.waitForFunction(() => window.__moonfin?.getStore().libraries.length > 0);
        loaded.clear();
        const target = '/details/' + Id;
        await page.evaluate((path) => window.__moonfin.router.to(path), target);
        await page.waitForFunction((path) => window.__moonfin.router.state.path === path, target);
        await page.waitForFunction(() =>
            performance.getEntriesByType('resource').some((r) => r.name.endsWith('core_smart_display_outlined.webp'))
        );
        await capture('Details-' + Type);
        const episodeList = loaded.has('core_format_list_bulleted.webp');
        const chapterTab = loaded.has('cls_chapter.webp');
        console.log(Type, { episodeList, chapterTab });
        assert.equal(episodeList, Type !== 'Movie');
        assert.equal(chapterTab, Type === 'Episode');
    }
    assert.deepEqual(errors, []);
    console.log('OK: movie, episode and series tabs');
}
