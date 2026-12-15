import { strict as assert } from 'node:assert';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const output = 'out';
const site = new URL('https://mertaliclk.com.tr');
const pages = new Map();

function collect(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = join(folder, entry.name);
    if (entry.isDirectory()) collect(file);
    else if (entry.name === 'index.html') {
      const route = '/' + relative(output, folder).replaceAll('\\', '/');
      pages.set(route, readFileSync(file, 'utf8'));
    }
  }
}

collect(output);
for (const route of ['/', '/projects', '/blog']) assert(pages.has(route), 'Missing ' + route);
const targets = new Set(['/art/day.webp', '/art/night.webp', '/art/projects.webp', '/resume.pdf']);
for (const [route, html] of pages) {
  const page = new URL(route === '/' ? '/' : route + '/', site);
  assert.match(html, /<h1[ >]/, 'Missing title on ' + route);
  for (const [, href] of html.matchAll(/<(?:a|img|link|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const target = new URL(href, page);
    if (target.origin !== site.origin) continue;
    const pathname = decodeURIComponent(target.pathname);
    const document = pages.get(pathname.replace(/\/$/, '') || '/');
    if (document === undefined) targets.add(pathname);
    else if (target.hash) {
      const id = decodeURIComponent(target.hash.slice(1));
      assert(document.includes('id="' + id + '"'), 'Missing anchor ' + href + ' on ' + route);
    }
  }
}
for (const path of targets) {
  const file = statSync(join(output, path), { throwIfNoEntry: false });
  assert(file?.isFile() && file.size > 0, 'Missing static file ' + path);
}
console.log('Checked ' + pages.size + ' routes and ' + targets.size + ' files.');
