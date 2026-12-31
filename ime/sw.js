/* 离线缓存。改文件后把 VERSION 加一。核心文件预缓存；例句数据首次打开例句时再缓存（太大，放进 addAll 会导致更新安装失败，旧版会一直卡住）。
 * HTML/JS/CSS 走网络优先，这样打开页面就能拿到新版本；字体和词典走缓存优先。 */
var VERSION = "mime-2027.01.01-100";
var CORE = ["./index.html", "./", "app.css", "app.js", "i18n.js", "../assets/js/dict-gloss-i18n-a.js", "zh-search.js", "translate.js", "zh-search.css", "engine.js", "examples.js", "audio.js", "tts.js", "mnc.js", "verbs.js", "phon.js", "phon-svg.js", "data/phon.js", "data/tts2.js",
  "data/dict-primary.js", "data/dict-wiktionary.js", "data/ngram.js", "data/dict-corpus-gloss.js", "data/tts-mn-female.js", "data/tts-mn-female2.js", "data/tts-mn-female3.js", "data/tts-mn-new.js", "data/tts-mn-exa1.js", "data/tts-mn-exa2.js", "data/tts-mn-efix.js", "../assets/js/word-history.js", "data/verb-prof.js",
  "fonts/NotoSansMongolian-Regular.woff2", "fonts/OFL.txt",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/favicon.ico"];
var NETFIRST = /(?:\/ime\/?$|\/index\.html$|\/app\.js$|\/app\.css$|\/zh-search\.(?:js|css)$|\/engine\.js$|\/examples\.js$|\/audio\.js$|\/tts\.js$|\/phon(?:-svg)?\.js$|\/data\/phon\.js$|\/mnc\.js$|\/verbs\.js$|\/sw\.js$|\/manifest\.webmanifest$|\/word-history\.js$|\/translate\.js$|\/i18n\.js$|\/dict-gloss-i18n-a\.js$)/;

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function (err) { console.warn("sw cache skip", u, err); });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("mime-") === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(req, res) {
  if (res && res.ok) { var c = res.clone(); caches.open(VERSION).then(function (cache) { cache.put(req, c); }); }
  return res;
}
function networkFirst(req) {
  return fetch(req).then(function (res) { return put(req, res); }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || caches.match("./index.html", { ignoreSearch: true }) || caches.match("./", { ignoreSearch: true });
    });
  });
}
function cacheFirst(req) {
  /* 2026-12-25 修复 hergen 仍无声：旧版 ignoreSearch:true 会把 ?v=90 的旧音频包
   * 当作 ?v=91 的命中直接喂给页面（后台更新的新包另存一条、永远轮不到），
   * 新例句键不在旧包里就落到不存在的 Piper 文件、无声。现改为精确匹配（含 ?v=）：
   * 版本号变了就联网取新包；断网时才退回任意版本的旧缓存（有声总比没声好）。
   * 带 ?v= 的精确命中不再后台重取，避免每次打开重下几十 MB 音频包。 */
  return caches.match(req).then(function (hit) {
    if (hit) {
      if (/[?&]v=/.test(req.url)) return hit;
      var net = fetch(req).then(function (res) { return put(req, res); }).catch(function () { return hit; });
      return hit || net;
    }
    return fetch(req).then(function (res) { return put(req, res); }).catch(function () {
      return caches.match(req, { ignoreSearch: true });
    });
  });
}
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (/\/tts\/[0-9a-f]{2}\/[0-9a-f]{16}\.mp3$/.test(url.pathname)) return;   // 机器合成音频：由页面脚本自己取并放进 ttsaudio-v2，不走这里（不预缓存、不走 Range）
  if (NETFIRST.test(url.pathname) || e.request.mode === "navigate") e.respondWith(networkFirst(e.request));
  else e.respondWith(cacheFirst(e.request));
});
self.addEventListener("message", function (e) {
  if (e.data === "skipWaiting") self.skipWaiting();
});
