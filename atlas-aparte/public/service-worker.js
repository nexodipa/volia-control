// Permite instalar el Atlas y abrirlo sin conexión después de la primera visita.
// Páginas y datos: primero la red; si falla la conexión o el servidor, reutiliza la copia guardada.
// Archivos con huella en el nombre (js, css, fuentes, imágenes): primero la copia guardada.
importScripts("/atlas-precache.js");
const CACHE_PREFIX = "volia-atlas-";
const { release, files } = self.ATLAS_PRECACHE;
const CACHE = CACHE_PREFIX + release;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(files.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const hashed = url.pathname.startsWith("/assets/");
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (hashed) {
      const hit = await cache.match(req);
      if (hit) return hit;
    }
    try {
      const res = await fetch(req);
      // Una respuesta de error del servidor no equivale a una excepción de red.
      // Solo usar la copia de esta URL: no ocultar un error de otra página con la portada.
      if (res.status >= 500 && res.status <= 599) {
        const hit = await cache.match(req);
        if (hit) return hit;
      }
      if (res.ok) await cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch {
      const hit = await cache.match(req) ?? (req.mode === "navigate" ? await cache.match("/") : undefined);
      return hit ?? new Response("Sin conexión", { status: 503, statusText: "Sin conexión" });
    }
  })());
});
