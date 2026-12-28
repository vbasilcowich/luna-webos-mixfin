// MPL-2.0. Compare declarations, not lines of code or assumed screen similarity.
import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { registerHooks } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { revision, prepare } from './mixfin-ui.mjs';

const root = resolve(process.argv[2] || prepare());
const load = (name) => import(pathToFileURL(join(root, name)).href);
const source = (path) =>
    execFileSync('git', ['-C', process.env.MIXFIN_SOURCE || '.build/moonfin.git', 'show', revision + ':' + path], {
        encoding: 'utf8'
    });
const built = (path) => readFileSync(join(root, path), 'utf8');
const schema = 'src/pages/Settings/settingsSchema.js';
const { stubUnloadable } = await load('scripts/stubUnloadable.mjs');
stubUnloadable();
globalThis.window = { innerWidth: 1920, innerHeight: 1080 };
const ref = pathToFileURL(join(root, 'src/pages/Settings/Reference.js')).href;
registerHooks({
    resolve(spec, ctx, next) {
        return spec === ref ? { url: ref, shortCircuit: true } : next(spec, ctx);
    },
    load(url, ctx, next) {
        return url === ref ? { format: 'module', source: source(schema), shortCircuit: true } : next(url, ctx);
    }
});
const baseline = (await import(ref)).SETTINGS_SCHEMA;
const integrated = (await load(schema)).SETTINGS_SCHEMA;
// Exercise the actual staged menu, including what its QR dialogs would open.
const { links, origins } = await load('src/mixfin/Mixfin.js');
const about = integrated.find((c) => c.id === 'about').subcategories.find((s) => s.id === 'about').rows;
const row = (id) => about.find((r) => r.id === id);
globalThis.MIXFIN_VERSION = JSON.parse(built('package.json')).version;
assert.equal(row('appVersion').value(), JSON.parse(readFileSync('appinfo.json')).version);
assert.equal(row('mixfinOrigins').text(), origins('en-US'));
assert.equal(row('joinDiscord'), undefined);
assert.equal(row('supportMoonfin'), undefined);
for (const [id, url] of Object.entries({
    sourceCode: links.repo, reportIssue: links.issues, licenses: links.notices, privacyPolicy: links.privacy
})) {
    let result;
    row(id).action({ actions: { openQrLink: (...args) => { result = args; } } });
    assert.deepEqual(result, [row(id).label(), url, 'setting-' + id]);
    assert.doesNotMatch(row(id).desc(), /moonfin|litefin/i);
}
const pages = (code) =>
    [...code.matchAll(/\{ path: '([^']+)', component: (\w+)/g)]
        .filter((match) => match[2] !== 'Player')
        .map((match) => match[1] + ' ' + match[2]);
const rows = (items, category) =>
    items
        .find((c) => c.id === category)
        .subcategories.flatMap((s) =>
            s.rows
                .filter((r) => ['option', 'toggle', 'slider', 'custom', 'nav'].includes(r.kind))
                .map((r) => [s.id, r.kind, r.key || r.id || r.render].join('/'))
        );
function compare(label, original, actual) {
    const pool = actual.slice();
    const missing = original.filter((id) => {
        const i = pool.indexOf(id);
        if (i < 0) return true;
        pool.splice(i, 1);
        return false;
    });
    const retained = original.length - missing.length;
    console.log(label, retained + '/' + original.length, missing.join(', '));
    return { retained, total: original.length };
}
const routes = compare('Non-player routes', pages(source('src/routes.js')), pages(built('src/routes.js')));
assert.equal(routes.retained, routes.total);
let controls = 0;
let kept = 0;
for (const name of ['general', 'appearance', 'account', 'integrations', 'about', 'storage', 'kidsMode']) {
    const { retained, total } = compare(name, rows(baseline, name), rows(integrated, name));
    if (name === 'appearance' || name === 'general') assert.equal(retained, total);
    controls += total;
    kept += retained;
}
console.log('Non-player settings', kept + '/' + controls);
assert.ok(kept / controls >= 0.95);
const options = await load('src/pages/Settings/settingsOptions.js');
const lists = {
    DetailScreenStyle: 10,
    FeaturedBarStyle: 6,
    LibraryStyle: 3,
    TopNavbarStyle: 3,
    SidebarStyle: 3,
    BookLibraryStyle: 3,
    MusicLibraryStyle: 3
};
for (const [option, count] of Object.entries(lists)) {
    const list = options['get' + option + 'Options']()
        .map((o) => o.value)
        .filter((v) => v !== 'off');
    console.log(option, list.join(', '));
    assert.equal(new Set(list).size, count);
}
const themes = (await load('src/theme/builtinThemes.js')).default;
assert.equal(Object.keys(themes).length, 4);
const { getAvailableThemeList, builtInFocusColor } = await load('src/theme/themeRegistry.js');
const list = getAvailableThemeList();
assert.deepEqual(
    list.map((t) => t.id),
    ['mixfin', 'mixfin_laguna', 'mixfin_cobre', 'moonfin', 'neon_pulse', 'glass', '8bit_hero']
);
for (const theme of list.slice(0, 3)) {
    assert.equal(builtInFocusColor(theme.id), '#' + theme.borders.focusBorder.color.slice(3).toLowerCase());
}
console.log('Installed themes', list.map((t) => t.displayName).join(', '));
assert.equal((await load('src/ui/components/account/keyboardStyles.js')).getKeyboardStyleOptions().length, 4);
for (const file of [
    'src/pages/Settings/settingsOptions.js',
    'src/theme/builtinThemes.js',
    'src/ui/components/account/keyboardStyles.js',
    'src/pages/Library/Library.jsx',
    'src/utils/setupWizardGate.js',
    'src/utils/homeRowTypes.js',
    'src/ui/components/settings/LivePreview.jsx',
    'src/ui/components/account/setupSteps.js'
]) {
    const expected = source(file)
        .replace('"displayName": "Moonfin"', '"displayName": "Midnight"')
        .replaceAll("$L('Moonfin')", "$L('Classic')")
        .replaceAll("$L('Moonfin ", "$L('Mixfin ");
    assert.equal(built(file), expected, file);
}
// Check every line of Home against the pinned source plus the cache lookup
// and the explicit one-press navigation patch. Keep the layouts unchanged.
const home = 'src/pages/Home.jsx';
const expectedHome = source(home)
    .replace(
        '    if (!cache.hasDynamicRowConfig(st)) {',
        `    // A miss still answers which sections were empty. Share one read only within
    // this load, so a new profile or a refresh always gets its own request.
    const { serverUrl, userId } = owner()
    let pendingRows
    const readStoredRows = () => pendingRows || (pendingRows = cache.loadBrowseCache(serverUrl, userId))
    if (!cache.hasDynamicRowConfig(st)) {`
    )
    .replace(
        `      const { serverUrl, userId } = owner()
      const stored = isSiloServer(serverUrl) ? null : await cache.loadBrowseCache(serverUrl, userId)`,
        '      const stored = isSiloServer(serverUrl) ? null : await readStoredRows()'
    )
    .replace('cache.loadBrowseCache(owner().serverUrl, owner().userId)', 'readStoredRows()');
const scratch = mkdtempSync(join(tmpdir(), 'mixfin-home-'));
try {
    mkdirSync(join(scratch, 'src/pages'), { recursive: true });
    writeFileSync(join(scratch, home), expectedHome);
    execFileSync('git', ['apply', '--no-index', resolve('integration/home-down.patch')], { cwd: scratch });
    assert.equal(built(home), readFileSync(join(scratch, home), 'utf8'), home);
    assert.equal(built('src/mixfin/homeDown.js'), readFileSync('integration/moonfin/homeDown.js', 'utf8'));
} finally {
    rmSync(scratch, { recursive: true, force: true });
}
// The detail page only passes the media type to the section visibility filter.
const details = 'src/pages/Details/Details.jsx';
assert.equal(
    built(details),
    source(details).replace(
        'const shown = sectionVisibility(s.hiddenDetailSectionsTv)',
        'const shown = sectionVisibility(s.hiddenDetailSectionsTv, t)'
    )
);
// Allow the brand label, decorative mark and its inset in the progress bar.
const wizard = 'src/pages/Shell/SetupWizard.jsx';
assert.equal(
    built(wizard)
        .replace('178 + n * 80', '96 + n * 80')
        .replace('178 + i * 80', '96 + i * 80')
        .replace('        <view x={90} y={54} width={70} height={70} src="loading/moonfin-logo-110.webp" />\n', ''),
    source(wizard).replace('unlocks more of Moonfin', 'unlocks more of Mixfin')
);
assert.ok(!built('src/routes.js').includes('/pages/Player/Player.jsx'));
assert.ok(built('src/routes.js').includes('./mixfin/Player.jsx'));
console.log('Verified declarations and key component sources at', revision);
