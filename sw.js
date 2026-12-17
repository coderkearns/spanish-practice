// Bump cache version when releasing app changes.
const CACHE = "practica-shell-v1";
const FILES = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/theme.css", "./css/app.css",
  "./js/main.js", "./js/router.js", "./js/dom.js", "./js/config.js", "./js/update.js",
  "./js/storage/adapter.js", "./js/storage/index.js", "./js/storage/local.js", "./js/storage/supabase.js",
  "./js/data/repo.js", "./js/data/schema.js", "./js/data/sample.js",
  "./js/domain/answers.js", "./js/domain/mastery.js", "./js/domain/session.js",
  "./js/questions/registry.js", "./js/questions/shared.js", "./js/questions/fill-blank.js",
  "./js/questions/flashcard.js", "./js/questions/matching.js", "./js/questions/multiple-choice.js",
  "./js/questions/translate.js", "./js/questions/true-false.js", "./js/questions/word-order.js",
  "./js/views/data.js", "./js/views/home.js", "./js/views/import.js", "./js/views/instruction.js",
  "./js/views/library.js", "./js/views/practice.js", "./js/views/prompt.js",
  "./apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/icon-maskable-512.png", "./icons/favicon-32.png", "./icons/favicon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("practica-shell-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request, { cache: "no-cache" });
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch {
      return await cache.match(event.request) || Response.error();
    }
  })());
});
