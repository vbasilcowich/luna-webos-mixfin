// MPL-2.0. Validate the extracted Normal package against the checked-out sources.
import { existsSync, readFileSync as get, readdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import * as acorn from 'acorn';
import { splashMarkup } from './mixfin-splash.mjs';
import process from 'node:process';

const read = (file) => get(join(process.env.LUNA_ROOT, file));
const json = (file) => JSON.parse(read(file));
const manifest = json('appinfo.json');
assert.equal(manifest.id, 'io.github.vbasilcowich.luna');
assert.equal(manifest.title, 'Mixfin');
assert.equal(manifest.main, 'interface/index.html');
const entry = read(manifest.main).toString();
assert.equal(manifest.splashBackground, 'splash.png');
const banner = read(manifest.splashBackground);
assert.ok(banner.equals(get('assets/mixfin/splash.png')));
assert.equal(banner.toString('ascii', 1, 4), 'PNG');
assert.deepEqual([banner.readUInt32BE(16), banner.readUInt32BE(20)], [1920, 1080]);
assert.equal(banner[25], 2, 'The launch image must be opaque RGB');
for (const html of [entry, read('index.html').toString()]) {
    const start = html.indexOf(splashMarkup());
    assert.ok(start >= 0 && start < html.indexOf('<script'), 'Draw the loader before any script');
}
console.log('Verified webOS splash and both animated entry points');
const scripts = [...entry.matchAll(/<link rel="preload" as="script" href="([^"]+)">/g)].map((match) => match[1]);
assert.ok(scripts.includes(entry.match(/data-src="([^"]+)"/)[1]));
assert.equal(new Set(scripts).size, scripts.length);
for (const path of scripts) {
    assert.match(path, /^[.][/]assets[/][A-Za-z0-9_-]+[.]js$/);
    assert.ok(read('interface/' + path).length > 0);
}
assert.ok(
    scripts.some(
        (path) =>
            path.includes('/storage-legacy-') &&
            read('interface/' + path)
                .toString()
                .includes('com.webos.service.db')
    )
);
console.log('Verified', scripts.length, 'local startup preloads');
assert.match(read('index.html').toString(), /<title>Mixfin<\/title>/);
assert.ok(read('index.html').toString().includes('location.replace("./interface/index.html")'));
const launcher = get('integration/launch.js', 'utf8');
acorn.parse(launcher, { ecmaVersion: 5 });
assert.ok(read(manifest.main).toString().includes(launcher));
const player = read('interface/mixfin-player.js').toString();
assert.match(player, /^window[.]mixfinPlayerDocument=/);
assert.doesNotMatch(player, /mixfin-recovery|classic[.]html/);
assert.match(player, /assets\/mixfin\/shell.css/);
assert.equal(existsSync(join(process.env.LUNA_ROOT, 'classic.html')), false);
assert.match(read(manifest.main).toString(), /window[.]mixfinLoad[(][)]/);
assert.equal(read('SOURCE.txt').toString().trim().split('\n').length, 1);
for (const filename of [
    'LICENSE',
    'NOTICE.txt',
    'PRIVACY.md',
    'licenses/Dependencies.txt',
    'licenses/Moonfin-MPL-2.0.txt',
    'licenses/Jellyfin-UX-CC-BY-SA-4.0.txt'
]) {
    assert(get(filename).equals(read(filename)), filename);
}
for (const [file, original] of [
    ['resources/logo-and-text', 'wordmark'],
    ['images/settings/logo-and-text', 'wordmark'],
    ['resources/banner-dark', 'banner-480'],
    ['resources/banner-dark-small', 'banner-240'],
    ['resources/mixfin-tide', 'tide'],
    ...[36, 64, 110, 170].map((size) => ['loading/moonfin-logo-' + size, 'mark-' + size])
]) {
    assert(read('interface/' + file + '.webp').equals(get('assets/mixfin/' + original + '.webp')), file);
}
for (const file of ['wordmark.webp', 'mark-110.webp', 'tide.webp', 'shell.css']) {
    const path = 'assets/mixfin/' + file;
    assert(read(path).equals(get(path)), file);
}
const forbidden =
    /discord\.gg|buymeacoffee|github\.com\/(?:sponsors\/)?MoazSalem|moonfin\.io\/privacy|github\.com\/Moonfin-Client\/Smart-TV/i;
assert.equal(manifest.vendor, 'Mixfin');
assert.doesNotMatch(JSON.stringify(manifest), /litefin|moonfin/i);
for (const folder of ['locales', 'interface/resources']) {
    const dictionaries = readdirSync(join(process.env.LUNA_ROOT, folder), { recursive: true }).filter((name) =>
        folder === 'locales' ? name.endsWith('.json') : name.endsWith('strings.json')
    );
    assert.ok(dictionaries.length > 1);
    for (const file of dictionaries) {
        assert.doesNotMatch(
            read(join(folder, file)).toString(),
            /litefin|moonfin|мунфин|discord|donate a coffee|moazsalem/i,
            file
        );
    }
    console.log('Checked', dictionaries.length, folder, 'files');
}
const keys = json('locales/_keys.json');
for (const locale of ['es', 'en-us']) {
    const strings = json('locales/' + locale + '.json');
    assert.match(strings[keys.indexOf('ConfirmAppExitMessage')], /Mixfin/);
    assert.ok(strings[keys.indexOf('ServerPluginMissing')]);
}
console.log('OK: webOS manifest, source, notices, local artwork and localization');
// The webOS-compatible PDF.js build needs the CVE-2024-4367 mitigation at every document open.
const assets = 'interface/assets';
const readers = readdirSync(join(process.env.LUNA_ROOT, assets)).filter((file) => /^Reader-.*\.js$/.test(file));
assert.ok(readers.length, 'Expected a packaged book reader');
for (const reader of readers) {
    const source = read(join(assets, reader)).toString();
    const calls = source.match(/\.getDocument\(/g) || [];
    const safe = source.match(/\.getDocument\(\{[^{}]*\bisEvalSupported:(?:!1|false)\}\)/g) || [];
    assert.ok(calls.length && calls.length === safe.length, 'Check PDF.js isEvalSupported in ' + reader);
}
assert.ok(
    !readdirSync(process.env.LUNA_ROOT, { recursive: true }).some((name) =>
        name.split(/[\\/]/).includes('node_modules')
    ),
    'Unexpected dependency tree in IPK'
);
console.log('OK: PDF.js font evaluation disabled and no node_modules directory in the application');
for (const [folder, v] of [
    ['js', 2018],
    ['interface/assets', 5]
]) {
    const files = readdirSync(join(process.env.LUNA_ROOT, folder), { recursive: true }).filter((x) =>
        x.endsWith('.js')
    );
    assert(files.length > 0);
    for (const f of files) {
        const script = read(join(folder, f)).toString();
        assert.ok(!forbidden.test(script), f);
        acorn.parse(script, { ecmaVersion: v });
    }
    console.log('Parsed', files.length, folder, 'scripts at ES' + v);
}
