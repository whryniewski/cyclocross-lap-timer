#!/usr/bin/env node
'use strict';

/**
 * Inlines index.html's stylesheet and scripts into one self-contained HTML file
 * (dist/cyclocross-lap-timer.html) that can be copied to a phone and opened offline.
 * No dependencies: `node scripts/build-single-file.js`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'dist', 'cyclocross-lap-timer.html');

function read(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

/** Makes script text safe to embed: no source-map reference, no early `</script>`. */
function toInlineScript(source) {
  return source
    .replace(/\/\/# sourceMappingURL=.*$/gm, '')
    .replace(/<\/script/gi, '<\\/script');
}

const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (match, href) => `<style>\n${read(href)}\n</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (match, src) => `<script>\n${toInlineScript(read(src))}\n</script>`);

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, html);
console.log(`Wrote ${path.relative(ROOT, OUTPUT)} (${Math.round(html.length / 1024)} KB)`);
