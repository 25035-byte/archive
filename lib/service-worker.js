// Génère le service worker : met en cache toutes les pages de cours
// pour que l'application installée fonctionne aussi hors connexion.
const crypto = require('crypto');

module.exports = function buildServiceWorker(subjects) {
  const pages = ['/', '/recherche', '/installer', '/hors-ligne'];
  for (const s of subjects) {
    pages.push(`/matiere/${s.id}`);
    if (s.quiz.length) pages.push(`/matiere/${s.id}/quiz`);
    for (const c of s.chapters) pages.push(`/matiere/${s.id}/${c.slug}`);
  }
  const assets = [
    '/css/style.css',
    '/js/app.js',
    '/vendor/katex/katex.min.css',
    '/manifest.webmanifest',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
  ];
  const fingerprint = subjects
    .map((s) => s.chapters.map((c) => c.slug + c.html.length).join('|') + s.quiz.length)
    .join('#');
  const version = crypto.createHash('sha1').update(fingerprint + '-v2').digest('hex').slice(0, 10);

  return `// Service worker de l'application Archive (version ${version})
const CACHE = 'archive-${version}';
const PAGES = ${JSON.stringify(pages)};
const ASSETS = ${JSON.stringify(assets)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all([...ASSETS, ...PAGES].map((url) => cache.add(url).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('archive-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pages : réseau d'abord (contenu à jour), cache si hors connexion
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(url.pathname + url.search, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(url.pathname + url.search)
            .then((r) => r || caches.match(url.pathname))
            .then((r) => r || caches.match('/hors-ligne'))
        )
    );
    return;
  }

  // Recherche instantanée : pas de cache
  if (url.pathname.startsWith('/api/')) return;

  // Fichiers (CSS, JS, polices, icônes) : cache d'abord
  event.respondWith(
    caches.match(req).then((cached) =>
      cached ||
      fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached)
    )
  );
});
`;
};
