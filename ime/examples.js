/* 例句：懒加载（点开例句才下载 data/ex-*.js，之后由 Service Worker 缓存，离线可用）。 */
(function (g) {
  "use strict";
  var state = { book: null, modern: null, verb: null, guide: null, en: null };
  function load(src, key) {
    if (state[key]) return state[key];
    state[key] = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = function () { res(); }; s.onerror = function () { state[key] = null; rej(new Error(src)); };
      document.head.appendChild(s);
    });
    return state[key];
  }
  var Ex = {
    ready: function () { return Promise.all([load("data/ex-modern.js", "modern"), load("data/ex-book.js", "book"), load("data/ex-en.js", "en")]); },
    /* 英译：[英文, 类别 0 转译·待核 / 1 原书英文 / 2 随自拟句写]；还没译的返回 null（卡片只显示中文） */
    en: function (rom) { var e = g.EX_EN && g.EX_EN[rom]; return e ? { t: e[0], k: e[1] } : null; },
    prefetch: function () { Ex.ready().catch(function () {}); Ex.verbReady().catch(function () {}); },
    verbReady: function () { return Promise.all([load("data/verb-ex.js", "verb"), load("data/verb-guide.js", "guide"), load("data/ex-en.js", "en")]); },
    verbLoaded: function () { return !!(g.VX_M && g.VG); },
    /* 句型详解：{lead, secs, topic:{title,secs}|null, real:[书中原句（同形他词，接在“同形·其他动词”的 2 句之后，最多 5 句）], cons:[自拟], sb:[[锡伯语句号, 说明]]} 或 null */
    guide: function (id, lemma) {
      var f = g.VG && g.VG.forms[id]; if (!f) return null;
      var out = { lead: f.lead, secs: f.secs, topic: f.topic ? g.VG.topics[f.topic] : null, real: [], cons: [], sb: f.sb || [] }, nOther = 0;
      (g.VX_G[id] || []).forEach(function (r) {
        if (r[3] === lemma) return;
        if (nOther < 2) { nOther++; return; }                // 这 2 句已在“同形·其他动词”里
        if (out.real.length >= 5) return;
        var s = g.VX_S[r[0]]; if (!s[1]) return;
        out.real.push({ rom: s[0], zh: s[1], ja: s[2], src: s[3], flag: s[4], pos: r[1], len: r[2], lemma: r[3] });
      });
      out.cons = (f.ex || []).map(function (e) { return { rom: e[0], zh: e[1], ja: e[2], v: e[3] }; });
      return out;
    },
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
    /* 书中例句（最多 3 句，尽量不同用法角度）：[{rom, zh, ja, src, flag, pos, len, ang, emo}] */
    books: function (w) {
      var l = g.EX_B_M && g.EX_B_M[w]; if (!l) return [];
      return l.map(function (m) { var s = g.EX_B_S[m[0]]; return { rom: s[0], zh: s[1], ja: s[2], src: s[3], flag: s[4], emo: s[5] || "n", pos: m[1], len: m[2], ang: g.EX_B_A[m[3]] || "" }; });
    },
    book: function (w) { return Ex.books(w)[0] || null; },
    modern: function (w) {
      var a = g.EX_M && g.EX_M[w]; if (!a) return [];
      return a.map(function (r) { return { rom: r[0], zh: r[1], ja: r[2], cat: r[3], ang: r[4] || "", emo: r[5] || "n", jt: r[6] }; });
    },
    counts: function () {
      var c = { book: 0, bookS: 0, modern: 0, modernS: 0, three: 0 }, k, n = {};
      if (g.EX_B_M) for (k in g.EX_B_M) { c.book++; c.bookS += g.EX_B_M[k].length; n[k] = g.EX_B_M[k].length; }
      if (g.EX_M) for (k in g.EX_M) { c.modern++; c.modernS += g.EX_M[k].length; n[k] = (n[k] || 0) + g.EX_M[k].length; }
      for (k in n) if (n[k] >= 3) c.three++;
      return c;
    }
  };
  g.MExamples = Ex;
})(typeof window !== "undefined" ? window : globalThis);
