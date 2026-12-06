/* 机器合成朗读（非母语）：Piper 土耳其语声音 tr_TR-dfki-medium（DFKI，CC BY-NC-SA 4.0）按规则读穆麟德转写。
 * 音频是事先合成好的小 mp3，放在本站 tts/<2位>/<16位>.mp3；文件名＝「读音文本」的哈希，所以不需要索引表。
 * 点一下才下载（blob 取回再播，iOS 可靠），存进本机缓存 ttsaudio-v2，之后离线也能听。不预缓存。
 * 2026.12.06-10 全部重新合成（开头补 200 ms 静音、硬起音加渐强、峰值 ≤ −2 dBFS），文件名不变，所以换缓存名 v2 并删掉旧的 ttsaudio-v1。
 * 规则与哈希必须和 tools/tts_lib.py 完全一致（tests/tts.test.js 逐条核对）。 */
(function (g) {
  "use strict";
  var VOICE_ID = "tr-dfki-medium-v1", CACHE = "ttsaudio-v2";
  if (g.caches && g.caches.delete) g.caches.delete("ttsaudio-v1").catch(function () {});   // 旧版（开头会被吞）的缓存
  var ALLOWED = "abcdefghijklmnopqrstuvwxyzšūž' ,.?!;:-";
  var RULES = [["ng", "ng"], ["ii", "i"], ["oo", "o"], ["ioi", "ü"], ["š", "ş"], ["c", "ç"], ["j", "c"], ["ž", "j"], ["ū", "u"], ["w", "v"], ["y", "y"], ["h", "h"], ["e", "e"], ["o", "o"]];
  function sanitize(text, kind) {
    var t = String(text).normalize("NFC").toLowerCase().trim(), i, o = "";
    if (kind === "w") {
      if (!t) return "";
      for (i = 0; i < t.length; i++) if (ALLOWED.indexOf(t.charAt(i)) < 0) return "";
    } else {
      for (i = 0; i < t.length; i++) o += ALLOWED.indexOf(t.charAt(i)) < 0 ? " " : t.charAt(i);
      t = o;
    }
    t = t.replace(/'/g, "").replace(/-/g, " ").replace(/\s+/g, " ").trim();
    return /[a-zšūž]/.test(t) ? t : "";
  }
  function toTr(t) {
    var out = "", i = 0, k, r;
    while (i < t.length) {
      for (k = 0; k < RULES.length; k++) { r = RULES[k]; if (t.substr(i, r[0].length) === r[0]) { out += r[1]; i += r[0].length; break; } }
      if (k === RULES.length) { out += t.charAt(i); i++; }
    }
    return out;
  }
  function mapped(text, kind) { var s = sanitize(text, kind); return s ? toTr(s) : ""; }
  function hex8(n) { var s = (n >>> 0).toString(16); return "00000000".slice(s.length) + s; }
  function cyrb64(s) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, c;
    for (var i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);                 // Python 端按 UTF-16 码元计算（全是 BMP 字符）
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return hex8(h2) + hex8(h1);
  }
  /* 语气：n 平叙（原来的文件，不变）；其他语气是另外合成的一条（语速、音高、亮度、响度不同），文件名里多带语气代码 */
  var EMO = { n: "平叙", h: "高兴", u: "惊讶", q: "疑问", d: "失望", s: "难过", a: "生气" };
  function key(m, emo) { return cyrb64(VOICE_ID + "|" + (emo && emo !== "n" && EMO[emo] ? emo + "|" : "") + m); }
  /* kind 'y'：发音栏的音节和例词。满语专用音位映射 + 英语男声 en_US-hfc_male-medium（NICT Hi-Fi-Captain，CC BY-NC-SA 4.0；2026.12.06-16 起，之前是哈萨克语声库）；
   * 文本必须在 data/phon.js 的 clips 清单里；文件名＝cyrb64("hfc-male-v1|y|" + 文本)，与 tools/phon_render.py 的 ykey() 一致。 */
  var VOICE_Y = "hfc-male-v1", ySet = null;
  function clipY(text) {
    var t = String(text).normalize("NFC").trim();
    if (!ySet && g.PHON && g.PHON.clips) { ySet = {}; g.PHON.clips.forEach(function (c) { ySet[c] = 1; }); }
    return ySet && ySet[t] ? t : "";
  }
  var T = { CACHE: CACHE, mapped: mapped, key: key, cyrb64: cyrb64, EMO: EMO, clipY: clipY };
  /* 返回相对路径；读不了（含不认识的字符）返回 "" */
  T.path = function (text, kind, emo) {
    if (kind === "y") { var y = clipY(text); if (!y) return ""; var ky = cyrb64(VOICE_Y + "|y|" + y); return "tts/" + ky.slice(0, 2) + "/" + ky + ".mp3"; }
    var m = mapped(text, kind); if (!m) return ""; var k = key(m, emo); return "tts/" + k.slice(0, 2) + "/" + k + ".mp3"; };
  T.ok = function (text, kind) { if (kind === "y") return !!clipY(text); return !!mapped(text, kind); };
  /* 播放清单：[{url}]。词、变形、例句都只播对应的那一条整段音频（例句不再逐词第二遍）。 */
  T.plan = function (text, kind, emo) {
    var pth = T.path(text, kind, emo); return pth ? [{ url: pth }] : [];
  };
  T.play = function (text, kind, btn, emo) {
    var parts = T.plan(text, kind, emo); if (!parts.length || !g.MAudio) return;
    g.MAudio.playUrl(parts[0].url, btn, CACHE);
  };
  if (typeof document !== "undefined") document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-tts]");
    if (b) { e.preventDefault(); T.play(b.dataset.tts, b.dataset.k || "w", b, b.dataset.emo || "n"); }
  });
  g.MTts = T;
})(typeof window !== "undefined" ? window : globalThis);
