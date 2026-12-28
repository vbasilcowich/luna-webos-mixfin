// MPL-2.0. Use the same vector sources for the webOS PNG and the first HTML frame.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';

const read = (file) => readFileSync(file, 'utf8').trim();

function inlineLogo(svg, path, source) {
    // Preserve the viewBox and position the original drawing in its image rectangle.
    const tag = '<image xlink:href="' + path + '" ';
    const start = svg.indexOf(tag);
    const end = svg.indexOf('/>', start);
    if (start < 0 || end < 0) throw new Error('Missing artwork reference ' + path);
    const attrs = svg.slice(start + tag.length, end);
    const drawing = source.replace(/<svg [^>]*viewBox="([^"]+)"[^>]*>/, '<svg ' + attrs + ' viewBox="$1">');
    return svg.slice(0, start) + drawing + svg.slice(end + 2);
}

function artwork() {
    const logo = inlineLogo(read('assets/mixfin/wordmark.svg'), '../luna.svg', read('assets/luna.svg'));
    return inlineLogo(read('assets/mixfin/splash.svg'), 'wordmark.svg', logo);
}

export function splashMarkup() {
    // No requests for scripts, fonts or images are needed to display the logo.
    return (
        '<style>' + read('integration/splash.css') + '</style>' +
        '<div id="mixfin-welcome" role="status" aria-label="Mixfin">' +
        artwork() +
        '<div class="mixfin-pulse" aria-hidden="true"><i></i><i></i><i></i></div></div>'
    );
}

// Pipe to Inkscape during artwork export. The native splash is static by design.
if (process.argv[1] === resolve('scripts/mixfin-splash.mjs')) process.stdout.write(artwork());
