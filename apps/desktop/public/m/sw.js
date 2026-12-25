// THE COMPANION'S OFFLINE HELPER (MOBILE slice 1; scope /m/). It keeps the app's OWN FILES only, so the companion can open with no signal and let her write a note that waits.
// It NEVER keeps sign-in, the account's replies, other writers' pages or the AI's replies: /auth and /api are never touched here, and nothing but same-origin files of the app itself is stored.
// The page (/m/) is fetched fresh whenever there is a signal (so a new deploy shows at once) and read from the kept copy only when there is none. The built files under /assets/ are named by their content, so a kept one is never stale.
const CACHE = 'wrizo-companion-files-v1';
// SHARE INTO WRIZO (Fable, share-into-wrizo-brief-dec24.md): what another app shares is held here for the moment it takes the companion to open, then taken and deleted (src/store/shareHold.ts, same name).
const HOLD = 'wz-share-hold';

// The page and the files it names are kept as soon as the helper is installed. Without this, a first visit keeps nothing (the helper was not yet in charge while those files loaded), and a reload with no signal
// would find no companion at all. Only the app's own files, the same rule as below.
const keepTheApp = async () => {
  const cache = await caches.open(CACHE);
  const page = await fetch('/m/', { cache: 'no-cache' });
  if (!page.ok) return;
  await cache.put('/m/', page.clone());
  const html = await page.text();
  const urls = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => new URL(m[1], new URL('/m/', self.location.origin))).filter(isOwnFile);
  await Promise.all(urls.map((u) => cache.add(u.href).catch(() => { /* one file missing is not the whole companion */ })));
};

self.addEventListener('install', (event) => {
  event.waitUntil(keepTheApp().catch(() => { /* no signal just now: it keeps what it can as she uses it */ }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n !== CACHE && n !== HOLD).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

// The one address the helper answers by itself: POST /m/share. It never goes to the network, not even on failure; what came is held, and she is sent on to the Add sheet (whose address carries none of it).
const takeIn = async (req) => {
  try {
    const form = await req.formData();
    const at = Date.now(), batch = `${at}-${Math.random().toString(36).slice(2, 8)}`;
    const cache = await caches.open(HOLD);
    const files = [];
    for (const f of form.getAll('pictures')) {
      if (typeof f === 'string' || !f.size) continue;
      const key = `/m/held/${batch}/${files.length}`;
      await cache.put(key, new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream' } }));
      files.push({ name: f.name, type: f.type, key });
    }
    const word = (n) => String(form.get(n) || '');
    await cache.put(`/m/held/${batch}/meta`, new Response(JSON.stringify({ at, title: word('title'), text: word('text'), url: word('url'), files }), { headers: { 'content-type': 'application/json' } }));   // last: a batch is whole or not there
  } catch { /* nothing held: the companion says it can't be added */ }
  return Response.redirect(new URL('/m/#/share', self.location.origin).href, 303);
};

const isOwnFile = (url) =>
  url.origin === self.location.origin &&
  url.pathname !== '/m/share' &&
  !url.pathname.startsWith('/api') && !url.pathname.startsWith('/auth') && url.pathname !== '/healthz' &&
  (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/m/') || /\.(png|ico|webmanifest|woff2?)$/.test(url.pathname));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.origin === self.location.origin && url.pathname === '/m/share') { event.respondWith(takeIn(req)); return; }
  if (req.method !== 'GET') return;
  if (!isOwnFile(url)) return;   // everything else (sign-in, the account, the AI) goes straight to the network, untouched

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh.ok) { const c = await caches.open(CACHE); await c.put('/m/', fresh.clone()); }
        return fresh;
      } catch {
        const kept = await caches.match('/m/');
        return kept || Response.error();
      }
    })());
    return;
  }

  const byContent = url.pathname.startsWith('/assets/');   // named by their content: a kept copy is always the right one
  event.respondWith((async () => {
    if (byContent) { const kept = await caches.match(req); if (kept) return kept; }
    try {
      const fresh = await fetch(req);
      if (fresh.ok && fresh.type === 'basic') { const c = await caches.open(CACHE); await c.put(req, fresh.clone()); }
      return fresh;
    } catch {
      const kept = await caches.match(req);
      return kept || Response.error();
    }
  })());
});
