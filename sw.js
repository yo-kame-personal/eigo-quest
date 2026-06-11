// Service Worker: 全ファイルをキャッシュしてオフラインでも動くようにする
const CACHE = "eigoquest-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/store.js",
  "./js/srs.js",
  "./js/quiz.js",
  "./js/reading.js",
  "./js/app.js",
  "./data/words1.js",
  "./data/words2.js",
  "./data/words3.js",
  "./data/words4.js",
  "./data/words5.js",
  "./data/words6.js",
  "./data/grammar1.js",
  "./data/grammar2.js",
  "./data/reading.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// キャッシュ優先 + 裏で更新（stale-while-revalidate）
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fetched = fetch(e.request)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
