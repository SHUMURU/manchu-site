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
    if (it.zh) parts.push(hl(it.zh, q));
    if (it.ja && norm(it.ja) !== norm(it.zh)) parts.push('<span class="zj">' + hl(it.ja, q) + "</span>");
    if (!parts.length && it.en) parts.push(esc(it.en));
    return parts.join(" · ") || "（无释义）";
  }
  function rowHTML(it, q, hit, tierLabel) {
    var tag = (it.flag ? '<span class="tag dh">待核</span>' : "") + (it.src === "w" ? '<span class="tag wk">维基</span>' : "");
    var lab = tierLabel ? '<span class="zt t' + hit.tier + '">' + tierLabel[hit.tier] + "</span>" : "";
    return '<button class="zrow" type="button" data-w="' + esc(it.w) + '"><span class="zl"><span class="zw">' + esc(it.w) + tag + lab + '</span><span class="zg">' + glossHTML(it, q, hit) +
      '</span></span><span class="zm" lang="mnc" aria-hidden="true">' + esc(window.Manchu ? Manchu.toManchu(it.w) : "") + "</span></button>";
  }
  var TIERS = ["完全相同", "开头相同", "包含"];

  /* 整句汉→满：直接呈现语法正确的满语句子，逐词是内部过程，默认隐藏，
   * 只折叠在「查看逐词」里。整句翻译复用 translate.js 的 analyzeChinese
   * （例句原译优先、满语语序、动词词尾）；它在本文件之后加载，运行时判空。 */
  var exState = "idle";
  function sentenceHTML(qv, segs) {
    var a = (g.MTranslate && g.MTranslate.analyzeChinese) ? g.MTranslate.analyzeChinese(qv) : null;
    var h = "";
    if (a && a.draft) {
      h += '<div class="zsent"><span class="zbadge ' + (a.exactExample ? "exact" : "draft") + '">' +
        (a.exactExample ? "例句原译" : "满语参考·待核") + '</span>' +
        '<span class="zsent-rom">' + esc(a.draft) + "</span></div>";
      if (a.note) h += '<p class="zhint">' + esc(a.note) + "</p>";
    } else {
      h += '<p class="zhint">没有找到整句译法，可以换个说法，或者用更短的词再试。</p>';
    }
    var real = segs.filter(function (s) { return s.hits.length; });
    if (real.length) {
      h += '<details class="zfold"><summary>查看逐词</summary>';
      segs.forEach(function (s) {
        h += '<div class="zseg">「' + esc(s.seg) + "」" + (s.exact ? "" : '<span class="zwarn">（没有整条释义，按包含查）</span>') + "</div>";
        if (!s.hits.length) h += '<p class="zhint">没有找到。</p>';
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
    if (!qv) { box.innerHTML = '<p class="zhint">' + (mode === "zh" ? "输入中文或日文，例如：水、马、学习、说话、人" : "输入穆麟德夫拉丁转写，例如：muke、tacimbi") + "</p>"; lastRes = null; return; }
    var h = "";
    if (mode === "zh") {
      var res = search(IX, qv);
      lastRes = res;
      var segs = segment(IX, qv);
      if (isSentence(qv, res, segs)) {
        h += sentenceHTML(qv, segs);
      } else if (res.length) {
        var n = Math.min(shown || STEP, res.length);
        h += '<p class="zcount">找到 ' + res.length + " 个词" + (res.length > n ? "，先显示 " + n + " 个" : "") + "</p>";
        for (var i = 0; i < n; i++) h += rowHTML(itemOf(res[i].w), qv, res[i], TIERS);
        if (res.length > n) h += '<button class="btn zmore" type="button" id="zhMore">再显示 ' + Math.min(STEP, res.length - n) + " 个</button>";
      } else {
        var real = segs.filter(function (s) { return s.hits.length; });
        if (!real.length) h += '<p class="zhint">没有找到「' + esc(qv) + "」。可以换个说法，或者用更短的词再试。</p>";
        else h += sentenceHTML(qv, segs);
      }
    } else {
      var q = g.MEngine ? MEngine.shortcuts(qv) : qv, items = M.E.suggest(q, "", 40, {});
      lastRes = items;
      if (!items.length) h += '<p class="zhint">没有匹配的词。</p>';
      else { h += '<p class="zcount">满→汉：' + items.length + " 个候选</p>"; items.forEach(function (it) { h += rowHTML(it, "", { tier: 0 }, null); }); }
    }
    box.innerHTML = h;
  }
  function setMode(m, userSet) {
    mode = m;
    var b = $("zhMode");
    b.textContent = m === "zh" ? "汉→满 ⇄" : "满→汉 ⇄";
    b.setAttribute("aria-label", "当前方向：" + (m === "zh" ? "汉到满" : "满到汉") + "，点一下切换");
    $("zhIn").placeholder = m === "zh" ? "输入中文（或日文）查满语" : "输入拉丁转写查中文";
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
    sec.innerHTML = '<div class="zhead"><label for="zhIn" class="zttl">查词 <span class="zsub">汉→满 · 满→汉</span></label><button class="btn zmode" id="zhMode" type="button">汉→满 ⇄</button></div>' +
      '<input type="search" id="zhIn" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">' +
      '<div class="zres" id="zhRes" aria-live="polite"></div>';
    var ed = document.querySelector("main .editor");
    ed.parentNode.insertBefore(sec, ed);
    setMode("zh"); render();
    var inp = $("zhIn");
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
