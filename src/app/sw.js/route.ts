export const dynamic = 'force-static';

// Each build gets its own store, so a release replaces everything the last one kept.
const store = 'mac-' + Date.now().toString(36);

const worker = `const store = '${store}';

async function keep(key, answer) {
  if (answer.ok && answer.type === 'basic') await (await caches.open(store)).put(key, answer.clone());
  return answer;
}

// A page with the scripts, styles, fonts and drawings that its markup names.
async function pack(path) {
  const page = await fetch(path, { cache: 'reload' });
  const parts = (await page.clone().text()).match(/\\/(?:_next\\/static|art|covers)\\/[\\w.~\\/-]+\\.(?:js|css|woff2|webp)/g) ?? [];
  await keep(path, page);
  await Promise.all([...new Set(parts)].map(async (part) => keep(part, await fetch(part))));
}

// Pages and data: the newest version while there is a connection.
async function newest(request, path) {
  try {
    return await keep(path, await fetch(request));
  } catch (error) {
    const kept = await caches.match(path);
    if (kept) return kept;
    if (request.mode === 'navigate') return (await caches.match('/offline/')) ?? Response.error();
    throw error;
  }
}

// Files whose name changes with their content.
async function once(request) {
  return (await caches.match(request)) ?? keep(request, await fetch(request));
}

addEventListener('install', (event) => {
  const art = ['/art/day.webp', '/art/night.webp'].map(async (file) => keep(file, await fetch(file)));
  event.waitUntil(Promise.all([pack('/'), pack('/offline/'), ...art]));
});

addEventListener('activate', (event) => {
  const tidy = async () => {
    for (const name of await caches.keys()) if (name.startsWith('mac-') && name !== store) await caches.delete(name);
    await clients.claim();
  };
  event.waitUntil(tidy());
});

addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin || request.headers.has('range')) return;
  if (request.mode === 'navigate' || /\\.(txt|json)$/.test(pathname)) event.respondWith(newest(request, pathname));
  else if (/^\\/(_next\\/static|vision)\\//.test(pathname)) event.respondWith(once(request));
  else {
    // Everything else opens from the store and is refreshed for the next time.
    const fresh = fetch(request).then((answer) => keep(request, answer));
    event.waitUntil(fresh.catch(() => {}));
    event.respondWith(caches.match(request).then((kept) => kept ?? fresh));
  }
});
`;

/** The service worker. It lets the installed app, and any page seen before, open without a connection. */
export function GET() {
  return new Response(worker, { headers: { 'Content-Type': 'text/javascript' } });
}
