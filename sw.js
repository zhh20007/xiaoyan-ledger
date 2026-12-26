const name = "xy11-" + self.registration.scope + "-v1";
const files = [
  "./",
  "index.html",
  "ledger.js",
  "icons.js",
  "app.js",
  "style.css",
  "app.webmanifest",
  "momo.webp",
  "180.png",
  "192.png",
  "512.png",
  "mask.png",
];
self.oninstall = (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      await cache.addAll(
        files.map((path) => new Request(path, { cache: "reload" })),
      );
    })(),
  );
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("xy11-" + self.registration.scope + "-") && k !== name)
          await caches.delete(k);
      await clients.claim();
    })(),
  );
self.onmessage = (e) => {
  if (e.data === "activate") e.waitUntil(self.skipWaiting());
};
self.onfetch = (e) => {
  if (
    e.request.method !== "GET" ||
    !e.request.url.startsWith(self.registration.scope)
  )
    return;
  e.respondWith(
    (async () => {
      let cache = await caches.open(name);
      return (
        (await cache.match(e.request, { ignoreSearch: true })) ||
        fetch(e.request)
      );
    })(),
  );
};
