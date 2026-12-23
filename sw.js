/* Patata Survivors: prima la rete (sempre la versione nuova), la copia salvata solo se sei offline */
const CACHE = 'pv-offline-1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => e.waitUntil((async () => {
  // cancella solo le vecchie copie di questo gioco
  for (const k of await caches.keys()) if (k.startsWith('pv') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;
  const chiave = url.origin + url.pathname;
  e.respondWith((async () => {
    try {
      const res = await fetch(req.url, { cache: 'no-store', credentials: 'same-origin' });
      if (res.status === 200) {
        const copia = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(chiave, copia)).catch(() => {}));
      }
      return res;
    } catch (err) {
      const salvata = await caches.match(chiave);
      if (salvata) return salvata;
      throw err;
    }
  })());
});
