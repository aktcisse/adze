// Lets Adze open with no internet after the first visit.
// Change VERSION whenever the app changes, so phones pick up the new copy.
const VERSION = 'adze-1.0.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'more-sets.js',
  'g0-lessons.js', 'g1-lessons.js', 'g2-lessons.js', 'g3-lessons.js', 'g4-lessons.js', 'g5-lessons.js', 'g6-lessons.js', 'g7-lessons.js', 'g8-lessons.js',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !font) return;
  // The page itself: try the internet first so updates show up, fall back to the saved copy.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  // Icons and fonts: use the saved copy, fetch and save it if missing.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r;
  })));
});
