// MPL-2.0. The first HTML paint must not depend on the network or the app runtime.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { splashMarkup } from '../scripts/mixfin-splash.mjs';

test('launch artwork is self-contained and cannot intercept navigation', () => {
    const html = splashMarkup();
    assert.match(html, /id="mixfin-welcome" role="status" aria-label="Mixfin"/);
    assert.match(html, /pointer-events: none/);
    assert.match(html, /id="fins"/);
    assert.doesNotMatch(html, /<(?:script|img|image|iframe|button|a)\b|\btabindex=|@import/);
    for (const [, id] of html.matchAll(/(?:href="|url\()([^")]+)/g)) {
        assert.match(id, /^#[a-z]+$/);
        assert.ok(html.includes('id="' + id.slice(1) + '"'), id);
    }
});

test('three dots animate using CSS with a static reduced-motion option', () => {
    const html = splashMarkup();
    assert.equal(html.match(/<i>/g).length, 3);
    assert.match(html, /@keyframes mixfin-rise/);
    assert.match(html, /prefers-reduced-motion: reduce[^@]*animation: none/);
    assert.doesNotMatch(html, /@font-face|transition:|filter:/);
});

test('the native splash is an opaque 1080p PNG', () => {
    const image = readFileSync(new URL('../assets/mixfin/splash.png', import.meta.url));
    assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1920, 1080]);
    assert.equal(image[25], 2);
});
