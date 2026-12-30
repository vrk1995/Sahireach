/* SahiReach deliveries: lets the driver's page open again where there is no signal.
   The network always comes first; the saved copy of the page is used only when it cannot be reached. The list of
   deliveries is not kept here (the page keeps it on the phone and clears it when the trip is finished). */
const CACHE = "sr-delivery-v1", PAGE = "/delivery/", FILES = [PAGE, "/logo.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).catch(() => {})); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const k = e.request.mode === "navigate" ? PAGE : u.pathname; if (!FILES.includes(k)) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(k, copy)); } return r; }).catch(() => caches.match(k).then((r) => r || Response.error())));
});
