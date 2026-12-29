// Service Worker - Sistema de Treino Projeto 60 Dias (PWA)
//
// Os dois marcadores abaixo são preenchidos no build (vite.config.js, plugin
// "sw-precache") com a lista de arquivos gerados e um hash dessa lista, então
// cada build novo usa um cache novo e o antigo é apagado no "activate".
const CACHE_NAME = "projeto-60d-pwa-__CACHE_VERSION__";
const ASSETS_TO_CACHE = [/*__PRECACHE_ASSETS__*/];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS_TO_CACHE))
      .catch(err => {
        console.warn("SW precache falhou:", err);
      })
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
  if (event.request.method !== "GET") return;
  let parsedUrl;
  try {
    parsedUrl = new URL(event.request.url);
  } catch (e) {
    return;
  }
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") return;
  // Nunca faz cache das chamadas da API da Planilha Google (sempre em tempo real)
  if (parsedUrl.hostname.includes("script.google.com") || parsedUrl.hostname.includes("googleusercontent.com")) {
    return;
  }
  if (parsedUrl.origin !== self.location.origin) return;

  // Assets imutáveis com hash no nome: cache-first para abrir rápido na academia
  if (parsedUrl.pathname.includes("/assets/")) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(response => {
          if (response && response.ok && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  // Navegação e demais recursos da mesma origem: network-first com fallback offline
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.ok && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          return (await caches.match("./index.html")) || (await caches.match("./"));
        }
        return undefined;
      })
  );
});
