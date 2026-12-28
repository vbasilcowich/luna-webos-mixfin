// MPL-2.0. Build from verified Git objects, never from an unpinned branch.
import process from 'node:process';
import { splashMarkup } from './mixfin-splash.mjs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
    renameSync,
    cpSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    readdirSync,
    writeFileSync
} from 'node:fs';
import { join, resolve } from 'node:path';

export const revision = 'a678aa24e5939cba70d5d9571fe0dee322d38838';
const repo = 'https://github.com/Moonfin-Client/Smart-TV';
const cache = resolve('.build/moonfin.git');
const read = (file) => readFileSync(file, 'utf8');
const run = (cwd, cmd, args) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });

export function prepare() {
    const version = JSON.parse(read('appinfo.json')).version;
    const key = createHash('sha256').update(revision).update(version);
    for (const name of [
        'scripts/mixfin-ui.mjs',
        'src/utils/Mixfin.js',
        'integration/branding.patch',
        'integration/startup.patch',
        'integration/launch-performance.patch',
        'integration/home-down.patch',
        'integration/setup-defaults.patch',
        'integration/moonfin/homeDown.js',
        'integration/moonfin/startupReads.js',
        'integration/moonfin/firstScreen.js',
        'integration/moonfin/renderer.js',
        'integration/moonfin.patch',
        'integration/identity.patch',
        'integration/details.patch',
        'integration/persistence.patch',
        'integration/moonfin/discoveryCache.js',
        'integration/moonfin/persistence.js',
        'integration/moonfin/themes.js',
        'integration/moonfin/Player.jsx',
        'integration/moonfin/request.mjs'
    ]) {
        key.update(read(name));
    }
    const build = resolve('.build/ui-' + key.digest('hex').slice(0, 20));
    if (existsSync(join(build, 'complete')) && existsSync(join(build, 'dist/webos-legacy/index.html'))) return build;
    mkdirSync(cache, { recursive: true });
    const checkout = process.env.MIXFIN_SOURCE || cache;
    if (!process.env.MIXFIN_SOURCE) {
        if (!existsSync(join(cache, 'HEAD'))) run(cache, 'git', ['init', '--bare', '--quiet']);
        try {
            execFileSync('git', ['cat-file', '-e', revision + '^{commit}'], { cwd: cache, stdio: 'ignore' });
        } catch {
            run(cache, 'git', ['fetch', '--depth=1', '--no-tags', repo + '.git', revision]);
        }
    }
    const scratch = mkdtempSync(resolve('.build/source-'));
    const archive = join(scratch, 'moonfin.tar');
    run(checkout, 'git', [
        'archive',
        '-o',
        archive,
        revision,
        'src',
        'scripts',
        'public',
        'LICENSE',
        'README.md',
        'package.json',
        'package-lock.json',
        'index.html',
        'vite.config.js'
    ]);
    run(scratch, 'tar', ['-xf', archive]);
    // Do not let git apply discover the enclosing Mixfin working tree.
    run(scratch, 'git', ['init', '--quiet']);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/moonfin.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/identity.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/details.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/persistence.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/branding.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/startup.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/launch-performance.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/home-down.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/setup-defaults.patch')]);
    cpSync('integration/moonfin', join(scratch, 'src/mixfin'), { recursive: true });
    cpSync('src/utils/Mixfin.js', join(scratch, 'src/mixfin/Mixfin.js'));
    localizeInterface(join(scratch, 'public/resources'));
    const vite = join(scratch, 'vite.config.js');
    const config = read(vite);
    if (!config.includes('  define: {')) throw new Error('Missing Vite definitions');
    writeFileSync(
        vite,
        config.replace(
            '  define: {',
            '  define: {\n    MIXFIN_VERSION: ' + JSON.stringify(JSON.stringify(version)) + ','
        )
    );
    const npm = (args) =>
        process.env.npm_execpath
            ? run(scratch, process.execPath, [process.env.npm_execpath, ...args])
            : run(scratch, 'npm', args);
    npm(['ci', '--no-audit', '--no-fund']);
    // Vite, diagnostics, updates and the Jellyfin client read the staged package version.
    const pkg = join(scratch, 'package.json');
    writeFileSync(pkg, JSON.stringify({ ...JSON.parse(read(pkg)), name: 'mixfin', version }, null, 2));
    npm(['run', 'build:webos']);
    writeFileSync(join(scratch, 'complete'), revision);
    renameSync(scratch, build);
    return build;
}

function notices(base, target) {
    const lock = JSON.parse(read(join(base, 'package-lock.json')));
    const parts = [
        'Moonfin Smart TV · ' + repo + '/tree/' + revision,
        'Modified for Mixfin. See NOTICE.txt, licenses/Moonfin-MPL-2.0.txt and the integration directory.',
        'Fonts and readers include separate license files in interface/fonts and interface/reader.'
    ];
    for (const [dir, entry] of Object.entries(lock.packages)) {
        if (!dir || entry.dev || !existsSync(join(base, dir))) continue;
        const names = readdirSync(join(base, dir)).filter((n) => /^(license|licence|notice|copying)([.-]|$)/i.test(n));
        parts.push(dir + ' ' + entry.version + ' · ' + entry.license);
        for (const name of names) parts.push(read(join(base, dir, name)));
    }
    writeFileSync(join(target, 'licenses/Moonfin-components.txt'), parts.join('\n\n'));
}

// Reuse existing texture slots so loaders, screen savers and profile settings keep their IDs.
function stageBrand(target, ui) {
    const artwork = (name, dest) => cpSync('assets/mixfin/' + name + '.webp', dest);
    for (const size of [36, 64, 110, 170]) {
        artwork('mark-' + size, join(ui, 'loading/moonfin-logo-' + size + '.webp'));
    }
    for (const folder of ['resources', 'images/settings']) artwork('wordmark', join(ui, folder, 'logo-and-text.webp'));
    artwork('banner-480', join(ui, 'resources/banner-dark.webp'));
    artwork('banner-240', join(ui, 'resources/banner-dark-small.webp'));
    artwork('tide', join(ui, 'resources/mixfin-tide.webp'));

    const fallback = join(target, 'index.html');
    writeFileSync(
        fallback,
        read(fallback).replace('</head>', '<link rel="stylesheet" href="assets/mixfin/shell.css"></head>')
    );
}

// The interface uses English text as translation keys. Match the labels in branding.patch.
// Only touch the bundled dictionaries. Server content and stored setting IDs are opaque.
function localizeInterface(resources) {
    const removed = new Set(['Join Discord', 'Chat with the community', 'Support Moonfin', 'Donate a coffee to the developer']);
    for (const locale of ['', ...readdirSync(resources)]) {
        const path = join(resources, locale, 'strings.json');
        if (!existsSync(path)) continue;
        const dictionary = {};
        for (const [key, value] of Object.entries(JSON.parse(read(path)))) {
            if (removed.has(key) || key === 'Moonfin') continue;
            const plugin = /Moonfin plugin|via Moonfin|Moonfin connection|Connecting to Moonfin|Moonfin User/i.test(key);
            const adapt = (text) => {
                if (typeof text !== 'string') return text;
                // Serbian dictionaries also use inflected Cyrillic spellings.
                return text.replace(/мунфин(?:ове|а)?(?: \(Moonfin\))?|moonfin/gi, plugin ? 'Moonbase' : 'Mixfin');
            };
            dictionary[adapt(key)] = adapt(value);
        }
        writeFileSync(path, JSON.stringify(dictionary));
    }
}

export function stageInterface(target, source) {
    const base = source || prepare();
    const ui = join(target, 'interface');
    const built = join(base, 'dist/webos-legacy');
    cpSync(built, ui, {
        recursive: true,
        filter: (file) => !/\/(subtitles-octopus-worker[^/]*|ass-fallback-font.ttf)$/.test(file)
    });
    cpSync(join(ui, 'icons/settings/closed_caption_outlined.webp'), join(ui, 'icons/settings/closed_caption.webp'));
    stageBrand(target, ui);
    const welcome = splashMarkup();
    const root = join(target, 'index.html');
    const html = read(root).replace('<head>', '<head><base href="../">');
    // Launchers that open the package root must land on the same UI as appinfo.main.
    // Keep the frame markup independent of both top-level entry points.
    writeFileSync(
        root,
        '<!doctype html><meta charset="utf-8"><title>Mixfin</title>' +
            '<body style="margin:0;background:#050a20">' + welcome +
            '<script>location.replace("./interface/index.html")</script></body>'
    );
    // Keep all markup static. Only the single-use in-memory frame callback supplies the session.
    writeFileSync(
        join(ui, 'mixfin-player.js'),
        'window.mixfinPlayerDocument=' + JSON.stringify(html) + ';\n'
    );
    const entry = join(ui, 'index.html');
    const loader = "System.import(document.getElementById('vite-legacy-entry').getAttribute('data-src'))";
    const page = read(entry);
    if (!page.includes(loader)) throw new Error('Missing webOS entry script');
    // Older SystemJS loads the entry and runtime in sequence after the polyfills.
    // Let the browser fetch the same local files while it parses the launcher.
    const entryScript = page.match(/data-src="([.][/][^"]+[.]js)"/)?.[1];
    if (!entryScript) throw new Error('Missing webOS entry URL');
    const assets = join(ui, 'assets');
    const critical = readdirSync(assets).filter(
        (file) =>
            /^(rolldown-runtime|LS2Request)-legacy-.*[.]js$/.test(file) ||
            (/^storage-legacy-.*[.]js$/.test(file) && read(join(assets, file)).includes('com.webos.service.db'))
    );
    const hints = [entryScript, ...critical.map((file) => './assets/' + file)]
        .map((url) => '<link rel="preload" as="script" href="' + url + '">')
        .join('');
    writeFileSync(
        entry,
        page.replace(loader, 'window.mixfinLoad()')
            .replace('</head>', hints + '</head>')
            .replace(/ crossorigin/g, '')
            .replace(
                '<body>',
                '<body>' + welcome + '<script>' + read('integration/launch.js') + '</script>' +
                    '<script src="./mixfin-player.js" onerror="window.mixfinStartupFailed()"></script>'
            )
    );
    const manifest = join(target, 'appinfo.json');
    const app = JSON.parse(read(manifest));
    cpSync('assets/mixfin/splash.png', join(target, 'splash.png'));
    app.splashBackground = 'splash.png';
    app.main = 'interface/index.html';
    app.title = 'Mixfin';
    writeFileSync(manifest, JSON.stringify(app, null, 4));
    mkdirSync(join(target, 'licenses'), { recursive: true });
    notices(base, target);
}
if (process.argv[1] === resolve('scripts/mixfin-ui.mjs')) {
    if (process.argv.includes('--prepare')) console.log('Prepared', prepare());
    else stageInterface('dist/normal');
}
