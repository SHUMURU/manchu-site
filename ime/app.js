(function () {
  "use strict";
  var VERSION = "2026.12.03-1";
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
  }
  function renderList() {
    list.innerHTML = current.length ? current.map(function (it, i) {
      var g = [];
      if (it.zh) g.push("汉：" + esc(it.zh) + (it.zhSrc === "w" ? '<span class="tag wk">维基</span>' : ""));
      if (it.ja) g.push("日：" + esc(it.ja));
      if (it.en) g.push("英：" + esc(it.en) + (it.eu ? '<span class="tag eu">英文未核对</span>' : "") + (it.enSrc === "w" ? '<span class="tag wk">维基</span>' : ""));
      var src = it.src === "p" ? "主词典 " + esc(it.ref || "") : it.src === "w" ? "维基词典（CC BY-SA 4.0）" : "语料词：在你的转写文本里出现 " + it.freq + " 次，词典未收";
      if (it.flag) src += " · " + esc(it.flag);
      return '<button class="ci" data-i="' + i + '"><span class="w">' + esc(it.w) + "</span>" + tags(it, isNext) +
        '<span class="g">' + (g.join("　") || "（无释义）") + '</span><span class="s">' + src + "</span></button>";
    }).join("") : '<p class="hint" style="padding:10px">没有候选</p>';
  }

  function insertAt(text, replaceLen) {
    var pos = ta.selectionStart, end = ta.selectionEnd, v = ta.value;
    var start = pos - (replaceLen || 0);
    ta.value = v.slice(0, start) + text + v.slice(end);
    var np = start + text.length;
    ta.setSelectionRange(np, np);
  }
  function pick(i) {
    var it = current[i]; if (!it) return;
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
  function onTap(el, sel, fn) {
    var sx = 0, sy = 0, moved = false, tgt = null;
    el.addEventListener("touchstart", function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; moved = false; tgt = e.target.closest(sel); }, { passive: true });
    el.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8) moved = true; }, { passive: true });
    el.addEventListener("touchend", function (e) { if (tgt && !moved) { e.preventDefault(); fn(tgt); } tgt = null; });
    el.addEventListener("mousedown", function (e) { if (e.target.closest(sel)) e.preventDefault(); });
    el.addEventListener("click", function (e) { var b = e.target.closest(sel); if (b) fn(b); });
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

  onTap(cands, ".cand", function (b) { pick(+b.dataset.i); });
  onTap(list, ".ci", function (b) { pick(+b.dataset.i); list.hidden = true; $("moreBtn").innerHTML = "更多<br>▾"; });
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
    "<h3>满文字体与转换</h3>" +
    "<p>字体 Noto Sans Mongolian（SIL Open Font License 1.1，<a href='fonts/OFL.txt'>许可全文</a>）。转写→满文映射与本站「满文输入」页、教程 mnc.py 相同，已用维基词典 2,237 个满文字头核对，99.4% 一致（剩下的是外来音 jy 等写法差异）。</p>" +
    "<h3>隐私</h3><p>不联网上传任何内容；打的字和学习记录只存在这台设备的浏览器里。</p>";
  $("ver").textContent = VERSION;

  /* 启动 */
  ta.value = LS.get("mime-text") || "";
  setFs(opts.fs); setMfs(opts.mfs); learnInfo();
  if (LS.get("mime-seen-help")) $("help").open = false; else LS.set("mime-seen-help", "1");
  refresh();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  window.__mime = { E: E, refresh: refresh, pick: pick };
})();
