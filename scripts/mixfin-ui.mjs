// MPL-2.0. Build from verified Git objects, never from an unpinned branch.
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
    const key = createHash('sha256').update(revision);
    for (const name of [
        'integration/moonfin.patch',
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
    cpSync('integration/moonfin', join(scratch, 'src/mixfin'), { recursive: true });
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

export function stageInterface(target, source) {
    const base = source || prepare();
    const ui = join(target, 'interface');
    const built = join(base, 'dist/webos-legacy');
    cpSync(built, ui, {
        recursive: true,
        filter: (file) => !/\/(subtitles-octopus-worker[^/]*|ass-fallback-font.ttf)$/.test(file)
    });
    cpSync(join(ui, 'icons/settings/closed_caption_outlined.webp'), join(ui, 'icons/settings/closed_caption.webp'));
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
            .replace('<body>', '<body><script src="./litefin.js"></script>')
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
