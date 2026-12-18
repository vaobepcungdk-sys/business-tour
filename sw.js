/* Business Tour 3D service worker.
   Chạy được cả khi đặt ở gốc site (sw.js — bản GitHub Pages)
   lẫn trong assets/ (bản xem trước). */
const CACHE = "business-tour-3d-v10";
const scope = self.registration.scope;
const url = (p) => new URL(p, scope).href;
const CORE = [
  url("index.html"),
  url("../index.html"),
  url("icon-192.png"),
  url("assets/icon-192.png"),
  url("icon-512.png"),
  url("assets/icon-512.png"),
  url("manifest.webmanifest"),
  url("assets/manifest.webmanifest"),
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(CORE.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return; // CDN/Supabase/MQTT: đi thẳng mạng
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
