const CACHE_NAME = "tutu-offline-v1";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./auth.html",
  "./lesson.html",
  "./profile.html",
  "./admin.html",
  "./style.css",
  "./config.js",
  "./db.js",
  "./auth.js",
  "./lessons.js",
  "./player.js",
  "./admin.js",
  "./builtin-lessons.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never cache JSONBin API calls — always try live network for online lessons/users
  if (url.hostname.includes("jsonbin.io")) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Cache-first for built-in TUTU app shell & builtin-lessons.js
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request).catch(() => {
          if (event.request.mode === "navigate") {
            return caches.match("./index.html");
          }
        })
      );
    })
  );
});
