const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');
const CACHE = 'lexora-shell-v4';
const SHELL = [
  BASE + '/',
  BASE + '/manifest.webmanifest',
  BASE + '/favicon.svg',
  BASE + '/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('lexora-shell-') && key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        void caches.open(CACHE).then((cache) => cache.put(BASE + '/', copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.open(CACHE).then((cache) => cache.match(BASE + '/'));
      return cached || new Response(
        '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Lexora</title><body style="background:#11100f;color:#f0e9e5;font:16px system-ui;padding:3rem">Lexora está sem ligação e ainda não tem uma cópia offline desta página. Liga-te à internet e recarrega.</body></html>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
      );
    }));
    return;
  }

  if (url.pathname.includes(BASE + '/assets/')) {
    event.respondWith(caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    }));
    return;
  }

  if (SHELL.includes(url.pathname)) {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) void caches.open(CACHE).then((cache) => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.open(CACHE).then((cache) => cache.match(request))));
  }
});
