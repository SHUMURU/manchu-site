/* 机器合成朗读（非母语）：Piper 开源语音合成，两个声音按「满语专用音位映射」读穆麟德转写（不走拼写规则）：
 *   词头/变形的男声 A = sl_SI-artur-medium（斯洛文尼亚语，CC BY 4.0，需署名）；女声 D = pl_PL-gosia-medium（波兰语，CC0）。
 *   非动词单词逐步换蒙古女声（oron-tts，CC-BY-4.0）：data/tts-mn-female.js 覆盖层里的 kind w 条目不分男女声请求都优先蒙古女声，未覆盖暂播旧女声；
 *   动词原形与变形、例句保持旧男女声不变（例句覆盖层条目仍只在女声 D 时生效）。输入框「朗读」逐词拼接（MTts.readWords），不依赖设备蒙古语音。
 *   例句的男声（选 A 时）= 发音栏同一套波兰语 pl_PL-mc_speech-medium（CC0）；例句女声仍是 gosia。只有平叙一种语气。
 * 音频是事先合成好的小 mp3，放在本站 tts/<2位>/<16位>.mp3；文件名＝cyrb64(声音ID + "|" + 类型 + "|" + 文本)，类型 y＝发音栏、w＝词头/变形、s＝例句，所以不需要索引表。
 * 例句的声音：说话人性别明确的（引述句里的国王、姑娘、妻子……）固定男或女；性别不明的按每个词的例句顺序 男、女、男、女……（见 T.pick）。
 * 发音栏（kind y）只有一个声音：波兰语 pl_PL-mc_speech-medium（CC0），文件名 cyrb64("pl-mc-v1|y|文本")，不分男女。
 * 个别词/句的男声没通过词尾辅音检查，改用女声（data/tts2.js 的 noA）；有认不出的词的少数文本（data/tts2.js 的 old）继续用旧的土耳其语录音。
 * 点一下才下载（blob 取回再播，iOS 可靠），存进本机缓存 ttsaudio-v3，之后离线也能听。不预缓存。
 * 规则与哈希必须和 tools/lib_voice.py、tools/lib_ph.py 的 sanitize 完全一致（tests/tts.test.js 逐条核对）。 */
(function (g) {
  "use strict";
  var VOICE_ID = "tr-dfki-medium-v1", CACHE = "ttsaudio-v4";   // VOICE_ID：旧的土耳其语录音（只给 data/tts2.js 的 old 清单里的文本用）
  var VID_Y = "pl-mc-v1";   // pl_PL-mc_speech-medium：发音栏（kind y）和例句男声（kind s + A）；键 cyrb64("pl-mc-v1|" + kind + "|" + 文本）
  var VID = { A: "mnc-A-artur-v1", D: "mnc-D-gosia-v1" };
  if (g.caches && g.caches.delete) { ["ttsaudio-v1","ttsaudio-v2","ttsaudio-v3"].forEach(function (n) { g.caches.delete(n).catch(function () {}); }); }   // 旧版的缓存（含上一版例句男声 artur）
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
  /* 旧的土耳其语录音的键（只有 old 清单里的文本还用）：n 平叙 */
  function key(m) { return cyrb64(VOICE_ID + "|" + m); }
  /* 新声音的文本清洗：和 tools/lib_ph.py 的 sanitize 一致（保留撇号 k' g' ts'，连字符变空格，保留 , . ? ! ; :） */
  var ALLOWED2 = ALLOWED;
  function sanitize2(text, kind) {
    var t = String(text).normalize("NFC").toLowerCase().trim(), i, o = "";
    if (kind === "w") {
      if (!t) return "";
      for (i = 0; i < t.length; i++) if (ALLOWED2.indexOf(t.charAt(i)) < 0) return "";
    } else {
      for (i = 0; i < t.length; i++) o += ALLOWED2.indexOf(t.charAt(i)) < 0 ? " " : t.charAt(i);
      t = o;
    }
    t = t.replace(/-/g, " ").replace(/\s+/g, " ").trim();
    return /[a-zšūž]/.test(t) ? t : "";
  }
  /* 发音栏（kind y）：文本必须在 data/phon.js 的 clips 清单里 */
  var ySet = null;
  function clipY(text) {
    var t = String(text).normalize("NFC").trim();
    if (!ySet && g.PHON && g.PHON.clips) { ySet = {}; g.PHON.clips.forEach(function (c) { ySet[c] = 1; }); }
    return ySet && ySet[t] ? t : "";
  }
  /* data/tts2.js：noA{y,w,s}＝男声没过检查、只有女声的文本；gen{m,f}＝说话人性别固定的例句；old{w,s}＝仍用旧录音的文本 */
  var D2 = null;
  function d2() {
    if (D2) return D2;
    var s = g.TTS2 || {}; D2 = { noA: {}, gen: {}, old: {} };
    ["y", "w", "s"].forEach(function (k) { D2.noA[k] = {}; ((s.noA || {})[k] || []).forEach(function (t) { D2.noA[k][t] = 1; }); });
    ["m", "f"].forEach(function (k) { ((s.gen || {})[k] || []).forEach(function (t) { D2.gen[t] = k; }); });
    ["w", "s"].forEach(function (k) { D2.old[k] = {}; ((s.old || {})[k] || []).forEach(function (t) { D2.old[k][t] = 1; }); });
    return D2;
  }
  function norm(text, kind) { return kind === "y" ? clipY(text) : sanitize2(text, kind); }
  var T = { CACHE: CACHE, VID: VID, VID_Y: VID_Y, sanitize: sanitize2, mapped: mapped, key: key, cyrb64: cyrb64, clipY: clipY, VOICES: ["A", "D"], VLBL: { A: "男声", D: "女声" }, VICO: { A: "♂", D: "♀" } };
  /* 这个文本有没有指定声音的录音（A 男声没过检查的返回 false；old 清单里的文本两个声音都没有：返回 false，用 T.path 取旧录音） */
  T.has = function (text, kind, voice) {
    var s = norm(text, kind); if (!s) return false;
    if (kind === "y") return true;
    if (kind !== "y" && d2().old[kind][s]) return false;
    return !(voice === "A" && d2().noA[kind][s]);
  };
  /* 返回相对路径；读不了（含不认识的字符）返回 ""。男声没通过检查的文本，请求 A 时改给 D。 */
  T.path = function (text, kind, voice) {
    var s = norm(text, kind); if (!s) return "";
    if (kind === "y") { var ky = cyrb64(VID_Y + "|y|" + s); return "tts/" + ky.slice(0, 2) + "/" + ky + ".mp3"; }   // 发音栏：单一声音 mc_speech（不分男女）
    if (kind !== "y" && d2().old[kind][s]) { var ko = key(mapped(text, kind)); return "tts/" + ko.slice(0, 2) + "/" + ko + ".mp3"; }
    var v = (voice === "D" || d2().noA[kind][s]) ? "D" : "A";
    var id = (kind === "s" && v === "A") ? VID_Y : VID[v];   // -29：例句男声改用 mc_speech；词头/变形男声仍是 artur
    var k = cyrb64(id + "|" + kind + "|" + s); return "tts/" + k.slice(0, 2) + "/" + k + ".mp3";
  };
  T.ok = function (text, kind) { var s = norm(text, kind); return !!s; };
  /* 例句说话人性别：'m' / 'f' / ''（不明）。 */
  T.gender = function (text) { var s = sanitize2(text, "s"); return s ? (d2().gen[s] || "") : ""; };
  /* 例句选声：性别固定的按性别；其余按 st.n 的奇偶 男、女、男、女…（st = {n: 0} 每个词一个计数器，只数性别不明的）。男声不可用时（noA）改女声。 */
  T.pick = function (text, st) {
    if (mnOverlay("s", text)) return "D";   // 有蒙古女声覆盖的例句（新拟例句）固定女声，不参与男女交替
    var gd = T.gender(text), v;
    if (gd === "m") v = "A"; else if (gd === "f") v = "D";
    else { v = st && st.n % 2 ? "D" : "A"; if (st) st.n++; if (v === "A" && d2().noA.s[sanitize2(text, "s")]) v = "D"; }
    return v;
  };
  /* 蒙古女声覆盖层（data/tts-mn-female.js，键 kind|清洗后文本）：非动词单词（kind w）逐步扩充。 */
  function mnOverlay(kind, text) {
    var s = norm(text, kind);
    return (s && g.TTS_MN_F && g.TTS_MN_F[kind + "|" + s]) || "";
  }
  /* 这个词有没有蒙古女声覆盖 */
  T.hasMn = function (word) { return !!mnOverlay("w", word); };
  /* 已覆盖的非动词单词数（只数 w| 键，不含例句等其他类型） */
  T.mnCount = function () {
    var n = 0, k;
    if (g.TTS_MN_F) for (k in g.TTS_MN_F) if (k.indexOf("w|") === 0) n++;
    return n;
  };
  /* 播放清单：[{url}]。词、变形、例句都只播对应的那一条整段音频。
   * kind w 只要进了覆盖层，任意 voice 都优先蒙古女声（非动词只出一个「朗读」按钮）；
   * 例句（kind s）保持旧口音，覆盖层仍只在女声 D 时生效。 */
  T.plan = function (text, kind, voice) {
    if (kind === "w") voice = "D";   // 词头/变形单一女声（2026-12-31 用户定）：永不回退男声；例句 kind s 不受影响
    var ov = (kind === "w" || voice === "D") && mnOverlay(kind, text);
    /* wf|词 = 女声专用覆盖（2026-12-25 doro）：词头覆盖层只修女声时，男声仍走旧男声文件，不被女声覆盖。 */
    if (ov && voice === "A" && kind === "w" && g.TTS_MN_F && g.TTS_MN_F["wf|" + norm(text, kind)]) ov = "";
    if (ov) return [{ url: "data:audio/mpeg;base64," + ov }];
    var pth = T.path(text, kind, voice); return pth ? [{ url: pth }] : [];
  };
  /* 输入框逐词拼接的播放清单：切分词，覆盖词用蒙古女声、未覆盖词用旧女声（kind w / D）兜底。
   * parts = [{url} | {gap}]（audio.js playSeq 格式）：整句正常语速（2026.12.10-55，用户说逐词间隔太长）。
   * clip 自带首部静音约80–120ms、尾部0–55ms，拼接时 audio.js 按阈值裁到各留约20ms 并重叠10ms 交叉淡化、
   * 逐 clip 响度归一；这里再插入词间 10ms，感知词间静音约40ms；逗号/分号/顿号后插入 80ms（感知约110ms），
   * 句末标点（. ? ! 。？！）后插入 200ms（感知约230ms）。 */
  T.wordsPlan = function (text) {
    var parts = [], covered = 0, total = 0, prevGap = 10;
    String(text == null ? "" : text).split(/\s+/).forEach(function (raw) {
      if (!raw) return;
      var sentEnd = /[.!?。？！]["'”’）)]*$/.test(raw);
      var commaEnd = /[,;:，；：、]["'”’）)]*$/.test(raw);
      var w = raw.replace(/^[^a-zšūž']+/i, "").replace(/[^a-zšūž']+$/i, "");
      if (!w || !sanitize2(w, "w")) return;   // 空词、纯标点、含不认识字符的词跳过
      var ov = mnOverlay("w", w), url = ov ? "data:audio/mpeg;base64," + ov : T.path(w, "w", "D");
      if (!url) return;
      total++; if (ov) covered++;
      if (parts.length) parts.push({ gap: prevGap });
      parts.push({ url: url }); prevGap = sentEnd ? 200 : commaEnd ? 80 : 10;
    });
    return { parts: parts, covered: covered, total: total };
  };
  /* 输入框即时朗读（主路径）：逐词拼接，MAudio.playSeq 顺序播；再点同一按钮由 playSeq 停止。
   * notify(msg) 提示覆盖数。空输入（无可读词）只提示、不播放。 */
  var lastSeqParts = null;
  T.readWords = function (text, btn, notify) {
    notify = notify || function () {};
    if (btn && btn.dataset && btn.dataset.st === "play" && lastSeqParts && g.MAudio && g.MAudio.playSeq) {
      g.MAudio.playSeq(lastSeqParts, btn, CACHE, 1);   // 同按钮再点＝停止，不重复报覆盖数
      return;
    }
    var r = T.wordsPlan(text);
    if (!r.total) { notify("先在输入框里打满语词句，再点朗读"); return; }
    if (!g.MAudio || !g.MAudio.playSeq) { notify("朗读暂时不可用"); return; }
    if (g.speechSynthesis) g.speechSynthesis.cancel();
    lastSeqParts = r.parts;
    notify("蒙古女声 " + r.covered + "/" + r.total + " 词" + (r.covered < r.total ? "，其余旧声" : ""));
    g.MAudio.playSeq(r.parts, btn, CACHE, 1);   // 整句朗读正常语速 1.0（2026.12.10-55 起，不再0.7慢速）；单词按钮仍0.7
  };
  T.play = function (text, kind, btn, voice) {
    var parts = T.plan(text, kind, voice); if (!parts.length || !g.MAudio) return;
    g.MAudio.playUrl(parts[0].url, btn, CACHE, kind === "w" ? 0.7 : 1);   // 单词按钮同步 0.7 倍速；例句/动词保持原速
  };
  /* 设备蒙古语音即时朗读（可选保留，主路径是上面的 MTts.readWords 逐词拼接，不依赖系统蒙古语音）：
   * 满语穆麟德转写先转蒙古西里尔拼写，再用设备自带的蒙古语女声（speechSynthesis 的 mn-MN 语音，
   * 如 Microsoft Yesui）即时合成。设备没有蒙古女声时明确提示，不拿其他声音冒充。
   * iPhone 系统没有蒙古语语音；Edge TTS 直连因 Safari 的 UA 没有 Edg 标识会被拒。 */
  var MN_MAP = { a: "а", b: "б", c: "ч", d: "д", e: "ө", f: "ф", g: "г", h: "х", i: "и", j: "ж",
    k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", r: "р", s: "с", t: "т", u: "у", "ū": "ү",
    w: "в", y: "й", z: "з", "š": "ш", "ž": "ж" };
  T.toMn = function (text) {
    var t = String(text).normalize("NFC").toLowerCase();
    t = t.replace(/ts'/g, "ц").replace(/([kgcsj])'/g, "$1");
    var out = "";
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      if (MN_MAP[ch] || ch === "ц") out += MN_MAP[ch] || ch;
      else if (" ,.?!;:".indexOf(ch) >= 0) out += ch;
      else if (ch === "\n") out += ". ";
    }
    return out.replace(/\s+/g, " ").replace(/\s+([,.?!;:])/g, "$1").trim();
  };
  var mnBtn = null;
  function restoreMnBtn(btn) {
    if (!btn) return;
    btn.dataset.st = ""; btn.classList.remove("busy", "on");
    btn.textContent = (btn.dataset.ico || "♀") + " " + (btn.dataset.lbl || "朗读");
    btn.setAttribute("aria-pressed", "false");
  }
  function pickMnFemale(voices) {
    var mn = (voices || []).filter(function (v) { return /^mn/i.test(v.lang || ""); });
    if (!mn.length) return null;
    var fem = mn.filter(function (v) { return /yesui|female|woman/i.test(v.name || ""); })[0];
    if (fem) return fem;
    var notMale = mn.filter(function (v) { return !/bataa|male|man\b/i.test(v.name || ""); })[0];
    return notMale || null;
  }
  T.pickMnFemale = pickMnFemale;
  /* notify(msg)：给界面弹提示。再点同一按钮＝停止。 */
  T.readMn = function (text, btn, notify) {
    notify = notify || function () {};
    var ss = g.speechSynthesis;
    if (btn && btn === mnBtn && btn.dataset.st === "play") {
      if (ss) ss.cancel(); mnBtn = null; restoreMnBtn(btn); return;
    }
    var mn = T.toMn(text);
    if (!/[а-яөү]/i.test(mn)) { notify("先在输入框里打满语词句，再点朗读"); return; }
    if (!ss || typeof SpeechSynthesisUtterance === "undefined") {
      notify("这台设备不支持即时朗读（没有蒙古女声）"); return;
    }
    if (g.MAudio) g.MAudio.stop();
    function speak(voice) {
      if (!voice) {
        notify("这台设备没有蒙古女声，无法即时朗读（iPhone 系统无蒙古语语音；可用 Windows Edge 打开本站试 Yesui 女声）");
        return;
      }
      ss.cancel();
      var u = new SpeechSynthesisUtterance(mn);
      u.voice = voice; u.lang = voice.lang || "mn-MN"; u.rate = 0.92;
      mnBtn = btn;
      if (btn) { btn.dataset.st = "play"; btn.classList.add("on"); btn.textContent = "■ 停止"; btn.setAttribute("aria-pressed", "true"); }
      u.onend = u.onerror = function () { if (mnBtn === btn) mnBtn = null; restoreMnBtn(btn); };
      ss.speak(u);
    }
    var voices = ss.getVoices ? ss.getVoices() : [];
    if (voices && voices.length) { speak(pickMnFemale(voices)); return; }
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; speak(pickMnFemale(ss.getVoices())); } }, 800);
    if (ss.addEventListener) ss.addEventListener("voiceschanged", function h() {
      if (done) return; done = true; clearTimeout(timer);
      if (ss.removeEventListener) ss.removeEventListener("voiceschanged", h);
      speak(pickMnFemale(ss.getVoices()));
    });
  };
  if (typeof document !== "undefined") document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-tts]");
    if (b) { e.preventDefault(); T.play(b.dataset.tts, b.dataset.k || "w", b, b.dataset.v || "A"); }
  });
  g.MTts = T;
})(typeof window !== "undefined" ? window : globalThis);
