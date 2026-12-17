/* 及时翻译：主输入框内容变化时即时给出满→汉 / 汉→满参考。
* 依据站内词典、动词变形、格助词与例句库做规则分析；不是机器翻译，
* 结果按「例句原译 / 规则参考 / 逐词对照·待核」标明可信程度。 */
(function (g) {
"use strict";

var CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
var PARTICLES = {
i: "的（属格）", be: "把／宾格", de: "在／到／对（与格·位格）",
ci: "从／比（从格）", ni: "呢／啊（语气）", kai: "啊（强调）",
seme: "说／以为", jakade: "因为／之后", manggi: "之后",
onggolo: "之前", akū: "没有／不", ume: "别／不要",
ai: "什么", we: "谁", udu: "多少／几个", atanggi: "何时",
aibide: "哪里", ainu: "为什么", inu: "是／对／也",
uthai: "就／正是", teni: "才", geli: "又／还", ineku: "仍然／还是",
aisa: "难道…吗／恐怕…吧（句末语气）"
};
var PRONOUNS = { bi: "我", si: "你", i: "他／她", be: "我们", suwe: "你们", ce: "他们"};
var PHRASES = {
"manju gisun": "满语", "nikan gisun": "汉语", "manju hergen": "满文",
"etuku i jiha": "衣服的价钱"
};
var CLASSIFIERS = { etuku: "件", bithe: "本", morin: "匹", niyalma: "位"};

function esc(s) {
return String(s == null? "": s).replace(/[&<>"]/g, function (c) {
return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c];
});
}
function fold(s) {
return String(s || "").toLowerCase().replace(/š/g, "s").replace(/ū/g, "u")
.replace(/ž/g, "z").replace(/'/g, "");
}
function tokensOf(text) {
return String(text || "").toLowerCase().match(/[a-zšūž']+/g) || [];
}
function tokenSpans(text) {
var out = [], re = /[a-zšūž']+/gi, m;
while ((m = re.exec(String(text || "")))) out.push({ token: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length});
return out;
}
function cleanGloss(zh) {
var s = String(zh || "")
.replace(/〔[^〕]*〕/g, "")
.replace(/[（(\]]*[）)】\]]/g, "")
.replace(/^[①②③④⑤⑥⑦⑧⑨⑩\s]+/, "")
.split(/[；;]/)[0].split(/[，,、\/]/)[0]
.replace(/^[＝=]\s*/, "").trim();
if (s.length > 18) s = s.slice(0, 18) + "…";
return s;
}
function itemGloss(it) {
if (!it) return "";
return cleanGloss(it.zh) || cleanGloss(it.en) || "";
}
/* 显示用完整释义：保留全部义项，不截断（cleanGloss 只供内部判断/顺译） */
function fullGloss(zh) {
return String(zh || "")
.replace(/〔[^〕]*〕/g, "")
.replace(/^[＝=]\s*/, "")
.replace(/\s+/g, " ")
.replace(/\s*;\s*/g, "；")
.trim();
}
function itemFullGloss(it) {
if (!it) return "";
return fullGloss(it.zh) || fullGloss(it.en) || "";
}
function editDistance(a, b) {
var i, j, prev = [], cur = [];
for (j = 0; j <= b.length; j++) prev[j] = j;
for (i = 1; i <= a.length; i++) {
cur[0] = i;
for (j = 1; j <= b.length; j++) {
cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1,
prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1)? 0: 1));
}
var t = prev; prev = cur; cur = t;
}
return prev[b.length];
}

function mime() { return g.__mime || null;}
function engine() { var m = mime(); return m && m.E;}

function fuzzyCandidate(tok) {
var E = engine();
if (!E || tok.length < 3) return null;
var maxD = tok.length <= 5? 1: 2, ft = fold(tok), best = null;
var cands = E.items && E.items.length? E.items:
(E.suggest? E.suggest(tok.slice(0, Math.min(4, tok.length)), "", 60, {}): []);
cands.forEach(function (x) {
if (!x || x.w.indexOf(" ") >= 0 ||!itemGloss(x)) return;
var fw = fold(x.w);
if (Math.abs(fw.length - ft.length) > maxD) return;
var d = editDistance(ft, fw);
if (d === 0 || d > maxD) return;
var verbPenalty = /mbi$/.test(x.w)? 0.25: 0;
var score = d + verbPenalty - Math.min(0.2, Math.log(1 + (x.freq || 0)) / 50);
if (!best || score < best.score) best = { it: x, d: d, score: score};
});
return best;
}
function correctionOf(tok, item, reason) {
return { from: tok, to: item.w, gloss: itemGloss(item), reason: reason || "词典未收，近形词·待核"};
}
function fuzzyPart(tok, best, reason) {
return { token: tok, word: best.it.w, gloss: itemGloss(best.it),
kind: "fuzzy", note: "疑似 " + best.it.w, item: best.it,
correction: correctionOf(tok, best.it, reason)};
}

function lookupToken(tok, context) {
var E = engine(), m = mime();
var out = { token: tok, word: tok, gloss: "", kind: "unknown", note: "", item: null};
if (PARTICLES[tok] && tok!== "i") {
out.gloss = PARTICLES[tok]; out.kind = "particle";
if (tok === "aisa") out.note = "句末语气：反问或委婉推测";
out.item = E && E.byWord[tok] || null;
return out;
}
if (!E) { out.gloss = PARTICLES[tok] || ""; return out;}
var it = E.byWord[tok];
if (it && itemGloss(it)) {
out.item = it; out.gloss = tok === "i"? PARTICLES.i: itemGloss(it);
out.kind = tok === "i"? "particle": "word";
return out;
}
/* 折叠特殊字母后完全相同，如 sun→šun */
var sug = E.suggest? E.suggest(tok, "", 30, {}): [];
var folded = sug.filter(function (x) { return fold(x.w) === fold(tok) && itemGloss(x);})[0];
if (folded) {
out.word = folded.w; out.item = folded; out.gloss = itemGloss(folded);
out.kind = "folded"; out.note = "按 " + folded.w + " 理解";
out.correction = correctionOf(tok, folded, "特殊字母写法·待核");
return out;
}
/* 名词位置优先近形名词：ere/tere X i jiha udu? 中 X 是被问价的名词。
线上 verbInfo 会把 etuke 识别成 etumbi 的完成形；若不看上下文，
就会误译“这个穿多少钱”。这里只在明确的名词槽位改按疑似 etuku 理解，
不改用户原文；bi etuke、etuke niyalma 等真正动词形语境仍走下面。 */
context = context || {};
var nominalSlot = context.next === "i" &&
((context.prev === "ere" || context.prev === "tere") || context.next2 === "jiha");
if (nominalSlot) {
var nearNoun = fuzzyCandidate(tok);
if (nearNoun && nearNoun.d <= 1) return fuzzyPart(tok, nearNoun, "句型里这里应是名词，近形词·待核");
}
/* 动词变形 */
var vi = m && m.verbInfo? m.verbInfo(tok): null;
if (vi && vi.lemma) {
var lemmaItem = E.byWord[vi.lemma];
out.word = vi.lemma; out.item = lemmaItem || it || null;
out.gloss = itemGloss(lemmaItem) || tok;
out.kind = "verb";
out.note = vi.self? "动词原形": vi.lemma + " 的" + String(vi.label || "变形").split("（")[0];
out.verb = vi;
return out;
}
if (it) { out.item = it; out.kind = "word"; return out;}
/* 拼写近似，如 etuke→etuku；只作提示，不悄悄改原文 */
var best = fuzzyCandidate(tok);
if (best) return fuzzyPart(tok, best);
if (PARTICLES[tok]) { out.gloss = PARTICLES[tok]; out.kind = "particle";}
return out;
}

function analyzeManchu(text) {
var spans = tokenSpans(text), toks = spans.map(function (x) { return x.token;}), parts = [], i = 0, E = engine();
while (i < toks.length) {
var matched = null;
if (E) {
for (var len = Math.min(4, toks.length - i); len >= 2; len--) {
var phrase = toks.slice(i, i + len).join(" ");
var it = E.byWord[phrase];
if (it && itemGloss(it)) { matched = { phrase: phrase, len: len, item: it}; break;}
if (PHRASES[phrase]) { matched = { phrase: phrase, len: len, item: null}; break;}
}
}
if (matched) {
parts.push({ token: matched.phrase, word: matched.phrase,
gloss: PHRASES[matched.phrase] || itemGloss(matched.item),
kind: "phrase", note: "", item: matched.item,
start: spans[i].start, end: spans[i + matched.len - 1].end});
i += matched.len;
} else {
var part = lookupToken(toks[i], {
prev: toks[i - 1] || "", next: toks[i + 1] || "", next2: toks[i + 2] || ""
});
part.start = spans[i].start; part.end = spans[i].end;
if (part.correction) { part.correction.start = part.start; part.correction.end = part.end;}
parts.push(part);
i++;
}
}
return { tokens: toks, parts: parts, question: /[?？]\s*$/.test(String(text || "").trim())};
}

function glossOfPart(p) { return p? (p.gloss || p.token): "";}
function nounPhrase(parts) {
return parts.map(function (p) {
if (p.kind === "particle") return "";
return glossOfPart(p).split("／")[0];
}).join("").replace(/的$/, "");
}

function ruleTranslation(text, a) {
var toks = a.tokens, parts = a.parts;
if (!toks.length) return null;
var words = parts.map(function (p) { return p.word;});
/* 句末 aisa：反问（疑问）或委婉推测 */
if (toks[toks.length - 1] === "aisa" && parts.length >= 2) {
var inner = parts.slice(0, -1).map(function (p) {
if (p.kind === "particle") return p.token === "i"? "的": p.token === "akū"? "没有": "";
var g0 = glossOfPart(p).split("／")[0];
if (p.verb && /rakū/.test(p.verb.id)) return "不" + g0;
if (p.verb && /hakū/.test(p.verb.id)) return "没" + g0;
return g0;
}).join("").replace(/的$/, "");
if (inner) return a.question? "难道" + inner + "吗？": "恐怕" + inner + "吧。";
}
/* ere/tere X i jiha udu? */
var jihaAt = -1;
words.forEach(function (w, idx) { if (w === "jiha" || / i jiha$/.test(w)) jihaAt = idx;});
if ((toks[0] === "ere" || toks[0] === "tere") && toks[toks.length - 1] === "udu" && jihaAt >= 0) {
var nounParts = parts.slice(1, jihaAt + (/ i jiha$/.test(words[jihaAt])? 1: 0)).filter(function (p) {
return p.token!== "i";
});
/* 正确拼写 etuku i jiha 会先命中短语“衣服的价钱”，问价句型里只取名词部分 */
nounParts = nounParts.map(function (p) {
if (p.kind === "phrase" && / i jiha$/.test(p.token)) {
var nw = p.token.replace(/ i jiha$/, "");
return { token: nw, word: nw, gloss: p.gloss.replace(/的价钱$/, ""), kind: "word", note: p.note || ""};
}
return p;
});
var nounWord = nounParts.length? nounParts[nounParts.length - 1].word.split(" ").pop(): "";
var cls = CLASSIFIERS[nounWord] || "个";
return (toks[0] === "ere"? "这": "那") + cls + nounPhrase(nounParts) + "多少钱？";
}
if (toks.length === 2 && (toks[0] === "ere" || toks[0] === "tere") && toks[1] === "ai")
return toks[0] === "ere"? "这是什么？": "那是什么？";
/* 主语 + 宾语 be + 动词 */
if (parts.length >= 3 && PRONOUNS[toks[0]] && toks.indexOf("be") > 0) {
var beAt = toks.indexOf("be");
var verb = parts[parts.length - 1];
if (verb && (verb.kind === "verb" || /mbi$/.test(verb.word))) {
var obj = nounPhrase(parts.slice(1, beAt));
var vg = glossOfPart(verb).split("／")[0];
var suffix = "";
if (verb.verb &&!verb.verb.self) {
if (verb.verb.id === "ki") suffix = "想";
else if (/perf|habi/.test(verb.verb.id)) suffix = "了";
else if (/rakū|hakū/.test(verb.verb.id)) suffix = "不";
}
if (suffix === "想") return PRONOUNS[toks[0]] + "想" + vg + obj + "。";
if (suffix === "不") return PRONOUNS[toks[0]] + "不" + vg + obj + "。";
return PRONOUNS[toks[0]] + vg + obj + suffix + "。";
}
}
/* 主语 + 地点 de + 去/来 */
if (parts.length >= 3 && PRONOUNS[toks[0]] && toks.indexOf("de") > 0) {
var last = parts[parts.length - 1];
if (last.word === "genembi" || last.word === "jimbi") {
var place = nounPhrase(parts.slice(1, toks.indexOf("de")));
return PRONOUNS[toks[0]] + (last.word === "genembi"? "去": "来") + place + "。";
}
}
if (toks[toks.length - 1] === "udu" && !parts.some(function (p) { return p.kind === "unknown"; })) {
var before = nounPhrase(parts.slice(0, -1));
if (before) return before + "多少？";
}
if (toks[toks.length - 1] === "ai") {
var b2 = nounPhrase(parts.slice(0, -1));
if (b2) return b2 + "是什么？";
}
return null;
}

function draftTranslation(a) {
var out = [];
a.parts.forEach(function (p) {
if (p.kind === "particle") {
if (p.token === "i") out.push("的");
else if (p.token === "akū") out.push("没有／不");
else if (p.token === "ume") out.push("别");
return;
}
out.push(glossOfPart(p).split("／")[0]);
});
var s = out.join("").replace(/的$/, "");
return s? s + (a.question? "？": "。"): "";
}

/* ---------- 例句匹配 ---------- */
var exampleCache = {}, examplesState = "idle"; /* idle|loading|ready|failed */
function collectExamples(a) {
if (!g.MExamples ||!g.MExamples.loaded ||!g.MExamples.loaded()) return [];
var seen = {}, out = [];
var keys = [];
a.parts.forEach(function (p) {
[p.token, p.word].forEach(function (w) {
if (w && w.indexOf(" ") < 0 && keys.indexOf(w) < 0) keys.push(w);
});
});
keys.slice(0, 10).forEach(function (w) {
(g.MExamples.books(w) || []).concat(g.MExamples.modern(w) || []).forEach(function (e) {
if (!e ||!e.rom || seen[e.rom]) return;
seen[e.rom] = 1;
var et = tokensOf(e.rom), hit = 0;
a.tokens.forEach(function (t) { if (et.indexOf(t) >= 0) hit++;});
/* 拼写修正后的词也算命中，如 etuke/etuku */
a.parts.forEach(function (p) {
if (p.word!== p.token && et.indexOf(p.word) >= 0) hit += 0.8;
});
var coverage = a.tokens.length? hit / a.tokens.length: 0;
var exact = et.join(" ") === a.tokens.join(" ");
out.push({ rom: e.rom, zh: e.zh || "", src: e.src || e.cat || "",
exact: exact, coverage: coverage,
score: (exact? 100: 0) + coverage * 10 - Math.abs(et.length - a.tokens.length) * 0.35});
});
});
out.sort(function (x, y) { return y.score - x.score;});
return out.slice(0, 3);
}

/* ---------- 汉→满 ---------- */
function chineseSegments(text) {
var ix = g.__mimeZh && g.__mimeZh.index;
if (g.MZh && ix && g.MZh.segment) return g.MZh.segment(ix, text);
return null;
}
/* 例句汉译反向索引：归一化汉译 -> {rom, zh, src}。
例句数据懒加载，就绪后首次用到时建索引；数据对象换了就重建。 */
function normZh(s) {
return String(s || "").replace(/[\s\u3000，。、！？,.!?;:；：…·「」『』“”"'（）()]/g, "");
}
var zhExIndex = null, zhExSrcM = null, zhExSrcB = null;
function exampleZhIndex() {
if (!g.EX_M && !g.EX_B_S) return null;
if (zhExIndex && zhExSrcM === g.EX_M && zhExSrcB === g.EX_B_S) return zhExIndex;
var ix = {}, byLen = {};
function add(rom, zh, src) {
var k = normZh(zh);
if (!rom || !k || ix[k]) return;
var e = { rom: rom, zh: zh, src: src};
ix[k] = e;
(byLen[k.length] = byLen[k.length] || []).push(e);
}
if (g.EX_M) Object.keys(g.EX_M).forEach(function (w) {
(g.EX_M[w] || []).forEach(function (r) { if (r) add(r[0], r[1], "现代例句");});
});
if (g.EX_B_S) g.EX_B_S.forEach(function (r) {
if (r) add(r[0], r[1], "书中例句" + (r[3]? "·" + r[3]: ""));
});
zhExIndex = { map: ix, byLen: byLen};
zhExSrcM = g.EX_M; zhExSrcB = g.EX_B_S;
return zhExIndex;
}
function findExampleZh(raw) {
var ix = exampleZhIndex();
if (!ix) return null;
var k = normZh(raw);
if (!k) return null;
if (ix.map[k]) return { exact: ix.map[k], similar: null};
/* 高度相似只提示，不冒充原译：长度差≤2 且编辑距离≤2 */
if (k.length < 4) return null;
var best = null;
for (var len = k.length - 2; len <= k.length + 2; len++) {
(ix.byLen[len] || []).forEach(function (e) {
var d = editDistance(k, normZh(e.zh));
if (d > 0 && d <= 2 && (!best || d < best.d)) best = { e: e, d: d};
});
}
return best? { exact: null, similar: best.e}: null;
}
/* 动词变形：只做语料可证的规律形。
-neg -rakū（tacirakū）、vol -ki（taciki）、part -ra/-re/-ro（agara/tacire/ojoro）、
-conv -me（donjime）、seq -fi（genefi）、cond -ci（jici/tacici）、
-past -ha/-he/-ho 按词干末元音和谐（taciha/genehe/oho），k 类不规则单列（jeke/dosika/tucike），
-ques 词干+o（gisurembio/jimbio）、prog -me bi（bujume bi）、exp -ha bihe（genehe bihe）、
-already -ha+bi（gisurehebi）、caus -bu-（tacibumbi/dosimbu）。 */
var VERB_STEM_EX = { jimbi: "jide", bimbi: "bisi", sembi: "se", jembi: "je", tembi: "te"};
var VERB_PART_EX = { jembi: "jete", jimbi: "jide", bimbi: "bisi", sembi: "se"};
var VERB_PAST_EX = { jimbi: "jihe", jembi: "jeke", dosimbi: "dosika", tucimbi: "tucike",
wasimbi: "wasika", ombi: "oho", bimbi: "bihe", bumbi: "buhe", sembi: "sehe", tembi: "tehe"};
function verbStem(lemma) {
return VERB_STEM_EX[lemma] || lemma.replace(/mbi$/, "");
}
function stemVowel(stem) {
var m = String(stem).match(/[aeiouū]/g);
return m? m[m.length - 1]: "e";
}
function verbForm(lemma, kind) {
if (!/mbi$/.test(lemma)) return null;
var stem = verbStem(lemma), v = stemVowel(stem);
if (kind === "neg") return stem + "rakū";
if (kind === "vol") return (lemma === "jimbi"? "ji": lemma === "bimbi"? "bi": stem) + "ki";
if (kind === "part") { var ps = VERB_PART_EX[lemma] || stem, pv = stemVowel(ps); return ps + (pv === "a"? "ra": pv === "o"? "ro": "re");}
if (kind === "conv") return stem + "me";
if (kind === "seq") return stem + "fi";
if (kind === "cond") return (lemma === "jimbi"? "ji": lemma === "bimbi"? "bi": stem) + "ci";
if (kind === "ques") return lemma + "o";
if (kind === "caus") return stem + "bumbi";
if (kind === "past" || kind === "pastbi" || kind === "exp") {
var past = VERB_PAST_EX[lemma] || stem + (v === "e" || v === "u"? "he": v === "o"? "ho": "ha");
if (kind === "pastbi") return past + "bi";
if (kind === "exp") return past + " bihe";
return past;
}
if (kind === "prog") return stem + "me bi";
return lemma;
}
var ZH_TIME = { "今天": 1, "明天": 1, "昨天": 1, "后天": 1, "前天": 1, "现在": 1,
"早上": 1, "上午": 1, "中午": 1, "下午": 1, "晚上": 1, "今年": 1, "明年": 1, "去年": 1};
var ZH_PRON = { "我": 1, "你": 1, "他": 1, "她": 1, "我们": 1, "你们": 1, "他们": 1, "她们": 1};
/* 疑问词整句层映射（语料可证）：哪里 aibide、什么 ai、谁 we、什么时候 atanggi、
为什么 ainu、多少 udu、怎么 adarame。疑问词在动词前、不加 be。 */
var ZH_Q = { "哪里": "aibide", "哪儿": "aibide", "何处": "aibide",
"什么": "ai", "谁": "we", "什么时候": "atanggi", "何时": "atanggi",
"为什么": "ainu", "多少": "udu", "怎么": "adarame", "怎样": "adarame"};
var ZH_POSS = { "我": "mini", "你": "sini", "他": "ini", "她": "ini", "我们": "musei", "你们": "suweni", "他们": "ceni"};
var ZH_DAT = { "我": "minde", "你": "sinde", "他": "inde", "她": "inde", "我们": "musede"};
var ZH_ACC = { "我": "mimbe", "你": "simbe", "他": "imbe", "她": "imbe", "我们": "membe"};
var ZH_MERGE = { "什么时候": 1, "的时候": 1, "不但": 1, "而且": 1, "一边": 1, "因为": 1,
"所以": 1, "如果": 1, "虽然": 1, "但是": 1, "正在": 1, "已经": 1, "还没有": 1, "还没": 1,
"不要": 1, "一起": 1, "以后": 1, "以前": 1, "应该": 1, "可以": 1, "为什么": 1, "哪里": 1, "怎么": 1};
function mergeSegs(segs) {
var out = [];
for (var i = 0; i < segs.length; i++) {
var joined = null;
for (var j = Math.min(3, segs.length - i); j >= 2; j--) {
var cand = segs.slice(i, i + j).map(function (x) { return x.seg;}).join("");
if (ZH_Q[cand] || ZH_MERGE[cand]) { joined = cand; i += j - 1; break;}
}
out.push(joined? { seg: joined, hits: []}: segs[i]);
}
return out;
}
/* 单分句组装：kind 决定分句动词形式（main/cause/cond/when/conv/seq/after/before/conc）。
返回 {words, verb, notes, question}。满语语序：时间→主语→地点/状语→宾语+be→与格→副词→动词句末。 */
function buildClause(text, kind) {
kind = kind || "main";
var raw = String(text || "").replace(/[。！？?；;]+$/, "").trim();
var segs = mergeSegs(chineseSegments(raw) || []);
var notes = [], items = [];
var f = { neg: false, vol: false, perfect: false, exp: false, prog: false, already: false,
notyet: false, prohib: false, modal: "", ma: false, ba: false, question: /[?？]$/.test(String(text || ""))};
var adv = [];
segs.forEach(function (s, idx) {
var seg = s.seg, w = s.hits[0]? s.hits[0].w: null;
if (seg === "不" || seg === "没" || seg === "没有") { f.neg = true; return;}
if (seg === "想" || seg === "要") { f.vol = true; return;}
if (seg === "吗" || seg === "呢") { f.ma = true; f.question = true; return;}
if (seg === "吧") { f.ba = true; return;}
if (seg === "了") { f.perfect = true; return;}
if (seg === "过") { f.exp = true; return;}
if (seg === "正在") { f.prog = true; return;}
if (seg === "已经") { f.already = true; return;}
if (seg === "还没" || seg === "还没有") { f.notyet = true; return;}
if (seg === "别" || seg === "不要") { f.prohib = true; return;}
if (seg === "会" || seg === "能") { f.modal = "can"; return;}
if (seg === "可以") { f.modal = "may"; return;}
if (seg === "应该") { f.modal = "should"; return;}
if (seg === "也") { adv.push("inu"); return;}
if (seg === "都") { adv.push("gemu"); return;}
if (seg === "一起") { adv.push("uhei"); return;}
if (seg === "再" || seg === "又") { adv.push("geli"); return;}
if (seg === "还") { adv.push("kemuni"); return;}
if (seg === "很") { return;}
if (seg === "非常") { adv.push("jaci"); return;}
if (seg === "最") { adv.push("umesi"); return;}
if (seg === "就" || seg === "才") { return;}
if (seg === "是") { return;}
if (seg === "把") { items.push({ seg: seg, w: "", ba: true}); return;}
if (seg === "给他" || seg === "给我" || seg === "给她" || seg === "给他") { items.push({ seg: seg, w: seg === "给我"? "minde": "sinde", dat: true}); return;}
if (seg === "完") { f.perfect = true; return;}
if ((seg === "本" || seg === "件" || seg === "个") && items.length && items[items.length - 1].w === "emu") return;
if (seg === "的") { items.push({ seg: seg, w: "", de: true}); return;}
if (ZH_Q[seg]) { f.question = true; items.push({ seg: seg, w: ZH_Q[seg], q: true}); return;}
items.push({ seg: seg, w: w});
});
/* 的：领属（我的书 mini bithe）/ 名词+i+名词 / 动词过去式+名词（我买的书 udaha bithe） */
for (var di = 0; di < items.length; di++) {
if (!items[di].de) continue;
var prev = items[di - 1];
if (prev && ZH_POSS[prev.seg]) { prev.w = ZH_POSS[prev.seg]; prev.poss = true;}
else if (prev && prev.w && /mbi$/.test(prev.w)) {
prev.w = verbForm(prev.w, "past"); prev.rel = true;
notes.push("定语从句用动词过去式+名词·待核");
} else if (prev) { items.splice(di, 0, { seg: "i", w: "i"}); di++;}
items.splice(di, 1); di--;
}
/* 介词短语：在/从/跟/对/给 + 名词 */
for (var pi = 0; pi < items.length - 1; pi++) {
var pseg = items[pi].seg, nxt = items[pi + 1];
if (pseg === "在" && nxt.w) { nxt.place = true; items.splice(pi, 1); pi--;}
else if (pseg === "从" && nxt.w) { nxt.from = true; items.splice(pi, 1); pi--;}
else if (pseg === "跟" && nxt.w) { nxt.with = true; items.splice(pi, 1); pi--;}
else if (pseg === "对" && nxt.w) { nxt.dat = true; items.splice(pi, 1); pi--;}
else if (pseg === "给" && (ZH_DAT[nxt.seg] || nxt.w)) {
nxt.w = ZH_DAT[nxt.seg] || nxt.w; nxt.dat = true; items.splice(pi, 1); pi--;
}
}
/* 动词定位：最后一个 -mbi 为主句动词；其余动词按连动处理 */
var verbIdx = [];
items.forEach(function (it, idx) { if (it.w && /mbi$/.test(it.w) && !it.rel) verbIdx.push(idx);});
var vi = verbIdx.length? verbIdx[verbIdx.length - 1]: -1;
var verb = vi >= 0? items[vi]: null;
/* 给作主句动词（我给他书）：无其他动词时补 bumbi */
if (!verb && items.some(function (it) { return it.dat;})) {
verb = { seg: "给", w: "bumbi"}; items.push(verb); vi = items.length - 1;
}
var time = [], subj = [], mid = [], post = [];
items.forEach(function (it, idx) {
if (idx === vi || it.ba) return;
if (idx > vi && vi >= 0) { post.push(it); return;}
if (ZH_TIME[it.seg]) time.push(it);
else if (!subj.length && ZH_PRON[it.seg] && !it.poss) subj.push(it);
else mid.push(it);
});
var words = [];
function pushW(w) { if (w) words.push(w);}
function pushItem(it) { pushW(it.w || "…");}
time.forEach(pushItem); subj.forEach(pushItem);
/* 连动：去/来+地点+动词2（tacikū de genefi …）；其余先行动词用 -me */
var extraVerbs = verbIdx.slice(0, -1);
var handledMid = {};
extraVerbs.forEach(function (idx) {
var ev = items[idx];
var after = items[idx + 1];
if ((ev.w === "genembi" || ev.w === "jimbi") && after && after.w && !/mbi$/.test(after.w) && !after.q) {
pushItem(after); pushW("de"); pushW(verbForm(ev.w, "seq"));
handledMid[idx] = 1; handledMid[idx + 1] = 1;
notes.push("连动：地点+de+genefi/jifi");
} else {
pushW(verbForm(ev.w, "conv")); handledMid[idx] = 1;
notes.push("连动先行动词用 -me");
}
});
var postQ0 = post.filter(function (it) { return it.q;});
var postRest0 = post.filter(function (it) { return !it.q && !it.dat;});
if (!subj.length && verb && mid.length && (postRest0.length || verb.w.indexOf(" ") >= 0 || mid.length > 1)
&& !mid[0].q && !mid[0].dat && !mid[0].place && !mid[0].from && !mid[0].with && !handledMid[items.indexOf(mid[0])]) {
subj.push(mid.shift()); words.splice(time.length, 0, subj[0].w || "…");
}
var obj = [], dat = [], place = [], qwords = [];
mid.forEach(function (it, idx) {
var realIdx = items.indexOf(it);
if (handledMid[realIdx]) return;
if (it.q) qwords.push(it);
else if (it.dat) dat.push(it);
else if (it.place || it.from || it.with) place.push(it);
else obj.push(it);
});
var postQ = post.filter(function (it) { return it.q;});
var postRest = post.filter(function (it) { return !it.q && !it.dat;});
dat = dat.concat(post.filter(function (it) { return it.dat;}));
var motion = verb && (verb.w === "genembi" || verb.w === "jimbi");
qwords.forEach(pushItem);
place.forEach(function (it) {
pushItem(it);
pushW(it.from? "ci": it.with? "emgi": "de");
});
if (postRest.length && motion && !place.length) {
postRest.forEach(pushItem); pushW("de"); notes.push("地点后加 de");
} else if (postRest.length) {
obj = obj.concat(postRest);
}
adv.forEach(pushW);
if (verb && verb.w === "bumbi") dat.forEach(pushItem);
obj.forEach(pushItem);
if (obj.length && verb && (kind === "main" || kind === "conv") && verb.w !== "bumbi") { pushW("be"); notes.push("宾语后加 be");}
else if (obj.length && verb && items.some(function (it) { return it.ba;})) pushW("be");
if (!(verb && verb.w === "bumbi")) dat.forEach(pushItem);
postQ.forEach(pushItem);
if (qwords.length || postQ.length) notes.push("疑问词在动词前");
if (!verb) {
if (kind === "conc") { pushW(items.length && items[items.length - 1].q? "bicibe": "ocibe"); notes.push("虽然…用 ocibe/bicibe");}
else if (kind === "cause") { pushW("ofi"); notes.push("因为…用 ofi");}
else if (kind === "after") { pushW("manggi");}
else if (kind === "before") { pushW("onggolo");}
return { words: words, verb: null, notes: notes, question: f.question, items: items};
}
var form;
if (kind === "cause") {
form = f.neg? verbForm(verb.w, "neg") + " ofi": verbForm(verb.w, "part") + " jakade";
notes.push(f.neg? "因为+否定用 -rakū ofi": "因为…用 -ra/-re jakade");
} else if (kind === "cond") {
form = f.neg? verbForm(verb.w, "neg") + " oci": verbForm(verb.w, "cond");
notes.push("如果…用 -ci 条件形");
} else if (kind === "when") {
form = verbForm(verb.w, "part") + " de"; notes.push("…的时候用 -ra/-re de");
} else if (kind === "conv") {
form = verbForm(verb.w, "conv"); notes.push("一边…用 -me");
} else if (kind === "after") {
form = verbForm(verb.w, "past") + " manggi"; notes.push("…以后用过去式+manggi");
} else if (kind === "before") {
form = verbForm(verb.w, "part") + " onggolo"; notes.push("…以前用 -ra/-re onggolo");
} else if (kind === "passive") {
form = verbForm(verb.w, "past"); notes.push("被字句动词过去式");
} else if (kind === "conc") {
form = /agambi$/.test(verb.w)? "aga bicibe": verbForm(verb.w, "cond") + "be";
notes.push("虽然…用 -cibe/bicibe（aga bicibe）·待核");
} else if (f.prohib) {
pushW("ume"); form = verbForm(verb.w, "part"); notes.push("别/不要用 ume+-ra/-re");
} else if (f.notyet) {
pushW("kemuni"); form = verbForm(verb.w, "neg"); notes.push("还没用 kemuni+-rakū·待核");
} else if (f.modal === "can" && f.ma) {
form = verbForm(verb.w, "cond") + " ombio"; notes.push("能…吗用 -ci ombio");
} else if (f.modal === "can") {
form = verbForm(verb.w, "conv") + " mutembi"; notes.push("会/能用 -me mutembi");
} else if (f.modal === "may") {
form = verbForm(verb.w, "cond") + (f.ma? " ombio": " ombi"); notes.push("可以/能用 -ci ombi");
} else if (f.modal === "should") {
form = verbForm(verb.w, "cond") + " acambi"; notes.push("应该用 -ci acambi");
} else if (f.prog) {
form = verbForm(verb.w, "prog"); notes.push("正在用 -me bi");
} else if (f.exp) {
form = verbForm(verb.w, "exp"); notes.push("过用过去式+bihe");
} else if (f.already) {
form = verbForm(verb.w, "pastbi"); notes.push("已经用过去式+bi");
} else if (f.perfect && f.ma) {
form = verbForm(verb.w, "past") + " nio"; notes.push("了吗用过去式+nio");
} else if (f.perfect) {
form = verbForm(verb.w, "past"); notes.push("了用过去式 -ha/-he/-ho（元音和谐）·待核");
} else if (f.neg && f.vol) {
form = verbForm(verb.w, "neg"); notes.push("否定用 -rakū；「不想」组合待核");
} else if (f.neg) {
form = verbForm(verb.w, "neg"); notes.push("否定用 -rakū");
} else if (f.vol || f.ba) {
form = verbForm(verb.w, "vol"); notes.push(f.ba? "吧用愿望形 -ki": "愿望形 -ki");
} else if (f.ma) {
form = verbForm(verb.w, "ques"); notes.push("吗用疑问形 -mbio");
} else form = verb.w;
pushW(form);
if (items.some(function (it) { return !it.w && !it.ba;})) notes.push("有未知词（…）·待核");
return { words: words, verb: verb.w, notes: notes, question: f.question, items: items};
}
function clauseDraft(text, kind) {
var c = buildClause(text, kind);
return c;
}
function analyzeChinese(text) {
var raw = String(text || "").trim();
var segs = chineseSegments(raw) || [];
var notes = [], m;
var exHit = findExampleZh(raw);
if (exHit && exHit.exact) {
return { segments: segs, draft: exHit.exact.rom, exactExample: true,
note: "例句原译（" + exHit.exact.src + "）：" + exHit.exact.zh};
}
var similarNote = exHit && exHit.similar?
"有相似例句（非原译）：" + exHit.similar.rom + "「" + exHit.similar.zh + "」": "";
var body = raw.replace(/[。！？?]+$/, "");
var question = /[?？]$/.test(raw);
function finish(words, extraNotes) {
var ns = ["已按满语语序：从句在前、动词句末"].concat(extraNotes || []);
if (similarNote) ns.push(similarNote);
return { segments: segs, draft: words.filter(Boolean).join(" ") + (question? "?": "."),
note: ns.join("；")};
}
if (/^(这|那)(件|个|本|匹)?(.+?)多少钱[?？]?$/.test(raw)) {
m = raw.match(/^(这|那)(件|个|本|匹)?(.+?)多少钱[?？]?$/);
var nounSegs = chineseSegments(m[3]) || [];
var noun = nounSegs.map(function (s) { return s.hits[0]? s.hits[0].w: "…";}).join(" ");
return finish([(m[1] === "这"? "ere": "tere") + " " + noun + " i jiha udu"], ["问价钱句型"]);
}
if (/^(这|那)是什么[?？]?$/.test(raw)) {
return finish([(raw.charAt(0) === "这"? "ere": "tere") + " ai"], []);
}
/* 长难句：从句在前、主句在后 */
var patterns = [
{ re: /^因为(.+?)(?:，|,)?所以(.+)$/, kind: "cause", label: "因为…所以…" },
{ re: /^如果(.+?)(?:，|,)(?:就)?(.+)$/, kind: "cond", prefix: "aika", label: "如果…就…" },
{ re: /^如果(.+?)就(.+)$/, kind: "cond", prefix: "aika", label: "如果…就…" },
{ re: /^虽然(.+?)(?:，|,)?但是(.+)$/, kind: "conc", label: "虽然…但是…" },
{ re: /^虽然(.+?)，(.+)$/, kind: "conc", label: "虽然…" },
{ re: /^(.+?)的时候(.+)$/, kind: "when", label: "…的时候" },
{ re: /^(.+?)一边(.+?)一边(.+)$/, kind: "conv", label: "一边…一边…", subjPrefix: true },
{ re: /^(.+?)以后(.+)$/, kind: "after", label: "…以后" },
{ re: /^(.+?)以前(.+)$/, kind: "before", label: "…以前" }
];
m = body.match(/^(.+?)虽然(.+?)(?:，|,)?但是(.+)$/);
if (m) {
var cSubj = clauseDraft(m[1], "main");
var cConc = clauseDraft(m[2], "conc");
var cMain = clauseDraft(m[3], "main");
return finish(cSubj.words.concat(cConc.words, cMain.words),
["虽然…但是…"].concat(cConc.notes, cMain.notes));
}
for (var pi2 = 0; pi2 < patterns.length; pi2++) {
var p = patterns[pi2];
m = body.match(p.re);
if (m) {
var sub, main, ws;
if (p.subjPrefix) {
var pre = clauseDraft(m[1], "main");
sub = clauseDraft(m[2], p.kind);
main = clauseDraft(m[3].replace(/^就/, ""), "main");
ws = pre.words.concat(sub.words, main.words);
} else {
sub = clauseDraft(m[1], p.kind);
main = clauseDraft(m[2].replace(/^就/, ""), "main");
ws = (p.prefix? [p.prefix]: []).concat(sub.words, main.words);
}
return finish(ws, [p.label].concat(sub.notes, main.notes));
}
}
m = body.match(/^(.*?)不但(.+?)而且(.+)$/);
if (m) {
var s0 = m[1]? clauseDraft(m[1], "main"): { words: [], notes: []};
var s1 = clauseDraft(m[2], "conv"), s2 = clauseDraft(m[3], "main");
return finish(s0.words.concat(s1.words, ["geli"], s2.words),
["不但…而且…用 -me+geli·待核"].concat(s1.notes, s2.notes));
}
m = body.match(/^越(.+?)越(.+)$/);
if (m) {
var vs = clauseDraft(m[1], "cond"), adj = clauseDraft(m[2], "main");
return finish(["ele"].concat(vs.words, ["ele"], adj.words),
["越…越…用 ele+-ci+ele（ele hūlaci ele amtangga）"].concat(vs.notes, adj.notes));
}
/* 被字句：受事+be+施事+过去式（šorho be kesike gamaha） */
m = body.match(/^(.+?)被(.+)$/);
if (m) {
var patient = clauseDraft(m[1], "main");
var agentClause = clauseDraft(m[2].replace(/了$/, ""), "passive");
var aw = agentClause.words.slice();
return finish(patient.words.concat(["be"], aw),
["被字句：受事+be+施事+动词（语料 šorho be kesike gamaha）·待核"].concat(agentClause.notes));
}
/* 比较句：A 比 B + 形容词 -> A B ci 形容词（ere aniya ci amba） */
m = body.match(/^(.+?)比(.+)$/);
if (m) {
var bSegs = mergeSegs(chineseSegments(m[2]) || []);
if (bSegs.length >= 2) {
var adjSeg = bSegs[bSegs.length - 1];
var bText = bSegs.slice(0, -1).map(function (x) { return x.seg;}).join("");
var aC = clauseDraft(m[1], "main"), bC = clauseDraft(bText, "main");
var adjW = adjSeg.hits[0]? adjSeg.hits[0].w: "…";
return finish(aC.words.concat(bC.words, ["ci", adjW]),
["比较句用 ci（ere aniya ci amba）"].concat(aC.notes, bC.notes));
}
}
/* 兼语：A 让 B + 动词 -> A B(宾格) … 使役 -bu-（tacibumbi/dosimbu） */
m = body.match(/^(.+?)让(.+)$/);
if (m) {
var restSegs = mergeSegs(chineseSegments(m[2]) || []);
if (restSegs.length >= 2 && ZH_ACC[restSegs[0].seg]) {
var aSubj = clauseDraft(m[1], "main");
var vText = restSegs.slice(1).map(function (x) { return x.seg;}).join("");
var vC = clauseDraft(vText, "main");
var vw = vC.words.slice();
if (vC.verb && vw.length) vw[vw.length - 1] = verbForm(vC.verb, "caus");
return finish(aSubj.words.concat([ZH_ACC[restSegs[0].seg]], vw),
["兼语让用使役 -bu-（tacibumbi）·待核"].concat(vC.notes));
}
}
var c = buildClause(body, "main");
if (!c.verb) c.notes.push("形容词/名词谓语句，无动词·待核");
else c.notes.unshift("状语→主语→宾语→动词句末");
return finish(c.words, c.notes);
}

function correctionsOf(a) {
return (a.parts || []).filter(function (p) { return p.correction;})
.map(function (p) { return p.correction;});
}
var core = { analyzeManchu: analyzeManchu, analyzeChinese: analyzeChinese, correctionsOf: correctionsOf,
ruleTranslation: ruleTranslation, draftTranslation: draftTranslation,
collectExamples: collectExamples, tokensOf: tokensOf,
fullGloss: fullGloss, itemFullGloss: itemFullGloss};
g.MTranslate = core;
if (typeof module!== "undefined") module.exports = core;
if (typeof document === "undefined") return;

/* ---------- 界面 ---------- */
var ta = null, panel = null, body = null, dirBadge = null;
var timer = null, lastValue = null, composing = false, currentDraft = "";

function chipHTML(p) {
var unknown = p.kind === "unknown" ||!p.gloss;
/* 逐词对照显示完整释义（全部义项）；助词/短语仍用其固定说明 */
var gloss = (p.item && p.kind !== "particle" && p.kind !== "phrase")?
(itemFullGloss(p.item) || p.gloss): p.gloss;
var label = p.token + (gloss? " · " + gloss: " · 未知词");
if (p.note) label += "（" + p.note + "）";
return '<button type="button" class="tr-chip' + (unknown? " unknown": "") +
'" data-tr-word="' + esc(p.word) + '"' + (unknown? " disabled": "") + ">" +
esc(label) + "</button>";
}

function renderManchu(text) {
var a = analyzeManchu(text);
var examples = collectExamples(a);
var exact = examples.filter(function (e) { return e.exact;})[0];
var rule = ruleTranslation(text, a);
var draft = draftTranslation(a);
var h = "";
if (exact && exact.zh) {
h += '<div class="tr-main"><span class="tr-badge exact">例句原译</span>' + esc(exact.zh) + "</div>";
} else if (rule) {
h += '<div class="tr-main"><span class="tr-badge rule">规则参考</span>' + esc(rule) + "</div>";
} else if (draft) {
h += '<div class="tr-main"><span class="tr-badge draft">逐词顺译·待核</span>' + esc(draft) + "</div>";
}
var corrections = correctionsOf(a);
if (corrections.length) {
h += '<div class="tr-corrections"><b>疑似写错·待核</b>' + corrections.map(function (c) {
return '<div class="tr-correction"><span><b>' + esc(c.from) + '</b> → <b>' + esc(c.to) + '</b>' +
(c.gloss? '（' + esc(c.gloss) + '）': '') +
'<span class="tr-corr-reason">' + esc(c.reason) + '</span></span>' +
'<button type="button" class="btn tr-fix" data-tr-fix-from="' + esc(c.from) +
'" data-tr-fix-to="' + esc(c.to) + '" data-tr-fix-start="' + c.start +
'" data-tr-fix-end="' + c.end + '">改正</button></div>';
}).join("") + "</div>";
}
h += '<div class="tr-chips">' + a.parts.map(chipHTML).join("") + "</div>";
var similar = examples.filter(function (e) {
return!e.exact && e.coverage >= 0.6 && e.zh;
}).slice(0, 2);
if (similar.length) {
h += '<div class="tr-examples"><b>相似例句</b>' + similar.map(function (e) {
return '<div class="tr-ex"><span class="tr-rom">' + esc(e.rom) + '</span> ' +
esc(e.zh) + (e.src? '<span class="tr-src">' + esc(e.src) + "</span>": "") + "</div>";
}).join("") + "</div>";
} else if (examplesState === "loading") {
h += '<p class="tr-note">例句库加载中，加载后会自动补充相似例句。</p>';
} else if (examplesState === "failed") {
h += '<p class="tr-note">例句库未下载（可能离线）；上面的词典逐词对照仍可用。</p>';
}
var unknown = a.parts.filter(function (p) { return p.kind === "unknown" ||!p.gloss;});
if (unknown.length)
h += '<p class="tr-note">未知词：' + esc(unknown.map(function (p) { return p.token;}).join("、")) + "</p>";
body.innerHTML = h;
dirBadge.textContent = "满→汉";
/* 例句懒加载：只启动一次，回来后若输入未变再刷新 */
if (examplesState === "idle" && g.MExamples && g.MExamples.ready && a.tokens.length >= 2) {
examplesState = "loading";
var snapshot = text;
g.MExamples.ready().then(function () {
examplesState = "ready";
if (ta.value === snapshot) render();
}, function () {
examplesState = "failed";
if (ta.value === snapshot) render();
});
}
}

function renderChinese(text) {
var a = analyzeChinese(text);
currentDraft = a.draft || "";
var h = "";
if (a.draft) {
h += '<div class="tr-main"><span class="tr-badge ' + (a.exactExample? "exact": "draft") + '">' +
(a.exactExample? "例句原译": "满语参考·待核") + "</span>" +
'<span class="tr-rom">' + esc(a.draft) + "</span></div>";
if (a.note) h += '<p class="tr-note">' + esc(a.note) + "</p>";
h += '<button type="button" class="btn tr-fill" id="trFill">填入输入框</button>';
}
if (a.segments.length) {
h += '<div class="tr-segs">' + a.segments.map(function (s) {
var chips = s.hits.slice(0, 3).map(function (hit) {
var it = engine() && engine().byWord[hit.w];
return '<button type="button" class="tr-chip" data-tr-word="' + esc(hit.w) + '">' +
esc(hit.w + (it && itemFullGloss(it)? " · " + itemFullGloss(it): "")) + "</button>";
}).join("");
return '<div class="tr-seg"><span class="tr-seg-zh">「' + esc(s.seg) + "」</span>" +
(chips || '<span class="tr-note">没有找到</span>') + "</div>";
}).join("") + "</div>";
} else {
h += '<p class="tr-note">反向词典还没准备好，稍后再试。</p>';
}
body.innerHTML = h;
dirBadge.textContent = "汉→满";
/* 例句懒加载：就绪后重渲染，例句原译优先才生效（仿 renderManchu） */
if (examplesState === "idle" && g.MExamples && g.MExamples.ready && text.length >= 2) {
examplesState = "loading";
var snapshot = text;
g.MExamples.ready().then(function () {
examplesState = "ready";
if (ta.value === snapshot) render();
}, function () {
examplesState = "failed";
if (ta.value === snapshot) render();
});
}
var fill = document.getElementById("trFill");
if (fill) fill.addEventListener("click", function () {
ta.value = currentDraft;
ta.dispatchEvent(new Event("input", { bubbles: true}));
ta.focus();
});
}

function render() {
if (!ta ||!panel) return;
var text = ta.value.trim();
lastValue = ta.value;
if (!text) { panel.hidden = true; body.innerHTML = ""; return;}
panel.hidden = false;
if (CJK.test(text)) renderChinese(text);
else renderManchu(text);
}
function schedule() {
clearTimeout(timer);
timer = setTimeout(render, 280);
}

function init() {
ta = document.getElementById("ta");
if (!ta || document.getElementById("translatePanel")) return;
panel = document.createElement("section");
panel.className = "tr-panel";
panel.id = "translatePanel";
panel.hidden = true;
panel.setAttribute("aria-live", "polite");
panel.innerHTML = '<div class="tr-head"><b>及时翻译</b>' +
'<span class="tr-dir" id="trDir">满→汉</span>' +
'<span class="tr-sub">词典 · 例句 · 语法参考，待核</span></div>' +
'<div id="trBody"></div>';
var editor = document.querySelector("section.editor");
if (editor && editor.parentNode) editor.parentNode.insertBefore(panel, editor.nextSibling);
else { var wrap = ta.closest(".tawrap") || ta; wrap.parentNode.insertBefore(panel, wrap.nextSibling); }
body = document.getElementById("trBody");
dirBadge = document.getElementById("trDir");
ta.addEventListener("compositionstart", function () { composing = true;});
ta.addEventListener("compositionend", function () { composing = false; schedule();});
ta.addEventListener("input", function () { if (!composing) schedule();});
panel.addEventListener("click", function (e) {
var fix = e.target.closest("[data-tr-fix-to]");
if (fix) {
var start = Number(fix.getAttribute("data-tr-fix-start")),
end = Number(fix.getAttribute("data-tr-fix-end")),
from = fix.getAttribute("data-tr-fix-from"),
to = fix.getAttribute("data-tr-fix-to");
/* 只在用户点“改正”后替换这一处；位置对不上就不动原文 */
if (ta.value.slice(start, end).toLowerCase() === from) {
var original = ta.value.slice(start, end);
if (/^[A-ZŠŪŽ]/.test(original)) to = to.charAt(0).toUpperCase() + to.slice(1);
ta.value = ta.value.slice(0, start) + to + ta.value.slice(end);
ta.dispatchEvent(new Event("input", { bubbles: true}));
ta.focus();
try { ta.setSelectionRange(start + to.length, start + to.length);} catch (err) {}
render();
}
return;
}
var b = e.target.closest("[data-tr-word]");
if (!b || b.disabled) return;
var m = mime(), w = b.getAttribute("data-tr-word");
var it = engine() && engine().byWord[w];
/* 维基词等不在主词典时也打开词卡（例句/朗读仍可看），不让点击无反应 */
if (!it && w) it = { w: w, zh: "", ja: "", en: "", src: "c", freq: 0};
if (m && m.openDetail && it) m.openDetail(it);
});
/* 候选选词等程序改值不触发 input 事件，轻量轮询补上 */
setInterval(function () {
if (!composing && ta.value!== lastValue) schedule();
}, 450);
render();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})(typeof window!== "undefined"? window: globalThis);
