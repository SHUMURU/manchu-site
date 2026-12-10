/* 联想引擎：前缀候选、下一词联想、用户学习。浏览器与 node 共用。 */
(function (g) {
  "use strict";
  var fold = function (s) { return s.replace(/š/g, "s").replace(/ū/g, "u").replace(/ž/g, "z").replace(/'/g, ""); };

  /* ASCII 快捷：x→š  v/uu→ū  zh→ž  z→ž（dz 除外）。sh 不替换（ishunde、tasha）。 */
  function shortcuts(s) {
    return s.replace(/x/g, "š").replace(/X/g, "Š")
      .replace(/uu/g, "ū").replace(/v/g, "ū").replace(/V/g, "Ū")
      .replace(/zh/g, "ž").replace(/žh/g, "ž")
      .replace(/(^|[^dD])z/g, function (m, p) { return p + "ž"; });
  }

  /* 2026-12-10 用户确认删除：53个无中文释义待核词。只排除无中文释义条目；
     同词形若在主词典等层有中文释义，仍保留。例句原文不受影响。 */
  var EXCLUDE_UNGLOSSED = {"tung":1,"jong":1,"tsang":1,"tsan":1,"gang":1,"in":1,"seheni":1,"sing":1,"jir":1,"kalang":1,"sung":1,"kin":1,"giyou":1,"miyar":1,"lar":1,"hūnin":1,"dakūla":1,"biyan":1,"ling":1,"tsy":1,"euren":1,"dorhon":1,"fo":1,"iming":1,"surihe":1,"giyoo":1,"liyoo":1,"niyuk":1,"jiyan":1,"kuwecike":1,"jajihi":1,"falha":1,"hiung":1,"fosok":1,"midagan":1,"kakūng":1,"katak":1,"kanggūr":1,"kanggir":1,"kinggir":1,"konggir":1,"hiu":1,"fai":1,"sir":1,"lir":1,"fiyar":1,"daran":1,"niuwari":1,"doulame":1,"liušon":1,"a":1,"deri":1,"jasak":1};

  function Engine(opts) {
    opts = opts || {};
    this.items = []; this.byWord = {};
    this.next = opts.next || {};
    this.store = opts.store || null;       // {get(k), set(k,v)}
    this.learn = { u: {}, b: {} };
    if (this.store) { try { var j = JSON.parse(this.store.get("mime-learn") || "null"); if (j && j.u) this.learn = j; } catch (e) {} }
    var self = this;
    function add(it) {
      if (EXCLUDE_UNGLOSSED[it.w] && !it.zh) return;
      it.k = fold(it.w); it.multi = it.w.indexOf(" ") >= 0;
      var old = self.byWord[it.w];
      if (old) {   // 同一个词：主词典优先，副词典释义只做补充
        if (!old.en && it.en) { old.en = it.en; old.enSrc = it.src; }
        if (!old.zh && it.zh) { old.zh = it.zh; old.zhSrc = it.src; }
        old.freq = Math.max(old.freq, it.freq);
        return;
      }
      self.byWord[it.w] = it; self.items.push(it);
    }
    (opts.primary || []).forEach(function (r) {
      add({ w: r[0], zh: r[1], ja: r[2], en: r[3], eu: !!r[4], flag: r[5], freq: r[6] || 0, ref: r[7], fr: r[8] || "", src: "p" });
    });
    (opts.wikt || []).forEach(function (r) { add({ w: r[0], zh: r[1], ja: "", en: r[2], freq: r[3] || 0, src: "w" }); });
    var glossMap = {};
    (opts.corpusGloss || []).forEach(function (r) { glossMap[r[0]] = r; });
    this.glossMap = glossMap;
    (opts.corpus || []).forEach(function (r) {
      var g = glossMap[r[0]];
      add({ w: r[0], zh: g ? g[1] : "", ja: "", en: "", freq: r[1] || 0, src: "c", glossNote: g ? g[2] : "" });
    });
  }

  Engine.prototype.save = function () { if (this.store) this.store.set("mime-learn", JSON.stringify(this.learn)); };
  Engine.prototype.record = function (prev, w) {
    this.learn.u[w] = (this.learn.u[w] || 0) + 1;
    if (prev) { var k = prev + "\u0001" + w; this.learn.b[k] = (this.learn.b[k] || 0) + 1; }
    this.save();
  };
  Engine.prototype.reset = function () { this.learn = { u: {}, b: {} }; this.save(); };
  Engine.prototype.learnCount = function () { return Object.keys(this.learn.u).length; };

  var SRCW = { p: 1.0, w: 0.7, c: 0.45 };
  Engine.prototype.score = function (it, prefix, prev) {
    var s = Math.log(1 + it.freq) * SRCW[it.src];
    s += SRCW[it.src] * 2;
    var exact = it.w.lastIndexOf(prefix, 0) === 0;
    if (it.w === prefix) s += it.src === "c" ? 1 : 6;   // 完全相同
    if (exact) s += 1.5;                                 // 连特殊字母都对上
    else if (/[šūž]/.test(prefix)) s -= 3;               // 打了特殊字母却不一致
    s += 4 * Math.log(1 + (this.learn.u[it.w] || 0));
    if (prev) {
      var b = this.learn.b[prev + "\u0001" + it.w] || 0; s += 4 * Math.log(1 + b);
      var nx = this.next[prev]; if (nx) for (var i = 0; i < nx.length; i++) if (nx[i][0] === it.w) { s += 1 + Math.log(1 + nx[i][1]); break; }
    }
    if (it.multi) s -= 1.2;
    s -= 0.04 * Math.max(0, it.w.length - prefix.length);
    if (it.flag) s -= 0.3;
    return s;
  };

  /* prefix：正在打的词（已经过快捷替换）；filter: {wikt:bool, corpus:bool} */
  Engine.prototype.suggest = function (prefix, prev, limit, filter) {
    prefix = prefix.toLowerCase(); filter = filter || {};
    var fp = fold(prefix), out = [];
    if (!fp) return out;
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i];
      if (it.src === "w" && filter.wikt === false) continue;
      if (it.src === "c" && filter.corpus === false) continue;
      if (it.k.lastIndexOf(fp, 0) !== 0) continue;
      out.push({ it: it, s: this.score(it, prefix, prev) });
    }
    out.sort(function (a, b) { return b.s - a.s || a.it.w.length - b.it.w.length; });
    return out.slice(0, limit || 40).map(function (x) { return x.it; });
  };

  /* 下一词联想：语料双词 + 用户自己的选择 */
  Engine.prototype.following = function (prev, limit) {
    var sc = {}, self = this;
    (this.next[prev] || []).forEach(function (p) { sc[p[0]] = (sc[p[0]] || 0) + Math.log(1 + p[1]); });
    Object.keys(this.learn.b).forEach(function (k) {
      var ab = k.split("\u0001"); if (ab[0] === prev) sc[ab[1]] = (sc[ab[1]] || 0) + 3 * Math.log(1 + self.learn.b[k]);
    });
    return Object.keys(sc).sort(function (a, b) { return sc[b] - sc[a]; }).filter(function (w) {
      return !(EXCLUDE_UNGLOSSED[w] && !self.byWord[w] && !(self.glossMap[w] && self.glossMap[w][1]));
    }).slice(0, limit || 12).map(function (w) {
      if (self.byWord[w]) return self.byWord[w];
      var g = self.glossMap[w];
      return { w: w, zh: g ? g[1] : "", ja: "", en: "", src: "c", freq: 0, glossNote: g ? g[2] : "" };
    });
  };

  g.MEngine = { Engine: Engine, fold: fold, shortcuts: shortcuts };
  if (typeof module !== "undefined") module.exports = g.MEngine;
})(typeof window !== "undefined" ? window : globalThis);
