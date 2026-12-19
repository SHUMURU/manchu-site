(function () {
  "use strict";
  var VERSION = "2026.12.19-88";
  var $ = function (id) { return document.getElementById(id); };
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var T = function (k, v) { return window.IME_I18N ? IME_I18N.t(k, v) : k; };
  var ILANG = window.IME_I18N ? IME_I18N.lang : "zh";
  function glossI18n(w) { return (window.GLOSS_I18N_A || {})[w] || null; }
  var opts = { auto: true, wikt: true, corpus: true, ja: true, forms: true, fs: 20, mfs: 44 };
  try { Object.assign(opts, JSON.parse(LS.get("mime-opts") || "{}")); } catch (e) {}
  function saveOpts() { LS.set("mime-opts", JSON.stringify(opts)); }

  var E = new MEngine.Engine({ primary: self.DICT_PRIMARY, wikt: self.DICT_WIKT, corpus: self.CORPUS_WORDS, corpusGloss: self.CORPUS_GLOSS, next: self.NEXT, store: LS });
  var ta = $("ta"), cands = $("cands"), list = $("candlist");
  var current = [];

  function toast(m) { var t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 2200); }

  /* 单词历史：与词典页共用 localStorage，查词/选词后自动留下。 */
  function historyTime(t) {
    if (!t) return "";
    var d = new Date(t), now = new Date(), hm = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return d.toDateString() === now.toDateString() ? hm : (d.getMonth() + 1) + "/" + d.getDate() + " " + hm;
  }
  function renderHistory() {
    var box = $("wordHistoryList"); if (!box || !window.ManjuWordHistory) return;
    var arr = ManjuWordHistory.list();
    $("wordHistoryCount").textContent = arr.length ? "（" + arr.length + "）" : "";
    $("wordHistoryClear").disabled = !arr.length;
    box.innerHTML = arr.length ? arr.map(function (e) {
      return '<div class="history-item"><button class="history-word" type="button" data-history-word="' + esc(e.w) + '"><span class="w">' + esc(e.w) + '</span>' +
        (e.zh ? '<span class="history-zh">' + esc(e.zh) + '</span>' : '') +
        '<span class="history-time">' + esc(historyTime(e.t)) + '</span></button>' +
        '<button class="history-del" type="button" data-history-del="' + esc(e.w) + '" aria-label="' + T("history_del") + ' ' + esc(e.w) + '">×</button></div>';
    }).join("") : '<p class="hint">' + T("history_empty") + '</p>';
  }
  function recordHistory(it, src) {
    if (!it || !it.w || !window.ManjuWordHistory) return;
    if (MEngine.isExcluded && MEngine.isExcluded(it.w, it.zh)) return;
    ManjuWordHistory.add(it.w, it.zh || gloss(it), src || "ime");
    renderHistory();
  }

  /* 拿到光标前正在打的词、以及前一个词 */
  var WORD = /[a-zšūžA-ZŠŪŽ']+$/;
  function context() {
    var pos = ta.selectionStart, before = ta.value.slice(0, pos);
    var m = before.match(WORD), cur = m ? m[0] : "";
    var rest = before.slice(0, before.length - cur.length);
    var pm = rest.match(/([a-zšūž']+)[ \u00a0]+$/i);
    return { pos: pos, cur: cur, prev: pm ? pm[1].toLowerCase() : "", endsSpace: /[ \u00a0]$/.test(before) || false };
  }

  function gloss(it) {
    if (it.form) return it.form.all ? T("all_forms", { w: it.form.lemma }) : it.form.label.split("（")[0];
    var parts = [];
    var gi = glossI18n(it.w);
    if (ILANG === "ko" && gi && gi.ko) parts.push(gi.ko);
    else if (ILANG === "en" && gi && gi.en) parts.push(gi.en);
    if (it.zh) parts.push(it.zh);
    if (opts.ja && it.ja) parts.push(it.ja);
    if (it.en && (!it.zh || it.src === "w" || it.zhSrc)) parts.push(it.en);
    if (!parts.length && it.src === "c") {
      var vi0 = verbInfo(it.w);
      if (vi0 && !vi0.self) { var g0 = shortGloss(vi0.deriv ? vi0.base : vi0.lemma); parts.push("＝ " + vi0.lemma + (g0 ? "（" + g0 + "）" : "") + " 的" + vi0.label.split("（")[0]); }
      else parts.push(T("corpus_nogloss"));
    }
    return parts.join(" · ");
  }
  function tags(it, isNext) {
    var t = "";
    if (it.form) return it.form.all ? "" : '<span class="tag fm">' + T("tag_form") + '</span>';
    if (isNext) t += '<span class="tag next">' + T("tag_next") + '</span>';
    if (it.flag) t += '<span class="tag dh">' + T("tag_check") + '</span>';
    if (it.ref && it.ref.indexOf("Mini Buleku（锡伯语）#") === 0) t += '<span class="tag sb">' + T("tag_sibe") + '</span>';
    if (it.ref && it.ref.indexOf("Harlez 1884") === 0) t += '<span class="tag tr">' + T("tag_tr") + '</span>';
    if (it.src === "w") t += '<span class="tag wk">' + T("tag_wiki") + '</span>';
    if (it.src === "c") t += '<span class="tag cp">' + T("tag_corpus") + '</span>';
    if (it.src === "g") t += '<span class="tag cp">' + T("tag_added") + '</span>';
    return t;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var isNext = false;
  function refresh() {
    var c = context(), f = { wikt: opts.wikt, corpus: opts.corpus };
    if (c.cur) { current = E.suggest(c.cur, c.prev, 60, f); isNext = false; }
    else if (c.prev && c.endsSpace) { current = E.following(c.prev, 20).filter(function (it) { return (opts.wikt || it.src !== "w") && (opts.corpus || it.src !== "c"); }); isNext = true; }
    else { current = []; isNext = false; }
    if (opts.forms && !composing) {
      var fch = [];
      if (c.cur) fch = typingFormChips(c.cur.toLowerCase());
      else if (c.prev && c.endsSpace) { var pvi = verbInfo(c.prev); if (pvi && pvi.self) fch = topFormChips(pvi.lemma); }
      if (fch.length) current = fch.concat(current);
    }
    cands.innerHTML = current.length ? current.slice(0, 40).map(function (it, i) {
      return '<button class="cand' + (it.form ? " fm" + (it.form.all ? " all" : "") : "") + '" data-i="' + i + '" role="option"><span class="w">' + esc(it.w) + tags(it, isNext) + '</span><span class="g">' + esc(gloss(it) || " ") + "</span></button>";
    }).join("") : '<span class="empty">' + (ta.value ? T("no_match") : T("start_typing")) + "</span>";
    cands.scrollLeft = 0;
    if (!list.hidden) renderList();
    updateOut();
    updateExBar();
    updateVBar();
  }
  function renderList() {
    list.innerHTML = current.length ? current.map(function (it, i) {
      var g = [], vi = it.form ? null : verbInfo(it.w), canV = it.form ? !it.form.all : (MVerbs.isLemma(it.w) || (vi && !vi.weak));
      if (it.form) g.push(it.form.all ? esc(T("all_forms_full", { w: it.form.lemma })) : esc(T("form_of", { w: it.form.lemma, label: it.form.label })));
      else {
        if (it.zh) g.push(T("gloss_zh") + esc(it.zh) + (it.zhSrc === "w" ? '<span class="tag wk">' + T("tag_wiki") + '</span>' : ""));
        if (it.ja) g.push(T("gloss_ja") + esc(it.ja));
        var gi = glossI18n(it.w); if (gi && gi.ko) g.push(T("gloss_ko") + esc(gi.ko) + '<span class="tag dh">' + T("mt_badge") + '</span>'); if ((gi && gi.en) || it.en) g.push(T("gloss_en") + esc((gi && gi.en) || it.en) + (gi && gi.en ? '<span class="tag dh">' + T("mt_badge") + '</span>' : (it.eu ? '<span class="tag eu">' + T("tag_en_unchecked") + '</span>' : "")) + (it.enSrc === "w" ? '<span class="tag wk">' + T("tag_wiki") + '</span>' : ""));
        if (it.fr) g.push(T("gloss_fr") + esc(it.fr));
        if (!g.length && it.src === "c" && vi && !vi.self) g.push(esc(gloss(it)));
      }
      var src = it.form ? T("form_tap") : it.src === "p" ? T("src_primary") + esc(it.ref || "") + (it.zhSrc === "g" && it.glossNote ? T("gloss_src") + it.glossNote : "") : it.src === "w" ? T("src_wiki") + (it.zhSrc === "g" && it.glossNote ? T("gloss_src") + it.glossNote : "") : it.src === "g" ? T("src_added") + (it.glossNote ? T("gloss_src") + it.glossNote : "") : T("src_corpus", { n: it.freq }) + (it.glossNote ? T("gloss_src") + it.glossNote : "");
      if (it.flag) src += " · " + esc(it.flag);
      return '<div class="cirow' + (canV ? " hasv" : "") + '"><button class="ci" data-i="' + i + '"><span class="w">' + esc(it.w) + "</span>" + tags(it, isNext) +
        '<span class="g">' + (g.join("　") || T("no_gloss")) + '</span><span class="s">' + src + '</span></button>' + (it.form && it.form.all ? "" : '<button class="exbtn" data-i="' + i + '" aria-label="' + esc(T("ex_aria", { w: it.w })) + '">' + T("ex_btn") + '</button>') + (canV ? '<button class="vbbtn" data-i="' + i + '" aria-label="' + esc(T("form_aria", { w: it.w })) + '">' + T("form_btn") + '</button>' : "") + "</div>";
    }).join("") : '<p class="hint" style="padding:10px">' + T("no_cand") + '</p>';
  }

  function insertAt(text, replaceLen) {
    var pos = ta.selectionStart, end = ta.selectionEnd, v = ta.value;
    var start = pos - (replaceLen || 0);
    ta.value = v.slice(0, start) + text + v.slice(end);
    var np = start + text.length;
    ta.setSelectionRange(np, np);
  }
  function pick(i) { pickItem(current[i]); }
  function pickItem(it) {
    if (!it) return;
    if (it.form && it.form.all) { openVerb(it.form.lemma); return; }
    recordHistory(it, "ime-pick");
    var c = context();
    if (it.form && !c.cur && c.prev && c.endsSpace) { replacePrev(it.w); persist(); refresh(); keepFocus(); return; }
    var after = ta.value.slice(ta.selectionEnd);
    insertAt(it.w + (/^[ \u00a0]/.test(after) ? "" : " "), c.cur.length);
    if (/^[ \u00a0]/.test(after)) ta.setSelectionRange(ta.selectionStart + 1, ta.selectionStart + 1);
    var last = it.w.split(" ").pop();
    E.record(c.prev, it.w);
    if (it.w.indexOf(" ") > 0) { var ws = it.w.split(" "); for (var k = 1; k < ws.length; k++) E.record(ws[k - 1], ws[k]); }
    void last;
    persist(); refresh(); keepFocus();
  }
  function keepFocus() { try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); } }

  /* 点按而不让 textarea 失去焦点（iPhone 键盘不会收起）；横向滑动候选栏时不触发 */
  function onTap(el, sel, fn, onLong) {
    var sx = 0, sy = 0, moved = false, tgt = null, timer = null, fired = false;
    function clr() { if (timer) { clearTimeout(timer); timer = null; } }
    el.addEventListener("touchstart", function (e) {
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY; moved = false; fired = false; tgt = e.target.closest(sel); clr();
      if (onLong && tgt) { var tg = tgt; timer = setTimeout(function () { if (!moved) { fired = true; onLong(tg); } }, 520); }
    }, { passive: true });
    el.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8) { moved = true; clr(); } }, { passive: true });
    el.addEventListener("touchend", function (e) { clr(); if (tgt && !moved && !fired) { e.preventDefault(); fn(tgt); } else if (fired) e.preventDefault(); tgt = null; });
    el.addEventListener("touchcancel", function () { clr(); tgt = null; });
    el.addEventListener("mousedown", function (e) { if (e.target.closest(sel)) e.preventDefault(); });
    el.addEventListener("click", function (e) { var b = e.target.closest(sel); if (b) fn(b); });
    if (onLong) el.addEventListener("contextmenu", function (e) { var b = e.target.closest(sel); if (b) { e.preventDefault(); onLong(b); } });
  }

  var composing = false;
  ta.addEventListener("compositionstart", function () { composing = true; });
  ta.addEventListener("compositionend", function () { composing = false; onInput(); });
  function onInput() {
    if (composing) return;
    if (opts.auto) {
      var pos = ta.selectionStart, v = ta.value;
      var a = MEngine.shortcuts(v.slice(0, pos)), b = MEngine.shortcuts(v.slice(pos));
      if (a + b !== v) { ta.value = a + b; ta.setSelectionRange(a.length, a.length); }
    }
    persist(); refresh();
  }
  ta.addEventListener("input", onInput);
  ["keyup", "click", "select"].forEach(function (ev) { ta.addEventListener(ev, function (e) { if (ev === "keyup" && !/Arrow|Home|End/.test(e.key)) return; refresh(); }); });

  onTap(cands, ".cand", function (b) { pick(+b.dataset.i); }, function (b) { openDetail(current[+b.dataset.i]); });
  onTap(list, ".ci, .exbtn, .vbbtn", function (b) {
    if (b.classList.contains("exbtn")) { openDetail(current[+b.dataset.i]); return; }
    if (b.classList.contains("vbbtn")) { var ci = current[+b.dataset.i], cv = ci.form ? { lemma: ci.form.lemma, id: ci.form.id, self: false } : verbInfo(ci.w); if (cv) openVerb(cv.lemma, cv.self ? "" : cv.id, ci.form ? ci.w : ci.w); return; }
    pick(+b.dataset.i); list.hidden = true; $("moreBtn").innerHTML = T("more");
  }, function (b) { openDetail(current[+b.dataset.i]); });
  function exampleTarget() {
    var c = context(), w = null;
    if (c.cur) {
      var lw = c.cur.toLowerCase();
      if (E.byWord[lw]) w = lw;
      else if (current[0]) w = current[0].w;
    } else if (c.prev) w = c.prev;
    if (!w) return null;
    /* 词典里没有的词（已删的无释义词等）不合成详情页，免得又打开
       「无释义、0例句」的空卡片。 */
    return E.byWord[w] || null;
  }
  function updateExBar() {
    var it = exampleTarget(), b = $("exBarBtn");
    if (!it) { b.disabled = true; b.textContent = T("exbar_none"); b.dataset.w = ""; }
    else { b.disabled = false; b.innerHTML = esc(T("exbar_word", { w: it.w })).replace(esc(it.w), '<span class="w">' + esc(it.w) + '</span>'); b.dataset.w = it.w; }
  }
  $("exBarBtn").addEventListener("click", function () {
    var it = exampleTarget();
    if (it) openDetail(it); else toast(T("exbar_toast"));
  });
  onTap($("special"), ".key", function (b) {
    if (b.dataset.act === "bs") {
      var s = ta.selectionStart, e2 = ta.selectionEnd;
      if (s !== e2) insertAt("", 0); else if (s > 0) { var arr = Array.from(ta.value.slice(0, s)); arr.pop(); var nb = arr.join(""); ta.value = nb + ta.value.slice(s); ta.setSelectionRange(nb.length, nb.length); }
    } else insertAt(b.dataset.ins, 0);
    persist(); refresh(); keepFocus();
  });
  $("moreBtn").addEventListener("click", function () {
    list.hidden = !list.hidden; this.innerHTML = list.hidden ? T("more") : T("less"); if (!list.hidden) renderList();
  });

  /* ---- 例句面板 ---- */
  var sheetItem = null;
  function mark(rom, pos, len) {
    var k = -1;
    return esc(rom).replace(/[a-zšūž']+/gi, function (m) {
      if (!m.replace(/'/g, "")) return m;
      k++; return (pos >= 0 && k >= pos && k < pos + len) ? "<mark>" + m + "</mark>" : m;
    });
  }
  function markWord(rom, w) {
    var ws = w.split(" "), stem = w.slice(-3) === "mbi" ? w.slice(0, -3) : w;
    var toks = rom.toLowerCase().match(/[a-zšūž']+/g) || [], pos = -1;
    for (var i = 0; i < toks.length; i++) {
      if (ws.length === 1 ? (toks[i] === w || toks[i] === w + "i" || toks[i] === w + "de" || toks[i] === w + "ci" || (w.slice(-3) === "mbi" && toks[i].indexOf(stem) === 0)) : toks.slice(i, i + ws.length).join(" ") === w) { pos = i; break; }
    }
    return mark(rom, pos, ws.length);
  }
  function enLine(rom, src) {
    var e = MExamples.en(rom); if (!e) return "";
    var tag = e.k === 1 ? '<span class="tag bk">' + (/^Fraser/.test(src || "") ? "Fraser 原英文" : "原英文") + "</span>" : e.k === 0 ? ' <span class="tag tr">转译·待核</span>' : "";
    return '<div class="en">' + esc(e.t) + (e.k === 1 ? " " + tag : tag) + "</div>";
  }
  function exHTML(kind, e, w, idx, vst) {
    var h = '<div class="ex' + (kind === "m" ? " model" : "") + '" data-kind="' + kind + '" data-idx="' + idx + '">';
    h += '<div class="exmeta">' + (e.ang ? '<span class="tag ang">用法：' + esc(e.ang) + "</span>" : "") + "</div>";
    h += '<div class="lat">' + (kind === "b" ? mark(e.rom, e.pos, e.len) : markWord(e.rom, w)) + "</div>";
    h += '<div class="mini" lang="mnc"><span class="mnc"></span></div>';
    h += '<div class="zh">' + esc(e.zh) + (e.flag ? (/^Fraser 1924/.test(e.src || "") ? ' <span class="tag tr">转译·待核</span>' : ' <span class="tag dh">待核</span>') : "") + "</div>";
    h += enLine(e.rom, e.src);
    if (kind === "b") { h += '<div class="src">出处：' + esc(e.src) + ' <span class="noaud">朗读为机器合成</span></div>'; }
    else h += '<div class="src">场景：' + esc(e.cat) + " · 自拟·待核，不是满语原文 <span class=\"noaud\">朗读为机器合成</span></div>";
    h += sentRow(e.rom, vst);
    h += '<div class="btns"><button data-a="lat">复制拉丁</button><button data-a="mnc">复制满文</button><button data-a="conv">转满文</button><button data-a="use">加到输入框</button></div></div>';
    return h;
  }
  /* ---- 锡伯语录音（Mini Buleku）：单词发音 + 锡伯语有声例句 ---- */
  var AUD_LICENSE = '<a href="https://minibuleku.github.io/" target="_blank" rel="noopener">Mini Buleku</a>（minibuleku.github.io）· 发音人 孟荣路 · <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/deed.zh-hans" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a>';
  /* ---- 机器合成朗读（Piper 土耳其语声音；非母语、仅供参考）：每个词、每个例句各一个紫色按钮，和锡伯语真人录音按钮分开 ---- */
  var TTS_LBL = "机器合成·非母语";
  /* 一个紫色按钮：voice 'A' 男声 ♂ / 'D' 女声 ♀（kind w 词头与变形、s 例句）。没有这个文本的录音就不出按钮。
   * label 可覆盖按钮文案（非动词单词只写「朗读」，图标仍 ♀、data-v=D 以便蒙古女声覆盖层生效）。 */
  function ttsBtn(text, kind, compact, aria, voice, label) {
    if (!MTts.ok(text, kind)) return "";
    var v = voice || "A", ico = MTts.VICO[v], lbl = label || MTts.VLBL[v];
    return '<button class="abtn tbtn' + (compact ? " tc" : "") + '" data-tts="' + esc(text) + '" data-k="' + kind + '" data-v="' + v + '"' + (compact ? ' data-compact="1"' : "") + ' data-ico="' + ico + '" data-lbl="' + lbl + '" aria-label="' + esc(aria || (kind === "s" ? "机器合成" + MTts.VLBL[v] + "朗读这个句子（非母语）" : "机器合成" + MTts.VLBL[v] + "朗读 " + text + "（非母语）")) + '" aria-pressed="false">' + ico + (compact ? "" : " " + lbl) + "</button>";
  }
  /* 是不是动词（原形或变形形）：原形在动词表里，或 analyze 有 exact 命中。 */
  function isVerbWord(text) {
    var w = String(text || "").toLowerCase().trim();
    if (!w || typeof MVerbs === "undefined") return false;
    if (MVerbs.isLemma(w)) return true;
    return (MVerbs.analyze(w) || []).some(function (a) { return a.exact; });
  }
  /* 词头、变形：动词保持男声、女声两个按钮（男声没过检查的只有女声）；
   * 非动词单词只出一个「♀ 朗读」按钮（data-v=D）：已进蒙古女声覆盖层的播蒙古女声，未覆盖播旧女声。 */
  function ttsRow(text, kind) {
    var b = "";
    if (kind === "w" && !isVerbWord(text)) {
      b = ttsBtn(text, kind, false, "机器合成朗读 " + text + "（非母语）", "D", "朗读");
    } else {
      ["A", "D"].forEach(function (v) { if (MTts.has(text, kind, v)) b += ttsBtn(text, kind, false, null, v); });
      if (!b && MTts.ok(text, kind)) b = ttsBtn(text, kind, false, null, "A");   // 旧录音的文本（含认不出的词）：一个按钮
    }
    return b ? '<div class="audrow trow">' + b + "</div>" : "";
  }
  /* 例句：一个按钮，声音按说话人性别或顺序（MTts.pick）；vst＝{n:0}，每个词一个计数器。 */
  function sentRow(text, vst, aria) {
    var v = MTts.pick(text, vst), b = ttsBtn(text, "s", false, aria, v);
    return b ? '<div class="audrow trow">' + b + "</div>" : "";
  }
  function audBtn(path, label, alt, aria) { return '<button class="abtn' + (alt ? " alt" : "") + '" data-aud="' + esc(path) + '" data-lbl="' + esc(label) + '" aria-label="' + esc(aria || label) + '" aria-pressed="false">▶ ' + esc(label) + "</button>"; }
  function audioWordHTML(w) {
    if (!MAudio.loaded()) return "";
    var p = MAudio.word(w); if (!p) return "";
    var h = '<div class="audw"><div class="audrow">' + audBtn(p, "锡伯语口语·同源词", false, "播放 " + w + " 的锡伯语口语录音（同源词，不是满语读音）");
    var pw = MAudio.wordWritten(w); if (pw) h += audBtn(pw, "书面读法·锡伯语", true, "播放 " + w + " 的锡伯语书面读法录音");
    return h + '</div><p class="audnote">这是<b>锡伯语</b>发音人读的<b>同源词</b>，<b>不是满语读音</b>，也不是这个词的标准满语读法。录音：' + AUD_LICENSE + '；原样播放，未剪辑。</p></div>';
  }
  function sibeItem(i, w) {
    var s = MAudio.sentence(i);
    var h = '<div class="sbex"><div class="sp"><b>口语转写</b> ' + esc(s.spoken) + '</div><div class="lat"><b class="lb">书面罗马字</b> ' + (w ? markWord(s.written, w) : esc(s.written)) + '</div><div class="zh">' + esc(s.zh) + "</div>";
    if (s.en) h += '<div class="en">' + esc(s.en) + "</div>";
    h += '<div class="audrow">' + audBtn(s.spokenPath, "锡伯语口语", false, "播放这句的锡伯语口语录音");
    if (s.writtenPath) h += audBtn(s.writtenPath, "书面读法", true, "播放这句的锡伯语书面读法录音");
    h += "</div>";
    var tb = ttsBtn(sibeMoll(s.written), "s", false, "机器合成朗读这句的书面罗马字（非母语，和孟荣路的录音对比）", MTts.pick(sibeMoll(s.written), null));
    if (tb) h += '<div class="audrow trow">' + tb + '</div><p class="audnote cmp">蓝色＝孟荣路读的<b>锡伯语口语</b>（真人录音）；紫色＝按<b>书面罗马字</b>机器合成（非母语），可以对比口语和书面读法的差别。</p>';
    return h + "</div>";
  }
  /* Mini Buleku 的书面罗马字：x＝š、v＝ū，换成穆麟德转写再合成 */
  function sibeMoll(t) { return String(t).toLowerCase().replace(/x/g, "š").replace(/v/g, "ū"); }
  function sibeSection(w) {
    if (!MAudio.loaded()) return "";
    var ix = MAudio.linked(w); if (!ix.length) return "";
    return '<div class="exsec sb">锡伯语有声例句 <span class="tag sb">锡伯语 · 非满语</span></div>' +
      '<p class="exnote">下面是<b>锡伯语</b>口语录音和转写，与上面的满语例句分开：口语转写是锡伯语的实际读音，书面罗马字（原表记，x＝š、v＝ū）是对应的书面写法，不是满语文献里的原句。</p>' +
      ix.map(function (i) { return sibeItem(i, w); }).join("") + '<p class="audnote">录音：' + AUD_LICENSE + '；原样播放，未剪辑。</p>';
  }
  function renderDetail(it) {
    var w = it.w, bs = MExamples.books(w), ms = MExamples.modern(w), h = "";
    var vi = verbInfo(w);
    if (vi) h += '<button class="vlink" data-vl="' + esc(vi.lemma) + '" data-vw="' + esc(w) + '" data-vf="' + (vi.self ? "" : vi.id) + '">' + (vi.self ? "查看全部变形（juraka、jurafi、jurara 这类）›" : "「" + esc(w) + "」是 " + esc(vi.lemma) + " 的" + esc(vi.label) + " · 查看全部变形 ›") + "</button>";
    h += '<div class="ttsw">' + ttsRow(w, "w") + '<p class="audnote">' + (isVerbWord(w)
      ? "机器合成的男声、女声按规则读这个转写，<b>不是母语者录音</b>，只能当参考。动词保持原口音。"
      : "机器合成朗读按规则读这个转写，<b>不是母语者录音</b>，只能当参考。非动词词逐步换蒙古女声（已覆盖 " + MTts.mnCount() + " 个词），未覆盖的暂播旧女声。") + "</p></div>";
    h += audioWordHTML(w);
    var tot = bs.length + ms.length;
    h += '<p class="excount">共 ' + tot + " 个例句" + (tot >= 3 ? "，每句标出不同的用法角度" : "（还不到 3 个，待补）") + "。</p>";
    /* 展示顺序（2026-12-19 用户要求）：现代口语日常例句在前，古文献书中例句在后 */
    var vst = { n: 0 };   // 例句的声音：说话人性别明确的固定男/女，其余按顺序 男、女、男、女（日常例句和书中例句连着数）
    h += '<div class="exsec">日常例句 <span class="tag zn">自拟·待核</span>' + (ms.length ? ' <span class="exn">' + ms.length + " 句</span>" : "") + "</div>";
    h += '<p class="exnote">用现代人日常说话的口吻（吃穿住行、家人、学校、买东西、工作、心情）写的穆麟德转写满语。是我们自己写的，没有母语者审校，不是文献里的原句；用词只取词典、教程、语料里出现过的，动词变化形按本站规则生成。朗读的声音：说话人性别明确的句子（如「国王说：……」「姑娘回答：……」）固定用男声或女声；性别看不出来的，同一个词下面按顺序男声、女声、男声、女声……轮流读。</p>';
    h += ms.length ? ms.map(function (e, i) { return exHTML("m", e, w, i, vst); }).join("") : '<p class="exempty">这个词还没有写日常例句。</p>';
    h += '<div class="exsec">书中例句 <span class="tag bk">真实语料</span>' + (bs.length ? ' <span class="exn">' + bs.length + " 句</span>" : "") + "</div>";
    h += '<p class="exnote">原句取自你的逐句对照转写和进阶教程（清代原典），汉译是你自己的稿子；拼写照原书，不改。每个词最多选 3 句，尽量是不同的用法（不同变化形、格助词、搭配、疑问/否定）。</p>';
    h += bs.length ? bs.map(function (e, i) { return exHTML("b", e, w, i, vst); }).join("") : '<p class="exempty">语料里没有找到包含「' + esc(w) + '」或它的变化形的句子。</p>';
    h += sibeSection(w);
    return h;
  }
  /* 每个例句下面直接显示满文（竖写小字）；文字用 textContent 填，避免转义问题 */
  function fillMini(root, w) {
    var bs = MExamples.books(w), ms = MExamples.modern(w);
    Array.prototype.forEach.call(root.querySelectorAll(".ex"), function (box) {
      var e = box.dataset.kind === "b" ? bs[+box.dataset.idx] : ms[+box.dataset.idx], m = box.querySelector(".mini .mnc");
      if (e && m) m.textContent = Manchu.toManchu(e.rom);
    });
  }
  function openDetail(it) {
    if (!it) return;
    if (MEngine.isExcluded && MEngine.isExcluded(it.w, it.zh)) { toast("这个词已删除"); return; }
    recordHistory(it, "ime-detail");
    sheetItem = it;
    $("shWord").innerHTML = esc(it.w) + tags(it, false);
    $("shGloss").textContent = [it.zh, opts.ja && it.ja, it.en && (it.en + (it.eu ? "（英文未核对）" : "")), it.fr && ("法：" + it.fr)].filter(Boolean).join(" · ") || (gloss(it).indexOf("语料词") === 0 ? "" : gloss(it)) || "（无释义）";
    $("shBody").innerHTML = '<p class="exempty">正在加载例句…</p>';
    $("sheetbg").hidden = false; $("sheet").hidden = false; document.body.style.overflow = "hidden";
    var cur = it;
    var pa = MAudio.ready().catch(function () {});
    MExamples.ready().then(function () { return pa; }).then(function () { if (sheetItem === cur) { $("shBody").innerHTML = renderDetail(cur); fillMini($("shBody"), cur.w); } },
      function () { if (sheetItem === cur) $("shBody").innerHTML = '<p class="exempty">例句还没下载。联网打开一次后，以后离线也能看。</p>'; });
  }
  function closeDetail() { MAudio.stop(); sheetItem = null; $("sheet").hidden = true; $("sheetbg").hidden = true; document.body.style.overflow = ""; }
  $("shClose").addEventListener("click", closeDetail); $("sheetbg").addEventListener("click", closeDetail);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheetItem) closeDetail(); });
  $("shInsert").addEventListener("click", function () { var it = sheetItem; closeDetail(); pickItem(it); });
  $("shBody").addEventListener("click", function (e) {
    var vl = e.target.closest("button[data-vl]"); if (vl) { openVerb(vl.dataset.vl, vl.dataset.vf, vl.dataset.vw); return; }
    var bt = e.target.closest("button[data-a]"); if (!bt) return;
    var box = bt.closest(".ex"), kind = box.dataset.kind, idx = +box.dataset.idx, w = sheetItem.w;
    var e0 = kind === "b" ? MExamples.books(w)[idx] : MExamples.modern(w)[idx]; if (!e0) return;
    var a = bt.dataset.a;
    if (a === "lat") copy(e0.rom, "拉丁句子");
    else if (a === "mnc") copy(Manchu.toManchu(e0.rom), "满文句子");
    else if (a === "conv") {
      var m = box.querySelector(".mout");
      if (m) { m.remove(); bt.textContent = "转满文"; }
      else { m = document.createElement("div"); m.className = "mout"; m.innerHTML = '<span class="mnc" lang="mnc"></span>'; m.firstChild.textContent = Manchu.toManchu(e0.rom); box.appendChild(m); bt.textContent = "收起满文"; setTimeout(function () { m.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 50); }
    } else if (a === "use") {
      var pos = ta.selectionStart, v = ta.value, pre = v.slice(0, pos), need = pre && !/[ \n]$/.test(pre) ? " " : "";
      ta.value = pre + need + e0.rom + " " + v.slice(ta.selectionEnd); var np = (pre + need + e0.rom + " ").length; ta.setSelectionRange(np, np);
      persist(); refresh(); toast(T("added_input"));
    }
  });

  /* ---- 动词变形 ---- */
  var VLEM = [];
  E.items.forEach(function (it) { if (!it.multi && /mbi$/.test(it.w) && it.w.length >= 4) VLEM.push(it.w); });
  MVerbs.init(VLEM, self.VPROF || {});
  function shortGloss(w) {
    var it = E.byWord[w]; if (!it) return "";
    var z = (it.zh || it.en || "").split(/[；;,]/)[0];
    return z.length > 14 ? z.slice(0, 14) + "…" : z;
  }
  function verbInfo(w) {
    w = (w || "").toLowerCase();
    if (w.length < 4) return null;
    var it = E.byWord[w], as = MVerbs.analyze(w);
    if (!as.length) return null;
    var me = as.filter(function (a) { return a.id === "pres" && a.exact; })[0];
    if (me) return { lemma: me.lemma, id: "pres", self: true, deriv: me.deriv, base: me.base };
    as = as.filter(function (a) { return !(a.id === "imp" && it); });
    if (!as.length) return null;
    var a = as[0], isNonVerb = !!it && it.src !== "c" && !/mbi$/.test(w);
    return { lemma: a.lemma, id: a.id, label: a.label, exact: a.exact, deriv: a.deriv, base: a.base, weak: isNonVerb || !a.exact };
  }
  function vTarget() { var c = context(); return c.cur ? c.cur.toLowerCase() : (c.prev || ""); }
  function updateVBar() {
    var b = $("vana"), w = vTarget(), vi = w ? verbInfo(w) : null;
    if (vi && vi.id === "imp" && !vi.self && context().cur) vi = null;   // 正在打的词刚好等于词干时不打扰
    if (!vi) { b.hidden = true; b.dataset.l = ""; return; }
    var g = shortGloss(vi.deriv ? vi.base : vi.lemma), gl = g ? "（" + esc(g) + "）" : "", t;
    if (vi.self) t = "<b>" + esc(vi.lemma) + "</b>" + gl + " 是动词，点这里看它的全部变形";
    else t = "<b>" + esc(w) + "</b> ＝ " + esc(vi.lemma) + gl + " 的<b>" + esc(vi.label) + "</b>" + (vi.weak ? "（也可能是别的词）" : "");
    $("vanaTxt").innerHTML = t; b.hidden = false; b.dataset.l = vi.lemma; b.dataset.f = vi.self ? "" : vi.id; b.dataset.w = w;
  }
  $("vana").addEventListener("click", function () { var b = this; if (b.dataset.l) openVerb(b.dataset.l, b.dataset.f || "", b.dataset.w); });
  var CHIP_IDS = ["perf", "fi", "impf", "me", "ci", "rakū", "ki", "habi"];
  function formItem(lemma, r, show) {
    return { w: r.main, zh: "", ja: "", en: "", src: "f", freq: 0, form: { lemma: lemma, id: r.id, label: r.label, show: show } };
  }
  function topFormChips(lemma) {
    var rows = MVerbs.conjugate(lemma), by = {}, out = [];
    rows.forEach(function (r) { by[r.id] = r; });
    CHIP_IDS.forEach(function (id) { if (by[id]) out.push(formItem(lemma, by[id])); });
    out.push({ w: "全部变形 ›", zh: "", ja: "", en: "", src: "f", freq: 0, form: { all: true, lemma: lemma } });
    return out;
  }
  function typingFormChips(cur) {
    var out = [], seen = {};
    for (var i = cur.length - 1; i >= 3 && out.length < 8; i--) {
      var lemma = cur.slice(0, i) + "mbi";
      if (!MVerbs.isLemma(lemma) || lemma === cur) continue;
      MVerbs.conjugate(lemma).forEach(function (r) {
        [r.main].concat(r.alts).forEach(function (s, k) {
          if (out.length >= 8 || seen[s] || s.indexOf(" ") > 0 || s.lastIndexOf(cur, 0) !== 0 || s.length <= i) return;
          seen[s] = 1; out.push(formItem(lemma, r));
          if (k > 0) out[out.length - 1].w = s;
        });
      });
    }
    return out;
  }
  function replacePrev(text) {
    var pos = ta.selectionStart, before = ta.value.slice(0, pos), m = before.match(/([a-zšūž']+)([ \u00a0]+)$/i);
    if (!m) { insertAt(text + " ", 0); return; }
    var start = before.length - m[0].length;
    ta.value = before.slice(0, start) + text + m[2] + ta.value.slice(ta.selectionEnd);
    var np = start + text.length + m[2].length; ta.setSelectionRange(np, np);
  }
  /* 面板里点形式：替换正在打的词 / 刚打完的动词，或直接插入 */
  function vInsert(text) {
    closeVerb();
    var c = context();
    if (c.cur) { var after = ta.value.slice(ta.selectionEnd); insertAt(text + (/^[ \u00a0]/.test(after) ? "" : " "), c.cur.length); if (/^[ \u00a0]/.test(after)) ta.setSelectionRange(ta.selectionStart + 1, ta.selectionStart + 1); }
    else if (c.prev && c.endsSpace && verbInfo(c.prev)) replacePrev(text);
    else insertAt(text + " ", 0);
    persist(); refresh(); keepFocus(); toast(T("inserted") + text);
  }
  var vstack = [], vlemma = "", vfocusW = "", vexs = [], vst2 = { n: 0 };
  function vsrcTxt(p, k) {
    var s = p.src[k], c = k === "P" ? p.cP : p.cR;
    if (s === "corpus") return "语料里出现 " + (c || "")+ " 次";
    if (s === "wikt") return "维基词典类别";
    return "规则推定·语料和维基里都没见到";
  }
  function vExHTML(e, kind, surfs) {
    vexs.push(e);
    var h = '<div class="ex' + (kind === "m" ? " model" : "") + '" data-x="' + (vexs.length - 1) + '"><div class="lat">' + (e.pos >= 0 && e.pos != null ? mark(e.rom, e.pos, e.len) : markSurf(e.rom, surfs)) + "</div>";
    h += '<div class="zh">' + esc(e.zh) + (e.flag ? (/^Fraser 1924/.test(e.src || "") ? ' <span class="tag tr">转译·待核</span>' : ' <span class="tag dh">待核</span>') : "") + "</div>";
    h += enLine(e.rom, e.src);
    if (kind === "b") h += '<div class="src">出处：' + esc(e.src) + (e.lemma ? "　（动词 " + esc(e.lemma) + "）" : "") + ' <span class="noaud">朗读为机器合成</span></div>';
    else h += '<div class="src">' + (e.v ? "示范动词 " + esc(e.v) + " · " : "") + "自拟·待核，不是满语原文，没有母语者审校 <span class=\"noaud\">朗读为机器合成</span></div>";
    h += sentRow(e.rom, vst2);
    return h + '<div class="btns"><button data-a="xlat">复制拉丁</button><button data-a="xmnc">复制满文</button><button data-a="xconv">转满文</button><button data-a="xuse">加到输入框</button></div></div>';
  }
  function markSurf(rom, surfs) {
    var toks = rom.toLowerCase().match(/[a-zšūž']+/g) || [], pos = -1, len = 1;
    for (var i = 0; i < toks.length && pos < 0; i++) for (var j = 0; j < surfs.length; j++) {
      var ws = surfs[j].split(" ");
      if (toks.slice(i, i + ws.length).join(" ") === surfs[j]) { pos = i; len = ws.length; break; }
    }
    return mark(rom, pos, len);
  }
  /* 句型详解：要点 + 分节讲解（前两节展开）+ 总论（收起） */
  function guideHTML(gd) {
    var h = '<div class="vg"><div class="vglead"><span class="tag gd">句型详解</span> ' + gd.lead + "</div>";
    gd.secs.forEach(function (s, i) { h += '<details class="vgs"' + (i < 2 ? " open" : "") + "><summary>" + esc(s[0]) + '</summary><div class="vgb">' + s[1] + "</div></details>"; });
    if (gd.topic) h += '<details class="vgs vgt"><summary>📘 ' + esc(gd.topic.title) + '</summary><div class="vgb">' + gd.topic.secs.map(function (s) { return "<h4>" + esc(s[0]) + "</h4><p>" + s[1] + "</p>"; }).join("") + "</div></details>";
    return h + "</div>";
  }
  function vDetail(lemma, row) {
    var f = MVerbs.BYID[row.id], p = MVerbs.profile(lemma), surfs = [row.main].concat(row.alts);
    var ex = MExamples.verbLoaded() ? MExamples.verb(lemma, row.id, lemma) : null;
    var h = '<div class="fd">';
    h += '<div class="fsx"><b>构成</b> ' + esc(f.sx) + "</div>";
    h += '<div class="fja"><b>日语对应</b> ' + esc(f.ja) + "</div>";
    h += '<div class="fdesc">' + esc(f.d) + "</div>";
    var gd = MExamples.verbLoaded() ? MExamples.guide(row.id, lemma) : null;
    if (gd) h += guideHTML(gd);
    if (row.alts.length) h += '<div class="falts">' + (row.unsure ? "<b>可能的另一写法</b>（未证实，请对照词典）：" : "<b>另一写法</b>（语料或书中拼法）：") + row.alts.map(function (a) { return '<button class="chip" data-a="ins" data-t="' + esc(a) + '">' + esc(a) + "</button>"; }).join("") + "</div>";
    if (row.unsure) h += '<div class="fwarn">「' + esc(row.main) + "」是按元音和谐规则生成的；这个动词的完成形在语料和维基词典里都没找到，-ha/-he、-ka/-ke 到底用哪个要查词典。</div>";
    if (!ex) { h += '<p class="exempty">' + (MExamples.verbLoaded() ? "" : "正在加载例句…") + "</p>"; return h + "</div>"; }
    /* 展示顺序（2026-12-19 用户要求）：现代自拟示范句在前，古文献书中原句在后 */
    var cs = ex.custom.length ? ex.custom : ex.model.slice(0, 1);
    if (gd) cs = cs.concat(gd.cons.filter(function (c) { return !cs.some(function (x) { return x.rom === c.rom; }); }));
    if (cs.length) {
      h += '<div class="exsec">自拟示范句 <span class="tag zn">自拟·待核</span></div>';
      if (gd) h += '<p class="exnote">这些是我们按教科书句型自己写的句子，不是文献原句，没有母语者审校。</p>';
      h += cs.map(function (e) { var ss = e.v ? MVerbs.surfaces(e.v, row.id) : surfs; return vExHTML(e, "m", ss); }).join("");
    }
    if (ex.real.length) {
      h += '<div class="exsec">本词·书中原句 <span class="tag bk">真实语料</span> <span class="exn">' + lemma + " 的这个形式在语料里出现 " + ex.count + " 次</span></div>";
      h += ex.real.map(function (e) { return vExHTML(e, "b", surfs); }).join("");
    } else h += '<p class="exempty">书中没有找到「' + esc(lemma) + "」的这个形式（" + esc(row.main) + "）。下面是同一形式在别的动词上的真实用例。</p>";
    if (ex.other.length) {
      h += '<div class="exsec">同形·其他动词的书中原句 <span class="tag bk">真实语料</span></div>';
      h += ex.other.map(function (e) { return vExHTML(e, "b", []); }).join("");
    }
    if (gd && gd.real.length) {
      h += '<div class="exsec">更多书中原句 <span class="tag bk">真实语料</span></div>';
      h += gd.real.map(function (e) { return vExHTML(e, "b", []); }).join("");
    }
    if (gd && gd.sb.length) {
      if (MAudio.loaded()) {
        h += '<div class="exsec sb">锡伯语口语对照 <span class="tag sb">锡伯语 · 非满语</span></div>';
        h += '<p class="exnote">下面是 Mini Buleku 里用到这个句型的<b>锡伯语</b>句子：<b>蓝色</b>按钮是锡伯语发音人<b>孟荣路</b>的真人录音（锡伯语口语，不是书面满语的读法），<b>紫色</b>按钮是按书面罗马字机器合成的读法（非母语）。书面罗马字是原表记（x＝š、v＝ū）。</p>';
        h += gd.sb.map(function (x) { return '<div class="sbwrap"><p class="sbnote">' + esc(x[1]) + "</p>" + sibeItem(x[0], "") + "</div>"; }).join("");
        h += '<p class="audnote">录音：' + AUD_LICENSE + '；原样播放，未剪辑、未拼接。</p>';
      } else h += '<p class="exempty" data-sbwait="1">正在加载锡伯语录音索引…</p>';
    }
    return h + "</div>";
  }
  function openVerb(lemma, focusId, foundW, noPush) {
    if (!lemma) return;
    closeDetail();
    if (!noPush) { if (vstack[vstack.length - 1] !== lemma) vstack.push(lemma); }
    vlemma = lemma; vfocusW = foundW || "";
    var p = MVerbs.profile(lemma), rows = MVerbs.conjugate(lemma), der = MVerbs.derived(lemma), vi = verbInfo(lemma);
    var it = E.byWord[lemma], baseW = vi && vi.deriv ? vi.base : lemma;
    var bg = E.byWord[baseW];
    $("vWord").innerHTML = esc(lemma) + (it ? "" : ' <span class="tag cp">派生·规则</span>');
    var gl = [];
    if (it) { if (it.zh) gl.push(it.zh); if (opts.ja && it.ja) gl.push(it.ja); if (it.en && !it.zh) gl.push(it.en); }
    else if (bg && vi) gl.push((bg.zh || bg.en || "") + " → " + (MVerbs.DERIV.filter(function (d) { return d.id === vi.deriv; })[0] || {}).label);
    $("vGloss").textContent = gl.join(" · ") || "（词典无释义）";
    $("vBack").hidden = vstack.length < 2;
    vexs = []; vst2 = { n: 0 };
    var h = '<div class="vmeta"><div>词干 <b>' + esc(p.stem) + "-</b> ＋ -mbi（去掉 -mbi 就是词干）。" + (p.note ? " <b>不规则：</b>" + esc(p.note) : "") + "</div>";
    h += "<div>完成形词尾 <b>-" + esc(p.P) + "</b>（" + vsrcTxt(p, "P") + "）；未完成形词尾 <b>-" + esc(p.R) + "</b>（" + vsrcTxt(p, "R") + "）。</div>";
    h += '<div class="vtip">点<b>形式本身</b>＝插入输入框；点右边<b>「说明」</b>看中文说明、日语对应和例句。<span class="tag bk">语料×N</span> 是书里真实出现过；<span class="tag rl">规则</span> 是按规则生成、书里的句子里没找到。</div></div>';
    if (foundW) {
      var fv = verbInfo(foundW);
      if (fv && !fv.self) h += '<div class="vfound">你打的 <b>' + esc(foundW) + "</b> ＝ " + esc(lemma) + " 的<b>" + esc(fv.label) + "</b>" + (fv.exact ? "" : "（拼写与规则默认形不同，按语料/书中写法也可成立）") + "</div>";
    }
    h += '<div class="ttsw">' + (E.byWord[lemma] ? ttsRow(lemma, "w") : "") + '<p class="audnote">动词原形有男声、女声两个按钮，每个形式右边的 ♂ 是机器合成的男声（按规则读转写，<b>非母语</b>，只能当参考）；动词保持原口音。</p></div>';
    h += '<div id="vaud"></div>';
    var gi = -1, isV = MVerbs.isLemma(lemma);
    rows.forEach(function (r) {
      if (r.g !== gi) { gi = r.g; h += '<div class="vgrp">' + MVerbs.GROUPS[gi] + "</div>"; }
      h += '<div class="frow" data-id="' + r.id + '"><div class="fline"><button class="fins" data-a="ins" data-t="' + esc(r.main) + '"><span class="fw">' + esc(r.main) + '</span><span class="ftag"></span><span class="fl">' + esc(r.label) + '</span></button>' + (isV ? ttsBtn(r.main, "w", true, "机器合成男声朗读 " + r.main + "（非母语）", MTts.has(r.main, "w", "A") ? "A" : "D") : "") + '<button class="fexp" data-a="exp" aria-expanded="false">说明 ▾</button></div><div class="fdet" hidden></div></div>';
    });
    h += '<div class="vgrp">' + MVerbs.GROUPS[6] + '（点开看它自己的变形）</div>';
    der.forEach(function (d) {
      var known = MVerbs.isLemma(d.lemma) || !!E.byWord[d.lemma];
      h += '<button class="fder" data-a="der" data-l="' + esc(d.lemma) + '"><span class="fw">' + esc(d.lemma) + '</span><span class="fl">' + esc(d.label) + "　" + esc(d.ja) + '</span><span class="tag ' + (known ? "bk" : "rl") + '">' + (known ? "词典/语料有" : "规则派生") + "</span></button>";
    });
    h += '<p class="exnote">派生动词是按词干＋派生后缀规则拼出来的；「规则派生」表示词典和语料里没见到，只当作了解构词法。</p>';
    $("vBody").innerHTML = h; $("vBody").scrollTop = 0;
    $("vbg").hidden = false; $("vsheet").hidden = false; document.body.style.overflow = "hidden";
    var cur = lemma;
    MExamples.verbReady().then(function () { if (vlemma === cur) decorateRows(cur, rows); }, function () {});
    MAudio.ready().then(function () { var box = $("vaud"); if (vlemma === cur && box) box.innerHTML = audioWordHTML(cur); }, function () {});
    if (focusId) { var fr = $("vBody").querySelector('.frow[data-id="' + focusId + '"]'); if (fr) { fr.classList.add("focus"); toggleRow(fr, true); setTimeout(function () { fr.scrollIntoView({ block: "center" }); }, 60); } }
  }
  function decorateRows(lemma, rows) {
    var n = 0;
    rows.forEach(function (r) {
      var fr = $("vBody").querySelector('.frow[data-id="' + r.id + '"] .ftag'); if (!fr) return;
      var m = self.VX_M && self.VX_M[lemma] && self.VX_M[lemma][r.id];
      if (m) { fr.innerHTML = '<span class="tag bk">语料×' + m[0] + "</span>"; n++; } else fr.innerHTML = '<span class="tag rl">规则</span>';
    });
    var open = $("vBody").querySelectorAll(".frow.open"); for (var i = 0; i < open.length; i++) fillRow(open[i], true);
  }
  function fillRow(fr, force) {
    var det = fr.querySelector(".fdet"); if (det.dataset.done && !force) return;
    var row = MVerbs.conjugate(vlemma).filter(function (r) { return r.id === fr.dataset.id; })[0];
    det.innerHTML = vDetail(vlemma, row); det.dataset.done = MExamples.verbLoaded() ? "1" : "";
    if (det.querySelector("[data-sbwait]")) { det.dataset.done = ""; MAudio.ready().then(function () { if (fr.classList.contains("open")) fillRow(fr, true); }, function () { var w = det.querySelector("[data-sbwait]"); if (w) w.textContent = "锡伯语录音索引没下载到（联网后再打开）。"; }); }
    if (!MExamples.verbLoaded()) MExamples.verbReady().then(function () { if (fr.classList.contains("open")) fillRow(fr, true); }, function () { det.querySelector(".exempty") && (det.querySelector(".exempty").textContent = "例句还没下载。联网打开一次后，以后离线也能看。"); });
  }
  function toggleRow(fr, open) {
    var on = open === undefined ? !fr.classList.contains("open") : open;
    fr.classList.toggle("open", on); fr.querySelector(".fdet").hidden = !on;
    var b = fr.querySelector(".fexp"); b.setAttribute("aria-expanded", on ? "true" : "false"); b.innerHTML = on ? "收起 ▴" : "说明 ▾";
    if (on) fillRow(fr);
  }
  function closeVerb() { MAudio.stop(); vlemma = ""; vstack = []; $("vsheet").hidden = true; $("vbg").hidden = true; document.body.style.overflow = ""; }
  $("vClose").addEventListener("click", closeVerb); $("vbg").addEventListener("click", closeVerb);
  $("vBack").addEventListener("click", function () { vstack.pop(); var l = vstack[vstack.length - 1]; if (l) openVerb(l, "", "", true); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && vlemma) closeVerb(); });
  $("vBody").addEventListener("click", function (e) {
    var bt = e.target.closest("button[data-a]"); if (!bt) return;
    var a = bt.dataset.a;
    if (a === "ins") { vInsert(bt.dataset.t); return; }
    if (a === "exp") { toggleRow(bt.closest(".frow")); return; }
    if (a === "der") { openVerb(bt.dataset.l); return; }
    var box = bt.closest(".ex"), x = box && vexs[+box.dataset.x]; if (!x) return;
    if (a === "xlat") copy(x.rom, "拉丁句子");
    else if (a === "xmnc") copy(Manchu.toManchu(x.rom), "满文句子");
    else if (a === "xconv") {
      var m = box.querySelector(".mout");
      if (m) { m.remove(); bt.textContent = "转满文"; }
      else { m = document.createElement("div"); m.className = "mout"; m.innerHTML = '<span class="mnc" lang="mnc"></span>'; m.firstChild.textContent = Manchu.toManchu(x.rom); box.appendChild(m); bt.textContent = "收起满文"; setTimeout(function () { m.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 50); }
    } else if (a === "xuse") {
      var pos = ta.selectionStart, v = ta.value, pre = v.slice(0, pos), need = pre && !/[ \n]$/.test(pre) ? " " : "";
      ta.value = pre + need + x.rom + " " + v.slice(ta.selectionEnd); var np = (pre + need + x.rom + " ").length; ta.setSelectionRange(np, np);
      persist(); refresh(); toast(T("added_input"));
    }
  });

  /* 满文输出 */
  function updateOut() { $("out").textContent = Manchu.toManchu(ta.value); }
  $("convBtn").addEventListener("click", function () { updateOut(); $("outwrap").scrollIntoView({ behavior: "smooth", block: "start" }); });
  function copy(text, label) {
    if (!text.trim()) { toast(T("nothing")); return; }
    var done = function () { toast(label + T("copied")); };
    var fallback = function () { var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length); try { document.execCommand("copy"); done(); } catch (e) { toast(T("copy_fail")); } t.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  /* 输入框即时朗读：逐词拼接（覆盖词蒙古女声、未覆盖旧女声，见 tts.js 的 MTts.readWords） */
  $("readMn").addEventListener("click", function () { MTts.readWords(ta.value, this, toast); });
  $("copyLat").addEventListener("click", function () { copy(ta.value, "拉丁转写"); });
  $("copyMnc").addEventListener("click", function () { copy(Manchu.toManchu(ta.value), "满文"); });
  $("clearBtn").addEventListener("click", function () { if (!ta.value || confirm(T("clear_all_q"))) { ta.value = ""; persist(); refresh(); ta.focus(); } });
  function setMfs(v) { opts.mfs = +v; $("outbox").style.setProperty("--mfs", v + "px"); $("mncSize").value = v; saveOpts(); }
  $("mncSize").addEventListener("input", function (e) { setMfs(e.target.value); });

  /* 字号 */
  function setFs(v) { opts.fs = Math.max(16, Math.min(30, v)); document.documentElement.style.setProperty("--fs", opts.fs + "px"); saveOpts(); }
  $("fontUp").addEventListener("click", function () { setFs(opts.fs + 2); });
  $("fontDown").addEventListener("click", function () { setFs(opts.fs - 2); });

  /* 设置 */
  [["optAuto", "auto"], ["optWikt", "wikt"], ["optCorpus", "corpus"], ["optJa", "ja"], ["optForms", "forms"]].forEach(function (p) {
    var el = $(p[0]); el.checked = !!opts[p[1]];
    el.addEventListener("change", function () { opts[p[1]] = el.checked; saveOpts(); refresh(); });
  });
  function learnInfo() { $("learnInfo").textContent = "已记住你选过的 " + E.learnCount() + " 个词（只存在本机浏览器）。"; }
  $("resetLearn").addEventListener("click", function () { if (confirm(T("reset_q"))) { E.reset(); learnInfo(); refresh(); toast(T("cleared")); } });
  $("wordHistoryList").addEventListener("click", function (e) {
    var del = e.target.closest("[data-history-del]");
    if (del) { ManjuWordHistory.remove(del.getAttribute("data-history-del")); renderHistory(); return; }
    var btn = e.target.closest("[data-history-word]"); if (!btn) return;
    var w = btn.getAttribute("data-history-word"), it = E.byWord[w.toLowerCase()];
    if (it) openDetail(it); else toast("这个词现在不在词典里");
  });
  $("wordHistoryClear").addEventListener("click", function () {
    if (confirm(T("history_clear_q"))) { ManjuWordHistory.clear(); renderHistory(); }
  });
  window.addEventListener("manju-word-history", renderHistory);
  renderHistory();

  function persist() { LS.set("mime-text", ta.value); }

  /* 关于 */
  var st = self.DICT_STATS || {};
  var nP = self.DICT_PRIMARY.length, nW = self.DICT_WIKT.length, nC = self.CORPUS_WORDS.length;
  var nDH = self.DICT_PRIMARY.filter(function (r) { return r[5]; }).length;
  var nWnew = self.DICT_WIKT.filter(function (r) { return !E.byWord[r[0]] || E.byWord[r[0]].src === "w"; }).length;
  $("aboutBody").innerHTML =
    "<h3>主词典（" + nP.toLocaleString() + " 个词条）</h3>" +
    "<p>来自本站 <a href='https://github.com/SHUMURU/manchu-site'>SHUMURU/manchu-site</a>：入门教程 60 词（满、汉、日、英，英文释义标「英文未核对」）＋进阶教程词表 7,465 条（<a href='https://shumuru.github.io/Manchu-advanced/'>SHUMURU/Manchu-advanced</a>，出自《满汉类书》等各卷及课文词注）。合并重复转写后共 " + nP.toLocaleString() + " 个词头，其中 " + nDH + " 条带「【待核】」标记，候选里显示红色「待核」。</p>" +
    "<h3>副词典（维基词典，" + nW.toLocaleString() + " 个词头，其中 " + nWnew.toLocaleString() + " 个主词典没有）</h3>" +
    "<p>英文版与中文版 Wiktionary 的满语词条，经 <a href='https://kaikki.org/'>kaikki.org</a>（wiktextract）提取，中文释义已繁转简。许可：<a href='https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans'>CC BY-SA 4.0</a>（并适用 GFDL），作者为维基词典各位编者。候选里显示蓝色「维基」，可在设置里关闭。数据文件 data/dict-wiktionary.js 同样以 CC BY-SA 4.0 发布。</p>" +
    "<h3>语料与联想</h3>" +
    "<p>词频和「下一个词」联想统计自你自己的逐句对照转写（尸语故事、满蒙消遣、字法举一歌、满汉类书、庸言知旨、算法纂要、翻译效坤诗钞等）。另有 " + nC.toLocaleString() + " 个词典未收、但在这些文本里出现 2 次以上的词形，显示灰色「语料」。其中高频词和能靠构词法推出来的（格后缀、-ngge、复数等）已在 data/dict-corpus-gloss.js 里补了释义并注明来源（手工核对/构词推导，带【待核】的是推测）；其余仍无释义。</p>" +
    "<h3>例句（点输入框下方的「查看……的例句」按钮）</h3>" +
    "<p><b>书中例句（真实语料）：</b>只取你自己的逐句对照转写和进阶教程里的清代原句（《清文虚字指南编》《庸言知旨》《算法纂要》《尸语故事》《满蒙消遣》《清文字法举一歌》《清文启蒙》《满洲实录》《翻译效坤诗钞》等），汉译是你自己的稿子，注明书名和位置。拼写照原书；带「待核」的译文保留标记。词典里的词和它的变化形，找得到才显示，找不到就留空，不凑数；长得像的别的词不算（如 goloi 是 golo「路」的属格，goloho 是 golombi「惊」的完成形，各归各的词）。进阶教程里引用的维基文库满文录文按 CC BY-SA 4.0 署名「维基文库」。自拟课文不在其中。</p>" +
    "<p><b>日常例句（自拟·待核）：</b>这些是把<b>日语日常会话里最常见的句型</b>（问候、购物、家人、天气、学校、问路等一般性句子）<b>改写成穆麟德转写的满语</b>，后来又补了用现代人口吻写的日常句子和常用短语（如 buda jembi、uju nimembi、aga nakaha），旁边附日文和汉译。<b>不是满语文献里的原句，也没有母语者审校</b>，请当作造句参考，别当成标准说法。每句只用词典和语料里出现过的词和变化形，并经程序检查。目前覆盖 <span id='exCount'>…</span>。</p>" +
    "<h3>动词变形（点「变形 ›」或打完动词按空格）</h3>" +
    "<p><b>怎么生成的：</b>把词典形去掉 -mbi 得到词干，再按满语的元音和谐规则接后缀：完成形 -ha/-he/-ho（少数动词是 -ka/-ke/-ko），未完成形 -ra/-re/-ro，顺接 -fi，并列 -me，条件 -ci，让步 -cibe，否定 -rakū/-hakū，疑问 -o，愿望 -ki，祈愿 -kini，委婉 -cina，使动 -bu- 等共 38 种。ji→jidere、o→ojoro、bi→bisire、je→jetere 这几个不规则词单独处理。</p>" +
    "<p><b>怎样核对：</b>完成形、未完成形的词尾以<b>语料里出现的写法</b>为准（<span id='vfCount'>…</span>），其次是维基词典的变位类别；两边都没有的才用规则推定，面板里会标「规则推定」并给出可能的另一写法，请对照词典。每个变形的例句分三层：<b>本词书中原句</b>（真实语料）→ <b>同形·其他动词的书中原句</b>（真实语料）→ <b>自拟示范句（待核）</b>。</p>" +
    "<p><b>打字时：</b>打完动词（如 jurambi）按空格，候选栏先列出它的变形，点一下就把刚才那个词换成这个形式；打了变形（如 juraka）时，输入框下面会提示它是哪个动词的什么形式。疑问助词书里有 -o 和 -u 两种写法（jurakao／jurakau），两种都能识别。设置里可关闭「动词后先显示变形」。</p>" +
    "<h3>满语发音栏（2026.12.06-15，-16、-17、-18、-19 改进）</h3><p>主页「满语发音：元音·辅音·十二字头」：元音、辅音、特殊字母、音节末辅音各有穆麟德转写、满文三种形式、IPA 和发音器官描写（<b>不拿汉语拼音或日语假名作比较</b>），配侧面发音部位图（红点＝接触位置），含 k g h 软腭／小舌对比、u 与 ū 对比图和元音和谐色标。十二字头：第一字头 131 个音节全表（来自 Wikipedia 引用的传统顺序），其余字头为本词典里实际出现的音节，不凭空补。</p><p><b>各家说法：</b>摘自公版语法书（Möllendorff 1892、Harlez 1884、Adam 1873、Gabelentz 1832、Fraser 1924、Wylie 1855、Zakharov 1875）的发音描写，注明页码，中文为<b>转译·待核</b>；各家不一致处单独标出，拿不准的写「待核」。<b>ū 的读法</b>是本工具的选择（本工具采用的标准读法：比 u 更靠后、更开，约 [ʊ]，向 [o] 靠），各家的原话列在后面供对照。</p><p><b>音频（-19）：</b>这一栏<b>只有机器合成音，没有锡伯语录音</b>（主页的锡伯语例句栏和词典里的锡伯语按钮不变）。330 条（280 个音节和 68 个例词，重名的合并）用满语专用的音位映射直接交给 Piper，声库是波兰语男声 <b>pl_PL-mc_speech-medium</b>（CC0）：r 读传统的<b>齿龈颤音 [r]</b>（含 r 的条目多合成几遍、挑颤音最清楚的一遍），i 读紧元音 [i]；k t p c 读送气音、g d b j 读不送气清音、h 读 [x]。每条都按「有声部分的 RMS」归一化。-18 修复了音节末 b t k 听不见的问题（这个声库把词尾塞音读成不除阻；现在渲染成带轻爆破的除阻，并按「闭塞后能量回升」自动检查所有以辅音结尾的条目，不合格不上线）；-19 把 o、u 改回只比 a 略长（-18 太长，像 oo），真正的长音 oo 约长一倍；ū 读得短促、靠后、圆唇较弱，音质介于 o 与 u 之间。-16 的英语 hfc 声库发不出颤音，已换掉；代价是 e 只能读 [e]、ū 与 o 较接近，小舌音不单独合成。其余几万条朗读仍是原来的土耳其语声库。</p>" +
    "<h3>补充的词（2026.12.06-13，Harlez 1884）</h3><p>从 <b>Harlez《满语手册》（Manuel de la langue mandchoue，Paris 1884，公有领域）</b>的词汇表补了 " + self.DICT_PRIMARY.filter(function (r) { return (r[7] || '').indexOf('Harlez 1884') === 0; }).length + " 个本词典原来没有的词。每个拼写都对照了扫描页（Harlez 的 s'、ô 已按穆麟德转写改为 š、ū），出处注明「Harlez 1884 p.页码」。<b>汉语和日语释义是我们从 Harlez 的法语释义转译的，没有懂满语的人审校</b>，所以带橙色「转译·待核」标记；词条里「法：」一行是 Harlez 的法语原文，请以它为准。</p>" +
    "<h3>补充的例句（2026.12.06-14，Fraser 1924）</h3><p>从 <b>Fraser《Tanggu Meyen and Other Manchu Reading Lessons》（London: Luzac, 1924；作者 1938 年去世，公有领域）</b>的「百章」对话里补了 229 个真实例句，出处注明「Fraser 1924 Tanggu Meyen 第N课 p.页码」。原书用俄式罗马字（kh、ch、sh 等），已逐词转成穆麟德转写，并只收每个词形都能在语料或词典里找到的句子；拿不准的句子没有收。<b>汉语和日语是我们从 Fraser 的英文逐词直译转译的，没有懂满语的人审校</b>，所以带橙色「转译·待核」标记。Fraser 的英文是贴着满语词序的直译，如与原文有出入，以满语原文为准。</p>" +
    "<h3>补充的名词（2026.12.06-12）</h3><p>从 <b>Mini Buleku 锡伯语词典</b>补了 454 个本词典原来没有的名词（家居、饮食、身体、亲属、地点、交通、学校、工作、医疗和现代新词，例如 bodotun 计算机、daifuran 医院、deyetun 飞机、bithei kuren 图书馆、šunggitun 机器）。这些是<b>锡伯语</b>词汇，候选里标「锡伯语」，出处写着 Mini Buleku 条目号；有的是锡伯语的现代新词，清代满文文献里不一定有。另外 247 个维基词典只有英文释义的词，借用了 Mini Buleku 同一词的汉语释义（英文释义对得上才借），这样可以从汉语查到。没有自己编词。</p>" +
    "<h3>锡伯语录音（Mini Buleku）</h3>" +
    "<p><b>录音来自</b> <a href='https://minibuleku.github.io/' target='_blank' rel='noopener'>Mini Buleku（minibuleku.github.io）</a>，项目源码与音频 <a href='https://github.com/MiniBuleku/minibuleku.github.io' target='_blank' rel='noopener'>github.com/MiniBuleku/minibuleku.github.io</a>。<b>发音人</b>：孟荣路（沈阳满锡文化中心）；开发：柯雅各（Jacob Aaron Kodner，加州大学尔湾分校）；编辑：苏伟伦（So Wai Lun, Tony）。<b>许可：</b><a href='https://creativecommons.org/licenses/by-nc-nd/4.0/deed.zh-hans' target='_blank' rel='noopener'>CC BY-NC-ND 4.0</a>（署名、非商业、禁止改作）。</p>" +
    "<p><b>怎么用的：</b>录音文件<b>不存放在本站</b>，点播放时才从 minibuleku.github.io 下载原文件，存在你这台设备的浏览器缓存里，之后离线也能听。<b>不剪辑、不拼接、不降噪、不改速</b>，原样播放；本站只做了「词→录音」的对应表和原样转写。本站非商业、免费。</p>" +
    "<p><b>要分清：</b>这是<b>锡伯语口语</b>，不是满语读音。「锡伯语口语·同源词」按钮表示：锡伯语里有同一个（同源）词，这是它的锡伯语读法，只能当参考。例如书面写 hojo nio?，锡伯语口语读成 hoX na?。<span id='audCount'>…</span></p>" +
    "<p><b>怎么匹配的：</b>用词典里的转写和 Mini Buleku 的书面罗马字逐词对照，再比较汉语/英语释义；释义一致的直接采用，释义对不上的由人工复核一遍，<b>意思冲突或拿不准的一律不放按钮</b>（这些词就没有「锡伯语口语·同源词」按钮）。复核是我做的，没有母语者审校，可能有漏网的同形异义词，发现请告诉我。</p>" +
    "<h3>机器合成朗读（非母语）</h3>" +
    "<p><b>这是什么：</b>满语发音栏的紫色按钮（单一声音）、每个词头、每个例句、动词面板里每个变形旁边的紫色朗读按钮，是<b>电脑合成的声音</b>，不是任何人读的录音，更不是满语母语者或锡伯语发音人。它和上面的锡伯语真人录音按钮是分开的，也<b>没有把两者拼接</b>。非动词词头只有一个「♀ 朗读」按钮，逐步换蒙古女声（已覆盖 " + MTts.mnCount() + " 个词），未覆盖的暂播旧女声；动词词头有男、女两个按钮，动词变形旁是男声，保持原口音；例句只有一个按钮（声音由说话人性别或顺序决定），保持原口音。输入框下方的「♀ 朗读」逐词拼接朗读框中词句：已覆盖的词用蒙古女声、未覆盖的用旧女声，并提示覆盖了几词，再点一次停止；不依赖设备自带的蒙古语音。</p>" +
    "<p><b>声音来源：</b><a href='https://github.com/rhasspy/piper' target='_blank' rel='noopener'>Piper</a> 开源语音合成。<b>男声 ♂</b>：斯洛文尼亚语声库 <b>sl_SI-artur-medium</b>（<a href='https://huggingface.co/rhasspy/piper-voices/tree/main/sl/sl_SI/artur/medium' target='_blank' rel='noopener'>模型页</a>），许可 <a href='https://creativecommons.org/licenses/by/4.0/deed.zh-hans' target='_blank' rel='noopener'>CC BY 4.0</a>（署名）；本站<b>词头和动词变形</b>的男声音频是用它合成的，按 CC BY 4.0 署名。<b>例句的男声</b>与发音栏相同，用波兰语 <b>pl_PL-mc_speech-medium</b>（CC0），不用 artur。<b>女声 ♀</b>：波兰语声库 <b>pl_PL-gosia-medium</b>（<a href='https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium' target='_blank' rel='noopener'>模型页</a>），CC0 公共领域；非动词单词逐步换蒙古女声 <b>oron-tts</b>（喀尔喀蒙古语 F5-TTS 微调，CC-BY-4.0，已覆盖 " + MTts.mnCount() + " 个词，未覆盖的暂播旧女声 gosia），仍是机器合成、非母语录音；动词与既有例句保持原口音，2026-12-15 新增的 351 句新拟例句用蒙古女声整句朗读。<b>满语发音栏</b>（元音、辅音、十二字头）只有<b>一个声音</b>：波兰语声库 <b>pl_PL-mc_speech-medium</b>（<a href='https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/mc_speech/medium' target='_blank' rel='noopener'>模型页</a>），CC0 公共领域，没有男女之分。几个声库都不是满语，是借用它们的发音器官去读满语音位。个别文本（含认不出的词）仍是旧的土耳其语声音（DFKI tr_TR-dfki-medium，CC BY-NC-SA 4.0，非商业）。</p>" +
    "<p><b>怎么读的：</b>用「满语专用音位映射」，把满语转写直接换成音位交给声库（不经过任何别国拼写）：r 是齿龈颤音、k t p c 送气而 g d b j 不送气、h 读 [x]、o 与 u 略长于 a、oo 约两倍长、ū 短而靠后、词尾 b t k 要有除阻、汉语借词的 y（sy ts c'y jy）是舌尖元音；<b>词尾动词词尾 -mbi 读作 -mi</b>（b 不发音，如 arambi→arami；词内的 mb 不变，详见「满语发音」栏的说明）。只有平叙一种语气，没有高兴、失望等变体。每一条都检查过：响度、开头没被吞、词尾辅音、颤音。仍然只是「最近似的音」，不是母语者录音，仅供参考。</p>" +
    "<p><b>音频怎么放的：</b>事先合成好，放在本站的 tts/ 文件夹里（小 mp3，单声道）。不预先下载：点一下才取那一条，存在你这台设备的浏览器缓存里，以后离线也能听。含有不认识的符号的词条不放按钮。播放时调整响度（原文件都没改），让合成音与锡伯语真人录音大致相当。</p>" +
    "<p><b>怎么播放：</b>点一下播放整段音频（词、变形、例句都只念一遍；例句就是整句那一条），再点一次按钮就停止。</p>" +
    "<h3>满文字体与转换</h3>" +
    "<p>字体 Noto Sans Mongolian（SIL Open Font License 1.1，<a href='fonts/OFL.txt'>许可全文</a>）。转写→满文映射与本站「满文输入」页、教程 mnc.py 相同，已用维基词典 2,237 个满文字头核对，99.4% 一致（剩下的是外来音 jy 等写法差异）。</p>" +
    "<h3>隐私</h3><p>不上传你打的任何内容；打的字和学习记录只存在这台设备的浏览器里。点「机器合成」按钮时，会向本站请求那一条小 mp3（文件名是哈希，不含你打的字）；点锡伯语录音按钮时，才会向 minibuleku.github.io 请求那一条录音（请求里没有你打的字）。</p>";
  (function () { var nv = VLEM.length, np = Object.keys(self.VPROF || {}).filter(function (k) { return (self.VPROF[k].sP === "corpus"); }).length; $("vfCount").textContent = "共 " + nv.toLocaleString() + " 个动词，其中 " + np + " 个的词尾由语料证实"; })();
  window.addEventListener("load", function () { MAudio.ready().then(function () { var c = MAudio.count(); $("audCount").textContent = "目前 " + c.words.toLocaleString() + " 个词头配有「同源词」录音，另有 " + c.sentences + " 句锡伯语有声例句。"; }, function () { $("audCount").textContent = ""; }); });
  if ($("mnCount")) $("mnCount").textContent = MTts.mnCount();   // 说明里动态填蒙古女声已覆盖词数
  $("ver").textContent = VERSION;
  $("verTop").textContent = VERSION;
  window.addEventListener("load", function () { MExamples.ready().then(function () { var c = MExamples.counts(), n = 0, k; for (k in self.EX_M) n += self.EX_M[k].length; $("exCount").textContent = "书中例句 " + c.book.toLocaleString() + " 个词（" + c.bookS.toLocaleString() + " 条），日常句 " + c.modern.toLocaleString() + " 个词（共 " + n + " 句）；有 3 个以上例句的词 " + c.three.toLocaleString() + " 个"; }, function () {}); });

  /* 锡伯语有声例句面板（主页，157 句，点开才加载） */
  var sibeBuilt = false, sibeDet = $("sibe");
  function buildSibe() {
    if (sibeBuilt) return; sibeBuilt = true;
    var box = $("sibeBody"); box.innerHTML = '<p class="exempty">正在加载…</p>';
    MAudio.ready().then(function () {
      var n = self.AUD_S.length, groups = {}, order = [];
      for (var i = 0; i < n; i++) { var c = self.AUD_S[i][6]; if (!groups[c]) { groups[c] = []; order.push(c); } groups[c].push(i); }
      var h = '<p class="exnote"><b>锡伯语</b>口语录音，共 ' + n + ' 句（会话 ' + self.AUD_S.filter(function (s) { return s[0] === "p"; }).length + ' 句＋词典例句 ' + self.AUD_S.filter(function (s) { return s[0] === "d"; }).length + ' 句）。与满语例句分开，不是满语读音。点按钮时才下载录音，之后离线也能听。</p>';
      h += '<input type="search" id="sibeQ" class="sbq" placeholder="搜索：转写、中文或英文" aria-label="搜索锡伯语例句">';
      order.forEach(function (c) { h += '<div class="sbgrp" data-g="1"><div class="exsec">' + esc(c) + ' <span class="tag sb">' + groups[c].length + ' 句</span></div>' + groups[c].map(function (i) { return '<div class="sbwrap" data-t="' + esc((self.AUD_S[i][2] + " " + self.AUD_S[i][3] + " " + self.AUD_S[i][4] + " " + self.AUD_S[i][5]).toLowerCase()) + '">' + sibeItem(i, "") + "</div>"; }).join("") + "</div>"; });
      h += '<p class="audnote">录音：' + AUD_LICENSE + '；原样播放，未剪辑。</p>';
      box.innerHTML = h;
      $("sibeQ").addEventListener("input", function () {
        var q = this.value.trim().toLowerCase();
        [].forEach.call(box.querySelectorAll(".sbwrap"), function (el) { el.hidden = !!q && el.dataset.t.indexOf(q) < 0; });
        [].forEach.call(box.querySelectorAll(".sbgrp"), function (g) { g.hidden = !g.querySelector(".sbwrap:not([hidden])"); });
      });
    }, function () { sibeBuilt = false; box.innerHTML = '<p class="exempty">录音索引还没下载。联网打开一次后，以后离线也能看。</p>'; });
  }
  /* 满语发音栏（元音·辅音·十二字头，点开才生成；数据 data/phon.js 懒加载） */
  var phonBuilt = false, phonDet = $("phon");
  function loadPhonData() {
    if (self.PHON) return Promise.resolve();
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "data/phon.js"; s.onload = function () { res(); }; s.onerror = function () { rej(new Error("data/phon.js")); }; document.head.appendChild(s); });
  }
  function buildPhon() {
    if (phonBuilt) return; phonBuilt = true;
    var box = $("phonBody"); box.innerHTML = '<p class="exempty">正在加载…</p>';
    Promise.all([loadPhonData()]).then(function () { MPhon.build(box); }, function () { phonBuilt = false; box.innerHTML = '<p class="exempty">发音数据还没下载。联网打开一次后，以后离线也能看。</p>'; });
  }
  phonDet.addEventListener("toggle", function () { if (phonDet.open) buildPhon(); else MAudio.stop(); });
  sibeDet.addEventListener("toggle", function () { if (sibeDet.open) buildSibe(); else MAudio.stop(); });
  MAudio.onError = toast;

  /* 启动 */
  ta.value = LS.get("mime-text") || "";
  (function () { var rb = $("readMn"); if (rb) { rb.dataset.lbl = T("read"); rb.textContent = "♀ " + T("read"); } })();
  setFs(opts.fs); setMfs(opts.mfs); learnInfo();
  if (LS.get("mime-seen-help")) $("help").open = false; else LS.set("mime-seen-help", "1");
  refresh();

  function showUpdated() {
    var n = $("upnote");
    n.hidden = false;
    n.textContent = T("updated") + " (" + VERSION + ")";
    setTimeout(function () { n.hidden = true; }, 8000);
  }
  var prevVer = LS.get("mime-ver");
  if (LS.get("mime-need-notice") === "1" || (prevVer && prevVer !== VERSION)) showUpdated();
  LS.set("mime-ver", VERSION);
  LS.set("mime-need-notice", "");

  function setupSW() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      try { reg.update(); } catch (e) {}
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") try { reg.update(); } catch (e) {} });
      var refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (refreshing) return;
        refreshing = true;
        LS.set("mime-need-notice", "1");
        location.reload();
      });
    }).catch(function () {});
  }
  setupSW();
  $("checkUpdate").addEventListener("click", function () {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") { toast("当前无法检查更新"); return; }
    toast("正在检查更新…");
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { toast("还没有安装离线版本"); return; }
      return reg.update().then(function () { toast("已检查。若有新版本会自动刷新。"); });
    }).catch(function () { toast("检查失败，请用 Safari 重新打开本页"); });
  });
  var sd = navigator.connection && navigator.connection.saveData;
  if (!sd && "serviceWorker" in navigator) setTimeout(function () { MExamples.prefetch(); MAudio.ready().catch(function () {}); }, 3500);
  window.__mime = { E: E, refresh: refresh, pick: pick, exampleTarget: exampleTarget, VERSION: VERSION, openVerb: openVerb, verbInfo: verbInfo, openDetail: openDetail };
})();
