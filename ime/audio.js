/* 锡伯语录音（Mini Buleku，CC BY-NC-ND 4.0）。
 * 录音文件不放在本站：点播放时才从 minibuleku.github.io 下载原文件（该站允许跨域读取），存进本机 Cache（mbaudio-v1），之后离线也能播。
 * 为了在 iOS Safari 上可靠播放：先以 blob 取回再播，不经过 Service Worker 的 Range 请求；整个页面共用一个 <audio>，在点击的同一时刻先“解锁”。
 * 不拼接、不剪辑、不改动任何录音。索引数据 data/audio.js 懒加载。 */
(function (g) {
  "use strict";
  var CACHE_MB = "mbaudio-v1", loadP = null, a = null, unlocked = false, cur = null, objUrl = null, token = 0;
  var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  var Au = { onError: null };

  function load() {
    if (g.AUD_W) return Promise.resolve();
    if (loadP) return loadP;
    loadP = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = "data/audio.js";
      s.onload = function () { res(); }; s.onerror = function () { loadP = null; rej(new Error("data/audio.js")); };
      document.head.appendChild(s);
    });
    return loadP;
  }
  Au.ready = load;
  Au.loaded = function () { return !!g.AUD_W; };
  Au.url = function (path) { return g.AUD_BASE + path; };
  /* 词 -> 路径 */
  Au.word = function (w) { var n = g.AUD_W && g.AUD_W[w]; return n ? "e_s_" + n + ".mp3" : ""; };
  Au.wordWritten = function (w) { var n = g.AUD_E && g.AUD_E[w]; return n ? "dict_extra/e_w_" + n + ".mp3" : ""; };
  Au.sentence = function (i) {
    var s = g.AUD_S[i];
    return { i: i, src: s[0], spoken: s[2], written: s[3], zh: s[4], en: s[5], cat: s[6],
      spokenPath: s[0] === "p" ? "Phrasebook/" + s[1] + ".mp3" : "dict_extra/s_s_" + s[1] + ".mp3",
      writtenPath: s[7] ? "dict_extra/s_w_" + s[1] + ".mp3" : "" };
  };
  Au.linked = function (w) { return (g.AUD_X && g.AUD_X[w]) || []; };
  Au.count = function () { return g.AUD_W ? { words: Object.keys(g.AUD_W).length, sentences: g.AUD_S.length } : null; };

  function el() {
    if (!a) {
      a = new Audio(); a.preload = "auto"; a.setAttribute("playsinline", ""); a.setAttribute("webkit-playsinline", "");
      a.addEventListener("ended", function () { reset(); });
      a.addEventListener("error", function () { if (cur && a.src && a.src.indexOf("data:") !== 0) { var b = cur; reset(); fail(b); } });
    }
    return a;
  }
  /* iOS：必须在点击的同步调用栈里先 play() 一次，之后换 src 再播才不会被拦。 */
  function unlock() {
    if (unlocked) return; var x = el();
    try { x.src = SILENT; var p = x.play(); if (p && p.catch) p.catch(function () {}); unlocked = true; } catch (e) {}
  }
  function mark(btn, st) {
    if (!btn) return;
    btn.dataset.st = st || "";
    btn.classList.toggle("on", st === "play"); btn.classList.toggle("busy", st === "load");
    var l = btn.dataset.lbl || "";
    if (btn.dataset.compact) btn.textContent = st === "load" ? "…" : st === "play" ? "■" : "🔈";
    else btn.textContent = st === "load" ? "… 加载中" : st === "play" ? "■ 停止　" + l : (btn.dataset.ico || "▶") + " " + l;
    btn.setAttribute("aria-pressed", st === "play" ? "true" : "false");
  }
  function reset() {
    var b = cur; cur = null; token++;
    if (a) { try { a.pause(); } catch (e) {} }
    if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) {} objUrl = null; }
    mark(b, "");
  }
  function fail(b) { mark(b, ""); if (Au.onError) Au.onError("这条录音现在播不了：没联网，或还没缓存过。联网点一次后，以后离线也能听。"); }
  Au.stop = reset;
  Au.state = function () { return a ? { src: a.src, paused: a.paused, t: a.currentTime, dur: a.duration, ended: a.ended } : null; };

  /* 取 blob：先看本机缓存，再联网；联网成功就缓存一份（点播时缓存） */
  function getBlob(url, cacheName) {
    var CACHE = cacheName || CACHE_MB;
    function net() {
      return fetch(url, { mode: "cors" }).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        var c = r.clone();
        if (g.caches) caches.open(CACHE).then(function (ca) { return ca.put(url, c); }).catch(function () {});
        return r.arrayBuffer();
      });
    }
    var p = g.caches ? caches.open(CACHE).then(function (ca) { return ca.match(url); }).then(function (hit) { return hit ? hit.arrayBuffer() : net(); }).catch(net) : net();
    return p.then(function (ab) { return new Blob([ab], { type: "audio/mpeg" }); });
  }
  Au.cached = function (path) { return g.caches ? caches.open(CACHE_MB).then(function (ca) { return ca.match(Au.url(path)); }).then(function (h) { return !!h; }, function () { return false; }) : Promise.resolve(false); };

  /* 通用：播放一个地址（cacheName＝存放缓存的名字）。Mini Buleku 与本站机器合成共用同一个 <audio>。 */
  Au.playUrl = function (url, btn, cacheName) {
    var x = el(); unlock();                                   // 同步：在用户点击里
    if (cur === btn && btn) { reset(); return; }               // 再点一次＝停止
    reset(); cur = btn; var my = ++token; mark(btn, "load");
    getBlob(url, cacheName).then(function (blob) {
      if (my !== token) return;
      objUrl = URL.createObjectURL(blob); x.src = objUrl; x.currentTime = 0;
      var p = x.play();
      return (p && p.then ? p : Promise.resolve()).then(function () { if (my === token) mark(btn, "play"); });
    }).catch(function () {
      if (my !== token) return;
      // 退路：直接让 <audio> 读远程地址（在线时可用）
      try { x.src = url; var p2 = x.play(); (p2 && p2.then ? p2 : Promise.resolve()).then(function () { if (my === token) mark(btn, "play"); }, function () { if (my === token) { reset(); fail(btn); } }); }
      catch (e) { reset(); fail(btn); }
    });
  };
  Au.play = function (path, btn) { Au.playUrl(Au.url(path), btn, CACHE_MB); };
  Au.getBlob = getBlob;
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-aud]");
    if (b) { e.preventDefault(); Au.play(b.dataset.aud, b); }
  });
  g.MAudio = Au;
})(typeof window !== "undefined" ? window : globalThis);
