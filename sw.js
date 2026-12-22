/* Lets the Activa app open without internet.
   Tries the network for up to 3 seconds so updates arrive, then uses the saved copy. */
const CACHE = "activa-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || e.request.mode !== "navigate") return;
  const key = new URL(e.request.url).pathname;

  const fromNet = fetch(e.request).then(async (res) => {
    if (res.ok) {
      const copy = res.clone();
      const cache = await caches.open(CACHE);
      await cache.put(key, copy);
    }
    return res;
  });
  e.waitUntil(fromNet.catch(() => {}));

  e.respondWith((async () => {
    const wait = new Promise((r) => setTimeout(r, 3000, null));
    const first = await Promise.race([fromNet.catch(() => null), wait]);
    if (first) return first;
    return (await caches.match(key)) || fromNet;
  })());
});
