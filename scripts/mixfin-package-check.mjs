// MPL-2.0. Validate the extracted Normal package against the checked-out sources.
import { readFileSync as get, readdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import * as acorn from 'acorn';
import process from 'node:process';

const read = (file) => get(join(process.env.LUNA_ROOT, file));
const json = (file) => JSON.parse(read(file));
const manifest = json('appinfo.json');
assert.equal(manifest.id, 'io.github.vbasilcowich.luna');
assert.equal(manifest.title, 'Mixfin');
assert.equal(manifest.main, 'interface/index.html');
assert.match(read(manifest.main).toString(), /mixfin-welcome/);
assert.match(read('index.html').toString(), /<title>Mixfin<\/title>/);
assert.match(read('index.html').toString(), /assets\/mixfin\/shell.css/);
assert.equal(read('SOURCE.txt').toString().trim().split('\n').length, 1);
for (const filename of [
    'LICENSE',
    'NOTICE.txt',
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
const keys = json('locales/_keys.json');
for (const locale of ['es', 'en-us']) {
    const strings = json('locales/' + locale + '.json');
    assert.match(strings[keys.indexOf('ConfirmAppExitMessage')], /Mixfin/);
    assert.match(strings[keys.indexOf('LitefinPluginMissing')], /Litefin/);
}
console.log('OK: webOS manifest, source, notices, local artwork and localization');
for (const [folder, v] of [
    ['js', 2018],
    ['interface/assets', 5]
]) {
    const files = readdirSync(join(process.env.LUNA_ROOT, folder), { recursive: true }).filter((x) =>
        x.endsWith('.js')
    );
    assert(files.length > 0);
    for (const f of files) acorn.parse(read(join(folder, f)).toString(), { ecmaVersion: v });
    console.log('Parsed', files.length, folder, 'scripts at ES' + v);
}
