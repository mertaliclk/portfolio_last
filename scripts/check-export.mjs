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
const targets = new Set(['/resume.pdf', '/sw.js', '/vision/vision_wasm_internal.wasm']);
for (const { src } of JSON.parse(readFileSync('public/site.webmanifest', 'utf8')).icons) targets.add(src);
// Scripts request drawings and 3D models at run time, so no page links to them.
const sources = ['src/lib', 'src/components', 'src/data', 'src/app'].flatMap((folder) =>
  readdirSync(folder)
    .filter((name) => /\.(tsx?|css)$/.test(name))
    .map((name) => readFileSync(join(folder, name), 'utf8')),
);
for (const source of sources) {
  for (const [, path] of source.matchAll(/'(\/(?:art|vision)\/[\w-]+\.\w+)'/g)) targets.add(path);
  for (const [, name] of source.matchAll(/load(?:Model|Gltf)\('([\w-]+)'/g)) {
    targets.add('/models/' + name + '.glb');
  }
}
assert([...targets].some((path) => path.endsWith('.glb')), 'No 3D models found in src/lib');
for (const [route, html] of pages) {
  const page = new URL(route === '/' ? '/' : route + '/', site);
  assert.match(html, /<h1[ >]/, 'Missing title on ' + route);
  // Chats and social networks fetch these.
  for (const [, path] of html.matchAll(/(?:og|twitter):image" content="https:\/\/mertaliclk\.com\.tr(\/[^"]+)"/g)) targets.add(path);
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
