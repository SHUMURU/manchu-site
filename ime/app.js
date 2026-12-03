(function () {
  "use strict";
  var VERSION = "2026.12.03-4";
  var $ = function (id) { return document.getElementById(id); };
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var opts = { auto: true, wikt: true, corpus: true, ja: true, fs: 20, mfs: 44 };
  try { Object.assign(opts, JSON.parse(LS.get("mime-opts") || "{}")); } catch (e) {}
  function saveOpts() { LS.set("mime-opts", JSON.stringify(opts)); }

  var E = new MEngine.Engine({ primary: self.DICT_PRIMARY, wikt: self.DICT_WIKT, corpus: self.CORPUS_WORDS, next: self.NEXT, store: LS });
  var ta = $("ta"), cands = $("cands"), list = $("candlist");
  var current = [];

  function toast(m) { var t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 2200); }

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
    var parts = [];
    if (it.zh) parts.push(it.zh);
    if (opts.ja && it.ja) parts.push(it.ja);
    if (it.en && (!it.zh || it.src === "w" || it.zhSrc)) parts.push(it.en);
    if (!parts.length && it.src === "c") parts.push("语料词·无释义");
    return parts.join(" · ");
  }
  function tags(it, isNext) {
    var t = "";
    if (isNext) t += '<span class="tag next">联想</span>';
    if (it.flag) t += '<span class="tag dh">待核</span>';
    if (it.src === "w") t += '<span class="tag wk">维基</span>';
    if (it.src === "c") t += '<span class="tag cp">语料</span>';
    return t;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var isNext = false;
  function refresh() {
    var c = context(), f = { wikt: opts.wikt, corpus: opts.corpus };
    if (c.cur) { current = E.suggest(c.cur, c.prev, 60, f); isNext = false; }
    else if (c.prev && c.endsSpace) { current = E.following(c.prev, 20).filter(function (it) { return (opts.wikt || it.src !== "w") && (opts.corpus || it.src !== "c"); }); isNext = true; }
    else { current = []; isNext = false; }
    cands.innerHTML = current.length ? current.slice(0, 30).map(function (it, i) {
      return '<button class="cand" data-i="' + i + '" role="option"><span class="w">' + esc(it.w) + tags(it, isNext) + '</span><span class="g">' + esc(gloss(it) || " ") + "</span></button>";
    }).join("") : '<span class="empty">' + (ta.value ? "没有匹配的词" : "开始打字就会出现候选词") + "</span>";
    cands.scrollLeft = 0;
    if (!list.hidden) renderList();
    updateOut();
    updateExBar();
  }
  function renderList() {
    list.innerHTML = current.length ? current.map(function (it, i) {
      var g = [];
      if (it.zh) g.push("汉：" + esc(it.zh) + (it.zhSrc === "w" ? '<span class="tag wk">维基</span>' : ""));
      if (it.ja) g.push("日：" + esc(it.ja));
      if (it.en) g.push("英：" + esc(it.en) + (it.eu ? '<span class="tag eu">英文未核对</span>' : "") + (it.enSrc === "w" ? '<span class="tag wk">维基</span>' : ""));
      var src = it.src === "p" ? "主词典 " + esc(it.ref || "") : it.src === "w" ? "维基词典（CC BY-SA 4.0）" : "语料词：在你的转写文本里出现 " + it.freq + " 次，词典未收";
      if (it.flag) src += " · " + esc(it.flag);
      return '<div class="cirow"><button class="ci" data-i="' + i + '"><span class="w">' + esc(it.w) + "</span>" + tags(it, isNext) +
        '<span class="g">' + (g.join("　") || "（无释义）") + '</span><span class="s">' + src + '</span></button><button class="exbtn" data-i="' + i + '" aria-label="查看' + esc(it.w) + '的例句">例句</button></div>';
    }).join("") : '<p class="hint" style="padding:10px">没有候选</p>';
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
    var c = context();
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
  onTap(list, ".ci, .exbtn", function (b) {
    if (b.classList.contains("exbtn")) { openDetail(current[+b.dataset.i]); return; }
    pick(+b.dataset.i); list.hidden = true; $("moreBtn").innerHTML = "更多<br>▾";
  }, function (b) { openDetail(current[+b.dataset.i]); });
  function exampleTarget() {
    var c = context(), w = null;
    if (c.cur) {
      var lw = c.cur.toLowerCase();
      if (E.byWord[lw]) w = lw;
      else if (current[0]) w = current[0].w;
    } else if (c.prev) w = c.prev;
    if (!w) return null;
    return E.byWord[w] || { w: w, zh: "", ja: "", en: "", src: "c", freq: 0 };
  }
  function updateExBar() {
    var it = exampleTarget(), b = $("exBarBtn");
    if (!it) { b.disabled = true; b.textContent = "查看例句（先打一个词）"; b.dataset.w = ""; }
    else { b.disabled = false; b.innerHTML = "查看「<span class=\"w\">" + esc(it.w) + "</span>」的例句"; b.dataset.w = it.w; }
  }
  $("exBarBtn").addEventListener("click", function () {
    var it = exampleTarget();
    if (it) openDetail(it); else toast("先打一个词，再看例句");
  });
  onTap($("special"), ".key", function (b) {
    if (b.dataset.act === "bs") {
      var s = ta.selectionStart, e2 = ta.selectionEnd;
      if (s !== e2) insertAt("", 0); else if (s > 0) { var arr = Array.from(ta.value.slice(0, s)); arr.pop(); var nb = arr.join(""); ta.value = nb + ta.value.slice(s); ta.setSelectionRange(nb.length, nb.length); }
    } else insertAt(b.dataset.ins, 0);
    persist(); refresh(); keepFocus();
  });
  $("moreBtn").addEventListener("click", function () {
    list.hidden = !list.hidden; this.innerHTML = list.hidden ? "更多<br>▾" : "收起<br>▴"; if (!list.hidden) renderList();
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
  function exHTML(kind, e, w, idx) {
    var h = '<div class="ex' + (kind === "m" ? " model" : "") + '" data-kind="' + kind + '" data-idx="' + idx + '">';
    h += '<div class="lat">' + (kind === "b" ? mark(e.rom, e.pos, e.len) : markWord(e.rom, w)) + "</div>";
    h += '<div class="zh">' + esc(e.zh) + (e.flag ? ' <span class="tag dh">待核</span>' : "") + "</div>";
    if (kind === "b") { if (e.ja && opts.ja) h += '<div class="ja"><b>日</b>' + esc(e.ja) + "</div>"; h += '<div class="src">出处：' + esc(e.src) + "</div>"; }
    else h += '<div class="ja"><b>日文原句型</b>' + esc(e.ja) + '</div><div class="src">场景：' + esc(e.cat) + " · 自拟，不是满语原文</div>";
    h += '<div class="btns"><button data-a="lat">复制拉丁</button><button data-a="mnc">复制满文</button><button data-a="conv">转满文</button><button data-a="use">加到输入框</button></div></div>';
    return h;
  }
  function renderDetail(it) {
    var w = it.w, b = MExamples.book(w), ms = MExamples.modern(w), h = "";
    h += '<div class="exsec">书中例句 <span class="tag bk">真实语料</span></div>';
    h += '<p class="exnote">原句取自你的逐句对照转写和进阶教程（清代原典），汉译是你自己的稿子；拼写照原书，不改。</p>';
    h += b ? exHTML("b", b, w, 0) : '<p class="exempty">语料里没有找到包含「' + esc(w) + '」或它的变化形的句子。</p>';
    h += '<div class="exsec">日常例句 <span class="tag zn">自拟·待核</span></div>';
    h += '<p class="exnote">用日语日常会话里最常见的句型，改写成穆麟德转写的满语。是我们自己写的，没有母语者审校，不是文献里的原句，用词和变化形只取词典、教程里出现过的。</p>';
    h += ms.length ? ms.map(function (e, i) { return exHTML("m", e, w, i); }).join("") : '<p class="exempty">这个词还没有写日常例句。</p>';
    return h;
  }
  function openDetail(it) {
    if (!it) return;
    sheetItem = it;
    $("shWord").innerHTML = esc(it.w) + tags(it, false);
    $("shGloss").textContent = [it.zh, opts.ja && it.ja, it.en && (it.en + (it.eu ? "（英文未核对）" : ""))].filter(Boolean).join(" · ") || "（无释义）";
    $("shBody").innerHTML = '<p class="exempty">正在加载例句…</p>';
    $("sheetbg").hidden = false; $("sheet").hidden = false; document.body.style.overflow = "hidden";
    var cur = it;
    MExamples.ready().then(function () { if (sheetItem === cur) $("shBody").innerHTML = renderDetail(cur); },
      function () { if (sheetItem === cur) $("shBody").innerHTML = '<p class="exempty">例句还没下载。联网打开一次后，以后离线也能看。</p>'; });
  }
  function closeDetail() { sheetItem = null; $("sheet").hidden = true; $("sheetbg").hidden = true; document.body.style.overflow = ""; }
  $("shClose").addEventListener("click", closeDetail); $("sheetbg").addEventListener("click", closeDetail);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheetItem) closeDetail(); });
  $("shInsert").addEventListener("click", function () { var it = sheetItem; closeDetail(); pickItem(it); });
  $("shBody").addEventListener("click", function (e) {
    var bt = e.target.closest("button[data-a]"); if (!bt) return;
    var box = bt.closest(".ex"), kind = box.dataset.kind, idx = +box.dataset.idx, w = sheetItem.w;
    var e0 = kind === "b" ? MExamples.book(w) : MExamples.modern(w)[idx]; if (!e0) return;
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
      persist(); refresh(); toast("已加到输入框");
    }
  });

  /* 满文输出 */
  function updateOut() { $("out").textContent = Manchu.toManchu(ta.value); }
  $("convBtn").addEventListener("click", function () { updateOut(); $("outwrap").scrollIntoView({ behavior: "smooth", block: "start" }); });
  function copy(text, label) {
    if (!text.trim()) { toast("还没有内容"); return; }
    var done = function () { toast(label + "已复制"); };
    var fallback = function () { var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length); try { document.execCommand("copy"); done(); } catch (e) { toast("复制失败，请长按文字手动复制"); } t.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  $("copyLat").addEventListener("click", function () { copy(ta.value, "拉丁转写"); });
  $("copyMnc").addEventListener("click", function () { copy(Manchu.toManchu(ta.value), "满文"); });
  $("clearBtn").addEventListener("click", function () { if (!ta.value || confirm("清空全部文字？")) { ta.value = ""; persist(); refresh(); ta.focus(); } });
  function setMfs(v) { opts.mfs = +v; $("outbox").style.setProperty("--mfs", v + "px"); $("mncSize").value = v; saveOpts(); }
  $("mncSize").addEventListener("input", function (e) { setMfs(e.target.value); });

  /* 字号 */
  function setFs(v) { opts.fs = Math.max(16, Math.min(30, v)); document.documentElement.style.setProperty("--fs", opts.fs + "px"); saveOpts(); }
  $("fontUp").addEventListener("click", function () { setFs(opts.fs + 2); });
  $("fontDown").addEventListener("click", function () { setFs(opts.fs - 2); });

  /* 设置 */
  [["optAuto", "auto"], ["optWikt", "wikt"], ["optCorpus", "corpus"], ["optJa", "ja"]].forEach(function (p) {
    var el = $(p[0]); el.checked = !!opts[p[1]];
    el.addEventListener("change", function () { opts[p[1]] = el.checked; saveOpts(); refresh(); });
  });
  function learnInfo() { $("learnInfo").textContent = "已记住你选过的 " + E.learnCount() + " 个词（只存在本机浏览器）。"; }
  $("resetLearn").addEventListener("click", function () { if (confirm("清除学习记录？")) { E.reset(); learnInfo(); refresh(); toast("已清除"); } });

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
    "<p>词频和「下一个词」联想统计自你自己的逐句对照转写（尸语故事、满蒙消遣、字法举一歌、满汉类书、庸言知旨、算法纂要、翻译效坤诗钞等）。另有 " + nC.toLocaleString() + " 个词典未收、但在这些文本里出现 2 次以上的词形，显示灰色「语料」、没有释义。</p>" +
    "<h3>例句（点输入框下方的「查看……的例句」按钮）</h3>" +
    "<p><b>书中例句（真实语料）：</b>只取你自己的逐句对照转写和进阶教程里的清代原句（《清文虚字指南编》《庸言知旨》《算法纂要》《尸语故事》《满蒙消遣》《清文字法举一歌》《清文启蒙》《满洲实录》《翻译效坤诗钞》等），汉译是你自己的稿子，注明书名和位置。拼写照原书；带「待核」的译文保留标记。词典里的词和它的变化形，找得到才显示，找不到就留空，不凑数。进阶教程里引用的维基文库满文录文按 CC BY-SA 4.0 署名「维基文库」。自拟课文不在其中。</p>" +
    "<p><b>日常例句（自拟·待核）：</b>这些是把<b>日语日常会话里最常见的句型</b>（问候、购物、家人、天气、学校、问路等一般性句子）<b>改写成穆麟德转写的满语</b>，旁边附日文原句型和汉译。<b>不是满语文献里的原句，也没有母语者审校</b>，请当作造句参考，别当成标准说法。每句只用词典和语料里出现过的词和变化形，并经程序检查。目前覆盖 <span id='exCount'>…</span>。</p>" +
    "<h3>满文字体与转换</h3>" +
    "<p>字体 Noto Sans Mongolian（SIL Open Font License 1.1，<a href='fonts/OFL.txt'>许可全文</a>）。转写→满文映射与本站「满文输入」页、教程 mnc.py 相同，已用维基词典 2,237 个满文字头核对，99.4% 一致（剩下的是外来音 jy 等写法差异）。</p>" +
    "<h3>隐私</h3><p>不联网上传任何内容；打的字和学习记录只存在这台设备的浏览器里。</p>";
  $("ver").textContent = VERSION;
  $("verTop").textContent = VERSION;
  window.addEventListener("load", function () { MExamples.ready().then(function () { var c = MExamples.counts(), n = 0, k; for (k in self.EX_M) n += self.EX_M[k].length; $("exCount").textContent = "书中例句 " + c.book.toLocaleString() + " 个词，日常句 " + c.modern.toLocaleString() + " 个词（共 " + n + " 句）"; }, function () {}); });

  /* 启动 */
  ta.value = LS.get("mime-text") || "";
  setFs(opts.fs); setMfs(opts.mfs); learnInfo();
  if (LS.get("mime-seen-help")) $("help").open = false; else LS.set("mime-seen-help", "1");
  refresh();

  function showUpdated() {
    var n = $("upnote");
    n.hidden = false;
    n.textContent = "有新版本，已更新（" + VERSION + "）";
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
  if (!sd && "serviceWorker" in navigator) setTimeout(function () { MExamples.prefetch(); }, 3500);
  window.__mime = { E: E, refresh: refresh, pick: pick, exampleTarget: exampleTarget, VERSION: VERSION };
})();
