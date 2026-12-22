/* anicoop service worker — makes the app installable, fast to open and usable offline.
   REL is set by tools/build.mjs (from APP_VERSION in src/app.js), together with the ?v= of app.css / app.js in
   index.html, so everyone gets the update automatically. */
const REL = '1.10.2';
const VERSION = 'anicoop-v' + REL;
// v1.8.5 covers, Vue, fonts and icons don't change with a release: they're kept (every update used to throw them away
// and download them all again)
const KEEP = { cdn: 'anicoop-cdn', img: 'anicoop-img' };
const SHELL = ['./', 'index.html', `app.css?v=${REL}`, `app.js?v=${REL}`, 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon.svg'];
const CDN = /^(https:\/\/(unpkg\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com))/;
const IMAGES = /^https:\/\/(s4\.anilist\.co|images\.igdb\.com)\//;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && !Object.values(KEEP).includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const staleWhileRevalidate = async (req, cacheName) => {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  const network = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()).catch(() => {}); return res; }).catch(() => cached || Response.error());
  return cached || network;
};

const cacheFirst = async (req, cacheName, max = 300) => {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') {
    cache.put(req, res.clone()).then(() => cache.keys()).then((keys) => Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((k) => cache.delete(k)))).catch(() => {});   // (a full disk is no reason to fail)
  }
  return res;
};

// The app's own unversioned files (icons, manifest): always try the network first so a new upload is picked up on
// the very next load. The cache is only used when offline.
const networkFirst = async (req) => {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(req, { cache: 'no-cache' });
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(req, { ignoreSearch: true })) || Response.error();
  }
};

// v1.5 app.css / app.js carry the release in their address (?v=…): a new release is a new address, so the copy saved
// for this address is always the right one → straight from the cache, with no trip to the server on every open.
// (The page itself is always asked fresh, and it names the release it needs.)
const versioned = async (req) => {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(req, { ignoreSearch: true })) || Response.error();
  }
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // Supabase writes, AniList queries → always live
  const url = req.url;

  if (req.mode === 'navigate') {                           // the page itself: fresh when online, cached when offline
    e.respondWith(fetch(req, { cache: 'no-cache' }).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('index.html', copy)).catch(() => {}); } return res; })   // clone right away: the page reads the body
      .catch(() => caches.match('index.html')));
    return;
  }
  // (jsdelivr / cdnjs addresses name an exact version and font files never change: no need to ask again every time)
  if (CDN.test(url)) { e.respondWith(/^https:\/\/fonts\.googleapis\.com/.test(url) ? staleWhileRevalidate(req, KEEP.cdn) : cacheFirst(req, KEEP.cdn, 80)); return; }
  if (IMAGES.test(url)) { e.respondWith(cacheFirst(req, KEEP.img)); return; }
  const u = new URL(url);
  if (u.origin === self.location.origin) { e.respondWith(/[?&]v=/.test(u.search) ? versioned(req) : networkFirst(req)); return; }
  // everything else (Supabase, AniList API) goes straight to the network
});

// ---------- v1.10.0 notifications while anicoop is closed (sent by supabase/functions/push) ----------
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* shown without its text */ }
  e.waitUntil((async () => {
    // you're looking at anicoop right now: it shows this itself. (Not on Apple devices: there every push has to be shown,
    // or the phone stops delivering them.)
    if (d.id && !/iPhone|iPad|Macintosh/.test(self.navigator.userAgent)) {
      const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      if (open.some((c) => c.visibilityState === 'visible' && c.focused)) return;
    }
    // one card per chat: a new message replaces the last one, and still makes a sound
    await self.registration.showNotification(d.title || 'anicoop', { body: d.body || (d.title ? '' : 'You have a new notification'), icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: d.tag || 'anicoop', renotify: true, data: { id: d.id || 0 } });
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window' })).filter((c) => c.url.startsWith(self.registration.scope));
    const c = open.find((x) => x.visibilityState === 'visible') || open[0];
    if (c) {
      if (id) c.postMessage({ type: 'open-notification', id });
      try { await c.focus(); return; } catch { /* closed in the meantime: open it below */ }
    }
    await self.clients.openWindow(self.registration.scope + (id ? '?n=' + id : ''));
  })());
});
