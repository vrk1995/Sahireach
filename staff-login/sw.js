/* SahiReach Order Tool: receives files shared to it from other apps (WhatsApp, Files, Gmail → Share → SahiReach).
   Only the share is handled here; every other request goes to the network exactly as before (nothing is cached). */
const SHARE_CACHE = "sr-share-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "POST" || u.pathname !== "/staff-login/share-target") return;
  e.respondWith((async () => {
    try {
      const fd = await e.request.formData(), c = await caches.open(SHARE_CACHE);
      for (const k of await c.keys()) await c.delete(k);
      const f = fd.getAll("file").find((x) => x && typeof x !== "string");
      if (f) await c.put("/staff-login/shared/file", new Response(f, { headers: { "content-type": f.type || "application/octet-stream", "x-name": encodeURIComponent(f.name || "Shared file") } }));
      const text = ["title", "text", "url"].map((k) => fd.get(k)).filter((x) => typeof x === "string" && x.trim()).join("\n");
      if (text) await c.put("/staff-login/shared/text", new Response(text, { headers: { "content-type": "text/plain;charset=utf-8" } }));
    } catch (err) { /* nothing usable was shared: the app just opens */ }
    return Response.redirect("/staff-login/?share=1", 303);
  })());
});
