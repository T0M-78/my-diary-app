const cacheName = "my-diary-v1";
const appFiles = ["./", "./index.html", "./style.css", "./app.js", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(appFiles)));
});

self.addEventListener("fetch", (event) => {
  event.respondWith(caches.match(event.request).then((savedResponse) => savedResponse ?? fetch(event.request)));
});
