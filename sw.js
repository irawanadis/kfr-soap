/* Menyimpan berkas aplikasi supaya bisa dipakai tanpa internet. Ambil versi baru dulu bila ada jaringan. */
const C = 'kfr-soap-v1', F = ['./', 'app.css', 'mesin.css', 'data.js', 'mesin.js', 'soap.js', 'app.js', 'manifest.webmanifest', 'font/NotoSans.woff2', 'font/SchibstedGrotesk.woff2', 'icons/ikon.svg', 'icons/ikon-180.png', 'icons/ikon-192.png', 'icons/ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kfr-soap-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    // pembaca teks foto 8 MB: diunduh sekali saat pertama dipakai, tanpa batas waktu
    if (e.request.url.includes('/ocr/')) { const a = await c.match(e.request); if (a) return a; const r = await fetch(e.request); if (r.ok) await c.put(e.request, r.clone()); return r; }
    try { const r = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(6000) }); if (r.ok) await c.put(e.request, r.clone()); return r; }
    catch (x) { return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? c.match('./') : Response.error()); }
  })());
});
