// Service Worker - Sistema de Treino Projeto 60 Dias (PWA)
//
// Os dois marcadores abaixo são preenchidos no build (vite.config.js, plugin
// "sw-precache") com a lista de arquivos gerados e um hash dessa lista, então
// cada build novo usa um cache novo e o antigo é apagado no "activate".
const CACHE_NAME = "projeto-60d-pwa-__CACHE_VERSION__";
const ASSETS_TO_CACHE = [/*__PRECACHE_ASSETS__*/];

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
