/* 锡伯语录音（Mini Buleku，CC BY-NC-ND 4.0）。
 * 录音文件不放在本站：点播放时才从 minibuleku.github.io 下载原文件（该站允许跨域读取），存进本机 Cache（mbaudio-v1），之后离线也能播。
 * 为了在 iOS Safari 上可靠播放：先以 blob 取回再播，不经过 Service Worker 的 Range 请求；整个页面共用一个 <audio>，在点击的同一时刻先“解锁”。
 * 不拼接、不剪辑、不改动任何录音。索引数据 data/audio.js 懒加载。
 * 响度：对 50 条锡伯语原声和 40 条机器合成 mp3 测了 EBU R128。锡伯语平均 −25.2 LUFS（中位 −25.2，标准差 1.6），
 * 机器合成平均 −16.5 LUFS（中位 −16.7，标准差 2.0），合成音大约高 8.7 dB，峰值几乎顶满（约 −0.5 dBFS）。
 * 为了两边听起来平衡，播放合成音时经过 Web Audio 的 GainNode 调整响度；文件本身不改。
 * 2026.12.06-9 起整体加大约 3 dB：合成音 0.4（−8 dB）→ 0.56（−5 dB，+2.9 dB）；锡伯语原声 1.0 → 1.26（+2 dB）。
 * 锡伯语 4,274 条原声峰值最高 −1.4 dBFS（99% 低于 −3.2 dBFS），+2 dB 后只有 5 条会超出 0 dBFS（≤0.6 dB），合成音峰值 ≈ −0.5 dBFS × 0.56 不会削波。
 * 加大后：合成音约 −21.6 LUFS，锡伯语约 −23.2 LUFS（合成音稍响，符合“稍微加大合成声音”）。
 * 2026.12.06-10：用户说蓝色（锡伯语）现在正好，紫色（合成）偏小。合成音全部重新生成（峰值压到 −2 dBFS，文件平均 −18.8 LUFS）。
 * 各抽 600 条重新测：锡伯语文件 −25.7 LUFS，×1.26 后 −23.7；但合成音低频（<300 Hz）多、1–4 kHz 少，手机外放（400 Hz 以下基本出不来）
 * 时会比全频段 LUFS 显得小约 2.5 dB。按“手机外放”加权（两级 400 Hz 高通后再测 LUFS）：锡伯语 ×1.26 后 −28.8，合成文件 −26.5，
 * 所以合成音增益取 0.86（−1.3 dB）→ −27.8，比蓝色高约 1 dB（全频段 −20.1）。峰值 ≤ −0.3 dBFS × 0.86 不会削波，另有 WaveShaper 限幅兜底。
 * iOS Safari 会忽略 <audio>.volume，所以必须走 Web Audio；AudioContext 在用户点击的同一时刻创建/resume。失败则退回 element.volume（桌面可用）。 */
(function (g) {
  "use strict";
  var CACHE_MB = "mbaudio-v1", loadP = null, a = null, unlocked = false, cur = null, objUrl = null, token = 0, seq = null, gapUrl = null, urls = [];
  var TTS_GAIN = 0.86, SIBE_GAIN = 1.26, LEAD_MS = 220, ctx = null, mediaSrc = null, gainNode = null, limiter = null, wa = false;   // 0.86 ＝ −1.3 dB，1.26 ＝ +2 dB；wa＝Web Audio 已接通
  var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  var Au = { onError: null };

  function load() {
    if (g.AUD_W) return Promise.resolve();
    if (loadP) return loadP;
    loadP = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = "data/audio.js";
      s.onload = function () { res(); }; s.onerror = function () { loadP = null; rej(new Error("data/audio.js")); };
      document.head.appendChild(s);
    });
    return loadP;
  }
  Au.ready = load;
  Au.loaded = function () { return !!g.AUD_W; };
  Au.url = function (path) { return g.AUD_BASE + path; };
  /* 词 -> 路径 */
  Au.word = function (w) { var n = g.AUD_W && g.AUD_W[w]; return n ? "e_s_" + n + ".mp3" : ""; };
  Au.wordWritten = function (w) { var n = g.AUD_E && g.AUD_E[w]; return n ? "dict_extra/e_w_" + n + ".mp3" : ""; };
  Au.sentence = function (i) {
    var s = g.AUD_S[i];
    return { i: i, src: s[0], spoken: s[2], written: s[3], zh: s[4], en: s[5], cat: s[6],
      spokenPath: s[0] === "p" ? "Phrasebook/" + s[1] + ".mp3" : "dict_extra/s_s_" + s[1] + ".mp3",
      writtenPath: s[7] ? "dict_extra/s_w_" + s[1] + ".mp3" : "" };
  };
  Au.linked = function (w) { return (g.AUD_X && g.AUD_X[w]) || []; };
  Au.count = function () { return g.AUD_W ? { words: Object.keys(g.AUD_W).length, sentences: g.AUD_S.length } : null; };

  function el() {
    if (!a) {
      a = new Audio(); a.preload = "auto"; a.setAttribute("playsinline", ""); a.setAttribute("webkit-playsinline", "");
      a.addEventListener("ended", function () { if (seq && seq.i < seq.steps.length - 1) { seq.i++; stepPlay(); } else reset(); });
      a.addEventListener("error", function () { if (cur && a.src && a.src.indexOf("data:") !== 0) { var b = cur; reset(); fail(b); } });
    }
    return a;
  }
  /* iOS：必须在点击的同步调用栈里先 play() 一次，之后换 src 再播才不会被拦。 */
  /* 在用户点击的同步栈里：①给 <audio> 解锁；②创建/唤醒 AudioContext 并接到 GainNode（iOS 忽略 element.volume）。整个页面只接一次。 */
  function unlock() {
    var x = el();
    if (!unlocked) {
      try { x.src = SILENT; var p = x.play(); if (p && p.catch) p.catch(function () {}); unlocked = true; } catch (e) {}
    }
    armWA(x);
  }
  function armWA(x) {
    if (wa || wa === "no") return;
    var AC = g.AudioContext || g.webkitAudioContext;
    if (!AC) { wa = "no"; return; }
    try {
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      if (!mediaSrc) {
        mediaSrc = ctx.createMediaElementSource(x);
        gainNode = ctx.createGain();
        gainNode.gain.value = 1;
        mediaSrc.connect(gainNode);
        try { limiter = ctx.createWaveShaper(); limiter.curve = limiterCurve(); limiter.oversample = "none"; gainNode.connect(limiter); limiter.connect(ctx.destination); }
        catch (e) { limiter = null; gainNode.connect(ctx.destination); }
      }
      wa = true;
    } catch (e) { wa = "no"; }
  }
  /* 限幅：GainNode 之后接一个 WaveShaper。|x| ≤ 0.84（−1.5 dBFS）原样通过，之上用 tanh 软拐到 0.966（−0.3 dBFS），超出部分封顶，
   * 所以放大后也不会削波。不像 DynamicsCompressor 那样自动补增益，也没有延迟。 */
  function limiterCurve() {
    var N = 4096, c = new Float32Array(N), T = 0.84, M = 0.966, i, x, ax, y;
    for (i = 0; i < N; i++) {
      x = i * 2 / (N - 1) - 1; ax = Math.abs(x);
      y = ax <= T ? ax : T + (M - T) * Math.tanh((ax - T) / (M - T));
      c[i] = x < 0 ? -y : y;
    }
    return c;
  }
  Au.limiterCurve = limiterCurve;
  /* 2026.12.06-10：开头被吞的另一个原因在播放端——AudioContext 还在 resume（iOS 上切到后台/锁屏后会变成 suspended/interrupted）时就 play()，
   * 最前面的一两百毫秒送进了还没跑起来的音频图。现在：先等 resume 完成，再换 src、等 canplay、把 currentTime 归零，然后才 play()。 */
  function ctxReady() {
    if (wa !== true || !ctx || ctx.state === "running" || !ctx.resume) return Promise.resolve();
    return Promise.race([ctx.resume().catch(function () {}), new Promise(function (r) { setTimeout(r, 600); })]);
  }
  function loadThenPlay(x, u) {
    return new Promise(function (res) {
      var done = false, to;
      function go() { if (done) return; done = true; clearTimeout(to); x.removeEventListener("canplay", go); try { x.currentTime = 0; } catch (e) {} res(); }
      x.addEventListener("canplay", go);
      to = setTimeout(go, 1500);
      x.src = u;
      try { x.load(); } catch (e) {}
      if (x.readyState >= 3) go();
    }).then(function () { return x.play(); });
  }
  Au._ctxReady = ctxReady;
  function setGain(v) {
    if (wa === true && gainNode) { try { gainNode.gain.value = v; } catch (e) {} if (a) try { a.volume = 1; } catch (e) {} }
    else if (a) { try { a.volume = Math.min(1, v); } catch (e) {} }   // element.volume 不能超过 1
  }
  function gainOf(cacheName) { return cacheName === CACHE_MB ? SIBE_GAIN : TTS_GAIN; }
  function mark(btn, st) {
    if (!btn) return;
    btn.dataset.st = st || "";
    btn.classList.toggle("on", st === "play"); btn.classList.toggle("busy", st === "load");
    var l = btn.dataset.lbl || "";
    if (btn.dataset.compact) btn.textContent = st === "load" ? "…" : st === "play" ? "■" : (btn.dataset.ico || "🔈");
    else btn.textContent = st === "load" ? "… 加载中" : st === "play" ? "■ 停止　" + l : (btn.dataset.ico || "▶") + " " + l;
    btn.setAttribute("aria-pressed", st === "play" ? "true" : "false");
  }
  function reset() {
    var b = cur; cur = null; token++; seq = null;
    if (a) { try { a.pause(); a.playbackRate = 1; } catch (e) {} }
    if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) {} objUrl = null; }
    urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} }); urls = [];
    mark(b, "");
  }
  function fail(b) { mark(b, ""); if (Au.onError) Au.onError("这条录音现在播不了：没联网，或还没缓存过。联网点一次后，以后离线也能听。"); }
  Au.stop = reset;
  Au.state = function () { return a ? { src: a.src, paused: a.paused, t: a.currentTime, dur: a.duration, ended: a.ended, gain: Au.gain(), wa: wa === true } : null; };
  Au.gain = function () { return (wa === true && gainNode) ? gainNode.gain.value : (a ? a.volume : 1); };
  Au.TTS_GAIN = TTS_GAIN; Au.SIBE_GAIN = SIBE_GAIN;

  /* 取 blob：先看本机缓存，再联网；联网成功就缓存一份（点播时缓存） */
  function getBlob(url, cacheName) {
    var CACHE = cacheName || CACHE_MB;
    function net() {
      return fetch(url, { mode: "cors" }).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        var c = r.clone();
        if (g.caches) caches.open(CACHE).then(function (ca) { return ca.put(url, c); }).catch(function () {});
        return r.arrayBuffer();
      });
    }
    var p = g.caches ? caches.open(CACHE).then(function (ca) { return ca.match(url); }).then(function (hit) { return hit ? hit.arrayBuffer() : net(); }).catch(net) : net();
    return p.then(function (ab) { return new Blob([ab], { type: "audio/mpeg" }); });
  }

  /* 开头 head time（2026.12.10-51，用户反馈“前面断半截、只听见后边”）：
   * 蒙古女声 clip 本身首部静音实测约 78–100ms（umesi 78ms、sembi/te 约100ms，-45dB），
   * 但 iOS/AudioContext 起播与逐词换 src 仍可能吃掉这一小段。机器合成音统一在播放副本前加
   * 约220ms（实际听感时长；0.7倍速时按比例缩短源时长）静音，词间原有停顿不变。
   * 整句朗读先把各词解码拼成一条 WAV 再播，避免每个词换 src 时词头被吃；解码失败退回旧顺序播放并前置静音段。
   * 锡伯语原声不拼接、不改动，仍按原文件播放。 */
  function decodeCtx() {
    if (ctx && ctx.decodeAudioData) return ctx;
    var AC = g.AudioContext || g.webkitAudioContext;
    if (AC) { try { if (!ctx) ctx = new AC(); return ctx; } catch (e) {} }
    var OC = g.OfflineAudioContext || g.webkitOfflineAudioContext;
    if (OC) { try { return new OC(1, 1, 24000); } catch (e) {} }
    return null;
  }
  function decodeBlob(blob) {
    var dc = decodeCtx();
    if (!dc || !blob || !blob.arrayBuffer) return Promise.reject(new Error("decode unavailable"));
    return blob.arrayBuffer().then(function (ab) {
      return new Promise(function (res, rej) {
        var p;
        try { p = dc.decodeAudioData(ab.slice(0), res, rej); } catch (e) { rej(e); return; }
        if (p && p.then) p.then(res, rej);
      });
    });
  }
  /* 整句拼接时裁 clip 首尾静音（2026.12.10-55 正常语速；2026.12.11-58 连贯性改善）：
   * clip 自带首部静音约80–120ms（旧女声约290ms）、尾部0–55ms，不裁的话词间感知静音达185ms以上。
   * 按 |x|>0.01 找首末有声帧，各留20ms 余量防吃弱词头/词尾（umesi 教训：余量不能再小）；
   * 只裁播放副本，文件本身不动；单词播放（withLead）不裁。
   * -58 起拼接改为浮点混音：相邻 clip 重叠10ms 交叉淡化（段首/段尾各12ms 升余弦淡入淡出，
   * 淡化区落在20ms 静音余量内，不吃有声部分），消除接缝咔哒/开关感；逐 clip 按有声段 RMS
   * 归一到约0.17（增益限幅0.65–1.6 且峰值不超0.95），实测词间 RMS 原差可达约8dB，
   * 归一后词与词之间不再忽大忽小。感知词间静音约40ms（20+10+20−10重叠），逗号后约110ms。 */
  function trimRange(buf) {
    var pre = Math.round(buf.sampleRate * 0.02), chans = [], c, f, first = -1, last = -1, peak = 0, sum = 0, n = 0;
    for (c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c));
    for (f = 0; f < buf.length; f++) {
      for (c = 0; c < chans.length; c++) if (Math.abs(chans[c][f]) > 0.01) { if (first < 0) first = f; last = f; break; }
    }
    if (first < 0) return { start: 0, end: buf.length, gain: 1 };
    for (f = first; f <= last; f++) {
      var x = chans[0][f];
      if (Math.abs(x) > peak) peak = Math.abs(x);
      sum += x * x; n++;
    }
    var rms = n ? Math.sqrt(sum / n) : 0, gain = rms > 0.001 ? 0.17 / rms : 1;
    gain = Math.max(0.65, Math.min(1.6, gain));
    if (peak > 0 && peak * gain > 0.95) gain = 0.95 / peak;
    // end 可超出 buf.length：尾部静音不足20ms的 clip（如 sini 尾部为0）由拼接处补零到20ms
    return { start: Math.max(0, first - pre), end: last + 1 + pre, gain: gain };
  }
  function wavBlob(items, rate, trim) {
    // items: [{buf:AudioBuffer}|{gap:ms}]；gap 是源时间轴毫秒，播放倍速会一并作用于停顿，
    // 因此整句拼接时把调用方给的实际停顿换算回源时长，保持原语流。trim＝整句拼接裁首尾静音。
    var sr = 24000, ch = 1, total = 0, i, it, ranges = [];
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.buf) { sr = it.buf.sampleRate; ch = Math.max(ch, Math.min(2, it.buf.numberOfChannels)); }
      ranges.push(it.buf && trim ? trimRange(it.buf) : null);
    }
    var leadFrames = Math.round(sr * LEAD_MS * (rate || 1) / 1000);
    // trim（整句拼接）：先算每段落点，相邻 clip 重叠10ms 做交叉淡化；gap 仍按源时长计。
    var overlap = trim ? Math.round(sr * 0.01) : 0, starts = [], cursor = leadFrames, prevBuf = false;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.buf) {
        if (prevBuf) cursor -= overlap;
        starts.push(cursor);
        cursor += ranges[i] ? ranges[i].end - ranges[i].start : it.buf.length;
        prevBuf = true;
      } else {
        starts.push(cursor);
        cursor += Math.round(sr * it.gap * (rate || 1) / 1000);
      }
    }
    total = cursor;
    var bytes = 44 + total * ch * 2, ab = new ArrayBuffer(bytes), v = new DataView(ab), pos = 0;
    function wstr(t) { for (var k = 0; k < t.length; k++) v.setUint8(pos++, t.charCodeAt(k)); }
    function u32(n) { v.setUint32(pos, n, true); pos += 4; }
    function u16(n) { v.setUint16(pos, n, true); pos += 2; }
    wstr("RIFF"); u32(bytes - 8); wstr("WAVE"); wstr("fmt "); u32(16); u16(1); u16(ch);
    u32(sr); u32(sr * ch * 2); u16(ch * 2); u16(16); wstr("data"); u32(total * ch * 2);
    if (!trim) {
      pos += leadFrames * ch * 2; // 前置静音（ArrayBuffer 初值即 0）
      for (i = 0; i < items.length; i++) {
        it = items[i];
        if (!it.buf) { pos += Math.round(sr * it.gap * (rate || 1) / 1000) * ch * 2; continue; }
        var chans0 = [];
        for (var c0 = 0; c0 < ch; c0++) chans0.push(it.buf.getChannelData(Math.min(c0, it.buf.numberOfChannels - 1)));
        for (var f0 = 0; f0 < it.buf.length; f0++) {
          for (c0 = 0; c0 < ch; c0++) {
            var x0 = Math.max(-1, Math.min(1, chans0[c0][f0] || 0));
            v.setInt16(pos, x0 < 0 ? x0 * 32768 : x0 * 32767, true); pos += 2;
          }
        }
      }
      return new Blob([ab], { type: "audio/wav" });
    }
    // trim：浮点混音（重叠区两段相加、各自淡入淡出），最后统一量化。
    var mix = new Float32Array(total * ch), fade = Math.round(sr * 0.012);
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (!it.buf) continue;
      var chans = [];
      for (var c = 0; c < ch; c++) chans.push(it.buf.getChannelData(Math.min(c, it.buf.numberOfChannels - 1)));
      var r0 = ranges[i].start, r1 = ranges[i].end, len = r1 - r0, gain = ranges[i].gain || 1, base = starts[i];
      for (var f = 0; f < len; f++) {
        var env = 1;
        if (f < fade) env = Math.min(env, 0.5 - 0.5 * Math.cos(Math.PI * f / fade));
        if (f >= len - fade) env = Math.min(env, 0.5 - 0.5 * Math.cos(Math.PI * (len - 1 - f) / fade));
        var src = r0 + f;
        for (c = 0; c < ch; c++) mix[(base + f) * ch + c] += (src < it.buf.length ? chans[c][src] : 0) * gain * env;
      }
    }
    pos = 44;
    for (i = 0; i < mix.length; i++) {
      var x = Math.max(-1, Math.min(1, mix[i]));
      v.setInt16(pos, x < 0 ? x * 32768 : x * 32767, true); pos += 2;
    }
    return new Blob([ab], { type: "audio/wav" });
  }
  function withLead(blob, rate) {
    return decodeBlob(blob).then(function (buf) { return wavBlob([{ buf: buf }], rate || 1); });
  }
  Au.LEAD_MS = LEAD_MS;
  Au._withLead = withLead;
  Au._wavBlob = wavBlob;
  Au.cached = function (path) { return g.caches ? caches.open(CACHE_MB).then(function (ca) { return ca.match(Au.url(path)); }).then(function (h) { return !!h; }, function () { return false; }) : Promise.resolve(false); };

  /* 通用：播放一个地址（cacheName＝存放缓存的名字）。Mini Buleku 与本站机器合成共用同一个 <audio>。 */
  Au.playUrl = function (url, btn, cacheName, rate) {
    var x = el(); unlock();                                   // 同步：在用户点击里
    if (cur === btn && btn) { reset(); return; }               // 再点一次＝停止
    reset(); cur = btn; var my = ++token; mark(btn, "load");
    setGain(gainOf(cacheName));
    try { x.preservesPitch = true; x.playbackRate = rate || 1; } catch (e) {}
    getBlob(url, cacheName).then(function (blob) {
      if (my !== token) return;
      // 机器合成音加开头静音；锡伯语原声（CACHE_MB）不改动。解码失败用原文件。
      var prep = cacheName === CACHE_MB ? Promise.resolve(blob) : withLead(blob, rate || 1).catch(function () { return blob; });
      return prep.then(function (playBlob) {
      if (my !== token) return;
      setGain(gainOf(cacheName));
      objUrl = URL.createObjectURL(playBlob);
      var u = objUrl;
      return ctxReady().then(function () {
        if (my !== token) return;
        var p = loadThenPlay(x, u);
        return (p && p.then ? p : Promise.resolve()).then(function () { if (my === token) mark(btn, "play"); });
      });
      });
    }).catch(function () {
      if (my !== token) return;
      // 退路：直接让 <audio> 读远程地址（在线时可用）
      try { x.src = url; var p2 = x.play(); (p2 && p2.then ? p2 : Promise.resolve()).then(function () { if (my === token) mark(btn, "play"); }, function () { if (my === token) { reset(); fail(btn); } }); }
      catch (e) { reset(); fail(btn); }
    });
  };
  /* 顺序播放多条：steps 里每项是 {url} 或 {gap: 毫秒}。整个过程只用同一个 <audio>，每一步都在上一步的 ended 事件里
   * 直接换 src 再 play()（不用定时器），这样 iOS Safari / 主屏幕 PWA 里不会被“需要用户点击”拦住。停顿＝播一段静音 WAV。 */
  function silentWav(ms) {
    var sr = 8000, n = Math.round(sr * ms / 1000), b = new ArrayBuffer(44 + n), v = new DataView(b), i;
    function s(o, t) { for (var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); }
    s(0, "RIFF"); v.setUint32(4, 36 + n, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, "data"); v.setUint32(40, n, true);
    for (i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return new Blob([b], { type: "audio/wav" });
  }
  function stepPlay() {
    var st = seq.steps[seq.i], x = el(), my = seq.my, u;
    if (st.url && !st.done) { st.pr.then(function () { if (my === token && seq) stepPlay(); }); return; }   // 这一段还在取：取完再播
    if (st.gap) u = URL.createObjectURL(silentWav(st.gap));
    else if (st.blob) u = URL.createObjectURL(st.blob);
    else { reset(); return; }                                      // 这一段没取到：到此为止
    urls.push(u); x.src = u;
    try { x.preservesPitch = true; x.playbackRate = st.gap ? 1 : (seq.rate || 1); } catch (e) {}
    var p = x.play();
    if (p && p.catch) p.catch(function () { if (my === token) reset(); });
  }
  /* parts: [{url}|{gap}]；第一条取到就开播，其余在后台取（取不到只是少放那一段）。 */
  Au.playSeq = function (parts, btn, cacheName, rate) {
    var x = el(); unlock();                                   // 同步：在用户点击里
    if (cur === btn && btn) { reset(); return; }               // 再点一次＝停止
    reset(); cur = btn; var my = ++token; mark(btn, "load");
    setGain(gainOf(cacheName));
    var steps = parts.map(function (p) { return p.gap ? { gap: p.gap } : { url: p.url, blob: null, done: false, pr: null }; });
    steps.forEach(function (s) { if (s.url) s.pr = getBlob(s.url, cacheName).then(function (b) { s.blob = b; s.done = true; return b; }, function () { s.done = true; return null; }); });
    Promise.all(steps.map(function (s) { return s.pr || Promise.resolve(null); })).then(function () {
      if (my !== token) return;
      var first = steps.filter(function (s) { return s.url; })[0];
      if (!first || !first.blob) { reset(); fail(btn); return; }
      // 优先解码拼成一条带前置静音的 WAV：整句只起播一次，每个词头都不再经历换 src。
      var itemsP = Promise.all(steps.map(function (s) {
        if (s.gap) return Promise.resolve({ gap: s.gap });
        if (!s.blob) return Promise.resolve(null);
        return decodeBlob(s.blob).then(function (buf) { return { buf: buf }; }, function () { return null; });
      }));
      return itemsP.then(function (items) {
        if (my !== token) return;
        var usable = items.filter(Boolean), hasBuf = usable.some(function (it) { return !!it.buf; });
        if (!hasBuf) throw new Error("decode unavailable");
        // 某个词解码失败时保留其余词；若首词失败则退回旧路径，避免整句缺头。
        if (!items[steps.indexOf(first)] || !items[steps.indexOf(first)].buf) throw new Error("first clip decode failed");
        objUrl = URL.createObjectURL(wavBlob(usable, rate || 1, true));   // 整句拼接裁首尾静音+交叉淡化+响度归一，词间感知间隔约40ms
        setGain(gainOf(cacheName));
        try { x.preservesPitch = true; x.playbackRate = rate || 1; } catch (e) {}
        return ctxReady().then(function () {
          if (my !== token) return;
          var p = loadThenPlay(x, objUrl);
          return (p && p.then ? p : Promise.resolve()).then(function () { if (my === token) mark(btn, "play"); });
        });
      }).catch(function () {
        if (my !== token) return;
        // 退路：旧顺序播放，但先播一段静音给播放器预热；词间停顿仍按原 parts。
        seq = { steps: [{ gap: LEAD_MS }].concat(steps), i: 0, my: my, rate: rate || 1 };
        ctxReady().then(function () { if (my === token && seq) { stepPlay(); mark(btn, "play"); } });
      });
    });
  };
  Au.play = function (path, btn) { Au.playUrl(Au.url(path), btn, CACHE_MB); };
  Au.getBlob = getBlob;
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-aud]");
    if (b) { e.preventDefault(); Au.play(b.dataset.aud, b); }
  });
  g.MAudio = Au;
})(typeof window !== "undefined" ? window : globalThis);
