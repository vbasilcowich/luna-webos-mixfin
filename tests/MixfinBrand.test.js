import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { legalLabels, links, origins, webOSClient } from '../src/utils/Mixfin.js';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const stale =
    /litefin|moonfin|লাইটফিন|라이트핀|ライトフィン|Литефин|लाइटफिन|moazsalem|discord|buy\s*me\s*a\s*coffee|github sponsors/i;

test('Mixfin has a single webOS client, public project and separate source credits', () => {
    const app = JSON.parse(read('appinfo.json'));
    assert.equal(app.title, 'Mixfin');
    assert.equal(app.vendor, app.title);
    assert.equal(app.version, JSON.parse(read('package.json')).version);
    assert.doesNotMatch(app.appDescription, stale);
    assert.equal(webOSClient, 'Mixfin for webOS');
    for (const locale of ['es', 'es-MX', 'en-US']) {
        assert.match(origins(locale), /Mixfin.*fork.*Litefin.*visual.*Moonfin/);
        assert.doesNotMatch(JSON.stringify(legalLabels(locale)), stale);
    }
    assert.equal(links.repo, 'https://github.com/vbasilcowich/luna-webos-mixfin');
    assert.equal(links.issues, links.repo + '/issues');
    for (const page of [links.notices, links.privacy]) {
        assert.ok(page.startsWith(links.repo + '/blob/'));
        assert.match(read(page.split('/').pop()), /Mixfin/);
    }
    assert.equal(links.releases, 'https://api.github.com/repos/vbasilcowich/luna-webos-mixfin/releases');
});

test('all fallback languages use the new About keys and omit obsolete promotions', () => {
    const files = readdirSync(new URL('../src/locales/', import.meta.url)).filter((name) => name.endsWith('.json'));
    for (const file of files) {
        const text = read('src/locales/' + file);
        const strings = JSON.parse(text);
        assert.doesNotMatch(text, stale, file);
        assert.match(strings.AboutMixfin, /Mixfin/i, file);
        for (const key of ['DevelopedBy', 'SupportDonations', 'CompanionPlugins', 'AboutResourcesDesc']) {
            assert.ok(!(key in strings), file + ' ' + key);
        }
    }
});

test('fallback About has four reachable cards and only project QR assets', () => {
    const tab = read('src/pages/settings/tabs/AboutTab.js');
    assert.doesNotMatch(
        tab + read('src/pages/settings/modals/AboutModals.js') + read('src/utils/VersionChecker.js'),
        stale
    );
    const cards = [...tab.matchAll(/id="btn-about-([\w-]+)"/g)].map((match) => match[1]);
    assert.deepEqual(cards, ['device-info', 'github', 'issues', 'legal']);
    for (const [, target] of tab.matchAll(/data-nav-\w+="#([^"]+)"/g)) {
        assert.ok(tab.includes('id="' + target + '"'), target);
    }
    assert.deepEqual(readdirSync(new URL('../src/assets/qr/', import.meta.url)).sort(), [
        'qr-github.png',
        'qr-issues.png',
        'qr-notices.png',
        'qr-privacy.png'
    ]);
});
