/* 离线缓存：首次打开后全部文件存进缓存，之后没网也能用。改文件后把 VERSION 加一。 */
var VERSION = "mime-2026.12.03-2";
var FILES = ["./", "index.html", "app.css", "app.js", "engine.js", "examples.js", "mnc.js",
  "data/dict-primary.js", "data/dict-wiktionary.js", "data/ngram.js", "data/ex-modern.js", "data/ex-book.js",
  "fonts/NotoSansMongolian-Regular.woff2", "fonts/OFL.txt",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("mime-") === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.ok && url.pathname.indexOf(self.registration.scope.replace(location.origin, "")) === 0) {
        var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
