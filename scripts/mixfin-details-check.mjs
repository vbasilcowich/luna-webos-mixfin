// MPL-2.0. Exercise the same patched UI modules that ship in the webOS package.
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { prepare } from './mixfin-ui.mjs';

const root = resolve(process.argv[2] || prepare());
const load = (name) => import(pathToFileURL(join(root, 'src', name)).href);
const { stubUnloadable } = await load('../scripts/stubUnloadable.mjs');
stubUnloadable();
globalThis.window = { innerWidth: 1920, innerHeight: 1080 };
const { sectionVisibility } = await load('utils/detailSectionLayout.js');
const { tabsFor } = await load('pages/Details/modern/tabs.js');
const { spotlightCardsFor } = await load('pages/Details/spotlight/cards.js');
const { rowStops } = await load('pages/Details/stage/stops.js');
const { detailScene } = await load('ui/components/previews/detailLayout.js');
const { previewPalette } = await load('ui/components/previews/palette.js');

const Chapters = Object.freeze([
    { Name: 'Opening', StartPositionTicks: 0 },
    { Name: 'End', StartPositionTicks: 50000000 }
]);
const hidden = Object.freeze(['reviews']);
function detail(Type, stored = hidden) {
    const showsSection = sectionVisibility(stored, Type);
    return {
        item: Object.freeze({ Id: 'sample', Type, Chapters }),
        showsSection,
        chapters: showsSection('chapters') ? Chapters : undefined,
        settings: {},
        seerr: {},
        collectionSections: [],
        extras: [],
        similar: [],
        reviews: [],
        cast: [],
        crew: [],
        seasons: [{ Id: 's1' }],
        episodes: [{ Id: 'e1' }],
        seriesEpisodes: [{ Id: 'e1' }]
    };
}
const tabs = (d) => tabsFor(d).map((tab) => tab.id);
const movie = detail('Movie');
assert.equal(movie.showsSection('chapters'), false);
assert.equal(movie.showsSection('extras'), true);
assert.equal(movie.showsSection('reviews'), false);
assert.deepEqual(tabs(movie), []);
assert.deepEqual(spotlightCardsFor(movie), []);
assert.deepEqual(rowStops(movie), []);
const withExtras = { ...movie, extras: [{ Id: 'bonus', Type: 'Video', Name: 'Bonus' }] };
assert.deepEqual(tabs(withExtras), ['extras']);
const [card] = spotlightCardsFor(withExtras);
assert.equal(card.title, 'Extras');
assert.ok(card.sections.length && card.sections.every((section) => section.kind !== 'chapters'));
assert.deepEqual(
    rowStops(withExtras).map((row) => row.block),
    ['extras']
);
assert.deepEqual(tabs(detail('Series')), ['seasons', 'seriesEpisodes', 'chapters']);
assert.deepEqual(tabs(detail('Season')), ['episodes', 'chapters']);
assert.deepEqual(tabs(detail('Episode')), ['episodes', 'chapters']);
assert.deepEqual(tabs(detail('Episode', ['chapters'])), ['episodes']);
assert.deepEqual(
    rowStops(detail('Episode')).map((row) => row.block),
    ['chapters']
);
assert.equal(detail('AudioBook').showsSection('chapters'), true);
assert.equal(sectionVisibility(hidden)('chapters'), true);
assert.equal(movie.item.Chapters, Chapters);
assert.deepEqual(hidden, ['reviews']);

const preview = (type, variant) => {
    const item = { type, title: 'Sample', genres: [], overview: '', year: 2020, runtimeMinutes: 90 };
    const scene = detailScene({
        s: {},
        t: previewPalette({}),
        item,
        items: Array(5).fill(item),
        variant,
        logoDim: { w: 400, h: 100 },
        ratingsH: 25,
        strip: [],
        premiereScrim: '',
        quickLookSurface: '#0e1016ff'
    });
    return scene.texts.map((text) => text.text).join(' ');
};
for (let i = 1; i <= 10; i++) assert.doesNotMatch(preview('Movie', 'v' + i), /chapter/i);
assert.match(preview('Movie', 'v3'), /Extras/);
assert.match(preview('Episode', 'v2'), /Chapters/);
console.log('OK: movie details, extras, series, episodes, preferences and ten layout previews');
