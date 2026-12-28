// MPL-2.0. Build from verified Git objects, never from an unpinned branch.
import process from 'node:process';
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
        'PRIVACY_POLICY.md',
        'README.md',
        'package.json',
        'package-lock.json',
        'index.html',
        'vite.config.js'
    ]);
    run(scratch, 'tar', ['-xf', archive]);
    // Do not let git apply discover the enclosing Litefin working tree.
    run(scratch, 'git', ['init', '--quiet']);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/moonfin.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/identity.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/details.patch')]);
    run(scratch, 'git', ['apply', '--whitespace=nowarn', resolve('integration/persistence.patch')]);
    cpSync('integration/moonfin', join(scratch, 'src/mixfin'), { recursive: true });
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
    cpSync(join(base, 'PRIVACY_POLICY.md'), join(target, 'licenses/Moonfin-privacy.md'));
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

    // The local fallback and player preferences use Litefin's HTML skin and indexed translations.
    const fallback = join(target, 'index.html');
    writeFileSync(
        fallback,
        read(fallback)
            .replace('</head>', '<link rel="stylesheet" href="assets/mixfin/shell.css"></head>')
            .replace('<title>Litefin</title>', '<title>Mixfin</title>')
            .replace('Litefin - Native Jellyfin Client for Samsung Tizen TVs', 'Mixfin for LG webOS')
    );
    const locales = join(target, 'locales');
    const keys = JSON.parse(read(join(locales, '_keys.json')));
    const positions = [
        'ConfirmAppExitMessage',
        'ExitGame',
        'LabelLogoSettings',
        'SidebarLogoColor',
        'SidebarLogoColorDescription',
        'SidebarBackButtonDescription',
        'SeerrUseAppLanguageDescription'
    ].map((k) => keys.indexOf(k));
    for (const name of readdirSync(locales)) {
        if (!name.endsWith('.json') || name.startsWith('_')) continue;
        const path = join(locales, name);
        const strings = JSON.parse(read(path));
        for (const i of positions) {
            if (typeof strings[i] === 'string') strings[i] = strings[i].replace(/Litefin/gi, 'Mixfin');
        }
        writeFileSync(path, JSON.stringify(strings));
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
    const html = read(join(target, 'index.html')).replace('<head>', '<head><base href="../">');
    // Keep all markup static. Only the single-use in-memory frame callback supplies the session.
    writeFileSync(
        join(ui, 'litefin.js'),
        'window.mixfinPlayerDocument=' + JSON.stringify(html) + ';\n' + read('integration/launch.js')
    );
    const entry = join(ui, 'index.html');
    writeFileSync(
        entry,
        read(entry)
            .replace(/ crossorigin/g, '')
            .replace(
                '<body>',
                '<body><script src="./litefin.js"></script>' +
                    '<div id="mixfin-welcome" aria-hidden="true" style="position:fixed;inset:0;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1;' +
                    'background:url(./resources/logo-and-text.webp) center/26% auto no-repeat,url(./resources/mixfin-tide.webp) center/cover #081328"></div>'
            )
    );
    const manifest = join(target, 'appinfo.json');
    const app = JSON.parse(read(manifest));
    app.main = 'interface/index.html';
    app.title = 'Mixfin';
    app.appDescription = 'Jellyfin for LG webOS · Moonfin UI and Litefin player';
    writeFileSync(manifest, JSON.stringify(app, null, 4));
    mkdirSync(join(target, 'licenses'), { recursive: true });
    notices(base, target);
}
if (process.argv[1] === resolve('scripts/mixfin-ui.mjs')) {
    if (process.argv.includes('--prepare')) console.log('Prepared', prepare());
    else stageInterface('dist/normal');
}
