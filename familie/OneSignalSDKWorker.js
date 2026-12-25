importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

/* App-Hülle auf dem Gerät halten, damit die Familienseite sofort und auch ohne Netz startet.
   Familiendaten laufen hier nicht durch, nur die öffentlichen Dateien dieser Seite. */
const LAGER = 'windys-app';
const HUELLE = ['./', './icon-180.png?v=2'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(LAGER).then(c => Promise.all(HUELLE.map(u => fetch(u, { cache: 'no-cache' }).then(r => r.ok && c.put(u, r))))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), basis = new URL('./', self.location).pathname;
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;

  // Seite: sofort aus dem Lager, die neue Fassung holt sich die Seite selbst (updatePruefen)
  if (r.mode === 'navigate') {
    if (u.pathname !== basis && u.pathname !== basis + 'index.html') return;
    e.respondWith(caches.open(LAGER).then(async c => {
      const da = await c.match('./');
      if (da) return da;
      const neu = await fetch(r);
      if (neu.ok) c.put('./', neu.clone());
      return neu;
    }));
    return;
  }

  // Symbole und Gerichte: Adresse trägt die Version, darf also liegen bleiben
  if (/\/(icon-\d+\.png|gerichte\.js)$/.test(u.pathname)) {
    e.respondWith(caches.open(LAGER).then(async c => {
      const da = await c.match(r);
      if (da) return da;
      const neu = await fetch(r);
      if (neu.ok) {
        for (const alt of await c.keys()) if (new URL(alt.url).pathname === u.pathname) await c.delete(alt);
        c.put(r, neu.clone());
      }
      return neu;
    }));
  }
});
