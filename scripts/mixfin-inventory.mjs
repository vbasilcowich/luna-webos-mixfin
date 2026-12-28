// MPL-2.0. Compare declarations, not lines of code or assumed screen similarity.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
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
assert.equal((await load('src/ui/components/account/keyboardStyles.js')).getKeyboardStyleOptions().length, 4);
for (const file of [
    'src/pages/Settings/settingsOptions.js',
    'src/theme/builtinThemes.js',
    'src/ui/components/account/keyboardStyles.js',
    'src/pages/Details/Details.jsx',
    'src/pages/Home.jsx',
    'src/pages/Library/Library.jsx',
    'src/pages/Settings/Settings.jsx',
    'src/utils/homeRowTypes.js',
    'src/ui/components/settings/LivePreview.jsx',
    'src/pages/Shell/SetupWizard.jsx'
]) {
    assert.ok(built(file) === source(file), file);
}
assert.ok(!built('src/routes.js').includes('/pages/Player/Player.jsx'));
assert.ok(built('src/routes.js').includes('./mixfin/Player.jsx'));
console.log('Verified declarations and key component sources at', revision);
