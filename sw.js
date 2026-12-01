// Service worker : garde l'appli en mémoire pour qu'elle fonctionne sans connexion.
const CACHE = 'clavier4-v2';
const BASE = ['./', 'clavier_4.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'tesseract/tesseract.min.js', 'tesseract/worker.min.js', 'mots.txt', 'personnes.txt'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(BASE.map(u => c.add(u).catch(() => {}))))   // un fichier absent n'empêche rien
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réponse immédiate depuis la mémoire, mise à jour discrète en arrière-plan
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req);
    const reseau = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await reseau) || new Response('', { status: 504 });
  }));
});
