// MPL-2.0. Headless UI smoke test. All requests stay inside Playwright.
import process from 'node:process';
import { Buffer } from 'node:buffer';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(process.env.LUNA_ROOT || 'dist/normal');
const userId = 'c'.repeat(32);
const library = {
    Id: 'b'.repeat(32),
    Name: 'Películas',
    Type: 'CollectionFolder',
    CollectionType: 'movies',
    ImageTags: { Primary: 'p' },
    IsFolder: true
};
const fromDisk = process.argv.includes('--file');
const shell = process.argv.includes('--shell');
const advanced = process.argv.includes('--advanced');
const direct = process.argv.includes('--aac') || advanced;
const trueHdDirect = process.argv.includes('--truehd-direct');
const forceConversion = process.argv.includes('--force-transcode') || advanced;
const trueHd = trueHdDirect || process.argv.includes('--truehd');
const clients = new Set();
const offers = [];
const simulateAc3 = trueHd && process.argv.includes('--ac3-probe');
const noHero = process.argv.includes('--no-hero');
const ticks = direct ? 100000000 : 64200000000;
const libraries = [
    library,
    ...['Series', 'Documentales', 'Cortos'].map((Name, i) => ({ ...library, Id: String(i + 5).repeat(32), Name }))
];
const streams = [
    { Index: 0, Type: 'Video', Codec: 'h264', Width: 1920, Height: 1080, VideoRange: 'SDR' },
    {
        Index: 1,
        Type: 'Audio',
        Language: 'spa',
        DisplayTitle: 'Español · AAC',
        Codec: 'aac',
        Channels: 2,
        IsDefault: true
    },
    {
        Index: 2,
        Type: 'Audio',
        Language: 'eng',
        DisplayTitle: 'English · DTS-HD',
        Codec: 'dts',
        Channels: 8,
        Profile: 'DTS-HD MA'
    },
    {
        Index: 3,
        Type: 'Subtitle',
        Language: 'spa',
        DisplayTitle: 'Español · SRT',
        Codec: 'srt',
        IsExternal: true,
        IsTextSubtitleStream: true
    }
];
// Simulate the input metadata and capture the actual client request. There
// is no TrueHD media or receiver. The opt-in case also checks the static GET.
if (trueHd) Object.assign(streams[2], { Codec: 'truehd', Profile: 'TrueHD', DisplayTitle: 'TrueHD 7.1' });
const movies = [
    'Horizonte polar',
    'La última órbita',
    'Mirador',
    'Luz del norte',
    'El archipiélago',
    'Altamar',
    'Deshielo',
    'Punto de fuga',
    'Travesía',
    'Niebla',
    'Atardecer',
    'La isla'
].map((Name, i) => {
    const Id = (i + 1).toString().padStart(32, '0');
    return {
        Name,
        Id,
        Type: 'Movie',
        MediaType: 'Video',
        LocationType: 'FileSystem',
        ProductionYear: 2025 - i,
        RunTimeTicks: ticks,
        CommunityRating: 8.3,
        OfficialRating: 'PG',
        UserData: { Played: false },
        Genres: ['Aventura', 'Drama'],
        ImageTags: { Primary: 'p' },
        BackdropImageTags: ['b'],
        Overview:
            'Una expedición cruza el océano helado en busca de la última señal de una estación perdida. A bordo, una cartógrafa descubre una ruta que no aparece en los mapas.',
        MediaStreams: direct ? streams.slice(0, 2) : streams,
        MediaSources: [
            {
                Id,
                Name,
                Protocol: 'File',
                RunTimeTicks: ticks,
                Container: direct ? 'mp4' : 'mkv',
                MediaStreams: direct ? streams.slice(0, 2) : streams,
                SupportsDirectPlay: true,
                SupportsDirectStream: true,
                DefaultAudioStreamIndex: 1
            }
        ]
    };
});
const checkChapters = process.argv.includes('--chapters');
if (checkChapters) {
    const Chapters = [
        { Name: 'Inicio', StartPositionTicks: 0 },
        { Name: 'Final', StartPositionTicks: 50000000 }
    ];
    movies[1].Chapters = Chapters;
    Object.assign(movies[2], {
        Type: 'Episode',
        SeriesId: movies[3].Id,
        SeasonId: movies[4].Id,
        SeriesName: 'Serie de prueba',
        IndexNumber: 1,
        ParentIndexNumber: 1,
        Chapters
    });
    Object.assign(movies[3], { Type: 'Series', Name: 'Serie de prueba' });
    Object.assign(movies[4], { Type: 'Season', IndexNumber: 1, SeriesId: movies[3].Id });
}
const browser = await chromium.launch({
    args: [...(shell ? ['--enable-unsafe-swiftshader'] : []), ...(fromDisk ? ['--allow-file-access-from-files'] : [])],
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium'
});
const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    userAgent:
        'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/68.0.3440.106 Safari/537.36 WebAppManager'
});
const errors = [];
const selections = [];
const requests = [];
const video = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'color=c=navy:s=320x180:r=24',
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=48000:cl=stereo',
    '-t',
    '10',
    '-c:v',
    'libx264',
    '-preset',
    'ultrafast',
    '-c:a',
    'aac',
    '-movflags',
    'frag_keyframe+empty_moov',
    '-f',
    'mp4',
    'pipe:1'
]);
page.on('pageerror', (err) => {
    errors.push(err.message);
    console.error(err.message.slice(0, 160));
});
await page.routeWebSocket('**/*', (ws) => ws.onMessage(() => {}));
if (process.argv.includes('--no-webgl') || process.argv.includes('--canvas')) {
    await page.addInitScript(() => {
        // webOS 5 predates native rounded rectangles.
        delete CanvasRenderingContext2D.prototype.roundRect;
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return /webgl/i.test(type) ? null : get.call(this, type, ...args);
        };
    });
}
if (simulateAc3) {
    await page.addInitScript(() => {
        const original = HTMLMediaElement.prototype.canPlayType;
        HTMLMediaElement.prototype.canPlayType = function (mime) {
            if (mime === 'audio/mp4; codecs="ac-3"') return 'probably';
            if (mime === 'audio/mp4; codecs="ec-3"') return '';
            return original.call(this, mime);
        };
    });
}
await page.addInitScript(
    ({ userId, direct, noHero, shell, trueHdDirect }) => {
        const url = 'http://jellyfin.test';
        if (shell) {
            if (window !== window.top || !location.pathname.endsWith('/interface/index.html')) return;
            const save = (k, v) => localStorage.setItem('mixfin_' + k, JSON.stringify(v));
            const options = new URL(location.href).searchParams;
            // A second launch must use the previous installation's data untouched.
            if (options.has('existing')) return;
            if (options.has('welcome')) {
                localStorage.clear();
                save('settings', { uiLanguage: 'es', updateNotificationsEnabled: false });
                return;
            }
            if (trueHdDirect) localStorage.setItem('player:enableTrueHd', 'enable');
            save('jellyfin_servers', {
                local: {
                    name: 'Mock',
                    url,
                    serverType: 'jellyfin',
                    users: { [userId]: { username: 'Luna', accessToken: 'mock', connected: true } }
                }
            });
            save('jellyfin_active_server', 'local');
            save('jellyfin_active_user', userId);
            const profile = JSON.parse(options.get('profile') || '{}');
            save('settings', {
                ...profile,
                uiLanguage: 'es',
                autoLoginBehavior: options.has('profiles') ? 'disabled' : 'lastUser',
                updateNotificationsEnabled: false,
                screensaverEnabled: options.has('idle'),
                screensaverTimeout: 4,
                screensaverBackdrop: 'black',
                screensaverComponent: options.has('mark') ? 'moonfinLogo' : 'clock'
            });
            if (!options.has('firstRun')) save('setupWizard', { ['local_' + userId]: 1 });
            if (!direct) localStorage.setItem('player:enableDts', 'enable');
            return;
        }
        if (noHero) localStorage.setItem('pref:heroCarousel', 'false');
        if (!direct) localStorage.setItem('player:enableDts', 'enable');
        localStorage.setItem('app_language', 'es');
        localStorage.setItem('litefin:serverUrl', url);
        localStorage.setItem('litefin:activeUserId', userId);
        localStorage.setItem(
            'litefin:serverSessions',
            JSON.stringify({ [url]: [{ userId, accessToken: 'mock', userName: 'Luna' }] })
        );
    },
    { userId, direct, noHero, shell, trueHdDirect }
);
// The canvas renderer decodes bitmaps. Use raster fixtures in that mode.
const art = shell
    ? await page.evaluate(() =>
          Array.from({ length: 16 }, (_, i) => {
              const canvas = document.createElement('canvas');
              canvas.width = 1200;
              canvas.height = 760;
              const c = canvas.getContext('2d');
              const g = c.createLinearGradient(0, 0, 300, 660);
              g.addColorStop(0, '#081528');
              g.addColorStop(1, 'hsl(' + (195 + i * 41) + ',66%,60%)');
              c.fillStyle = g;
              c.fillRect(0, 0, 1200, 760);
              c.fillStyle = '#ffedce';
              c.beginPath();
              c.arc(770 + i * 10, 300, 152, 0, 2 * Math.PI);
              c.fill();
              c.fillStyle = '#183352';
              c.beginPath();
              c.moveTo(0, 760);
              for (let x = 0; x < 1300; x += 95) c.lineTo(x, 430 + Math.sin(x / 79 + i) * 112);
              c.lineTo(1200, 760);
              c.fill();
              return canvas.toDataURL('image/jpeg', 0.88).split(',')[1];
          })
      )
    : [];
await page.route('**/*', async (route) => {
    const url = new URL(route.request().url()),
        p = url.pathname;
    if (fromDisk && url.protocol === 'file:' && url.href.startsWith(pathToFileURL(root + sep).href))
        return route.continue();
    if (url.host === 'luna.test') {
        const path = resolve(root, '.' + p);
        return path.startsWith(root + sep) && existsSync(path) ? route.fulfill({ path }) : route.abort();
    }
    if (url.host !== 'jellyfin.test') return route.abort();
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': '*'
    };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ headers, status: 204 });
    if (process.argv.includes('--no-plugin') && p.startsWith('/Moonfin/'))
        return route.fulfill({ status: 404, headers });
    const movie = movies.find((item) => p.includes(item.Id));
    if (p.includes('/Images/')) {
        const lib = libraries.find((item) => p.includes(item.Id));
        const i = lib ? libraries.indexOf(lib) * 3 : movies.indexOf(movie) + 1;
        const hue = [214, 182, 250, 13, 195, 330, 229, 22, 157, 92, 253, 125, 344][i];
        if (shell)
            return route.fulfill({ headers, contentType: 'image/jpeg', body: Buffer.from(art[i] || art[0], 'base64') });
        const label = p.includes('Primary') ? (movie || lib || library).Name : '';
        return route.fulfill({
            headers,
            contentType: 'image/svg+xml',
            body: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="a" x2="0.35" y2="1"><stop stop-color="#081528"/><stop offset="1" stop-color="hsl(${hue},67%,55%)"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#a)"/><circle cx="${950 + i * 24}" cy="408" r="217" fill="#ffedce" opacity=".8"/><path fill="#183352" d="M0 400L360 563L550 350L1050 670L1220 427L1600 600V1000H0Z"/><path fill="#0c1a31" d="M0 660L700 790L1470 510L1600 600V1000H0Z"/><text x="800" y="730" text-anchor="middle" fill="white" font-family="sans-serif" font-size="66">${label}</text></svg>`
        });
    }
    if (trueHdDirect) {
        const headers = route.request().headers();
        const auth = headers.authorization || headers['x-emby-authorization'] || '';
        const name = /Client="([\w ]+)"/.exec(auth)?.[1];
        const version = /Version="([\d.]+)"/.exec(auth)?.[1];
        if (name && version) clients.add(name + ' ' + version);
    }
    if (p.endsWith('/PlaybackInfo')) {
        const data = route.request().postDataJSON() || {};
        selections.push([data.AudioStreamIndex, data.SubtitleStreamIndex]);
        if (forceConversion) {
            offers.push(data);
            return route.fulfill({ headers, json: { MediaSources: [], PlaySessionId: 'mock' } });
        }
        if (trueHd && data.AudioStreamIndex === 2) {
            offers.push(data);
            if (!trueHdDirect) return route.fulfill({ headers, json: { MediaSources: [], PlaySessionId: 'mock' } });
        }
    }
    if (p.includes('/stream.')) {
        requests.push({ path: p, static: url.searchParams.get('Static') || url.searchParams.get('static') });
        return route.fulfill({
            headers,
            contentType: direct ? 'video/mp4' : 'video/x-matroska',
            body: direct ? video : Buffer.alloc(0)
        });
    }
    if (p.includes('/Subtitles/'))
        return route.fulfill({
            headers,
            contentType: 'text/vtt',
            body: 'WEBVTT\n\n00:00:00.000 --> 00:00:08.000\nLuna\n'
        });

    let json = { Items: [], TotalRecordCount: 0 };
    if (/System\/Info/i.test(p))
        json = { Id: 'local', Version: '10.11.0', ServerName: 'Mock', ProductName: 'Jellyfin Server' };
    else if (/\/Users\/(Me|[a-f0-9]{32})$/i.test(p)) json = { Id: userId, Name: 'Luna', Policy: {}, Configuration: {} };
    else if (/\/(User)?Views$/i.test(p)) json = { Items: libraries, TotalRecordCount: libraries.length };
    else if (checkChapters && /\/Episodes$/i.test(p)) json = { Items: [movies[2]], TotalRecordCount: 1 };
    else if (checkChapters && /\/Seasons$/i.test(p)) json = { Items: [movies[4]], TotalRecordCount: 1 };
    else if (p === '/UserItems/Resume' && process.argv.includes('--splash')) {
        // The single-key test releases this row before asking Down to focus it.
        // The launch benchmark keeps Resume empty and can delay Latest separately.
        const title = { ...movies[0], UserData: { Played: false, PlaybackPositionTicks: 1500000000 } };
        json = { Items: [title], TotalRecordCount: 1 };
    } else if (/\/Items\/Latest$/i.test(p)) json = movies;
    else if (/\/Items$/i.test(p)) json = { Items: movies, TotalRecordCount: movies.length };
    else if (p.endsWith(library.Id)) json = library;
    else if (movie && p.endsWith(movie.Id)) json = movie;
    else if (p.includes('PlaybackInfo'))
        json = { MediaSources: (movie || movies[0]).MediaSources, PlaySessionId: 'mock' };
    else if (p.endsWith('/Users/Public')) json = [{ Id: userId, Name: 'Luna', HasPassword: true }];
    else if (/Plugins|PublicUsers|\/Sessions$/.test(p)) json = [];
    else if (p.includes('DisplayPreferences')) json = { CustomPrefs: {} };
    return route.fulfill({ headers, json });
});
if (process.env.TRACE) page.on('requestfailed', (r) => console.log('failed', new URL(r.url()).pathname.slice(0, 95)));
if (process.env.TRACE)
    page.on('console', (msg) => {
        if (['error', 'warning'].includes(msg.type())) console.log(msg.text().slice(0, 170));
    });
page.setDefaultTimeout(shell ? 25000 : 6000);
const visible = (selector) => page.locator(selector).first().waitFor({ state: 'visible' });
async function press(key) {
    if (key === 'Back')
        await page.evaluate(() =>
            document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, keyCode: 461, cancelable: true }))
        );
    else await page.keyboard.press(key);
    await page.waitForTimeout(200);
    if (process.env.TRACE)
        console.log(
            key,
            await page.evaluate(() => [
                location.hash,
                ...Array.from(document.querySelectorAll('.focused,.hero-focused')).map(
                    (n) => n.dataset.luna || n.dataset.index || n.id || n.className
                )
            ])
        );
}
async function capture(name) {
    // Give the canvas time to finish transitions even when screenshots are disabled.
    if (shell) await page.waitForTimeout(2300);
    if (!process.env.CAPTURES) return;
    if (!shell) await page.waitForTimeout(700);
    await page.screenshot({ path: resolve(process.env.CAPTURES, name + '.png') });
}
async function reach(selector, direction) {
    for (let i = 0; i < 12; i++) {
        if (await page.locator(selector + '.focused').isVisible()) return;
        await press(direction);
    }
    throw new Error('D-pad could not reach ' + selector);
}
try {
    if (shell) {
        const exercise = process.argv.includes('--tour')
            ? (await import('./mixfin-identity.mjs')).tour
            : process.argv.includes('--identity')
              ? (await import('./mixfin-identity.mjs')).identity
              : process.argv.includes('--setup')
                ? (await import('./mixfin-setup.mjs')).setup
                : process.argv.includes('--gallery')
                  ? (await import('./mixfin-gallery.mjs')).gallery
                  : (await import('./mixfin-check.mjs')).exercise;
        const entry = fromDisk
            ? pathToFileURL(resolve(root, 'interface/index.html')).href
            : 'http://luna.test/interface/index.html';
        if (process.argv.includes('--remote')) {
            assert.ok(direct, 'Use --remote with --aac');
            const { remote } = await import('./mixfin-check.mjs');
            await remote({ page, entry, movies, press, requests, errors });
        } else if (process.argv.includes('--deferred-setup')) {
            const { deferredSetup } = await import('./mixfin-account-check.mjs');
            await deferredSetup({ page, entry, errors, press, userId });
        } else if (process.argv.includes('--upgrade') || process.argv.includes('--access')) {
            const { upgrade, access } = await import('./mixfin-account-check.mjs');
            const check = process.argv.includes('--upgrade') ? upgrade : access;
            await check({ page, entry, errors, root, userId });
        } else if (process.argv.includes('--launch-time')) {
            const { launchTime } = await import('./mixfin-launch-time.mjs');
            await launchTime({ page, entry, errors });
        } else if (process.argv.includes('--splash')) {
            const { splash } = await import('./mixfin-splash-check.mjs');
            await splash({ page, entry, errors, capture });
        } else if (process.argv.includes('--startup-context')) {
            const { startupContext } = await import('./mixfin-context-check.mjs');
            await startupContext({ page, entry, errors });
        } else if (process.argv.includes('--startup-errors')) {
            const { failedLaunch } = await import('./mixfin-identity.mjs');
            await failedLaunch({ page, entry, errors });
        } else if (process.argv.includes('--canvas')) {
            const { canvas } = await import('./mixfin-identity.mjs');
            await canvas({ page, entry, press, capture, errors });
        } else if (forceConversion) {
            await page.goto(entry);
            await page.waitForFunction(() => window.__moonfin?.router.state.path === '/home');
            if (advanced) {
                const path = '/details/' + movies[1].Id;
                await page.evaluate((p) => window.__moonfin.router.to(p), path);
                await page.waitForFunction(
                    (p) =>
                        window.__moonfin.router.state.path === p &&
                        window.__moonfin.activeElement()?.lng?.worldAlpha > 0,
                    path
                );
                await page.waitForTimeout(1200);
                await page.keyboard.press('Enter', { delay: 1600 });
                await page.waitForTimeout(1200);
                assert.equal(await page.evaluate(() => window.__moonfin.router.state.path), path);
                await press('ArrowDown');
                await press('Enter');
            } else {
                await page.evaluate(
                    (id) =>
                        window.__moonfin.router.to('/player/' + id, {
                            mediaSourceId: id,
                            audioStreamIndex: 1,
                            subtitleStreamIndex: -1,
                            forceTranscode: true
                        }),
                    movies[1].Id
                );
            }
            for (let i = 0; i < 120 && !offers.length; i++) await page.waitForTimeout(100);
            const body = offers.find((request) => request.AudioStreamIndex === 1);
            assert.ok(body, 'Expected a playback request for the selected AAC track');
            if (advanced) assert.equal(body.MaxStreamingBitrate, 2000000, 'Expected the second quality option');
            assert.equal(body.SubtitleStreamIndex, -1);
            assert.equal(body.EnableTranscoding, true);
            assert.equal(body.EnableDirectPlay, false);
            assert.equal(body.EnableDirectStream, false);
            assert.equal(body.AllowVideoStreamCopy, false);
            assert.equal(body.AllowAudioStreamCopy, false);
            assert.equal(await page.evaluate(() => localStorage.getItem('player:forceTranscode')), null);
            assert.deepEqual(errors, []);
            console.log('OK: forced conversion with selected AAC applies only to the current session');
        } else if (trueHd) {
            await page.goto(entry);
            await page.waitForFunction(() => window.__moonfin?.router.state.path === '/home');
            await page.evaluate(
                (id) =>
                    window.__moonfin.router.to('/player/' + id, {
                        mediaSourceId: id,
                        audioStreamIndex: 2,
                        subtitleStreamIndex: -1
                    }),
                movies[1].Id
            );
            for (let i = 0; i < 120 && !offers.length; i++) await page.waitForTimeout(100);
            assert.ok(offers.length, 'missing TrueHD selection in PlaybackInfo');
            const body = offers[0];
            assert.equal(body.SubtitleStreamIndex, -1);
            const profile = body.DeviceProfile;
            assert.match(profile.Name, /webos/i);
            if (trueHdDirect) {
                assert.equal(body.EnableDirectPlay, true);
                const mkv = profile.DirectPlayProfiles.find((p) => p.Container === 'mkv');
                assert.match(mkv?.AudioCodec, /truehd/);
                for (let i = 0; i < 50 && !requests.length; i++) await page.waitForTimeout(100);
                assert.equal(requests[0]?.path, '/Videos/' + movies[1].Id + '/stream.mkv');
                assert.equal(requests[0]?.static?.toLowerCase(), 'true');
                const manifest = JSON.parse(readFileSync(resolve(root, 'appinfo.json'), 'utf8'));
                assert.deepEqual([...clients], ['Mixfin for webOS ' + manifest.version]);
                console.log('Mock clients', [...clients]);
            } else assert.equal(profile.DirectPlayProfiles.length, 0);
            const hls = profile.TranscodingProfiles.filter((row) => row.Protocol === 'hls');
            assert.ok(hls.length);
            for (const row of hls) assert.doesNotMatch(row.AudioCodec, /truehd|mlp/i);
            if (simulateAc3) {
                const ac3 = hls.find((row) => row.AudioCodec.split(',').includes('ac3'));
                assert.equal(ac3?.MaxAudioChannels, 6);
                assert.ok(!hls.some((row) => row.AudioCodec.split(',').includes('eac3')));
            }
            console.log(
                'OK: TrueHD',
                trueHdDirect ? 'native MKV' : 'Auto',
                'PlaybackInfo, subtitles off, HLS candidates',
                hls.map((row) => row.AudioCodec)
            );
        } else if (process.argv.includes('--about')) {
            const { about } = await import('./mixfin-about.mjs');
            await about({ page, entry, press, capture, errors });
        } else if (checkChapters) {
            const { chapters } = await import('./mixfin-gallery.mjs');
            await chapters({ page, entry, movies, capture, errors });
        } else if (process.argv.includes('--boot') || process.argv.includes('--discovery')) {
            const { boot, discovery } = await import('./mixfin-identity.mjs');
            const check = process.argv.includes('--boot') ? boot : discovery;
            await check({
                page,
                entry,
                capture,
                errors,
                slow: process.argv.includes('--slow'),
                expectedRenderer: process.argv.includes('--no-webgl') ? 'canvas' : 'webgl'
            });
        } else await exercise({ page, entry, movies, direct, press, capture, requests, selections, errors, library });
    } else {
        // Exercise the standalone player markup in the test server only.
        const frame = resolve(root, 'interface/mixfin-player.js');
        if (existsSync(frame)) {
            const template = readFileSync(frame, 'utf8').trim();
            // The test document lives at the root, so hash links must resolve against it.
            const body = JSON.parse(template.slice('window.mixfinPlayerDocument='.length, -1)).replace(
                '<base href="../">',
                ''
            );
            await page.route('http://luna.test/test-player.html', (route) =>
                route.fulfill({ contentType: 'text/html', body })
            );
        }
        await page.goto('http://luna.test/' + (existsSync(frame) ? 'test-player.html' : 'index.html'));
        await visible('.home-page .media-card.focused');
        if (!noHero) await visible('.hero-item.active');
        await page.waitForTimeout(1400);
        assert.equal(await page.locator('html').getAttribute('data-platform'), 'webos');
        if (process.argv.includes('--about')) {
            const { playerDocumentAbout } = await import('./mixfin-about.mjs');
            await playerDocumentAbout({ page, capture, errors });
        } else if (noHero) {
            await press('ArrowUp');
            await visible('.luna-nav .focused');
            await capture('SinCarrusel');
            await press('ArrowDown');
            await visible('.home-page .media-card.focused');
            assert.deepEqual(errors, []);
            console.log('OK: nav works without carousel');
        } else if (direct) {
            await press('ArrowUp');
            await press('Enter');
            await visible('.play-btn.focused');
            await press('Enter');
            await page.waitForFunction(() =>
                Array.from(document.querySelectorAll('video')).some((v) => !v.paused && v.currentTime > 1)
            );
            assert.equal(requests[0]?.path, '/Videos/' + movies[0].Id + '/stream.mp4');
            assert.equal(requests[0]?.static?.toLowerCase(), 'true');
            assert.deepEqual(errors, []);
            console.log('OK: static H.264/AAC playback advanced in Chromium');
        } else {
            await press('ArrowUp');
            await visible('.hero-focused');
            await press('ArrowUp');
            await visible('.luna-nav .focused');
            await press('ArrowLeft');
            await press('ArrowRight');
            await visible('[data-luna="libraries"].focused');
            await capture('Inicio');
            await press('Back');
            await visible('.hero-focused');
            await press('ArrowUp');
            await press('Enter');
            await visible('.media-card.focused[data-item-id="' + library.Id + '"]');
            await press('Enter');
            await visible('.grid-card.focused');
            await press('ArrowRight');
            const selected = movies[1];
            await visible('.grid-card.focused[data-item-id="' + selected.Id + '"]');
            await page.waitForFunction(
                (name) => document.querySelector('.luna-selection')?.textContent.includes(name),
                selected.Name
            );
            await visible('.luna-art');
            await capture('Biblioteca');
            await press('Enter');
            await visible('.layout-backdrop-left .play-btn.focused');
            await capture('Ficha');
            await press('Back');
            await visible('.grid-card.focused[data-item-id="' + selected.Id + '"]');
            await press('Enter');
            await visible('.play-btn.focused');
            await reach('.audio-btn', 'ArrowRight');
            await press('Enter');
            await visible('.modal-option-btn.focused');
            await reach('.modal-option-btn[data-index="2"]', 'ArrowDown');
            await press('Enter');
            await visible('.audio-btn.focused');
            await press('ArrowRight');
            await visible('.subtitle-btn.focused');
            await press('Enter');
            await visible('.modal-option-btn.focused');
            await reach('.modal-option-btn[data-index="3"]', 'ArrowDown');
            await press('Enter');
            await visible('.subtitle-btn.focused');
            await reach('.play-btn', 'ArrowLeft');
            await press('Enter');
            // The DTS fixture covers the negotiation only. No DTS media is supplied.
            await page.waitForFunction(() => location.hash.startsWith('#/player/'));
            await page.waitForTimeout(500);
            console.log('PlaybackInfo', selections, 'Media', requests);
            assert.ok(selections.some(([audio, subs]) => audio === 2 && subs === 3));
            assert.equal(requests[0]?.path, '/Videos/' + selected.Id + '/stream.mkv');
            assert.equal(requests[0]?.static?.toLowerCase(), 'true');
            assert.deepEqual(errors, []);
            console.log('OK: webOS navigation, focus restore, track selection, direct request');
        }
    }
} catch (error) {
    console.log('Route', new URL(page.url()).hash, selections, requests);
    await capture('Error');
    throw error;
} finally {
    await browser.close();
}
