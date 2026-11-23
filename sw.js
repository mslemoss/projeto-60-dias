// Service Worker - Sistema de Treino Projeto 60 Dias (PWA)
const CACHE_NAME = "projeto-60d-pwa-v12";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS_TO_CACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const url = event.request.url;
  // Nunca faz cache das chamadas da API da Planilha Google (sempre em tempo real)
  if (url.includes("script.google.com") || url.includes("googleusercontent.com")) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (event.request.method === "GET" && response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
