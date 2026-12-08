/**
 * service-worker.js — Intermediario de Red y Caché para el App Shell
 * Proyecto Aves de Chile (Unidad 4)
 */

// Nombre y versión de la caché estática
const CACHE_NAME = "aves-shell-v1";

// Recursos críticos requeridos para abrir la interfaz básica (App Shell)
const RECURSOS_SHELL = [
  "./",
  "index.html",
  "css/styles.css",
  "js/api.js",
  "js/main.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

// 1. ETAPA DE INSTALACIÓN: Guardar recursos críticos en caché
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] Almacenando App Shell en caché...");
      return cache.addAll(RECURSOS_SHELL);
    })
  );
  // Forzar al Service Worker recién instalado a convertirse en el activo
  self.skipWaiting();
});

// 2. ETAPA DE ACTIVACIÓN: Limpiar versiones antiguas de caché
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nombresCache) => {
      return Promise.all(
        nombresCache
          .filter((nombre) => nombre !== CACHE_NAME)
          .map((nombre) => {
            console.log("[Service Worker] Eliminando caché obsoleta:", nombre);
            return caches.delete(nombre);
          })
      );
    })
  );
  // Tomar el control de la página de inmediato
  self.clients.claim();
});

// 3. ETAPA DE INTERCEPCIÓN (FETCH): Estrategia "Cache First, Network Fallback"
self.addEventListener("fetch", (evento) => {
  // Solo interceptar peticiones GET
  if (evento.request.method !== "GET") return;

  evento.respondWith(
    caches.match(evento.request).then((respuestaCache) => {
      // Si el recurso está en la caché del App Shell, entregarlo de inmediato
      if (respuestaCache) {
        return respuestaCache;
      }

      // Si no está en caché, buscarlo en la red
      return fetch(evento.request).catch(() => {
        // Si falla la red y se buscaba una página HTML, responder con el index cacheados
        if (evento.request.headers.get("accept").includes("text/html")) {
          return caches.match("index.html");
        }
      });
    })
  );
});