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
/* 动词变形：只做语料可证的规律形。-mbi 换 -rakū（否定）/ -ki（愿望），
如 tacimbi→tacirakū/taciki、genembi→generakū/geneki；不规则词干单列。 */
var VERB_STEM_EX = { jimbi: "jide", bimbi: "bisi", sembi: "se"};
function verbForm(lemma, kind) {
if (!/mbi$/.test(lemma)) return null;
var stem = VERB_STEM_EX[lemma] || lemma.replace(/mbi$/, "");
if (kind === "neg") return stem + "rakū";
if (kind === "vol") return (lemma === "jimbi"? "ji": lemma === "bimbi"? "bi": stem) + "ki";
return lemma;
}
var ZH_TIME = { "今天": 1, "明天": 1, "昨天": 1, "后天": 1, "前天": 1, "现在": 1,
"早上": 1, "上午": 1, "中午": 1, "下午": 1, "晚上": 1, "今年": 1, "明年": 1, "去年": 1};
var ZH_PRON = { "我": 1, "你": 1, "他": 1, "她": 1, "我们": 1, "你们": 1, "他们": 1, "她们": 1};
/* 疑问词整句层映射（语料可证）：哪里 aibide（aibide genembi 有例，不是 aibi）、
什么 ai、谁 we、什么时候 atanggi、为什么 ainu、多少 udu、怎么 adarame。
疑问词放在动词前、不加 be、不当宾语处理。 */
var ZH_Q = { "哪里": "aibide", "哪儿": "aibide", "何处": "aibide",
"什么": "ai", "谁": "we", "什么时候": "atanggi", "何时": "atanggi",
"为什么": "ainu", "多少": "udu", "怎么": "adarame", "怎样": "adarame"};
function analyzeChinese(text) {
var raw = String(text || "").trim();
var segs = chineseSegments(raw) || [];
var draft = null, notes = [], m;
/* 第一层：例句原译优先 */
var exHit = findExampleZh(raw);
if (exHit && exHit.exact) {
return { segments: segs, draft: exHit.exact.rom, exactExample: true,
note: "例句原译（" + exHit.exact.src + "）：" + exHit.exact.zh};
}
var similarNote = exHit && exHit.similar?
"有相似例句（非原译）：" + exHit.similar.rom + "「" + exHit.similar.zh + "」": "";
if (/^(这|那)(件|个|本|匹)?(.+?)多少钱[?？]?$/.test(raw)) {
m = raw.match(/^(这|那)(件|个|本|匹)?(.+?)多少钱[?？]?$/);
var nounSegs = chineseSegments(m[3]) || [];
var noun = nounSegs.map(function (s) { return s.hits[0]? s.hits[0].w: "…";}).join(" ");
draft = (m[1] === "这"? "ere": "tere") + " " + noun + " i jiha udu?";
notes.push("问价钱句型");
} else if (/^(这|那)是什么[?？]?$/.test(raw)) {
draft = (raw.charAt(0) === "这"? "ere": "tere") + " ai?";
} else if (segs.length) {
/* 第二层：槽位重排。先摘出功能词，再按
时间状语→主语→其余成分（宾语/地点）→动词句末 组装。 */
var question = /[?？]$/.test(raw);
var neg = false, vol = false, perfect = false, unhandled = [];
var items = [];
/* 分词可能把「什么时候」切成「什么+时候」，先合并疑问词 */
var mergedSegs = [];
for (var si = 0; si < segs.length; si++) {
var joined = null;
for (var sj = Math.min(3, segs.length - si); sj >= 2; sj--) {
var cand = segs.slice(si, si + sj).map(function (x) { return x.seg;}).join("");
if (ZH_Q[cand]) { joined = cand; si += sj - 1; break;}
}
mergedSegs.push(joined? { seg: joined, hits: []}: segs[si]);
}
mergedSegs.forEach(function (s) {
var seg = s.seg;
if (seg === "不" || seg === "没" || seg === "没有") { neg = true; return;}
if (seg === "想" || seg === "要") { vol = true; return;}
if (seg === "吗" || seg === "呢") { question = true; return;}
if (seg === "了") { perfect = true; return;}
if (seg === "把" || seg === "被" || seg === "的") { unhandled.push(seg); return;}
if (ZH_Q[seg]) { question = true; items.push({ seg: seg, w: ZH_Q[seg], q: true}); return;}
items.push({ seg: seg, w: s.hits[0]? s.hits[0].w: null});
});
var vi = -1;
items.forEach(function (it, idx) { if (it.w && /mbi$/.test(it.w)) vi = idx;});
var verb = vi >= 0? items[vi]: null;
var pre = vi >= 0? items.slice(0, vi): items.slice();
var post = vi >= 0? items.slice(vi + 1): [];
var time = [], subj = [], rest = [];
pre.forEach(function (it) {
if (ZH_TIME[it.seg]) time.push(it);
else if (!subj.length && ZH_PRON[it.seg]) subj.push(it);
else rest.push(it);
});
/* 句首时间词在主语之后时也提到前面（我明天去…）已由上面分槽处理 */
var words = [];
function pushItems(list) {
list.forEach(function (it) { words.push(it.w || "…");});
}
pushItems(time); pushItems(subj); pushItems(rest);
/* 动词后的疑问词（你去哪里）提到动词前，不加 be、不当地点/宾语 */
var postQ = post.filter(function (it) { return it.q;});
var postRest = post.filter(function (it) { return !it.q;});
var motion = verb && (verb.w === "genembi" || verb.w === "jimbi");
if (postRest.length && motion) {
/* 地点＋de＋去/来，如 tacikū de genembi；地点不加 be */
pushItems(postRest);
words.push("de");
notes.push("地点后加 de");
} else if (postRest.length) {
pushItems(postRest);
if (verb) { words.push("be"); notes.push("宾语后加 be");}
}
if (postQ.length) {
pushItems(postQ);
notes.push("疑问词在动词前");
}
if (verb) {
var form = verb.w;
if (neg && vol) {
form = verbForm(verb.w, "neg") || verb.w;
notes.push("否定用 -rakū；「不想」组合待核");
} else if (neg) {
form = verbForm(verb.w, "neg") || verb.w;
notes.push("否定用 -rakū");
} else if (vol) {
form = verbForm(verb.w, "vol") || verb.w;
notes.push("愿望形 -ki");
}
words.push(form);
notes.unshift("已按满语语序：状语→主语→宾语→动词句末");
} else {
notes.push("没找到动词，逐词参考·待核");
}
if (perfect) notes.push("「了」的过去式词尾待核，未硬造");
if (question && /吗/.test(raw)) notes.push("疑问形待核，暂保留 ?");
if (unhandled.length)
notes.push("「" + unhandled.join("/") + "」结构未处理，逐词参考·待核");
if (items.some(function (it) { return !it.w;})) notes.push("有未知词（…）·待核");
draft = words.join(" ") + (question? "?": ".");
}
if (similarNote) notes.push(similarNote);
return { segments: segs, draft: draft, note: notes.join("；")};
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
