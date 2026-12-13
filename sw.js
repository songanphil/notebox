const C = "trip-1", FILES = ["./", "./trip.bin"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(FILES))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const key = u.pathname.endsWith("trip.bin") ? "./trip.bin" : u.pathname.endsWith("/") || u.pathname.endsWith("index.html") ? "./" : null;
  if (!key) return;
  // 새 것을 먼저 받고, 5초 안에 응답이 없거나 끊겼으면 저장해 둔 것을 쓴다
  const net = fetch(e.request.url, { cache: "no-cache" }).then(async (r) => { if (r.ok) await (await caches.open(C)).put(key, r.clone()); return r; });
  e.respondWith((async () => {
    const old = await (await caches.open(C)).match(key);
    if (!old) return net;
    return Promise.race([net.then((r) => (r.ok ? r : old)).catch(() => old), new Promise((ok) => setTimeout(ok, 5000, old))]);
  })());
  e.waitUntil(net.catch(() => {}));
});
