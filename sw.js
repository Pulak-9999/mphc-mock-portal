/* MockPulse CBT Portal — Offline Service Worker (network-first shell, cache-first media & mock sets) */
const CACHE_NAME = "mphc-cbt-v20270102w";
const CORE_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./mocks/manifest.js",
  "./assets/study-hero-female.jpg",
  "./assets/study-buddy-female.jpg",
  "./assets/study-hero-male.jpg",
  "./assets/study-buddy-male.jpg",
  "./assets/real-courthouse.jpg",
  "./assets/real-study-desk.jpg",
  "./assets/real-law-library.jpg",
  "./assets/real-typing-hall.jpg",
  "./assets/real-cbt-exam-center.jpg",
  "./assets/real-upsc-study-desk.jpg",
  "./assets/real-university-hall.jpg",
  "./assets/real-banking-prep.jpg",
  "./assets/real-railways-prep.jpg",
  "./assets/gloomytech-mark.jpg",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_SHELL.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isMockSet = url.pathname.includes("/mocks/sets/");
  const isMedia = /\.(jpg|jpeg|png|webp|svg|ico)$/i.test(url.pathname);

  if (isMockSet || isMedia) {
    // Cache-first for large immutable mock payloads and artwork so offline exams work smoothly
    event.respondWith(
      caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true })).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => cached);
      })
    );
    return;
  }

  // Network-first for HTML, CSS, JS, and manifest so updates roll out cleanly online
  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("./index.html"))
    )
  );
});
