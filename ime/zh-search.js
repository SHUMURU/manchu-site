/* 汉→满 / 日→满 反向查词，以及 满→汉 正向查词的小面板。
 * 独立模块：从主词典（DICT_PRIMARY 的汉、日释义）和维基副词典（DICT_WIKT 的汉释义）在浏览器里现建反向索引（约 9 千词条，几毫秒）。
 * 排序：整条释义完全相同 > 释义以查询开头 > 释义包含查询；整句输入时直接呈现满语句子（复用 translate.js），逐词只折叠备查。
 * 结果点开后复用主程序的词卡（window.__mime.openDetail）。浏览器与 node 共用核心函数（node 里用于测试）。 */
(function (g) {
  "use strict";

  /* ---------- 核心：归一化、切分、建索引、搜索 ---------- */
  var KATA = /[\u30a1-\u30f6]/g;
  function norm(s) {
    s = String(s == null ? "" : s);
    try { s = s.normalize("NFKC"); } catch (e) {}
    return s.toLowerCase().replace(KATA, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/\s+/g, "");
  }
  var BRACKET = /[（(【\[][^）)】\]]*[）)】\]]/g;
  var SPLIT = /[；;，,、\/・\n]+/;
  /* 把一条释义切成若干个可检索的短释义：去括号注释、去「＝…」参见、按 ；，、/ 切 */
  function splitGloss(s) {
    if (!s) return [];
    s = String(s).replace(BRACKET, "").replace(BRACKET, "").replace(/[（(【\[][^）)】\]]*$/, "");
    var out = [];
    s.split(SPLIT).forEach(function (p) {
      p = p.replace(/^\s*=.*$/, "").replace(/[「」“”"'。？?！!]/g, "").replace(/^[～~\-\s]+|\s+$/g, "");
      var k = norm(p);
      if (k && out.indexOf(k) < 0) out.push(k);
    });
    return out;
  }

  /* primary: [[转写, 汉, 日, …, 频次(6)]]；wikt: [[转写, 汉, 英, 频次]] */
  function buildIndex(primary, wikt) {
    var ents = [], byW = {}, keys = {};
    function ent(w, freq, src) {
      var e = byW[w];
      if (!e) { e = byW[w] = { id: ents.length, w: w, f: 0, src: src }; ents.push(e); }
      if (freq > e.f) e.f = freq;
      return e;
    }
    function add(e, text, lang) {
      var ks = splitGloss(text);
      ks.forEach(function (k, i) {
        var arr = keys[k] || (keys[k] = []);
        arr.push([e.id, i, lang]);
      });
    }
    function reg(w, freq, src, zh, ja) {
      var e = ent(w, freq, src);
      add(e, zh, "z"); if (ja) add(e, ja, "j");
    }
    (primary || []).forEach(function (r) { reg(r[0], r[6] || 0, "p", r[1], r[2]); });
    (wikt || []).forEach(function (r) { if (r[1]) reg(r[0], r[3] || 0, "w", r[1], ""); });
    var list = Object.keys(keys), n = 0;
    ents.forEach(function (e) { e.has = 0; });
    list.forEach(function (k) { keys[k].forEach(function (x) { ents[x[0]].has = 1; }); });
    ents.forEach(function (e) { if (e.has) n++; });
    return { ents: ents, keys: keys, list: list, nEntries: n };
  }

  /* 单条查询：返回 [{w, tier, key, lang}]，已排序。tier 0 完全相同 1 开头 2 包含 */
  function search(ix, q) {
    q = norm(q);
    if (!q) return [];
    var best = {};
    var arr = ix.keys[q];
    function take(k, tier) {
      var hits = ix.keys[k];
      for (var i = 0; i < hits.length; i++) {
        var h = hits[i], e = ix.ents[h[0]], cur = best[e.w];
        var cand = { w: e.w, tier: tier, key: k, lang: h[2], pos: h[1], f: e.f, src: e.src };
        if (!cur || cand.tier < cur.tier || (cand.tier === cur.tier && cand.pos < cur.pos) || (cand.tier === cur.tier && cand.pos === cur.pos && cand.lang === "z" && cur.lang !== "z")) best[e.w] = cand;
      }
    }
    if (arr) take(q, 0);
    for (var i = 0; i < ix.list.length; i++) {
      var k = ix.list[i];
      if (k === q) continue;
      var at = k.indexOf(q);
      if (at === 0) take(k, 1); else if (at > 0) take(k, 2);
    }
    var out = Object.keys(best).map(function (w) { return best[w]; });
    out.sort(function (a, b) {
      return a.tier - b.tier || Math.min(a.pos, 3) - Math.min(b.pos, 3) || (a.src === "p" ? 0 : 1) - (b.src === "p" ? 0 : 1) ||
        a.key.length - b.key.length || b.f - a.f || (a.w < b.w ? -1 : 1);
    });
    return out;
  }

  /* 分词（最长匹配），不认识的字退到单字，供整句翻译与折叠备查。返回 [{seg, hits:[…前几个]}] */
  function segment(ix, q) {
    q = norm(q);
    var chars = Array.from(q), i = 0, segs = [], MAXL = 8;
    while (i < chars.length) {
      var found = 0;
      for (var l = Math.min(MAXL, chars.length - i); l >= 1; l--) {
        var s = chars.slice(i, i + l).join("");
        if (ix.keys[s]) { found = l; break; }
      }
      if (!found) found = 1;
      var seg = chars.slice(i, i + found).join("");
      if (/^[\s\u3000-\u303f\uff00-\uff0f，。、！？,.!?;:；：]+$/.test(seg)) { i += found; continue; }
      var all = search(ix, seg), ex = !!ix.keys[seg];
      if (!ex) all.sort(function (a, b) { return a.tier - b.tier || b.f - a.f; });   // 没有整条释义时，常用词优先
      segs.push({ seg: seg, hits: all.slice(0, 3), exact: ex });
      i += found;
    }
    return segs;
  }

  var CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3005\u30fc]/;
  function isCJK(s) { return CJK.test(s); }

  var core = { norm: norm, splitGloss: splitGloss, buildIndex: buildIndex, search: search, segment: segment, isCJK: isCJK };
  g.MZh = core;
  if (typeof module !== "undefined") module.exports = core;
  if (typeof document === "undefined") return;

  /* ---------- 界面 ---------- */
  var T = function (k, v) { return window.IME_I18N ? IME_I18N.t(k, v) : k; };
  var ILANG = window.IME_I18N ? IME_I18N.lang : "zh";
  var M = null, IX = null, mode = "zh", shown = 0, STEP = 40, lastRes = null, composing = false;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function itemOf(w) { return (M && M.E.byWord[w]) || { w: w, zh: "", ja: "", en: "", src: "c", freq: 0 }; }
  function hl(text, q) {
    var t = String(text), qq = String(q || "");
    if (!qq) return esc(t);
    var i = t.toLowerCase().indexOf(qq.toLowerCase());
    if (i < 0) { var nt = norm(t), ni = nt.indexOf(norm(qq)); if (ni < 0 || nt.length !== t.length) return esc(t); i = ni; qq = qq.slice(0, norm(qq).length); }
    return esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + qq.length)) + "</mark>" + esc(t.slice(i + qq.length));
  }
  function glossHTML(it, q, hit) {
    var parts = [];
    var gi = (window.GLOSS_I18N_A || {})[it.w];
    if (ILANG === "ko" && gi && gi.ko) parts.push(esc(gi.ko));
    else if (ILANG === "en" && gi && gi.en) parts.push(esc(gi.en));
    if (it.zh) parts.push(hl(it.zh, q));
    if (it.ja && norm(it.ja) !== norm(it.zh)) parts.push('<span class="zj">' + hl(it.ja, q) + "</span>");
    if (!parts.length && it.en) parts.push(esc(it.en));
    return parts.join(" · ") || T("no_gloss");
  }
  function rowHTML(it, q, hit, tierLabel) {
    var tag = (it.flag ? '<span class="tag dh">' + T("tag_check") + '</span>' : "") + (it.src === "w" ? '<span class="tag wk">' + T("tag_wiki") + '</span>' : "");
    var lab = tierLabel ? '<span class="zt t' + hit.tier + '">' + tierLabel[hit.tier] + "</span>" : "";
    return '<button class="zrow" type="button" data-w="' + esc(it.w) + '"><span class="zl"><span class="zw">' + esc(it.w) + tag + lab + '</span><span class="zg">' + glossHTML(it, q, hit) +
      '</span></span><span class="zm" lang="mnc" aria-hidden="true">' + esc(window.Manchu ? Manchu.toManchu(it.w) : "") + "</span></button>";
  }
  var TIERS = [T("tier_exact"), T("tier_prefix"), T("tier_contains")];

  /* 整句汉→满：直接呈现语法正确的满语句子，逐词是内部过程，默认隐藏，
   * 只折叠在「查看逐词」里。整句翻译复用 translate.js 的 analyzeChinese
   * （例句原译优先、满语语序、动词词尾）；它在本文件之后加载，运行时判空。 */
  var exState = "idle";
  function sentenceHTML(qv, segs) {
    var a = (g.MTranslate && g.MTranslate.analyzeChinese) ? g.MTranslate.analyzeChinese(qv) : null;
    var h = "";
    if (a && a.draft) {
      h += '<div class="zsent"><span class="zbadge ' + (a.exactExample ? "exact" : "draft") + '">' +
        (a.exactExample ? T("sent_exact") : T("sent_ref")) + '</span>' +
        '<span class="zsent-rom">' + esc(a.draft) + "</span></div>";
      if (a.note) h += '<p class="zhint">' + esc(a.note) + "</p>";
    } else {
      h += '<p class="zhint">' + T("sent_none") + '</p>';
    }
    var real = segs.filter(function (s) { return s.hits.length; });
    if (real.length) {
      h += '<details class="zfold"><summary>' + T("view_words") + '</summary>';
      segs.forEach(function (s) {
        h += '<div class="zseg">「' + esc(s.seg) + "」" + (s.exact ? "" : '<span class="zwarn">' + T("seg_contains") + '</span>') + "</div>";
        if (!s.hits.length) h += '<p class="zhint">' + T("seg_none") + '</p>';
        s.hits.forEach(function (x) { h += rowHTML(itemOf(x.w), s.seg, x, null); });
      });
      h += "</details>";
    }
    /* 例句库就绪后重渲染，规则句可升级为例句原译；只触发一次，输入变了不刷新 */
    if (exState === "idle" && g.MExamples && g.MExamples.ready && !g.EX_M && !g.EX_B_S) {
      exState = "loading";
      var snapshot = qv;
      g.MExamples.ready().then(function () {
        exState = "ready";
        if (mode === "zh" && $("zhIn").value.trim() === snapshot) render();
      }, function () { exState = "failed"; });
    }
    return h;
  }
  function isSentence(qv, res, segs) {
    if (/[\u3040-\u30ff]/.test(qv)) return false; /* 日文输入保持查词行为 */
    if (/[。！？?；;]$/.test(qv)) return true;
    var hasExact = res.some(function (r) { return r.tier === 0; });
    return !hasExact && segs.length >= 2;
  }

  function render() {
    var box = $("zhRes"), qv = $("zhIn").value.trim();
    if (!qv) { box.innerHTML = '<p class="zhint">' + (mode === "zh" ? T("lookup_hint_zh") : T("lookup_hint_mnc")) + "</p>"; lastRes = null; return; }
    var h = "";
    if (mode === "zh") {
      var res = search(IX, qv);
      lastRes = res;
      var segs = segment(IX, qv);
      if (isSentence(qv, res, segs)) {
        h += sentenceHTML(qv, segs);
      } else if (res.length) {
        var n = Math.min(shown || STEP, res.length);
        h += '<p class="zcount">' + T("found_n", { n: res.length }) + (res.length > n ? T("found_first", { n: n }) : "") + "</p>";
        for (var i = 0; i < n; i++) h += rowHTML(itemOf(res[i].w), qv, res[i], TIERS);
        if (res.length > n) h += '<button class="btn zmore" type="button" id="zhMore">' + T("show_more", { n: Math.min(STEP, res.length - n) }) + "</button>";
      } else {
        var real = segs.filter(function (s) { return s.hits.length; });
        if (!real.length) h += '<p class="zhint">' + esc(T("not_found", { q: qv })) + "</p>";
        else h += sentenceHTML(qv, segs);
      }
    } else {
      var q = g.MEngine ? MEngine.shortcuts(qv) : qv, items = M.E.suggest(q, "", 40, {});
      lastRes = items;
      if (!items.length) h += '<p class="zhint">' + T("no_match_dot") + '</p>';
      else { h += '<p class="zcount">' + T("mnc_cands", { n: items.length }) + "</p>"; items.forEach(function (it) { h += rowHTML(it, "", { tier: 0 }, null); }); }
    }
    box.innerHTML = h;
  }
  function setMode(m, userSet) {
    mode = m;
    var b = $("zhMode");
    b.textContent = m === "zh" ? T("lookup_mode_zh") : T("lookup_mode_mnc");
    b.setAttribute("aria-label", b.textContent);
    $("zhIn").placeholder = m === "zh" ? T("lookup_ph_zh") : T("lookup_ph_mnc");
    $("zhIn").setAttribute("inputmode", "text");
    $("zhIn").lang = m === "zh" ? "zh" : "en";
  }
  function onInput() {
    var v = $("zhIn").value;
    if (v.trim()) setMode(isCJK(v) ? "zh" : "mn");
    shown = 0; render();
  }

  function init() {
    M = g.__mime;
    if (!M || !M.E || !M.openDetail || !g.DICT_PRIMARY) return;
    var t0 = Date.now();
    IX = buildIndex(g.DICT_PRIMARY, g.DICT_WIKT);
    g.__mimeZh = { index: IX, ms: Date.now() - t0, keys: IX.list.length, entries: IX.nEntries, search: function (q) { return search(IX, q); } };
    var sec = document.createElement("section");
    sec.className = "zhq"; sec.id = "zhq";
    sec.innerHTML = '<div class="zhead"><label for="zhIn" class="zttl">' + T("lookup") + ' <span class="zsub">' + T("lookup_sub") + '</span></label><button class="btn zmode" id="zhMode" type="button">' + T("lookup_mode_zh") + '</button></div>' +
      '<div class="zhwrap"><input type="search" id="zhIn" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">' +
      '<button class="zhclear" id="zhClear" type="button" hidden aria-label="' + T("clear") + '">✕</button></div>' +
      '<div class="zres" id="zhRes" aria-live="polite"></div>';
    var ed = document.querySelector("main .editor");
    ed.parentNode.insertBefore(sec, ed);
    setMode("zh"); render();
    var inp = $("zhIn"), clr = $("zhClear");
    function syncClear() { clr.hidden = !inp.value; }
    clr.addEventListener("click", function () { inp.value = ""; shown = 0; render(); syncClear(); inp.focus(); });
    inp.addEventListener("input", syncClear);
    inp.addEventListener("compositionstart", function () { composing = true; });
    inp.addEventListener("compositionend", function () { composing = false; onInput(); });
    inp.addEventListener("input", function () { if (!composing) onInput(); });
    $("zhMode").addEventListener("click", function () { setMode(mode === "zh" ? "mn" : "zh"); shown = 0; render(); inp.focus(); });
    $("zhRes").addEventListener("click", function (e) {
      if (e.target.id === "zhMore") { shown = (shown || STEP) + STEP; render(); return; }
      var b = e.target.closest(".zrow"); if (b) M.openDetail(itemOf(b.dataset.w));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})(typeof window !== "undefined" ? window : globalThis);
