/* 例句：懒加载（点开例句才下载 data/ex-*.js，之后由 Service Worker 缓存，离线可用）。 */
(function (g) {
  "use strict";
  var state = { book: null, modern: null, verb: null };
  function load(src, key) {
    if (state[key]) return state[key];
    state[key] = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = function () { res(); }; s.onerror = function () { state[key] = null; rej(new Error(src)); };
      document.head.appendChild(s);
    });
    return state[key];
  }
  var Ex = {
    ready: function () { return Promise.all([load("data/ex-modern.js", "modern"), load("data/ex-book.js", "book")]); },
    prefetch: function () { Ex.ready().catch(function () {}); Ex.verbReady().catch(function () {}); },
    verbReady: function () { return load("data/verb-ex.js", "verb"); },
    verbLoaded: function () { return !!g.VX_M; },
    /* 动词某一形式的例句：{real:[], count, other:[], model:[], custom:[]} */
    verb: function (lemma, id, skipLemma) {
      var out = { real: [], count: 0, other: [], model: [], custom: [] };
      if (!g.VX_S) return out;
      function mk(sid, p, n) { var s = g.VX_S[sid]; return { rom: s[0], zh: s[1], ja: s[2], src: s[3], flag: s[4], pos: p, len: n }; }
      var m = g.VX_M[lemma] && g.VX_M[lemma][id];
      if (m) { out.count = m[0]; for (var i = 1; i < m.length; i += 3) out.real.push(mk(m[i], m[i + 1], m[i + 2])); }
      (g.VX_G[id] || []).forEach(function (r) { if (r[3] !== skipLemma && out.other.length < 2) { var e = mk(r[0], r[1], r[2]); e.lemma = r[3]; out.other.push(e); } });
      (g.VX_K[id] || []).forEach(function (e) { out.model.push({ rom: e.rom, zh: e.zh, ja: e.ja, v: e.v }); });
      var c = g.VX_C[lemma] && g.VX_C[lemma][id]; if (c) c.forEach(function (e) { out.custom.push({ rom: e.rom, zh: e.zh, ja: e.ja }); });
      return out;
    },
    loaded: function () { return !!(g.EX_M && g.EX_B_M); },
    /* 书中例句：{rom, zh, ja, src, flag, pos, len} 或 null */
    book: function (w) {
      var m = g.EX_B_M && g.EX_B_M[w]; if (!m) return null;
      var s = g.EX_B_S[m[0]]; return { rom: s[0], zh: s[1], ja: s[2], src: s[3], flag: s[4], pos: m[1], len: m[2] };
    },
    modern: function (w) {
      var a = g.EX_M && g.EX_M[w]; if (!a) return [];
      return a.map(function (r) { return { rom: r[0], zh: r[1], ja: r[2], cat: r[3] }; });
    },
    counts: function () { return { book: g.EX_B_M ? Object.keys(g.EX_B_M).length : 0, modern: g.EX_M ? Object.keys(g.EX_M).length : 0 }; }
  };
  g.MExamples = Ex;
})(typeof window !== "undefined" ? window : globalThis);
