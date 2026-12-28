import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('webOS package includes project, dependency, worker and font notices', () => {
    const build = read('gulpfile.mjs');
    for (const file of [
        'LICENSE',
        'NOTICE.txt',
        'SOURCE.txt',
        'licenses/README.md',
        'licenses/Moonfin-MPL-2.0.txt',
        'licenses/Dependencies.txt',
        'licenses/Octopus.txt',
        'licenses/Fonts.txt'
    ]) {
        assert.ok(build.includes("'" + file + "'"), file);
    }
    assert.equal(read('LICENSE'), read('licenses/Moonfin-MPL-2.0.txt'));
    assert.equal(JSON.parse(read('package.json')).license, 'MPL-2.0');
    assert.match(read('licenses/Octopus.txt'), /GNU LESSER GENERAL PUBLIC LICENSE/);
});

test('recorded notices cover the webOS runtime dependencies and font assets', () => {
    const licenses = read('licenses/Dependencies.txt');
    const lock = JSON.parse(read('package-lock.json')).packages;
    const runtime = Object.keys(lock[''].dependencies).filter((pkg) => pkg !== 'movi-player');
    for (const pkg of [...runtime, 'core-js', 'webostvjs', 'balanced-match', 'get-css-data']) {
        const version = lock['node_modules/' + pkg].version;
        assert.ok(licenses.includes(pkg + ' ' + version + '\n'), pkg);
    }
    const fonts = readdirSync(new URL('../src/assets/fonts/', import.meta.url));
    for (const font of fonts.filter((file) => file.endsWith('.woff2'))) {
        assert.ok(read('licenses/Fonts.txt').includes(font), font);
    }
    for (const ref of read('src/styles/fonts.css').matchAll(/fonts\/([^/']+\.woff2)/g)) {
        assert.ok(fonts.includes(ref[1]), ref[1]);
    }
});
