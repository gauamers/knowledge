const CACHE = 'lexora-shell-v3';
const SHELL = [
  '/knowledge/',
  '/knowledge/manifest.webmanifest',
  '/knowledge/favicon.svg',
  '/knowledge/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
    )),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('/knowledge/', copy));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.open(CACHE).then((cache) => cache.match('/knowledge/'));
        return cached || new Response(
          '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Lexora</title><body style="background:#11100f;color:#f0e9e5;font:16px system-ui;padding:3rem">Lexora está sem ligação e ainda não tem uma cópia offline desta página. Liga-te à internet e recarrega.</body></html>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
        );
      }),
    );
    return;
  }

  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      }),
    );
    return;
  }

  if (SHELL.includes(url.pathname)) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) caches.open(CACHE).then((cache) => cache.put(request, response.clone()));
        return response;
      }).catch(() => caches.open(CACHE).then((cache) => cache.match(request))),
    );
  }
});
