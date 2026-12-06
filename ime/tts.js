/* 机器合成朗读（非母语）：Piper 土耳其语声音 tr_TR-dfki-medium（DFKI，CC BY-NC-SA 4.0）按规则读穆麟德转写。
 * 音频是事先合成好的小 mp3，放在本站 tts/<2位>/<16位>.mp3；文件名＝「读音文本」的哈希，所以不需要索引表。
 * 点一下才下载（blob 取回再播，iOS 可靠），存进本机缓存 ttsaudio-v1，之后离线也能听。不预缓存。
 * 规则与哈希必须和 tools/tts_lib.py 完全一致（tests/tts.test.js 逐条核对）。 */
(function (g) {
  "use strict";
  var VOICE_ID = "tr-dfki-medium-v1", CACHE = "ttsaudio-v1";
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
  function key(m) { return cyrb64(VOICE_ID + "|" + m); }
  var T = { CACHE: CACHE, mapped: mapped, key: key, cyrb64: cyrb64 };
  /* 返回相对路径；读不了（含不认识的字符）返回 "" */
  T.path = function (text, kind) { var m = mapped(text, kind); if (!m) return ""; var k = key(m); return "tts/" + k.slice(0, 2) + "/" + k + ".mp3"; };
  T.ok = function (text, kind) { return !!mapped(text, kind); };
  /* 例句（kind "s"，两个词以上）：第一遍＝原来的整句音频；停 0.8 秒；第二遍＝逐词，词与词之间停 0.4 秒（每个词的音频自带头尾约 0.05 秒，合起来约 0.5 秒）。
   * 单个词、词条里的多词短语：只播一遍。 */
  var GAP_PASS = 800, GAP_WORD = 400, PUNCT = ",.?!;:";
  function tokens(m) {
    var out = [], ws = m.split(" "), i, j, t, c;
    for (i = 0; i < ws.length; i++) { t = ""; for (j = 0; j < ws[i].length; j++) { c = ws[i].charAt(j); if (PUNCT.indexOf(c) < 0) t += c; } if (t) out.push(t); }
    return out;
  }
  function pathOfMapped(m) { var k = key(m); return "tts/" + k.slice(0, 2) + "/" + k + ".mp3"; }
  /* 播放清单：[{url}|{gap}] */
  T.plan = function (text, kind) {
    var m = mapped(text, kind); if (!m) return [];
    var parts = [{ url: pathOfMapped(m) }];
    if (kind !== "s") return parts;
    var tk = tokens(m); if (tk.length < 2) return parts;
    parts.push({ gap: GAP_PASS });
    tk.forEach(function (t, i) { if (i) parts.push({ gap: GAP_WORD }); parts.push({ url: pathOfMapped(t) }); });
    return parts;
  };
  T.tokens = tokens;
  T.pathOfMapped = pathOfMapped;
  T.twoPass = function (text, kind) { return kind === "s" && T.plan(text, kind).length > 1; };
  T.play = function (text, kind, btn) {
    var parts = T.plan(text, kind); if (!parts.length || !g.MAudio) return;
    if (parts.length === 1) g.MAudio.playUrl(parts[0].url, btn, CACHE); else g.MAudio.playSeq(parts, btn, CACHE);
  };
  if (typeof document !== "undefined") document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-tts]");
    if (b) { e.preventDefault(); T.play(b.dataset.tts, b.dataset.k || "w", b); }
  });
  g.MTts = T;
})(typeof window !== "undefined" ? window : globalThis);
