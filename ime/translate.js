/* 及时翻译：主输入框内容变化时即时给出满→汉 / 汉→满参考。
* 依据站内词典、动词变形、格助词与例句库做规则分析；不是机器翻译，
* 结果按「例句原译 / 规则参考 / 逐词对照·待核」标明可信程度。 */
/* ===== 汉译满易错点清单（固定规则，2026-12-17 用户要求；每条在
* test-translate-zh.js 有对应断言防回归，改规则先看此清单）=====
* 1 时间状语提前到句首/主语前，不得甩到句尾；早晨=erde，
*   只有明天早上=cimari erde、今天早上=enenggi erde。
* 2 季节状语（juwari/tuweri/niyengniyeri/bolori）同样提前，不甩到动词后。
* 3 动词永远句末；连动先行动词用 -me，去/来+地点用 genefi/jifi。
* 4 领属代词 mini/sini/ini（不是 bi/si/i）；X家整体 mini boo/mafa i boo。
* 5 地点后加 de 且不加 be；宾语后加 be 且只加一次。
* 6 时长用 inenggi（udu inenggi/ilan inenggi），不用 abka，不加 be。
* 7 「V了…后（再）…」用过去式+manggi（jeke manggi），不用 -me…amala be；
*   再=teni（不用 geli）；吩咐句祈使形 ji/gene，不用过去式 jihe。
* 8 愿望形 -ki 只用于第一人称；问对方 -ci ombio，他想 -ki sembi。
* 9 存在句 X de Y bi（有=bimbi 句末 bi），裸 bi 是代词「我」不能当「有」。
* 10 一些/几个只用 udu，不叠 emu（emu udu 是错的）。
* 11 疑问词（aibide/ai/we/atanggi/ainu/udu/adarame）在动词前，不加 be/de；
*    哪里=aibide 不是 aibi。
* 12 否定 -rakū、了过去式 -ha/-he/-ho、吗 -mbio、别 ume+-re、
*    正在 -me bi、过 -ha bihe；不能 -me muterakū 不可译成肯定。
* 13 从句在前主句在后：因为 -ra jakade/-rakū ofi、如果 aika+-ci、
*    虽然 ocibe/-cibe、的时候 -ra de、以后 -ha manggi、以前 -ra onggolo。
* 14 把=宾语+be、被=受事+be+施事+过去式、比=B ci 形容词、
*    的=领属 mini bithe/名词 i 名词/动词过去式+名词。
* 15 亲属/常用词整句层覆盖防分词首选错词：爷爷 mafa（ama 是父亲）、
*    奶奶 mama、姥姥/外婆 eniyei eme、姥爷/外公 goro mafa、姨姨/姨妈 deheme、
*    大姨 ambu、姨夫 ambuma·待核（词典仅母亲姐姐之夫）、姑姑/姑妈 gu·待核
*    （与姑娘同形）、姑父 gufu、舅舅 nakcu、舅妈 nekcu、大伯/大爷/伯父 amji
*    （大爷按大伯处理）、叔叔 ecike（eshen 亦见语料）、父亲 ama、母亲 eme、
*    婶婶 uhume、嫂子 aša、姐夫 efu、公公 amaka、婆婆 emeke（emhe 是岳母，
*    不可混）、岳父 amha、岳母 emhe、孙子 omolo、外孙 sargan jui i jui、
*    外孙女 sargan jui i sargan jui、侄子 jalahi jui、侄女 jalahi sargan jui、
*    外甥女 ina sargan jui、丈夫 eigen、妻子 sargan、女婿 hojihon、
*    儿媳 urun、小姑子 berhu；伯母/弟媳/妹夫/孙女（单数）语料无专词，
*    外甥 eyun i jui 仅见本表，均待核不编新词。
*    我们 be、他们 ce、来 jimbi、见 acambi；词典没有的词标未知不编。
* 16 X年前=X aniya i onggolo 整体时间状语提前（不拆 amargi/julergi）；
*    北京=gemun hecen；见一面/一次=emu mudan（面作量词不用 ufa）；
*    V了之后=过去式+manggi（不用 amala be）；再也没/再也不=geli+否定过去。
* 17 打算/计划用 -ki sembi（不用 bireme dabume 误选）；月份 ninggun biya de
*    作时间状语提前；明年 ishun aniya；我爷爷家 mini mafa i boo de
*    领属与 de 不丢；些日子=udu inenggi 时长不加 be。
* 18 一名/一位量词不出词（不用 gebungge bithei niyalma）；想当X=X oki sembi
*    （分句 oki seme），X不加 be；保卫/保护 tuwakiyambi；家乡 boo·待核；
*    来+V 目的结构不译 de jimbi；未知词拼音残留（wei šo 类）不输出，标…待核。
* 19 三层防线（2026-12-17 用户要求彻底防类似错误）：
*    ①选词防线：功能词/时间词/量词/亲属整词覆盖表（ZH_LEX/ZH_Q/presetSegs），
*      整词优先于分词拆字首选（打算/月份/年前/再也没/一名/北京/保卫等）。
*    ②语序防线：本清单每条在 test-translate-zh.js 有断言，新增规则同步补。
*    ③输出前自检 validator：draft 生成后自动校验——动词句末、be 不重复/
*      时长与不及物不误加 be、裸代词不重复当动词、拼音残留不得漏出、
*      时间状语不在动词后；能自动修的修，修不了 note 明说待核。
* 20 模板变体电池（2026-12-17 举一反三）：X年前/打算去亲属家/想当职业
*    三模板变体固化测试；他家/我家整词 ini/mini boo、我的家 mini boo
*    （不重复领属 i）、下个月 ishun biya de 时间提前、医生 oktosi、
*    哥哥 ahūn（age 是阿哥）、保护 karmambi 与保卫 tuwakiyambi 分开、
*    跟人一起去地点 de 不丢、有雨 aga agambi。贵语料无专词待核不编。
* 21 情感谓语+否定从句（2026-12-18 截图）：很高兴至今没有遇到坏人，
*    否定 -hakū 挂从句动词 acambi 不挂 urgunjembi；至今 tetele
*    （tetele bi ere be onggohakū）、遇到 acambi、坏人 ehe niyalma、
*    很高兴 jaci urgunjembi 整词固定，结构 从句+ofi+jaci urgunjembi·待核。
* 22 每天 inenggidari（bi inenggidari manju gisun be tacimbi）/
*    tome inenggi，不拆每+天 tome abka；两句 juwe gisun（juwe gisun
*    acabuha），满语 manju gisun 不丢 manju；从X开始 X ci deribume·待核
*    （deribumbi 开始），不用 tuktan（刚/初次）。
* 23 现代词不拆字：手机 aššafun、照片 nirugari、删除 meitembi、
*    全部删除/清空 untuhulebumbi（2026-12-18 用户现代新词词库定名，
*    替换 gala i gisun jaka/helmesu/waliyambi 临时新拟）整词覆盖，
*    不拆手+桌子 gala dere、照 songkoi、罢了 dabala；
*    把字句宾语+be+全部 gemu+V，输出不得带省略号截断。
* 24 夫人/回忆过去（2026-12-18 截图）：夫人/老婆=sargan 整词固定，
*    不拆夫 eigen（丈夫）+人 niyalma；太太=fujin（福晋/夫人敬称）保留。
*    我和夫人=bi mini sargan i emgi（领属+emgi）。
*    回忆=merkimbi（handbook 忆/追想/回忆）、想起=merkimbi、
*    往事/过去（名词）=duleke baita（duleke aniya 去年），
*    回忆过去/想起往事整词 duleke baita be merkimbi·待核，
*    不拆回 bederembi+过去 dulembi。一边…一边…=-me…主动词句末。
*    validator 拦句中插入的 niyalma bi（拆字残留，存在句句末 bi 不动）。
* 25 感叹句/景色真美（2026-12-19 截图）：今晚=enenggi yamji 整词
*    （enenggi dobori 今晚下雨亦见语料，晚上 yamji）、景色/风景=tuwabun
*    （语料补释义「景色、情景；野外景色」）整词固定，不拆景+色
*    eldengge/usiha/cira/sindahabi 乱选；美/美丽/漂亮=hocikon
*    （漂亮的/美丽的/英俊的），好=sain、圆=muheliyen、月亮=biya、
*    天气谓语用 abka（enenggi abka sain 今天天气好）。
*    模板 时间+名词+真/很+形容词（啊）= 时间 名词 umesi 形容词，
*    程度词 umesi 紧贴形容词前、形容词句末作谓语，无动词不加 be/bi；
*    非常/太=jaci。真作副词 yala（yala sain 真好）只留非模板句。
* 26 请+祈使（2026-12-19 A级）：请不出词（不译 baime 找/求连动），
*    动词用祈使词干句末：请坐 te、请你喝茶 si cai be omi、
*    请等我 mimbe aliya（语料 mimbe majige aliya 请等我一下、
*    si boode gene 你回家吧、cai omi 喝茶吧、obufi te 坐好）。
*    祈使例外 ji/gene/te/je·待核；礼貌式无专形，敬称待核不编。
* 27 必须/应该补全：必须/一定要=urunakū 置主语后、动词前
*    （si urunakū cimari erde jio 你一定明天早点来；bi tacikū de
*    urunakū genembi）；应该=-ci acambi（halaci acambi 应该改）、
*    不应该=-ci acarakū；应该不V 与不应该V 同形·待核。
* 28 最高级：最=umesi 紧贴形容词/动词前（umesi ten 最高、
*    mahūwa be umesi buyembi 最喜欢），不提前到主语前：
*    这本书最好 ere bithe umesi sain、他最高 i umesi den。
* 29 程度补语：极了/得很=jaci 前置（jaci šahūrun 很冷、
*    jaci urgunjembi 很高兴），不译句末、不加 be：
*    今天冷极了 enenggi jaci šahūrun、我高兴极了 bi jaci urgunjembi。
* 30 数量补语：X次/遍=数词+mudan 置宾语 be 后、动词前，不加 de/be
*    （ilan mudan 三次、emu inenggi de ilan mudan buda jembi）；
*    我看过三次 bi ilan mudan tuwaha bihe（位置变体·待核）。
* 31 互相/自己：互相=ishunde（muse ishunde tacimbi 我们互相学习，
*    主语我们作 muse）、自己=beye（si beye tamame jefu 你自己盛饭吃），
*    紧贴主语后，不加 be（validator 拦 ishunde/beye 后 be）。
* 32 任指补全：疑问词+gemu+动词，谁都 we gemu jimbi、
*    什么都不 ai be gemu+否定（ai aibe gemu 语料）、哪里都 aibide gemu。
* 33 趋向补语：方式动词 -me+趋向动词句末（feksime genehe 跑过去、
*    burulame boode jihe 跑回家来）：走进来 yabume dosika、
*    跑出去 feksime tucike、跑回来 feksime bederehe，了挂趋向动词。
* 34 正反问：V不V=动词-mbio akūn（nakabumbio akūn 语料·待核）、
*    V没V=过去式 akūn（si budalaha akūn 你吃饭了没有、
*    omiha akūn 吃药了没有）；不译肯定否定并列 geneme generakū。
* 35 选择问：还是=eici…eici 两分句（eici si jimbi, eici bi genembi
*    要么你来要么我去），疑问形 -mbio 句末·待核；不译 kemuni（还）。
*    陈述「还是去」仍 kemuni，不走选择问模板。
* 36 推测（2026-12-19 B级）：可能/也许/大概=ainci 置时间/主语后、
*    谓语前（ainci cimari aga agambi 大概明天下雨、abka ainci…dere、
*    bi ainci edun dere）；句末 aise 亦表大概（aga agambi aise），
*    本模板用 ainci，位置变体·待核。不拆可+能 mutembi。
* 37 等比：A和/跟B一样+形容词=A B i adali 形容词（ajige jui i adali
*    像小孩一样、abkai adali amba 像天一样大、juwe nofi jaci adali）；
*    代词B用领属 mini/sini/ini adali。他和我一样高 i mini adali den·待核组合。
* 38 否定比较：A没有/不如B+形容词=A B ci 形容词 akū（比较 ci+
*    否定谓语 akū：boo ci goro akū 离…不远、B ci sain ningge akū
*    没有比…更好）；我没有他高 bi i ci den akū，相等义涵盖·待核。
*    不译 akū 存在句乱置。
* 39 一…就：-fi uthai（jefi uthai johombi 一吃就打嗝、getefi uthai
*    iliha、abka gereke manggi uthai jurambi）；他一来我就走
*    i jifi uthai bi genembi，主句主语不丢、uthai 紧贴主句谓语前·待核位置。
* 40 只有…才：damu+条件形 -ci … teni+谓语（damu 只、gidaci teni
*    ombi 盖章才行、mabulaci teni genggiyen ombi）；只有他来我才去
*    damu i jici bi teni genembi，damu…teni 组合·待核。
* 41 是…的强调：是/的不出词，过去式谓语+话题前置·待核（定语
*    udaha bithe 我买的书）：这本书是我买的 ere bithe bi udaha、
*    他是昨天来的 sikse i jihe；强调焦点靠语序，专形查不到不编。
* 42 使役叫/让补全：A叫/让B+V=A B(宾格) … V-bu-（tacibumbi 教、
*    tuwabumbi 让看、omibumbi 让喝、dosimbumbi 让进、jibumbi 叫来、
*    benebuhe 叫人送去）；妈妈叫我吃饭 eme mimbe buda be jebumbi·待核，
*    名词兼语加 be（sefu jui be bithe be tuwabumbi 双 be·待核）。
*    叫醒 getebumbi、叫喊 guwembi 不走此模板。
* 43 结果/可能补语：看/听得懂=ulhimbi、听不懂 ulhirakū（gisun be
*    ulhirakū）、看得见 sabumbi/看不见 saburakū（jugūn saburakū）、
*    听得见 donjimbi；一般 V得完/V不完=-me mutembi/muterakū
*    （arame mutembi、omime muterakū）。看/听之别在懂义合并·待核。
* 44 目的为了：V-分词形+jalin+主句（simnere jalin 为了考试、
*    sini jalin 为你、erei jalin 为此；-ki seme 亦见 gucu be acaki
*    seme）；为了学习满语他来学校 manju gisun be tacire jalin i
*    tacikū de jimbi。名词目的 X i jalin。
* 45 钟点/日期/序数：钟点 数词+erin（ilan erin 三时、juwan juwe
*    erin 十二时，现代钟点义·待核）、几点 udu erin oho（erin oho
*    到时候了）；日期 X biyai Y inenggi（duin biyai nadan inenggi
*    四月七日、nadan biyai juwan uyun 七月十九）；序数 ujui 第一、
*    juweci 第二、ilaci 第三、duici 第四、sunjaci 第五（ilaci
*    inenggi 第三天、juweci jui 第二个孩子）。
* ================================================================ */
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
if (kind === "seq") return lemma === "jimbi"? "jifi": stem + "fi";
if (kind === "cond") return (lemma === "jimbi"? "ji": lemma === "bimbi"? "bi": stem) + "ci";
if (kind === "ques") return lemma + "o";
if (kind === "imp") return ({ jimbi: "ji", genembi: "gene", tembi: "te",
jembi: "je", bimbi: "bi", sembi: "se" })[lemma] || stem;
if (kind === "caus") return ({ jimbi: "jibumbi", dosimbi: "dosimbumbi" })[lemma] || stem + "bumbi";
if (kind === "past" || kind === "pastbi" || kind === "exp") {
var past = VERB_PAST_EX[lemma] || stem + (v === "e" || v === "u"? "he": v === "o"? "ho": "ha");
if (kind === "pastbi") return past + "bi";
if (kind === "exp") return past + " bihe";
return past;
}
if (kind === "prog") return stem + "me bi";
if (kind === "negpast") {
if (lemma === "jimbi") return "jihekū";
if (lemma === "sembi") return "sehekū";
if (lemma === "bumbi") return "buhekū";
if (lemma === "ombi") return "ohakū";
return stem + (v === "e" || v === "u"? "hekū": v === "o"? "hokū": "hakū");
}
return lemma;
}
var ZH_TIME = { "今晚": 1, "今天晚上": 1, "今天": 1, "明天": 1, "昨天": 1, "后天": 1, "前天": 1, "现在": 1,
"早上": 1, "早晨": 1, "清晨": 1, "上午": 1, "中午": 1, "下午": 1, "晚上": 1,
"今年": 1, "明年": 1, "去年": 1, "春天": 1, "夏天": 1, "秋天": 1, "冬天": 1,
"明天早上": 1, "今天早上": 1, "今年夏天": 1, "今年冬天": 1, "今年春天": 1, "今年秋天": 1,
"下个月": 1, "上个月": 1, "这个月": 1, "第一天": 1, "第二天": 1, "第三天": 1, "第四天": 1, "第五天": 1};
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
"不要": 1, "不能": 1, "不可": 1, "不得": 1, "不必": 1, "不用": 1,
"不曾": 1, "未曾": 1, "再也": 1, "打算": 1, "计划": 1, "些日子": 1, "家乡": 1, "故乡": 1, "保卫": 1, "保护": 1, "士兵": 1, "北京": 1, "下个月": 1, "上个月": 1, "这个月": 1, "有雨": 1, "医生": 1, "哥哥": 1, "明年": 1, "去年": 1, "今年": 1, "使不得": 1, "倘然": 1, "这等": 1, "那等": 1, "何等": 1, "一起": 1, "至今为止": 1, "至今": 1, "遇到": 1, "坏人": 1, "高兴": 1, "开心": 1, "每天": 1, "两句": 1, "满语": 1, "汉语": 1, "开始": 1, "手机": 1, "照片": 1, "相片": 1, "删除": 1, "全部删除": 1, "清空": 1, "电话": 1, "耳机": 1, "智能手机": 1, "手机号码": 1, "铃声": 1, "照相机": 1, "麦克风": 1, "话筒": 1, "收音机": 1, "音响": 1, "手电筒": 1, "对讲机": 1, "座机": 1, "传真机": 1, "助听器": 1, "录音机": 1, "录音笔": 1, "热点": 1, "静音": 1, "漫游": 1, "响铃": 1, "删改": 1, "省略号": 1, "电话卡": 1, "电话亭": 1, "电子游戏": 1, "手游": 1, "手机游戏": 1, "耳塞": 1, "终端": 1, "前台": 1, "后台": 1, "取消": 1, "夫人": 1, "老婆": 1, "回忆": 1, "回忆过去": 1, "想起": 1, "想起往事": 1, "往事": 1, "清酒": 1, "今晚": 1, "景色": 1, "风景": 1, "美丽": 1, "漂亮": 1, "月亮": 1, "天气": 1, "以后": 1, "以前": 1, "应该": 1, "可以": 1, "为什么": 1, "哪里": 1, "怎么": 1,
"必须": 1, "一定要": 1, "互相": 1, "自己": 1, "极了": 1, "得很": 1, "还是": 1,
"可能": 1, "也许": 1, "大概": 1, "只有": 1, "为了": 1, "一样": 1, "没有": 1, "不如": 1,
"进来": 1, "出去": 1, "回来": 1, "回去": 1, "过去": 1, "出来": 1, "进去": 1, "请": 1};
/* 整句层常用词覆盖：《儿女英雄传》40 句实测（2026-12-17）发现真实分词首选
常把功能词/常用词选错（我们 me、他们 tese、来 jio、见 to、在 bisu、把 jafakū…）。
下表形式均在 ex-modern/ex-book 语料或主词典核实；词典没有的词不编造、仍标未知。
be=我们（包括式，咱们 muse）；ce=他们。空字符串=功能词不单独出词。 */
var ZH_LEX = {
"我": "bi", "你": "si", "他": "i", "她": "i", "我们": "be", "你们": "suwe",
"他们": "ce", "她们": "ce", "咱们": "muse", "自己": "beye", "人家": "niyalma",
"大家": "geren", "众人": "geren", "这": "ere", "那": "tere", "这个": "ere",
"那个": "tere", "这些": "ese", "那些": "tese", "这里": "ubade", "那里": "tubade",
"这儿": "ubade", "那儿": "tubade", "如今": "te", "现在": "te", "今日": "enenggi",
"今天": "enenggi", "明日": "cimari", "明天": "cimari", "昨日": "sikse", "昨天": "sikse",
"时候": "erin", "时节": "erin", "来": "jimbi", "去": "genembi", "见": "acambi",
"看见": "sabumbi", "听见": "donjimbi", "听": "donjimbi", "看": "tuwambi",
"瞧": "tuwambi", "说": "gisurembi", "说话": "gisurembi", "告诉": "alambi",
"问": "fonjimbi", "知道": "sambi", "晓得": "sambi", "想": "gūnimbi",
"怕": "gelembi", "笑": "injembi", "哭": "songgombi", "坐": "tembi", "住": "tembi",
"走": "yabumbi", "到": "isimbi", "进": "dosimbi", "出": "tucimbi",
"回": "bederembi", "回来": "bederembi", "等": "aliyambi", "候": "aliyambi",
"给": "bumbi", "拿": "gaimbi", "用": "baitalambi", "买": "udambi",
"养": "ujimbi", "送": "benembi", "留": "werimbi", "陪": "acanambi",
"帮": "aisilambi", "帮助": "aisilambi", "学": "tacimbi", "教": "tacibumbi",
"吃": "jembi", "喝": "omimbi", "睡": "amgambi", "睡觉": "amgambi",
"死": "bucembi", "活": "banjimbi", "生": "banjimbi", "完": "wajimbi",
"作": "arambi", "做": "arambi", "办": "icihiyambi", "娶": "gaimbi",
"信": "akdambi", "拦": "kambi", "动": "acinggiyambi", "寻": "baimbi",
"找": "baimbi", "收": "gaimbi", "交": "bumbi", "提": "tukiyembi",
"望": "tuwambi", "猜": "kenehunjembi", "责备": "tuwabumbi", "吓": "gelebumbi",
"调": "hūwaliyambumbi", "起来": "ilimbi", "下去": "genembi", "出来": "tucimbi",
"进去": "dosimbi", "过来": "jimbi", "过去": "dulembi", "上去": "wesimbi",
"下来": "wasimbi", "家": "boo", "人": "niyalma", "话": "gisun", "事": "baita",
"事情": "baita", "心": "mujilen", "手": "gala", "头": "uju", "眼": "yasa",
"眼睛": "yasa", "脸": "dere", "身": "beye", "身子": "beye", "地方": "ba",
"书": "bithe", "银子": "menggun", "钱": "jiha", "药": "okto", "酒": "nure",
"饭": "buda", "门": "duka", "房": "giyalan", "屋": "boo", "山": "alin",
"路": "jugūn", "坟": "eifu", "庙": "juktehen", "祠堂": "wenzu", "厅": "tin",
"店": "puseli", "衙门": "yamun", "父亲": "ama", "母亲": "eme",
/* 亲属称谓第二批（2026-12-17 审计补固定，依据见文件头清单15；
   婆婆 emeke 修正旧 emhe=岳母；伯母/弟媳/妹夫/孙女单数语料无专词未加） */
"婶婶": "uhume", "婶母": "uhume", "嫂子": "aša", "嫂嫂": "aša",
"姐夫": "efu", "公公": "amaka", "岳父": "amha", "岳母": "emhe",
"孙子": "omolo", "外孙": "sargan jui i jui", "外孙女": "sargan jui i sargan jui",
"侄子": "jalahi jui", "侄女": "jalahi sargan jui", "外甥女": "ina sargan jui",
"丈夫": "eigen", "妻子": "sargan", "女婿": "hojihon",
"儿媳": "urun", "儿媳妇": "urun", "小姑子": "berhu", "爹": "ama",
"妈": "eme", "父母": "ama eme", "爹妈": "ama eme", "双亲": "ama eme",
"妹妹": "non", "姐姐": "gege", "哥哥": "ahūn", "弟弟": "deo", "医生": "oktosi",
"女儿": "sargan jui", "儿子": "haha jui", "姑娘": "gege", "娘子": "sargan",
"媳妇": "urun", "亲戚": "niyaman hūncihin", "朋友": "gucu", "老爷": "amban",
"太太": "fujin", "公子": "age", "婆婆": "emeke", "公婆": "amaka emeke",
"两口子": "sargan eigen", "天": "abka", "天气": "abkai erin", "年": "aniya",
"岁": "se", "日": "inenggi", "好": "sain", "大": "amba", "小": "ajige",
"多": "labdu", "少": "komso", "远": "goro", "近": "hanci", "早": "erde",
"晚": "yamji", "忙": "ekšembi", "难": "mangga", "真": "yala", "一样": "adali",
"一般": "adali", "只": "damu", "就": "uthai", "才": "teni", "也": "inu",
"都": "gemu", "还": "kemuni", "又": "geli", "再": "geli", "更": "ele",
"很": "umesi", "最": "umesi", "太": "jaci", "非常": "jaci", "实在": "yala",
"到底": "dubede", "索性": "uthai", "便": "uthai", "却": "damu",
"况且": "tere anggala", "所以": "tuttu ofi", "因此": "tuttu ofi",
"但是": "damu", "可是": "damu", "只是": "damu", "只要": "damu", "只有": "damu",
"无论": "yaya", "不管": "yaya", "如何": "adarame", "怎么": "adarame",
"为什么": "ainu", "为甚么": "ainu", "什么": "ai", "谁": "we", "哪里": "aibide",
"多少": "udu", "几": "udu", "跟": "emgi", "同": "emgi", "合": "emgi",
"向": "baru", "对": "baru", "从": "ci", "替": "jalin", "为": "jalin",
"叫": "guwembi", "请": "baimbi", "求": "baimbi", "里": "dolo", "里头": "dolo",
"外": "tule", "外头": "tule", "上": "dele", "上头": "dele", "下": "fejile",
"下头": "fejile", "前": "julergi", "后": "amala", "边": "ergi",
"跟前": "jakade", "面前": "julergi", "身后": "amala", "一个": "emu",
"两个": "juwe", "一": "emu", "二": "juwe", "三": "ilan", "四": "duin",
"五": "sunja", "六": "ninggun", "七": "nadan", "八": "jakūn", "九": "uyun",
"十": "juwan", "百": "tanggū", "千": "minggan", "万": "tumen", "两": "juwe",
"俩": "juwe", "些": "udu", "一些": "udu", "几个": "udu", "点": "majige", "一下": "majige", "一阵": "majige",
"一分": "majige", "半": "hontoho", "一半": "hontoho", "全部": "gemu",
"所有": "gemu", "每": "tome", "各": "tome", "别的": "gūwa", "其他": "gūwa",
"这样": "uttu", "那样": "tuttu", "这么": "uttu", "那么": "tuttu",
"还是": "ineku", "也是": "inu", "就是": "uthai", "不是": "waka",
"知": "sambi", "接": "alime gaimbi", "开口": "angga neimbi", "必": "urunakū",
"先": "neneme", "那时": "tere erin", "这时": "ere erin", "备": "belhembi",
"盘缠": "kunesun", "越": "ele", "加": "nonggimbi", "敬": "ginggulembi",
"敬爱": "hajilambi", "爱": "hajilambi", "嘱咐": "alambi", "约": "solimbi",
"取": "gaimbi", "首级": "uju", "活儿": "weile", "千万": "urunakū",
"一定": "urunakū", "候补": "aliyara", "此番": "ere mudan", "这番": "ere mudan",
"这等": "uttu", "那等": "tuttu", "何等": "adarame", "敢": "gelhun",
"准": "bumbi", "瞒": "somimbi", "行藏": "yabuha ba", "数目": "ton",
"老爷子": "amban", "小子": "ajige", "公母": "sargan eigen",
"老公母": "sakda sargan eigen", "舅太太": "hehe nakcu", "姑老爷": "amban",
"大哥": "amba age", "脑袋": "uju", "恶心": "eyeršembi", "信": "akdambi",
"相信": "akdambi", "嚷": "surembi", "请教": "fonjimbi", "料": "gūnimbi",
"索兴": "uthai", "管保": "urunakū", "跟着": "emgi", "说起": "gisurembi",
"闲话": "piyal", "享福": "hūturi", "奶奶": "mama", "爷爷": "mafa", "爸爸": "ama", "妈妈": "eme", "小姑": "bergu",
/* 亲属称谓整批固定（2026-12-17 用户要求，防拆字误选如爷爷→ama）：
姥姥/外婆 eniyei eme（ex-modern 外婆家）、姥爷/外公 goro mafa（词典外祖父）、
姨姨/姨妈 deheme（ex-modern 姨妈来了）、大姨 ambu（词典母亲的姐姐）、
姨夫 ambuma（词典仅母亲姐姐之夫，母亲妹妹之夫待核）、姑姑/姑妈/姑母 gu
（ex-book gufu gu 姑父姑母；gu 亦姑娘，待核）、姑父 gufu（ex-modern）、
舅舅 nakcu（ex-modern）、舅妈/舅母 nekcu（词典舅母专词）、
大伯/大爷/伯父 amji（ex-modern 伯父六十岁；大爷按大伯处理）、
叔叔/叔父 ecike（ex-modern；eshen 亦见语料）、父亲 ama、母亲 eme */
"姥姥": "eniyei eme", "外婆": "eniyei eme", "姥爷": "goro mafa", "外公": "goro mafa",
"姨姨": "deheme", "姨妈": "deheme", "大姨": "ambu", "姨夫": "ambuma", "姨父": "ambuma",
"姑姑": "gu", "姑妈": "gu", "姑母": "gu", "姑父": "gufu",
"舅舅": "nakcu", "舅妈": "nekcu", "舅母": "nekcu",
"大伯": "amji", "大爷": "amji", "伯父": "amji", "叔叔": "ecike", "叔父": "ecike",
"父亲": "ama", "母亲": "eme",
"早晨": "erde", "清晨": "erde", "早上": "erde", "明天早上": "cimari erde",
"今天早上": "enenggi erde", "春天": "niyengniyeri", "夏天": "juwari",
"秋天": "bolori", "冬天": "tuweri", "今年夏天": "ere aniya juwari",
"今年冬天": "ere aniya tuweri", "今年春天": "ere aniya niyengniyeri",
"今年秋天": "ere aniya bolori", "回家": "boode bederembi",
"女孩": "gege", "外甥": "eyun i jui", "指头": "simhun", "放心": "mujilen sindambi",
"当日": "tere inenggi", "当年": "tere aniya", "当时": "tere erin",
"干女儿": "gege", "干儿子": "jui", "顶": "sindambi", "弄": "arambi",
"方才": "teni", "只管": "damu", "依然": "kemuni", "竟": "uthai",
"断断": "urunakū", "头一句": "uju emu gisun",
"北京": "gemun hecen", "明年": "ishun aniya", "去年": "duleke aniya",
"今年": "ere aniya", "喜欢": "cihalambi", "士兵": "cooha", "保卫": "tuwakiyambi", "保护": "karmambi", "有雨": "aga agambi",
"下个月": "ishun biya de", "上个月": "duleke biya de", "这个月": "ere biya de",
"家乡": "boo", "故乡": "boo", "些日子": "udu inenggi", "日子": "inenggi",
/* 2026-12-18 截图三句整词固定（语料核实/现代新拟待核，见清单21-23） */
"高兴": "urgunjembi", "开心": "urgunjembi", "快乐": "urgunjembi",
"至今": "tetele", "至今为止": "tetele", "遇到": "acambi", "遇见": "acambi",
"坏人": "ehe niyalma", "坏": "ehe", "每天": "inenggidari",
"两句": "juwe gisun", "满语": "manju gisun", "汉语": "nikan gisun",
"开始": "deribumbi", "手机": "aššafun", "照片": "nirugari", "相片": "nirugari",
"删除": "meitembi", "删": "meitembi", "全部删除": "untuhulebumbi", "清空": "untuhulebumbi",
"电话": "gisutun", "耳机": "donjifun", "智能手机": "mergengge aššafun",
"手机号码": "aššafun i temgetu hergen", "铃声": "honggon", "照相机": "nirugartun",
"麦克风": "gisurefun", "话筒": "gisurefun", "收音机": "ucutun", "音响": "donjitun",
"手电筒": "jafakūngga fibun", "对讲机": "hafunutun", "座机": "toktoho gisutun",
"传真机": "dursutun", "助听器": "donjibufun", "录音机": "jilgan ejekiyetun",
"录音笔": "jilgan ejekiyere fi", "热点": "wermun", "静音": "cibsebumbi",
"漫游": "neombi", "响铃": "guwendembi", "删改": "meiteme halambi",
"省略号": "ninggun mungki cik", "电话卡": "aššafun i šusiri", "电话亭": "gisutun i lemperi",
"电子游戏": "talfin", "手游": "aššafun i talfin", "手机游戏": "aššafun i talfin",
"耳塞": "hūsuri", "文明": "wembucun", "现代": "tege", "举重": "ujen tukiyembi", "终端": "wajitun", "前台": "tukun", "后台": "dokon",
"取消": "joo", "晚上": "yamji",
/* 2026-12-18 夫人/回忆过去整词固定（见清单24） */
"夫人": "sargan", "老婆": "sargan", "回忆": "merkimbi", "想起": "merkimbi",
"往事": "duleke baita", "回忆过去": "duleke baita be merkimbi",
"想起往事": "duleke baita be merkimbi", "清酒": "genggiyen nure",
/* 2026-12-19 感叹句整词固定（见清单25） */
"今晚": "enenggi yamji", "景色": "tuwabun", "风景": "tuwabun",
"美": "hocikon", "美丽": "hocikon", "漂亮": "hocikon",
"月亮": "biya", "圆": "muheliyen", "星星": "usiha", "亮": "genggiyen",
"没有": "akū", "无": "akū", "未": "akū", "非": "waka",
/* 2026-12-19 A级句型整词（见清单26-35，语料核实） */
"互相": "ishunde", "自己": "beye", "高": "den", "冷": "šahūrun",
"热": "halhūn", "跑": "feksimbi", "孩子": "jui", "孩子们": "juse",
"茶": "cai", "水": "muke", "进来": "dosimbi", "出去": "tucimbi",
"出来": "tucimbi", "进去": "dosimbi", "回去": "bederembi",
/* 2026-12-19 B级句型整词（见清单36-45，语料核实） */
"可能": "ainci", "也许": "ainci", "大概": "ainci", "懂": "ulhimbi",
"明白": "ulhimbi", "考试": "simnembi", "路": "jugūn",
"第一天": "ujui inenggi", "第二天": "juweci inenggi", "第三天": "ilaci inenggi",
"第四天": "duici inenggi", "第五天": "sunjaci inenggi",
"第一本": "ujui", "第二本": "juweci", "第三本": "ilaci", "第四本": "duici", "第五本": "sunjaci",
"第一个": "ujui", "第二个": "juweci", "第三个": "ilaci", "第四个": "duici", "第五个": "sunjaci",
"第一个孩子": "ujui jui", "第二个孩子": "juweci jui", "第三个孩子": "ilaci jui",
"第四个孩子": "duici jui", "第五个孩子": "sunjaci jui"
};
/* 功能词/量词/后缀：不单独出词（着/得/地/儿/子/们/个/件/本/张/位/句/场/包/条/根/扇/间/座…） */
var ZH_DROP = { "着": 1, "得": 1, "地": 1, "儿": 1, "子": 1, "们": 1, "个": 1,
"件": 1, "本": 1, "张": 1, "位": 1, "名": 1, "口": 1, "句": 1, "场": 1,
"包": 1, "条": 1, "根": 1, "扇": 1, "间": 1, "座": 1, "匹": 1, "么": 1,
"啊": 1, "呀": 1, "哇": 1, "嘛": 1, "啦": 1, "咧": 1, "道": 1 };
var KNOWN_PHRASE = { "manju gisun": 1, "nikan gisun": 1, "manju hergen": 1,
"aga agambi": 1, "buda bujumbi": 1, "cara aniya": 1, "ere aniya": 1,
"ishun aniya": 1, "duleke aniya": 1, "gemun hecen": 1 };
/* 2026-12-20 现代新词三批整词（体育/科学/国家/地名/医药/交通） */
Object.assign(ZH_LEX, {
"铁饼": "selei page be denggembi",
"助跳板": "fiyelebuku",
"手球": "galamhu",
"铅球": "tarcan i muhaliyan be denggembi",
"跳高": "terkimbi",
"冬季两项": "undašambi",
"撑杆跳": "tuniyeme fekumbi",
"十项全能": "juwangga meljen",
"跨栏": "hiyari dabame sujutembi",
"链球": "fesin i muhaliyan be denggembi",
"七项全能": "nadangga meljen",
"高低杠": "terkingge sidehun",
"雪橇": "foholon šerhe",
"雪车": "golmin šerhe",
"平衡木": "tuhan",
"跳马": "dabali fiyelembi",
"钢架雪车": "umušuhun šerhe",
"高山滑雪": "alirame suntahalambi",
"北欧两项": "amargi eoroba i juwengge meljen",
"皮划艇激流回旋": "turgen mukei jaha",
"现代五项": "tege i sunjangga meljen",
"滑雪登山": "suntahalame tafambi",
"马拉松游泳": "maraljame selbimbi",
"皮划艇静水": "elhe mukei jaha",
"体育锻炼": "katulan",
"运动鞋": "katulara sabu",
"体操": "meksin",
"竞技场": "bolgobukū",
"健身房": "fiyangtalabukū",
"田赛": "falan i meljen",
"体育馆": "katulara kuren",
"径赛": "songko i meljen",
"艺术体操": "saikamingga meksin",
"科学": "sarasucin",
"科学发展观": "sarasucinggai badarambure tuwakūn",
"科学技术厅": "sarasucin faksicun i baita be icihiyara tinggin",
"科学幻想": "saradan",
"科学家": "sarasucisi",
"牙科学": "weihei oktosilacin",
"科普": "sarasucin ulhibumbi",
"科考站": "sarasucin i kimcire tatan",
"外科": "tuktusilacin",
"性学": "benicin",
"内科": "doktosilacin",
"性学家": "benicisi",
"眼科医学": "yasai oktosilacin",
"胃肠医学": "singgebure doktosilacin",
"大专学校": "dengge cohonggo tacikū",
"人造电": "tali",
"物理": "dursucin",
"数学": "bodocin",
"化学": "kūbulicin",
"天文学": "usihacin",
"哲学": "sultucin",
"气象学": "niongniyacin",
"神学": "endurcin",
"力学": "hūsucin",
"学术指导": "tacin jorisi",
"国家工作人员": "alban kara niyalma",
"国家主义": "gurungge yoson",
"国家议会": "gurungge hebei ba",
"国家安全部": "gurun i nelhe be kadalara jurgan",
"发达国家": "badaraka gurun",
"背叛国家罪": "gurun ci ubašaha weile",
"分裂国家罪": "gurun be garjabure weile",
"颠覆国家政权罪": "hargašan be tuhebure weile",
"民族国家": "irgetengge gurun",
"发展中国家": "badarara gurun",
"君主制国家": "hangga gurun",
"独裁制国家": "salingga gurun",
"国教": "gurungge tacihiyan",
"伪造": "gurun i hūdangga bojin be holo araha halame araha weile",
"独联体": "nikerke gurun i emgilen",
"城邦": "hotonggo gurun",
"民兵": "irgengge cooha",
"单一制": "buljingge",
"锡金": "sikim",
"经济": "hūdasan",
"共和国": "dasacara gurun",
"民事诉讼法": "irgengge habšan i cun i fafun",
"帝国主义": "ejengge yoson",
"美国": "amerika gurun",
"纽约": "ice yok hoton",
"迈阿密": "mai'ami hoton",
"波士顿": "boston hoton",
"底特律": "dicoit hoton",
"芝加哥": "šik'ag'o hoton",
"西雅图": "siyatel hoton",
"洛杉矶": "los anjeles hoton",
"阿拉斯加": "alasha golo",
"亚特兰大": "atlanta hoton",
"圣地亚哥": "sain tiyag'o hoton",
"拉斯维加斯": "las fig'as hoton",
"休斯敦": "hioston hoton",
"夏威夷": "hawai'i golo",
"丹佛": "deimber hoton",
"圣荷西": "sain hosei hoton",
"费城": "fili hoton",
"达拉斯": "dailes hoton",
"奥兰多": "olando hoton",
"孟菲斯": "meimfis hoton",
"波特兰": "potlende hoton",
"菲尼克斯": "finiks hoton",
"圣弗朗西斯科": "sain furansisk'o hoton",
"夏洛特": "šalet hoton",
"华盛顿": "wasington hoton",
"密尔沃基": "milwaoki hoton",
"新奥尔良": "ice olens hoton",
"萨克拉门托": "saikrementeo",
"圣安东尼奥": "sain ainteoniyo hoton",
"日本酒": "nihon nure",
"日本列岛": "nihon tuten",
"日本": "nihon gurun",
"日本武士": "nihon baitalasi",
"日本豆腐": "umhan miyehu",
"日本猕猴": "nihon jalhari monio",
"日本油桐": "nihon urangga moo",
"日本枪乌贼": "nihon miyoocan niomarsun",
"日本囊对虾": "nihon jurumpa",
"日元": "nihon muheliyen",
"东京": "tokiyo hoton",
"紫菀": "gesungge orho",
"武士刀": "nihon loho",
"熊本熊": "kumamoto honiki",
"平家蟹": "heikei katuri",
"白腹鲭": "nihon niyali",
"鱼皮花生": "nihon sihari",
"蘘荷": "alin i furgisu",
"河童": "dalirci",
"牵牛花": "cimaringga ilha",
"马蛉": "tangnaci gurjen",
"本州岛": "honsio tun",
"九州岛": "kiosio tun",
"漫才": "nihon yobocun",
"濑户内海": "seto dorgi mederi",
"近畿地方": "kinki ba na",
"大航海时代": "amba jahūdangga forgon",
"东洋界": "enetkek maleisiya gurun",
"东亚": "dergi asiya",
"海地": "ai'iti gurun",
"亚洲": "asiya jubki",
"东南亚": "dergi julergi asiya",
"韩国": "solho gurun",
"釜山": "pusan hoton",
"济州岛": "jiyeju tun",
"首尔特别市": "seol hoton",
"光州广域市": "guwangju cohotoi hoton",
"世宗特别自治市": "seijong cohotoi hoton",
"韩式烤肉": "solho harima",
"朝鲜族狗酱": "solho indahūn misun",
"欧洲": "eoroba jubki",
"欧洲赤松": "eoroba jakdaci",
"欧洲甜樱桃": "eoroba jancuhūn ingtori",
"欧洲李": "namu foyoro",
"哥特": "gujiki",
"斑猫": "bederi kesike",
"理性主义": "fehicungge yoson",
"大樱桃": "amba ingtori",
"大菱鲆": "eoroba kalfini",
"黑果越橘": "eoroba duksi",
"公国": "beilei gurun",
"大公爵": "amba beile",
"罩袍": "baitalabukū kurume",
"铁处女": "selei sargan jui",
"亲王国": "uksun i han i gurun",
"波美拉尼亚": "pomen",
"西欧": "wargi eoroba",
"美洲狮": "amerika targan",
"东欧": "dergi eoroba",
"大西洋": "atlantis namu",
"中东": "dulimbai dergi",
"南欧": "julergi eoroba",
"近东": "hanci dergi",
"美洲鬣蜥": "amerika delurhen",
"美洲豹": "amerika yarha",
"美洲黑熊": "amerika mojihiyan",
"美洲野牛": "amerika ihan",
"美洲螯龙虾": "bosden mederi hasimpa",
"北美洲": "amargi amerika jubki",
"南美洲": "julergi amerika jubki",
"中美洲": "dulimbai amerika",
"拉丁美洲": "latino amerika",
"虎猫": "tanuri",
"印第安人": "indiyan",
"卷尾豪猪": "uncehetu kitari",
"安第斯神鹫": "andis tashari",
"西葫芦": "namu hoto",
"泰加黑白巨蜥": "dobingga yekserhen",
"加勒比海": "k'aribei mederi",
"大洋洲": "namu jubki",
"非洲": "afurika jubki",
"北非": "amargi afurika",
"印度洋": "enetkek namu",
"非洲象": "afurika sufan",
"非洲野驴": "afurika cihetei",
"非洲侏隼": "makjahūn nacin",
"普通非洲象": "talai sufan",
"缟獴": "afurika meihen solohi",
"红河猪": "afurika aidagan",
"东非大裂谷": "amba fiyeren",
"西亚": "wargi asiya",
"药剂师": "oktolosi",
"避孕药": "jiremire okto",
"止咳药": "fucihiyaburakū okto",
"退烧药": "wenjeburakū okto",
"止痛药": "nimeburakū okto",
"泻药": "sosobure okto",
"止泻药": "sosoburakū okto",
"除草剂": "orho olhobukū",
"定时炸弹": "erilengge fushuku",
"遥控炸弹": "urgetulere fushuku",
"药品监督管理局": "okto be tuwame kadalara kūwaran",
"兽药": "ulhai okto",
"农药": "usin i cenji",
"麻醉剂": "farkiyakū",
"精神药品": "fayanggan i okto",
"消炎药": "tayanaburakū okto",
"毛果芸香碱": "funiyehengge sengkiri hiyan hūjiri",
"新斯的明": "ice horfiyan turi hūjiri",
"阿托品": "yenggecisu",
"他克林": "duin mukesungge angjuwan",
"巴比妥": "barbitu okto",
"伯氨喹": "futahi jusuren",
"药房": "oktoi puseli",
"棕色炸药": "eiheri fushure okto",
"黄色炸药": "suwayan fushure okto",
"眼药水": "yasai okto sabdabukū",
"春药": "hacukadara okto",
"阿米塔妈妈": "amita mama",
"金黄散": "aisin suwayan ufa okto",
"陈皮": "jofohori sukū",
"神曲": "enduri huhu",
"鸡内金": "coko humsuhun i doko",
"草药": "oktoi enjihe",
"龙骨": "muduri giranggi",
"药学": "oktocin",
"药理学": "oktoi dorošocin",
"药剂学": "jemicin",
"药剂科": "jemin i kunggeri",
"中医": "nikan oktosilacin",
"中药": "nikan okto",
"西药": "namu okto",
"炸药": "fushure okto",
"迷幻药物": "kukduri okto",
"医疗卫生": "oktosilan",
"药品管理法": "okto be kadalara fafun",
"紫药水": "šušu oktoi muke",
"红药水": "fulgiyan oktoi muke",
"日本薯蓣": "nihon larsenda",
"耐药性": "okto de dosorongge",
"黑桑": "sahaliyan nimalan",
"药材": "okto orho",
"服药治疗": "oktolome dasambi",
"医院": "aitubukū",
"慈善医院": "jilangga aitubukū",
"野外医院": "talai aitubukū",
"诊所": "oktan",
"急诊": "aitubukū i hahilara ba",
"住院部": "aitubukū i tatara ba",
"医务室": "oktosilara boo",
"儿科医学": "jusei oktosilacin",
"疗养院": "teyebukū",
"通行证": "yarun",
"签证": "yarubun",
"公民": "darhatu",
"国籍": "gurusu",
"国民卫队": "uksilehe hūjasi cooha",
"侨民": "antahašatu",
"海外归国人员": "solotu",
"外地人": "tulergi bai niyalma",
"内地": "šumin ba",
"飞机": "deyetun",
"飞机的尾翼": "orhon",
"飞机场": "derun",
"水上飞机": "niyehetun",
"民航飞机": "irgen i deyetun",
"机场跑道": "deyetunju",
"直升机": "soilotun",
"预警机": "subertun",
"靶机": "deyetun aigan",
"平视显示器": "gehuleburakū talgafun",
"防风的": "edun seremšeku",
"汽车保险杠": "sejen i elhešebuku",
"汽车发动机回火": "defembi",
"汽车": "sukdujen",
"汽车升降机": "sejen tukiyetun",
"汽车故障解码器": "sejen i fasilan cendekuletun",
"电动汽车": "talcinggiyajan",
"车模": "sejen i murtu",
"车展": "sejen i faidagan",
"转向灯": "fororo fibun",
"变速箱": "armulatun",
"卡车": "kakūjan",
"有篷车": "semerjen",
"电喇叭": "bulerfun",
"公交车": "sidejen",
"网络预约出租汽车": "surijen",
"站台": "celheri",
"轮胎吊": "cobajan",
"汽修厂": "sejen dasatara puseli",
"散热器": "halhūn samsibukū",
"防滑链": "šoforoshūn mafuta",
"多功能休旅车": "mutetejen/mutetengge sejen",
"动平衡": "irukūlame teherebumbi",
"运动型多用途车": "beserjen",
"档杆": "armun i jafakū",
"后视镜": "hoilalakū",
"侧视镜": "hoilacakū",
"消音器": "cibsebuku",
"头灯": "hongko i fibun",
"一级方程式赛车": "kemujen",
"摩托车": "motorjon",
"轮船": "šurdetun jahūdai",
"摩托艇": "mukei motorjon",
"三轮车": "iljan",
"轮机长": "acinggiyatun i da",
"自行车": "fehujen",
"内燃机": "deicinggiyetun",
"火车": "meihejen",
"火车站": "meihejen i giyamun",
"火车乘务员": "meihejen i uilesi",
"铁路机车": "kurkutun",
"硬座": "mangga teku",
"道砟": "selju i jahari",
"软座": "uhuken teku",
"列车挂钩": "salhū",
"有轨电车": "yunjen",
"慢车道": "mandangga yun",
"快车道": "hūdungga yun",
"拖车": "huncujen",
"无轨电车": "soncojon"
});
/* 2026-12-20 现代新词科技/电脑批整词 */
Object.assign(ZH_LEX, {"技术": "faksicun", "科技": "faksicun", "工艺": "faksicun", "云端": "tugi", "无线网络": "waifai asu", "平台": "karan", "虚拟现实": "ulukeliyan", "工艺品": "faksigan", "工人": "weilesi", "工程师": "weiletu", "手术": "faitara baita", "断层扫描": "talgargan", "弹窗": "soksorilakū fa", "弹出窗口": "soksorilakū fa", "界面": "talgakū", "接口": "talgakū", "前端": "jokson", "后端": "wajima", "存档": "ejebun", "电脑": "bodotun", "计算机": "bodotun", "剪切": "hasalambi", "卡顿": "tookan", "账号": "dangselan", "帐号": "dangselan", "电脑菜单": "bofaha", "遍历": "akūnambi", "覆写": "elbembi", "链接": "holbori", "待机": "aliyambi", "骇入": "kordocilambi", "黑入": "kordocilambi", "字符": "hergen", "算法": "bodorgan", "压缩": "fulmiyembi", "打包": "fulmiyembi", "宏": "gubse", "自定义": "derishulembi", "个性化": "derishulembi", "指令": "hese", "语句": "fisembun", "叙事": "fisembun", "电脑图像": "bodotungga nirugan", "机器": "šurdetun", "软件": "uhuktun", "操作系统": "baitalangga ilhūcan", "机器人": "urgetun", "人工智能": "mergetun", "电动机": "talcinggiyatun", "主机": "niyamatun", "机械学": "šurdetucin", "利用云技术": "tugilembi"});
/* 2026-12-21 现代新词批5整词 */
Object.assign(ZH_LEX, {"群众":"irgese","集会":"isacan","游行":"yabucan","议员":"hebešetu","圈子":"hoki","社团":"hoki","谜底":"subuhen","攻略":"subuhen","食蚁兽":"yerje","惊喜":"lebsen","彩蛋":"lebsen","标的":"jorin","指标":"jordon","指数":"jordon","终点":"wajima i ba","起点":"da jokson","抽税":"tataha cifun","政府":"dasamun","县城":"siderilengge hecen","审查":"bulekušembi","部门":"fiyeten","行李箱":"pijan","托运":"aciha acibumbi","快递员":"benesi","快递驿站":"benen i giyamun","邮票":"jasitu","特快列车":"turgen meihejen","物流师":"kunesusi","货运代理":"hūdai teodebukū","货代":"hūdai teodebukū","快速列车":"kurkungge meihejen","高速公路":"hūdungga sejenju","服务区":"uden","城市快速路":"hūdungga jugūn","高铁":"gardangga meihejen","加速度":"hūdulan","坐便器":"teku edun hunio","马桶":"edun hunio","便衣警察":"sijigiyangga hūjasi","便签":"ildungga afahari","便利贴":"ildungga afahari","便当":"ciktaraka","便秘":"muwa edun tuwarakū","警察":"hūjasi","秘密警察":"somishūn hūjasi","防暴警察":"kalkangga hūjasi","交通警察":"hafunun i hūjasi","交警":"hafunun i hūjasi","警服":"hūjasi adu","海警":"mederi hūjasi","宪兵":"coohai hūjasi","刑警":"daksa hūjasi","派出所":"hūjasi tatan","警务站":"hūjasi tatan","巡警":"giyarisi","横行霸道":"etuhušeme yabumbi","横幅":"hergenehe lakiyan","条幅":"hergenehe lakiyan","横向分辨力":"jiramin ici ilgacun","登机箱":"deyetulen i pijan","值机":"deyetulen de dembi","登陆艇":"akūnara jahūdai","停机坪":"deyetun i ilihen","航班":"deyetulen","成本":"baibungga","必需品":"baibungga","需求":"baibun","保险":"akdulacun","保险丝":"nelhe sirge","保险柜":"nelhe horho","保险箱":"nelhe horho","保险理赔师":"akdulacun toodasi","社会保险":"bacangga akdulacun","社保":"bacangga akdulacun","运输险":"juwecun i akdulacun","安全套":"jiremire dobtokū","避孕套":"jiremire dobtokū","荚膜":"dobtokū","保价":"hūda be akdulambi","手枪":"miyoocakū","左轮手枪":"hithangga miyoocakū"});
/* 2026-12-21 现代新词批6整词 */
Object.assign(ZH_LEX, {"不可思议":"gūnime akūnarakū","难以置信":"gūnime akūnarakū","摩诃":"maha","玄妙香炉":"ferguwecuke hiyan dabukū","神秘世界":"somishūn jalan","奇怪":"ferguwecuke ganio","神奇":"šengge ferguwecuke","奇迹":"ulacun","世界观":"jalan i tuwakūn","世界波":"jalan i gabtan","世界无烟日":"jalan jecen i dambagu akū inenggi","我的世界":"fetere weilerengge","第一次世界大战":"ujui amba dain","第二次世界大战":"jai amba dain","近代":"carga","世界杯":"jalan i coman","沙盒游戏":"yonggan hoseri talfin","全球定位系统":"gubci ordoro ilhūcan","地球":"namhu","篮球":"šoromhu","篮球鞋":"šoromhu sabu","篮球球衣":"šoromhu etuku","投篮机":"šoromhu efitun","远射":"golmin gabtambi","三分线":"ilan fuwen i jijun","前场":"julergi ba","反弹球":"cangka mumuhu","篮板球":"fifaka mumuhu","排球":"heturemhu","台球":"derheliyen","羽毛球":"detheliyen","垒球":"feremhu","手球":"galamhu","水球":"mukemhu","足球":"bethemhu","棒球":"forimhu","乒乓球":"pimpamhu","擦网球":"fijirembi","网球":"asumhu","球":"mumuhu","皮球":"mumuhu","球童":"mumuhu jui","带球":"mumuhu yabubumbi","运球":"mumuhu yabubumbi","星期一":"biya usinggi","星期":"usilan","周末":"dubei usinggi","工作日志":"weilen i ejetun","双休日":"juru šolo inenggi","星期二":"tuwa usinggi","星期三":"muke usinggi","星期四":"moo usinggi","星期五":"aisin usinggi","星期六":"boihon usinggi","星期天":"šun usinggi","星期日":"šun usinggi","除夕":"fe yamji","新年":"ice aniya","破五":"ulintu enduri inenggi","情人节":"buyendusi sai inenggi","愚人节":"mentuhungge inenggi","圣诞节":"isus inenggi","妇女节":"hehesi i inenggi","狂欢节":"sebjelere acan","嘉年华":"sebjelere acan","情侣装":"bacungga etuku","儿童节":"juse i inenggi","共产主义":"uhelen yoson","共产党":"uhelen hokin","法西斯主义":"faskeis yoson","资本主义":"menggulengge yoson","生产":"weilecen","生产力":"weilecen i muten","工业":"weilecun","生产关系":"weilecen i holbobun","资源":"bayasu","劳动节":"weilesi sei inenggi","经济":"hūdasan","能源":"kalcuda","元气":"da sukdun","活塞":"hujuma","集会":"isacan","静坐":"soksohori tecembi","内战":"dorgi dain","民族主义":"irgetengge yoson","政务官":"dasan i hafan","经济人":"hūdasangga niyalma","市场经济":"hūdašangga hūdasan","计划经济":"bodogonggo hūdasan","宏观经济学":"ambakasi hūdasacin","微观经济学":"ajigesi hūdasacin","泡沫经济":"kūkduri hūdasan","自然经济":"usisingga hūdasan","社会人":"bacangga niyalma","商业间谍":"hūdašangga gūldusi","财务报表":"nadasan i boolatun","财报":"nadasan i boolatun","基础设施":"tengge ilinggiyagan","基础建设":"tengge ilinggiyagan","财政":"nadasan","商业电影":"hūdašangga helmecun","商业片":"hūdašangga helmecun","财政厅":"nadasan i baita be icihiyara tinggin","预算":"tulbilin","民政局":"irgen i baita be icihiyara kūwaran","巨人":"lengke","故障":"fasilan","误差":"calabun","失效":"ufaran","损耗":"ekiyeniyen","损害":"kokiran","医学细胞生物学":"oktosilacingga sithangga ergecin","物理伤害":"dursun i kokiran","物理量":"dursucin miyalin","强子":"manggaji","分子":"baniji","阻力":"sihelere hūsun","理疗":"dursucin i oktosilambi","物理治疗":"dursucin i oktosilambi","插槽":"hedei","波":"irahi","临界值":"jecen","形而上学":"da dursucin","零点":"untu tongki","焦点":"šorgin","以太":"abkaji","侵蚀":"koršombi","振动":"durgen","阴性":"e","量子力学":"gitaji hūsucin","相对论":"duibukicin","物质":"jaka dursun","质点":"ujengge tongki","物质的量":"dursulin","量子":"gitaji","质子":"feteji","反质子":"bakcingga feteji","中子":"bunji","核子":"fahaji","电子":"talji","夸克":"narji","电荷":"talisu","氚":"tukesu","元素":"fetesu","触头":"sisikū i hadai","金属":"aisidu","金属键":"aisidungga holbori","金属漆":"aisidu i šugin","金属探测器":"aisidu seretun","金属板材":"aisidu undehen","非金属":"eisidu","重金属音乐":"aisidungga fuhecun","金属乐":"aisidungga fuhecun","碱金属元素":"hūjiringga fetesu","硬币":"aisidu i jiha","钣金":"undehedembi","铍":"bersu","钽":"tangtasu","铯":"seisisu","镓":"gailisu"});
Object.assign(ZH_LEX, {"饿": "yuyembi", "饿了": "yuyehe", "非常饿": "umesi yuyehe"}); /* 2026-12-23用户提供，出处待核 */
/* 2026-12-30 buyembi词条组整词（现代新词/新满汉；相爱 buyendumbi 据 buyendusi 构词基底，待校订） */
Object.assign(ZH_LEX, {"恋人":"buyendusi","情人":"buyendusi","爱人":"buyendusi","粉丝":"yungsi","追随者":"yungsi","拥趸":"yungsi","暗恋":"enggici buyembi","图安逸":"jirgara be buyembi","外遇":"tulgiyen be buyembi","有外遇":"tulgiyen be buyembi","喜爱":"buyembi","贪恋":"buyembi","相爱":"buyendumbi"});
/* 2026-12-31 整批词条整词（新满汉/古籍拾遗/现代新词；多义词取常用义，待校订） */
Object.assign(ZH_LEX, {"见面":"acambi","应当":"acambi","适合":"acambi","聚合":"acambi","认识":"takambi","认得":"takambi","喜悦":"urgunjembi","住宿":"tatambi","驻扎":"tatambi","到达":"isinambi","听闻":"donjimbi","建造":"arambi","假装":"arambi","装作":"arambi","罚款":"falambi","罚没":"falambi","搞错":"calambi","弄错":"calambi","放晴":"galambi","晴天":"galambi","抄家":"talambi","没收":"talambi","相同":"gese","猥琐":"hacuka","可悲":"akacuka","倦怠":"bancuka","贴切":"goicuka","悲哀":"usacuka","可靠":"akdacuka","可信赖":"akdacuka","可怜":"gosicuka","可爱":"gosicuka","讨人嫌":"hatacuka","可惜":"naracuka","可怕":"olhocuka","危险":"olhocuka","萧条":"simacuka","劳神":"šadacuka","受欢迎":"okdocuka","有人气":"okdocuka","烦闷":"ališacuka","可嘉":"saišacuka","颜色":"boco fiyan","胭脂":"fiyan","玫瑰":"jamu","桃红色":"jamu","银色":"menggun","骆驼":"temen","驼色":"temen","金色":"aisin","花纹":"ilha","黄色":"suwayan","黑色":"sahaliyan","白色":"šanggiyan","绿色":"niowanggiyan","浅绿":"niohon","调查":"baicambi","审视":"cincilambi","相面":"cira takambi","拉屎":"hamtambi","大便":"hamtambi","驿站":"dedun","方向":"ici","迷路":"fambumbi","旋转":"forgošombi","转动":"forgošombi","角落":"hošo","尊贵":"wesihun","低贱":"fusihūn","卑贱":"fusihūn","卑鄙":"hacuka","吝啬":"hacuka"});
Object.keys(ZH_LEX).forEach(function (k) { KNOWN_PHRASE[ZH_LEX[k]] = 1; });
function mergeSegs(segs) {
var out = [];
for (var i = 0; i < segs.length; i++) {
var joined = null;
for (var j = Math.min(3, segs.length - i); j >= 2; j--) {
var cand = segs.slice(i, i + j).map(function (x) { return x.seg;}).join("");
if (ZH_Q[cand] || ZH_MERGE[cand] || ZH_LEX[cand] || ZH_DROP[cand]) { joined = cand; i += j - 1; break;}
}
out.push(joined? { seg: joined, hits: []}: segs[i]);
}
return out;
}
/* 时间/量词短语预合并：X年前、X月、一面/一次、些日子整体处理，
防分词拆成 amargi/julergi/ufa 等错词。形式语料核实：gemun hecen、
emu mudan、ishun aniya、ninggun biya 均见 ex-modern。 */
var ZH_NUMW = { "一": "emu", "二": "juwe", "两": "juwe", "三": "ilan", "四": "duin",
"五": "sunja", "六": "ninggun", "七": "nadan", "八": "jakūn", "九": "uyun",
"十": "juwan", "几": "udu" };
function presetSegs(segs) {
var out = [], i = 0;
function numOf(seg) {
var m = String(seg).match(/^([一二两三四五六七八九十几])年?$/);
return m? ZH_NUMW[m[1]]: null;
}
while (i < segs.length) {
var a = segs[i].seg, b = segs[i + 1]? segs[i + 1].seg: "", c = segs[i + 2]? segs[i + 2].seg: "";
var n;
if ((n = numOf(a)) && ((b === "年" && c === "前") || b === "年前")) {
out.push({ seg: a + b + (b === "年"? c: ""), hits: [{ w: n + " aniya i onggolo" }], preset: "time" });
i += b === "年"? 3: 2; continue;
}
if ((n = numOf(a.replace(/年$/, ""))) && /年$/.test(a) && b === "前") {
out.push({ seg: a + b, hits: [{ w: n + " aniya i onggolo" }], preset: "time" });
i += 2; continue;
}
if ((n = ZH_NUMW[a]) && b === "月") {
out.push({ seg: a + b, hits: [{ w: n + " biya de" }], preset: "time" });
i += 2; continue;
}
if (/^[一二两三四五六七八九十几]月$/.test(a)) {
out.push({ seg: a, hits: [{ w: ZH_NUMW[a.charAt(0)] + " biya de" }], preset: "time" });
i++; continue;
}
if ((a === "一" && (b === "面" || b === "次")) || a === "一面" || a === "一次") {
out.push({ seg: a + (a.length === 1? b: ""), hits: [{ w: "emu mudan" }], preset: "dur" });
i += a.length === 1? 2: 1; continue;
}
var cm = a.match(/^([一二两三四五六七八九十几])(次|遍)$/);
if (cm) {
out.push({ seg: a, hits: [{ w: ZH_NUMW[cm[1]] + " mudan" }], preset: "dur" });
i++; continue;
}
if ((n = ZH_NUMW[a]) && (b === "次" || b === "遍")) {
out.push({ seg: a + b, hits: [{ w: n + " mudan" }], preset: "dur" });
i += 2; continue;
}
if (a === "些日子" || (a === "些" && b === "日子")) {
out.push({ seg: "些日子", hits: [{ w: "udu inenggi" }], preset: "dur" });
i += a === "些"? 2: 1; continue;
}
out.push(segs[i]); i++;
}
return out;
}
/* 单分句组装：kind 决定分句动词形式（main/cause/cond/when/conv/seq/after/before/conc）。
返回 {words, verb, notes, question}。满语语序：时间→主语→地点/状语→宾语+be→与格→副词→动词句末。 */
function buildClause(text, kind) {
kind = kind || "main";
var raw = String(text || "").replace(/[。！？?；;]+$/, "").trim();
var segs = mergeSegs(chineseSegments(raw) || []);
segs = presetSegs(segs);
var notes = [], items = [];
var f = { neg: false, vol: false, perfect: false, exp: false, prog: false, already: false,
notyet: false, prohib: false, modal: "", negpast: false, plan: false, become: false, condMark: false, locative: false, notonly: false, concMark: false, ma: false, ba: false, question: /[?？]$/.test(String(text || ""))};
var adv = [];
var skipSeg = {};
segs.forEach(function (s, idx) {
if (skipSeg[idx]) return;
var seg = s.seg, w = s.hits[0]? s.hits[0].w: null;
if (s.preset) { items.push({ seg: seg, w: w, time: s.preset === "time", dur: s.preset === "dur" }); return; }
if (ZH_LEX[seg] !== undefined) w = ZH_LEX[seg];
else if (w && w.indexOf(" ") >= 0 && seg.length >= 2 &&
w.split(" ").length === seg.length && !KNOWN_PHRASE[w] &&
!(engine() && engine().byWord && engine().byWord[w]))
w = null; /* 拼音残留 wei šo 类不输出，标未知；真短语 manju gisun 等放行 */
/* 叠词：见见/看看/说说…只出一次；妈妈/生生/痛痛…同理 */
if (idx > 0 && seg === segs[idx - 1].seg && seg.length === 1 &&
((w && /mbi$/.test(w)) || "妈爸爷奶生痛特断".indexOf(seg) >= 0)) return;
/* 可能补语否定：看不见/寻不着/完不了/憋不住 -> 动词否定形，补语不出 */
if (w && /mbi$/.test(w) && segs[idx + 1] && segs[idx + 1].seg === "不" &&
segs[idx + 2] && "见着出了住得到上下起开完动成".indexOf(segs[idx + 2].seg) >= 0) {
f.neg = true; skipSeg[idx + 1] = 1; skipSeg[idx + 2] = 1;
items.push({ seg: seg, w: w}); notes.push("可能补语否定用 -rakū·待核"); return;
}
if ((seg === "起来" || seg === "下去") && items.length &&
items[items.length - 1].w && /mbi$/.test(items[items.length - 1].w)) return;
if (ZH_DROP[seg]) return;
if (seg === "不能") { f.modal = "can"; f.neg = true; return;}
if (seg === "不可" || seg === "不得" || seg === "不必" || seg === "使不得") { f.modal = "may"; f.neg = true; return;}
if (seg === "不用") { f.modal = "may"; f.neg = true; return;}
if (seg === "不曾" || seg === "未曾") { f.negpast = true; return;}
if (seg === "没有" || seg === "没") { f.negpast = true; items.push({ seg: seg, w: "akū", exist: true}); return;}
if (seg === "有") { items.push({ seg: seg, w: "bi", exist: true}); return;}
if (seg === "不是") { items.push({ seg: seg, w: "waka", exist: true}); return;}
if (seg === "莫" || seg === "休" || seg === "勿") { f.prohib = true; return;}
if (seg === "难道") { f.question = true; adv.push("ai"); return;}
if (seg === "不但") { f.notonly = true; return;}
if (seg === "虽然") { f.concMark = true; return;}
if (seg === "而且") { adv.push("geli"); return;}
if (seg === "若" || seg === "如果" || seg === "倘然") { f.condMark = true; return;}
if (seg === "一" && segs[idx + 1] && ZH_LEX[segs[idx + 1].seg] &&
/mbi$/.test(ZH_LEX[segs[idx + 1].seg])) return;
if (seg === "不") { f.neg = true; return;}
if (seg === "想" || seg === "要") { f.vol = true; return;}
if (seg === "打算" || seg === "计划") { f.plan = true; return;}
if (seg === "当") { f.become = true; return;}
if (seg === "再也") { adv.push("geli"); return;}
if (/^一[名位]$/.test(seg)) { items.push({ seg: seg, w: "emu" }); return;}
if (seg === "吗" || seg === "呢") { f.ma = true; f.question = true; return;}
if (seg === "吧") { f.ba = true; return;}
if (seg === "了") { f.perfect = true; return;}
if (seg === "过") { f.exp = true; return;}
if (seg === "正在") { f.prog = true; return;}
if (seg === "已经") { f.already = true; return;}
if (seg === "还没" || seg === "还没有") { f.notyet = true; return;}
if (seg === "别" || seg === "不要") { f.prohib = true; return;}
if (seg === "会" || seg === "能" || seg === "能够") { f.modal = "can"; return;}
if (seg === "可以") { f.modal = "may"; return;}
if (seg === "应该" || seg === "应当" || seg === "该") { f.modal = "should"; return;}
if (seg === "也" || seg === "也是") { adv.push("inu"); return;}
if (seg === "都" || seg === "全部" || seg === "所有") { f.gemu = true; return;} /* gemu 紧贴动词前：jiha gemu waliyabuha */
if (seg === "一起" || seg === "一同") { adv.push("uhei"); return;}
if (seg === "再" || seg === "又") { adv.push("geli"); return;}
if (seg === "还" || seg === "还是") { adv.push("kemuni"); return;}
if (seg === "很") { return;}
if (seg === "必须" || seg === "一定要" || seg === "一定") { adv.push("urunakū"); notes.push("必须用 urunakū 动词前"); return;}
if (seg === "可能" || seg === "也许" || seg === "大概") { f.spec = true; return;}
if (seg === "互相") { f.mutual = true; return;}
if (seg === "自己") { f.self = true; return;}
if (seg === "极了" || seg === "得很") { f.deg = "jaci"; notes.push("程度补语极了/得很用 jaci 前置"); return;}
if (seg === "最") { f.deg = "umesi"; notes.push("最高级用 umesi 紧贴形容词/动词前"); return;}
if (seg === "非常" || seg === "太") { f.deg = "jaci"; return;}
if (seg === "更") { adv.push("ele"); return;}
if (seg === "只" || seg === "只是" || seg === "只有" || seg === "却" ||
seg === "但是" || seg === "可是") { adv.push("damu"); return;}
if (seg === "只要") { adv.push("damu"); return;}
if (seg === "无论" || seg === "不管") { adv.push("yaya"); return;}
if (seg === "就" || seg === "便" || seg === "索性") { return;}
if (seg === "就是") { adv.push("uthai"); return;}
if (seg === "才") { adv.push("teni"); return;}
if (seg === "实在" || seg === "真") { adv.push("yala"); return;}
if (seg === "到底") { adv.push("dubede"); return;}
if (seg === "况且") { adv.push("tere anggala"); return;}
if (seg === "所以" || seg === "因此") { adv.push("tuttu ofi"); return;}
if (seg === "是") { return;}
if (seg === "把" || seg === "将") { items.push({ seg: seg, w: "", ba: true}); return;}
if (seg === "被") { items.push({ seg: seg, w: "", bei: true}); return;}
if (seg === "比") { items.push({ seg: seg, w: "", biCmp: true}); return;}
if (seg === "给他" || seg === "给她") { items.push({ seg: seg, w: "inde", dat: true}); return;}
if (seg === "给我") { items.push({ seg: seg, w: "minde", dat: true}); return;}
if (seg === "给你") { items.push({ seg: seg, w: "sinde", dat: true}); return;}
if (seg === "完") { f.perfect = true; return;}
if ((seg === "本" || seg === "件" || seg === "个") && items.length && items[items.length - 1].w === "emu") return;
if (seg === "的") { items.push({ seg: seg, w: "", de: true}); return;}
if (ZH_Q[seg]) { f.question = true; items.push({ seg: seg, w: ZH_Q[seg], q: true}); return;}
items.push({ seg: seg, w: w});
});
/* 序数+名词整体作主语（juweci jui 第二个孩子），不拆 be */
for (var oi = 0; oi < items.length - 1; oi++) {
if (/^(ujui|juweci|ilaci|duici|sunjaci)$/.test(items[oi].w || "") &&
items[oi + 1].w && !/mbi$/.test(items[oi + 1].w)) {
items[oi].w = items[oi].w + " " + items[oi + 1].w;
items[oi].seg = items[oi].seg + items[oi + 1].seg;
items.splice(oi + 1, 1);
}
}
/* 没/没有+动词：否定过去式已表达，akū 存在词不出（再也没去过） */
if (items.some(function (it) { return it.w && /mbi$/.test(it.w); }))
items = items.filter(function (it) { return !(it.exist && it.w === "akū"); });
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
/* 一些/几个只用 udu，不叠 emu（emu 一 + udu 几是错的） */
items = items.filter(function (it, i) {
return !(it.w === "emu" && items[i + 1] && items[i + 1].w === "udu");
});
/* 「X家」作地点/领属整体：我家 mini boo、爷爷家 mafa i boo（语料 mini boo、
mafa i salu）。代词+家只在动词前后作地点时合并，避免「他不在家」误并；
亲属/名词+家直接合并。不拆成 X de…boo。 */
items.forEach(function (it) {
var hm = it.seg.match(/^(我|你|他|她|我们|你们|他们)家$/);
if (hm) { it.w = ZH_POSS[hm[1]] + " boo"; it.home = true; }
});
for (var hi = 1; hi < items.length; hi++) {
if (items[hi].seg !== "家") continue;
var hp = items[hi - 1], hn = items[hi + 1], hb = items[hi - 2];
if (!hp.w || /mbi$/.test(hp.w) || ZH_TIME[hp.seg] ||
["在", "到", "往", "从", "跟", "对", "向", "给", "替", "为", "和", "与"].indexOf(hp.seg) >= 0) continue;
var pronHome = ZH_POSS[hp.seg] &&
((hn && hn.w && /mbi$/.test(hn.w)) ||
items.slice(0, hi - 1).some(function (x) {
return x.w === "genembi" || x.w === "jimbi" || x.w === "bederembi" || x.seg === "在";
}));
if (!pronHome && ZH_POSS[hp.seg] && !hp.poss) continue;
hp.w = (hp.poss || /^(mini|sini|ini|musei|suweni|ceni)$/.test(hp.w))? hp.w.replace(/ i$/, "") + " boo": ZH_POSS[hp.seg]? ZH_POSS[hp.seg] + " boo": hp.w + " i boo";
hp.seg = hp.seg + "家"; hp.home = true;
items.splice(hi, 1); hi--;
/* 我爷爷家 mini mafa i boo：领属代词并入，不另作主语 bi */
if (hi >= 1 && ZH_POSS[items[hi - 1].seg] && !items[hi - 1].poss) {
hp.w = ZH_POSS[items[hi - 1].seg] + " " + hp.w;
hp.seg = items[hi - 1].seg + hp.seg;
items.splice(hi - 1, 1); hi--;
}
notes.push("X家用领属整体（mini boo / mafa i boo）");
}
/* 时长：几天 udu inenggi、三天 ilan inenggi（语料 udu inenggi/ilan inenggi）。
天作时长用 inenggi，不用 abka（天/天气）；时长状语不加 be。 */
var ZH_NUM = { "一": "emu", "二": "juwe", "两": "juwe", "三": "ilan", "四": "duin",
"五": "sunja", "六": "ninggun", "七": "nadan", "八": "jakūn", "九": "uyun",
"十": "juwan", "几": "udu" };
for (var ddi = 0; ddi < items.length; ddi++) {
var dm = items[ddi].seg.match(/^([一二两三四五六七八九十几])天$/);
if (dm) { items[ddi].w = ZH_NUM[dm[1]] + " inenggi"; items[ddi].dur = true; continue;}
if (items[ddi].seg === "天" && ddi > 0 && ZH_NUM[items[ddi - 1].seg]) {
items[ddi - 1].w = ZH_NUM[items[ddi - 1].seg] + " inenggi";
items[ddi - 1].seg = items[ddi - 1].seg + "天"; items[ddi - 1].dur = true;
items.splice(ddi, 1); ddi--;
}
}
if (items.some(function (it) { return it.dur;})) notes.push("时长用 inenggi（udu inenggi），不加 be");
/* 存在句：「X里/上有Y」「我有Y」-> X de Y bi / minde Y bi。
裸 bi 是代词「我」，不能当「有」用；「有」是 bimbi，句末作 bi。
语料：minde emu bithe bi（我有一本书）、gala de jafambi（手里拿着）——
「手里」用 gala de，不用 gala dolo。领属主语用 mini/sini/ini。 */
var existIdx = -1;
items.forEach(function (it, idx) { if (it.exist && it.w === "bi") existIdx = idx;});
if (existIdx >= 0 && !items.some(function (it) { return it.w && /mbi$/.test(it.w) && !it.rel;})) {
var beforeE = items.slice(0, existIdx), afterE = items.slice(existIdx + 1);
var postpE = beforeE.length &&
["里", "里头", "上", "上头", "中", "下", "下头"].indexOf(beforeE[beforeE.length - 1].seg) >= 0;
if (postpE) beforeE = beforeE.slice(0, -1);
var locWords = [];
if (beforeE.length === 1 && ZH_DAT[beforeE[0].seg] && !postpE) {
locWords = [ZH_DAT[beforeE[0].seg]];
} else if (beforeE.length >= 2 && ZH_POSS[beforeE[0].seg]) {
locWords = [ZH_POSS[beforeE[0].seg]];
beforeE.slice(1).forEach(function (it) { locWords.push(it.w || "…");});
locWords.push("de");
} else if (beforeE.length) {
beforeE.forEach(function (it) { locWords.push(it.w || "…");});
locWords.push("de");
}
var existWords = locWords.concat(afterE.map(function (it) { return it.w || "…";}));
existWords.push("bi");
notes.push("存在句用 X de Y bi（有=bimbi 句末 bi，不是代词 bi）");
if (afterE.some(function (it) { return it.w === "udu";})) notes.push("一些用 udu，不加 emu");
return { words: existWords, verb: "bimbi", notes: notes, question: f.question, items: items};
}
/* 介词短语：在/从/跟/对/给 + 名词 */
for (var pi = 0; pi < items.length - 1; pi++) {
var pseg = items[pi].seg, nxt = items[pi + 1];
if ((pseg === "在" || pseg === "到" || pseg === "往") && nxt.w && !/mbi$/.test(nxt.w)) { nxt.place = true; if (pseg === "在") f.locative = true; items.splice(pi, 1); pi--;}
else if (pseg === "从" && nxt.w) { nxt.from = true; items.splice(pi, 1); pi--;}
else if ((pseg === "跟" || pseg === "跟着" || pseg === "同" || pseg === "合" || pseg === "和" || pseg === "与") && nxt.w) { nxt.with = true;
/* 我和夫人=mini sargan i emgi：代词+和+配偶/亲属加领属 */
var wp = items[pi - 1];
if (wp && ZH_POSS[wp.seg] && /^(sargan|eigen)$/.test(nxt.w)) nxt.w = ZH_POSS[wp.seg] + " " + nxt.w + " i";
items.splice(pi, 1); pi--;}
else if ((pseg === "对" || pseg === "向") && nxt.w) { nxt.dat = true; items.splice(pi, 1); pi--;}
else if ((pseg === "替" || pseg === "为") && nxt.w) { nxt.forWhom = true; items.splice(pi, 1); pi--;}
else if (pseg === "给" && (ZH_DAT[nxt.seg] || nxt.w)) {
nxt.w = ZH_DAT[nxt.seg] || nxt.w; nxt.dat = true; items.splice(pi, 1); pi--;
}
}
/* 来+V 目的结构：来保卫/来学习不译 de jimbi，jimbi 不出词 */
items = items.filter(function (it, idx) {
return !(kind === "volmain" && it.seg === "来" && it.w === "jimbi" && items[idx + 1] &&
items[idx + 1].w && /mbi$/.test(items[idx + 1].w));
});
/* 当/成为：无其他动词时补 ombi（想当士兵 oki sembi） */
if (f.become && !items.some(function (it) { return it.w && /mbi$/.test(it.w) && !it.rel; })) {
items.push({ seg: "当", w: "ombi" });
}
/* 动词定位：最后一个 -mbi 为主句动词；其余动词按连动处理 */
if ((f.vol || f.prohib) && !items.some(function (it) { return it.w && /mbi$/.test(it.w);})) {
items.push({ seg: "要", w: "buyembi"});
}
/* 不喜欢+V：否定辖域在喜欢（cai omire be cihalarakū），不是 V 的否定 */
var likeIdx = -1;
items.forEach(function (it, idx) { if (it.w === "cihalambi") likeIdx = idx;});
if (likeIdx >= 0 && f.neg && items.some(function (it, idx) {
return idx > likeIdx && it.w && /mbi$/.test(it.w);})) {
f.likeNeg = true; f.neg = false; items.splice(likeIdx, 1);
notes.push("不喜欢+V 用 V-re be cihalarakū·待核");
}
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
if (it.time || ZH_TIME[it.seg]) time.push(it);
else if (!subj.length && ZH_PRON[it.seg] && !it.poss) subj.push(it);
else mid.push(it);
});
var words = [];
function pushW(w) { if (w) words.push(w);}
function pushItem(it) { pushW(it.w || "…");}
time.forEach(pushItem);
if (f.mutual && subj.length && subj[0].seg === "我们") subj[0].w = "muse";
subj.forEach(pushItem);
if (f.mutual) { pushW("ishunde"); notes.push("互相用 ishunde，不加 be"); }
if (f.self) { pushW("beye"); notes.push("自己用 beye，不加 be"); }
if (f.spec) { pushW("ainci"); notes.push("推测用 ainci 谓语前（ainci cimari aga agambi）·待核位置"); }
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
/* 名词主语：无代词主语时句首名词作主语不加 be（舅舅来了 nakcu jihe，
不是 nakcu be jihe）；不及物动词前单个名词必是主语 */
if (!subj.length && verb && mid.length && (postRest0.length || verb.w.indexOf(" ") >= 0 || mid.length > 1 ||
/^(jimbi|genembi|tembi|bederembi|dosimbi|tucimbi|ilimbi|tehembi|guwendembi|neombi|wakajambi)$/.test(verb.w))
&& !mid[0].q && !mid[0].dat && !mid[0].place && !mid[0].from && !mid[0].with && !handledMid[items.indexOf(mid[0])]) {
subj.push(mid.shift()); words.splice(time.length, 0, subj[0].w || "…");
}
var obj = [], dat = [], place = [], qwords = [], dur = [];
mid.forEach(function (it, idx) {
var realIdx = items.indexOf(it);
if (handledMid[realIdx]) return;
if (it.dur) dur.push(it);
else if (it.q) qwords.push(it);
else if (it.dat) dat.push(it);
else if (it.place || it.from || it.with || it.forWhom) place.push(it);
else obj.push(it);
});
var postQ = post.filter(function (it) { return it.q;});
var postRest = post.filter(function (it) { return !it.q && !it.dat;});
dat = dat.concat(post.filter(function (it) { return it.dat;}));
var motion = verb && (verb.w === "genembi" || verb.w === "jimbi");
qwords.forEach(function (it) {
pushItem(it);
if (it.w === "ai" && f.gemu) pushW("be");
});
if (qwords.length && f.gemu) notes.push("任指：疑问词+gemu");
place.forEach(function (it) {
pushItem(it);
pushW(it.from? "ci": it.with? "emgi": it.forWhom? "jalin": "de");
});
if (postRest.length && motion) {
var dePushed = false, placeSeen = false;
postRest.forEach(function (it, idx2) {
if (it.dur && placeSeen && !dePushed) { pushW("de"); dePushed = true; }
pushItem(it); if (!it.dur) placeSeen = true;
});
if (placeSeen && !dePushed) pushW("de");
notes.push("地点后加 de");
} else if (postRest.length) {
postRest.forEach(function (it) { if (it.dur) dur.push(it); else obj.push(it);});
}
adv.forEach(pushW);
if (verb && verb.w === "bumbi") dat.forEach(pushItem);
if (!verb && f.deg && obj.length) {
obj.slice(0, -1).forEach(pushItem); pushW(f.deg); pushItem(obj[obj.length - 1]);
} else {
obj.forEach(pushItem);
if (obj.length && verb && (kind === "main" || kind === "conv" || kind === "volmain" || kind === "seq" || kind === "purpose" || kind === "cond") && verb.w !== "bumbi" && !f.become && !f.likeNeg) { pushW("be"); notes.push("宾语后加 be");}
else if (obj.length && verb && items.some(function (it) { return it.ba;})) pushW("be");
if (verb && f.deg) pushW(f.deg);
}
dur.forEach(pushItem);
if (!(verb && verb.w === "bumbi")) dat.forEach(pushItem);
if (f.gemu) { pushW("gemu"); notes.push("全部/都用 gemu 紧贴动词前"); }
postQ.forEach(pushItem);
if (qwords.length || postQ.length) notes.push("疑问词在动词前");
if (!verb && f.locative) {
pushW(f.neg || f.negpast? "akū": "bi");
notes.push(f.neg || f.negpast? "不在…用 de akū": "在…用 de bi");
return { words: words, verb: "bimbi", notes: notes, question: f.question, items: items};
}
if (!verb) {
if (kind === "conv" && f.concMark) { pushW("ocibe"); notes.push("虽然…用 ocibe"); }
else if (kind === "conc") { pushW(items.length && items[items.length - 1].q? "bicibe": "ocibe"); notes.push("虽然…用 ocibe/bicibe");}
else if (kind === "cause") { pushW("ofi"); notes.push("因为…用 ofi");}
else if (kind === "after") { pushW("manggi");}
else if (kind === "before") { pushW("onggolo");}
return { words: words, verb: null, notes: notes, question: f.question, items: items};
}
var form;
if (kind === "seq") {
form = verbForm(verb.w, "seq"); notes.push("一…就从句用 -fi（jefi uthai）");
} else if (kind === "purpose") {
form = verbForm(verb.w, "part") + " jalin"; notes.push("为了…用分词形+jalin（simnere jalin）");
} else if (kind === "cause") {
form = f.neg? verbForm(verb.w, "neg") + " ofi": verbForm(verb.w, "part") + " jakade";
notes.push(f.neg? "因为+否定用 -rakū ofi": "因为…用 -ra/-re jakade");
} else if (kind === "cond") {
form = f.neg? verbForm(verb.w, "neg") + " oci": verbForm(verb.w, "cond");
notes.push("如果…用 -ci 条件形");
} else if (kind === "when") {
form = (f.neg? verbForm(verb.w, "neg"): verbForm(verb.w, "part")) + " de";
notes.push("…的时候用 -ra/-re de");
} else if (kind === "conv" && f.prohib) {
pushW("ume"); form = verbForm(verb.w, "part"); notes.push("别/不要用 ume+-ra/-re");
} else if (kind === "conv" && f.negpast) {
form = verbForm(verb.w, "negpast") + " oci"; notes.push("没…分句用 -hakū oci·待核");
} else if (kind === "conv" && f.modal === "can" && f.neg) {
form = verbForm(verb.w, "conv") + " muterakū oci"; notes.push("不能…分句用 -me muterakū oci·待核");
} else if (kind === "conv" && f.modal === "may" && f.neg) {
form = verbForm(verb.w, "cond") + " ojorakū oci"; notes.push("不可/不必…分句用 -ci ojorakū oci·待核");
} else if (kind === "conv" && f.modal === "can") {
form = verbForm(verb.w, "conv") + " muteme"; notes.push("会/能…分句用 -me muteme·待核");
} else if (kind === "conv" && f.neg) {
form = verbForm(verb.w, "neg") + " oci"; notes.push("否定分句用 -rakū oci·待核");
} else if (kind === "conv" && f.condMark) {
form = verbForm(verb.w, "cond"); notes.push("若…用 -ci 条件形");
} else if (kind === "conv" && f.concMark) {
form = /agambi$/.test(verb.w)? "aga bicibe": verbForm(verb.w, "cond") + "be";
notes.push("虽然…用 -cibe/bicibe·待核");
} else if (kind === "conv" && f.become) {
form = f.vol? "oki seme": verbForm(verb.w, "conv");
notes.push("想当…分句用 oki seme，宾语不加 be");
} else if (kind === "conv" && f.plan) {
form = verbForm(verb.w, "vol") + " seme"; notes.push("打算…分句用 -ki seme·待核");
} else if (kind === "conv") {
form = verbForm(verb.w, "conv") + (f.notonly? " geli": "");
notes.push("分句连接用 -me");
} else if (kind === "after") {
form = verbForm(verb.w, "past") + " manggi"; notes.push("…以后用过去式+manggi");
} else if (kind === "before") {
form = (f.neg? verbForm(verb.w, "neg"): verbForm(verb.w, "part")) + " onggolo";
notes.push("…以前用 -ra/-re onggolo");
} else if (kind === "passive") {
form = verbForm(verb.w, "past"); notes.push("被字句动词过去式");
} else if (kind === "conc") {
form = /agambi$/.test(verb.w)? "aga bicibe": verbForm(verb.w, "cond") + "be";
notes.push("虽然…用 -cibe/bicibe（aga bicibe）·待核");
} else if (f.become && f.vol) {
form = "oki sembi"; notes.push("想当…用 oki sembi（oki sembi 语料），宾语不加 be");
} else if (f.plan) {
form = verbForm(verb.w, "vol") + " sembi"; notes.push("打算/计划用 -ki sembi");
} else if (kind === "volmain") {
form = verbForm(verb.w, "vol") + " sembi"; notes.push("想…来+V 目的用 -ki sembi·待核");
} else if (f.prohib) {
pushW("ume"); form = verbForm(verb.w, "part"); notes.push("别/不要用 ume+-ra/-re");
} else if (f.notyet) {
pushW("kemuni"); form = verbForm(verb.w, "neg"); notes.push("还没用 kemuni+-rakū·待核");
} else if (f.negpast) {
form = verbForm(verb.w, "negpast"); notes.push("没/不曾用否定过去式 -hakū/-hekū");
} else if (f.modal === "can" && f.neg) {
form = verbForm(verb.w, "conv") + " muterakū"; notes.push("不能用 -me muterakū");
} else if (f.modal === "may" && f.neg) {
form = verbForm(verb.w, "cond") + " ojorakū"; notes.push("不可/不必/不用用 -ci ojorakū·待核");
} else if (f.modal === "should" && f.neg) {
form = verbForm(verb.w, "cond") + " acarakū"; notes.push("不应该用 -ci acarakū");
} else if (f.modal === "can" && f.ma) {
form = verbForm(verb.w, "cond") + " ombio"; notes.push("能…吗用 -ci ombio");
} else if (f.modal === "can") {
form = verbForm(verb.w, "conv") + " mutembi"; notes.push("会/能用 -me mutembi");
} else if (f.modal === "may") {
form = verbForm(verb.w, "cond") + (f.ma? " ombio": " ombi"); notes.push("可以/能用 -ci ombi");
} else if (f.modal === "should") {
form = verbForm(verb.w, "cond") + " acambi"; notes.push("应该用 -ci acambi");
} else if ((f.perfect || f.exp || f.already || f.prog) && f.neg) {
form = verbForm(verb.w, "negpast"); notes.push("没/不…了用否定过去式 -hakū/-hekū");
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
} else if (f.vol && subj.length && ["我", "我们", "咱们"].indexOf(subj[0].seg) < 0 &&
(f.ma || f.question)) {
/* -ki 是第一人称愿望形（bi seoleme tuwaki 我想看），问对方不能 si tuwaki；
问「你想…吗」用 -ci ombio（语料 jeci ombio/geneci ombio）·待核 */
form = verbForm(verb.w, "cond") + " ombio";
notes.push("问对方想…吗用 -ci ombio（-ki 是第一人称愿望形）·待核");
} else if (f.vol && subj.length && ["我", "我们", "咱们"].indexOf(subj[0].seg) < 0 && !f.neg) {
/* 第二/第三人称「想…」陈述用 -ki sembi（语料 kunduleki sembi）·待核 */
form = verbForm(verb.w, "vol") + " sembi";
notes.push("他/你想…用 -ki sembi（-ki 单用是第一人称）·待核");
} else if (f.likeNeg) {
form = verbForm(verb.w, "part") + " be cihalarakū";
} else if (f.neg && f.vol) {
form = verbForm(verb.w, "neg"); notes.push("否定用 -rakū；「不想」组合待核");
} else if (f.neg) {
form = verbForm(verb.w, "neg"); notes.push("否定用 -rakū");
} else if (f.vol || f.ba) {
form = verbForm(verb.w, "vol"); notes.push(f.ba? "吧用愿望形 -ki": "愿望形 -ki");
} else if (f.ma) {
form = verbForm(verb.w, "ques"); notes.push("吗用疑问形 -mbio");
} else if (kind === "main" && subj.length && subj[0].seg === "你" &&
(verb.w === "jimbi" || verb.w === "genembi") && !f.question &&
(time.length || postRest.length || place.length) && adv.indexOf("urunakū") < 0) {
/* 吩咐句祈使形：si gene（语料）；将来/吩咐不要过去式 jihe */
form = verb.w === "jimbi"? "ji": "gene"; notes.push("吩咐句用祈使形 ji/gene");
} else form = verb.w;
pushW(form);
if (items.some(function (it) { return !it.w && !it.ba;})) notes.push("有未知词（…）·待核");
return { words: words, verb: verb.w, notes: notes, question: f.question, items: items};
}
var ZH_ADJ = { "大": 1, "小": 1, "多": 1, "少": 1, "远": 1, "近": 1, "高": 1,
"低": 1, "长": 1, "短": 1, "好": 1, "坏": 1, "快": 1, "慢": 1, "早": 1,
"晚": 1, "冷": 1, "热": 1, "难": 1, "易": 1, "贵": 1, "便宜": 1, "强": 1,
"弱": 1, "美": 1, "美丽": 1, "漂亮": 1, "圆": 1, "亮": 1, "严谨": 1, "严": 1, "谨": 1, "忙": 1, "累": 1, "饿": 1, "渴": 1 };
/* 多分句：按逗号/分号/冒号拆开逐分句组装，非末分句动词用 -me 连接形。
《儿女英雄传》实测前整句当一个分句，末动词独占、其余动词全变连动、主宾错位。 */
function clauseDraft(text, kind) {
kind = kind || "main";
var t = String(text || "").trim();
if ((kind === "main" || kind === "conv") && /[，；：]/.test(t)) {
var parts = t.split(/[，；：]+/).filter(function (x) { return x.trim();});
if (parts.length > 1) {
var words = [], notes = ["多分句逐分句组装，非末分句用 -me"], verb = null, question = false;
parts.forEach(function (part, i) {
var last = i === parts.length - 1;
var prev = i > 0? parts[i - 1]: "";
if (/^因为/.test(prev)) part = part.replace(/^所以/, "");
if (/虽然/.test(prev)) part = part.replace(/^(但是|可是)/, "");
if (/不但/.test(prev)) part = part.replace(/^而且/, "");
var lk = last? kind: "conv";
if (last && /想/.test(parts[0]) && /^来/.test(part)) lk = "volmain";
var c = clauseDraft(part, lk);
words = words.concat(c.words); notes = notes.concat(c.notes);
if (c.verb) verb = c.verb;
if (c.question) question = true;
});
return { words: words, verb: verb, notes: notes, question: question, items: []};
}
}
if ((kind === "main" || kind === "conv") && /(被|比|让)/.test(t) && !/[，；：]/.test(t)) {
var a = analyzeChinese(t);
if (a && a.draft) {
return { words: a.draft.replace(/[.。?？]+$/, "").split(" ").filter(Boolean),
verb: "mbi", notes: [a.note], question: /[?？]$/.test(a.draft), items: []};
}
}
/* 分句连接词前缀 */
var m;
if ((m = t.match(/^因为(.+)$/))) return clauseDraft(m[1], "cause");
if ((m = t.match(/^(?:如果|若是|若|倘若|倘然|假如)(.+)$/))) {
var cc = clauseDraft(m[1], "cond"); cc.words = ["aika"].concat(cc.words); return cc;
}
if ((m = t.match(/^(?:只要|只有)(.+)$/))) {
var c2 = clauseDraft(m[1], "cond"); c2.words = ["damu"].concat(c2.words);
c2.notes.push("只要…用 damu+-ci·待核"); return c2;
}
if ((m = t.match(/^(?:无论|不管)(.+)$/))) {
var c3 = clauseDraft(m[1], "cond"); c3.words = ["yaya"].concat(c3.words);
c3.notes.push("无论…用 yaya+-ci·待核"); return c3;
}
if ((m = t.match(/^虽然(.+)$/))) return clauseDraft(m[1], "conc");
if ((m = t.match(/^不但(.+)$/))) {
var c4 = clauseDraft(m[1], kind === "main"? "conv": kind);
c4.words.push("geli"); c4.notes.push("不但…用 -me+geli·待核"); return c4;
}
if ((m = t.match(/^当(.+?)的时候$/))) return clauseDraft(m[1], "when");
if ((m = t.match(/^(.+?)的时候$/)) && kind !== "when") return clauseDraft(m[1], "when");
if ((m = t.match(/^(.+?)以后$/)) && kind !== "after") return clauseDraft(m[1], "after");
if ((m = t.match(/^(.+?)之后$/)) && kind !== "after") return clauseDraft(m[1], "after");
if ((m = t.match(/^(.+?)以前$/)) && kind !== "before") return clauseDraft(m[1], "before");
return buildClause(t, kind);
}
/* 输出前自检 validator（防线③）：拦动词不句末、be 重复/误加、
裸代词重复当动词、拼音残留、时间状语在动词后。能修的自动修+note。 */
var PINYIN_LEAK = { wei: 1, bao: 1, dang: 1, bing: 1, zheng: 1, guo: 1,
xiang: 1, nian: 1, yue: 1, tian: 1, ren: 1, xiao: 1, jia: 1, zhong: 1,
hua: 1, min: 1, jun: 1, shi: 1, zhang: 1, li: 1, wang: 1, liu: 1 };
var TIME_TOK = { cimari: 1, enenggi: 1, sikse: 1, erde: 1, yamji: 1,
juwari: 1, tuweri: 1, niyengniyeri: 1, bolori: 1, aniya: 1, biya: 1,
ishun: 1, duleke: 1, ninggun: 1 };
var INTRANS = { jimbi: 1, jihe: 1, genembi: 1, genehe: 1, tembi: 1, tehe: 1,
bederembi: 1, dosimbi: 1, tucimbi: 1, ilimbi: 1, guwendembi: 1, guwendehe: 1, neombi: 1, neohe: 1, wakajambi: 1, wakajaha: 1 };
function isVerbTok(t) {
return /mbi$|rakū$|hakū$|hekū$|hokū$/.test(t) ||
/^(jihe|genehe|jeke|oho|bihe|tehe|buhe|sehe|acaha|tuwaha|udaha)$/.test(t);
}
function validateDraft(words) {
var toks = [];
(words || []).forEach(function (w) {
String(w).split(" ").forEach(function (t) { if (t) toks.push(t); });
});
var notes = [], out = [], i, t;
/* 拼音残留：wei šo 类未译音节 -> …待核，不漏出 */
for (i = 0; i < toks.length; i++) {
t = toks[i];
if (PINYIN_LEAK[t]) {
if (out[out.length - 1] !== "…") out.push("…");
notes.push("自检：拼音残留「" + t + "」已标未知·待核");
while (i + 1 < toks.length && toks[i + 1].length <= 3 &&
!/mbi$/.test(toks[i + 1]) && ["be", "de", "ci", "i"].indexOf(toks[i + 1]) < 0 &&
!TIME_TOK[toks[i + 1]]) i++;
continue;
}
out.push(t);
}
toks = out; out = [];
/* be 重复/时长后 be/不及物前 be */
for (i = 0; i < toks.length; i++) {
t = toks[i];
if (t === "be" && (out[out.length - 1] === "be" ||
out[out.length - 1] === "inenggi" || INTRANS[toks[i + 1]] ||
["ishunde", "beye", "umesi", "jaci", "mudan", "adali", "ainci", "jalin", "teni", "uthai"].indexOf(out[out.length - 1]) >= 0)) {
notes.push("自检：误加/重复 be 已删"); continue;
}
out.push(t);
}
toks = out; out = [];
for (i = 0; i < toks.length; i++) {
if (toks[i] === "de" && out[out.length - 1] === "mudan") {
notes.push("自检：数量补语 mudan 后误加 de 已删"); continue;
}
out.push(toks[i]);
}
toks = out; out = [];
/* 裸代词重复当动词：bi … bi emu … 第二个 bi 删（存在句句末 bi 不动） */
for (i = 0; i < toks.length; i++) {
t = toks[i];
if (i > 0 && (t === "bi" || t === "si" || t === "i") && toks[0] === t &&
toks[i + 1] && /^(emu|juwe|ilan|udu)$/.test(toks[i + 1])) {
notes.push("自检：裸代词重复当动词已删"); continue;
}
if (i > 0 && t === toks[i - 1] && (t === "bi" || t === "si")) {
notes.push("自检：代词重复已删"); continue;
}
out.push(t);
}
toks = out; out = [];
/* 拆字残留 niyalma bi 句中插入（夫人拆夫+人+bi）：删，句末存在 bi 不动 */
for (i = 0; i < toks.length; i++) {
if (toks[i] === "niyalma" && toks[i + 1] === "bi" && i + 2 < toks.length) {
notes.push("自检：拆字残留 niyalma bi 已删"); i++; continue;
}
out.push(toks[i]);
}
toks = out;
/* 时间状语在动词后：移到句首 */
var vi2 = -1;
toks.forEach(function (x, idx) { if (isVerbTok(x)) vi2 = idx; });
if (vi2 >= 0 && vi2 < toks.length - 1) {
var tailTime = toks.slice(vi2 + 1).filter(function (x) { return TIME_TOK[x]; });
if (tailTime.length) {
toks = tailTime.concat(toks.filter(function (x, idx) {
return !(idx > vi2 && TIME_TOK[x]);
}));
notes.push("自检：时间状语已提前到句首");
vi2 = -1;
toks.forEach(function (x, idx) { if (isVerbTok(x)) vi2 = idx; });
}
}
if (vi2 >= 0 && vi2 < toks.length - 1 &&
["sembi", "seme", "manggi", "onggolo", "ocibe", "bicibe", "jakade", "ofi", "de", "bi", "akū"].indexOf(toks[toks.length - 1]) < 0 &&
!isVerbTok(toks[toks.length - 1]))
notes.push("自检：动词不在句末·待核");
return { words: toks, notes: notes };
}

/* B级辅助：汉语数词（钟点/日期，1-31）与分句主语切分 */
var ZH_NUMVAL = { "一": 1, "二": 2, "两": 2, "三": 3, "四": 4, "五": 5, "六": 6,
"七": 7, "八": 8, "九": 9, "十": 10 };
function zhNumVal(t) {
t = String(t || "");
if (/^\d+$/.test(t)) return Number(t);
if (ZH_NUMVAL[t]) return ZH_NUMVAL[t];
var m = t.match(/^十([一二三四五六七八九])$/);
if (m) return 10 + ZH_NUMVAL[m[1]];
m = t.match(/^([二三])十([一二三四五六七八九])?$/);
if (m) return ZH_NUMVAL[m[1]] * 10 + (m[2]? ZH_NUMVAL[m[2]]: 0);
return null;
}
var NUM_WORD = ["", "emu", "juwe", "ilan", "duin", "sunja", "ninggun", "nadan",
"jakūn", "uyun", "juwan", "juwan emu", "juwan juwe", "juwan ilan", "juwan duin",
"tofohon", "juwan ninggun", "juwan nadan", "juwan jakūn", "juwan uyun",
"orin", "orin emu", "orin juwe", "orin ilan", "orin duin", "orin sunja",
"orin ninggun", "orin nadan", "orin jakūn", "orin uyun", "gūsin", "gūsin emu"];
function numWord(t) { var n = zhNumVal(t); return n && NUM_WORD[n]? NUM_WORD[n]: null; }
/* 「他一来我…」从句尾的代词是主句主语，切出来 */
function splitTailSubject(t) {
var m = String(t).match(/^(.+?)(我|你|他|她|我们|你们|他们|她们)$/);
if (m && m[1].length >= 1 && !/^(我|你|他|她)$/.test(m[1])) return { head: m[1], subj: m[2] };
return { head: t, subj: "" };
}
function purposeWords(t) {
var c = clauseDraft(t, "purpose");
if (c.verb) return c;
var w = c.words.slice();
if (w.length === 1 && ZH_POSS[t]) w = [ZH_POSS[t]];
else if (w.length) w.push("i");
w.push("jalin");
return { words: w, notes: ["为了+名词用 X i jalin（sini jalin/erei jalin）"] };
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
var vd = validateDraft(words);
words = vd.words;
var ns = ["已按满语语序：从句在前、动词句末"].concat(extraNotes || [], vd.notes);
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
/* ===== B级句型 T21-T30（清单36-45）：含逗号的先于多分句拆分 ===== */
/* T30 钟点/日期 */
m = body.match(/^现在几点(了)?$/);
if (m) return finish(["te", "udu", "erin", "oho"], ["几点用 udu erin oho（erin oho 到时候了）·待核"]);
m = body.match(/^现在([一二两三四五六七八九十]+|\d+)点(半)?$/);
if (m && numWord(m[1])) return finish(["te", numWord(m[1]), "erin"].concat(m[2]? ["hontoho"]: []),
["钟点用数词+erin（ilan erin 三时）·待核现代钟点义"]);
m = body.match(/^今天是?([一二两三四五六七八九十]+|\d+)月([一二两三四五六七八九十]+|\d+)[日号]$/);
if (m && numWord(m[1]) && numWord(m[2])) return finish(["enenggi", numWord(m[1]), "biyai", numWord(m[2]), "inenggi"],
["日期用 X biyai Y inenggi（duin biyai nadan inenggi）"]);
m = body.match(/^([一二两三四五六七八九十]+|\d+)月([一二两三四五六七八九十]+|\d+)[日号][，,]?(我|你|他|她|我们|你们|他们|她们)(.+)$/);
if (m && numWord(m[1]) && numWord(m[2])) {
var dateMain = clauseDraft(m[3] + m[4], "main");
return finish([numWord(m[1]), "biyai", numWord(m[2]), "inenggi", "de"].concat(dateMain.words),
["日期作状语 X biyai Y inenggi de·待核"].concat(dateMain.notes));
}
m = body.match(/^(我|你|他|她|我们|你们|他们|她们)([一二两三四五六七八九十]+|\d+)点(半)?(.+)$/);
if (m && numWord(m[2])) {
var clockMain = clauseDraft(m[1] + m[4], "main");
return finish([numWord(m[2]), "erin"].concat(m[3]? ["hontoho"]: [], ["de"], clockMain.words),
["钟点作状语数词+erin de（erin de）·待核"].concat(clockMain.notes));
}
/* T24 一…就：-fi uthai */
m = body.match(/^(.+?)一(.+?)[，,]?就(.+)$/);
if (m && !/^[边起次个名位些阵下]$/.test(m[2].charAt(0)) && !/一边|一起|一次/.test(body)) {
var yjSplit = splitTailSubject(m[2].replace(/[，,]$/, ""));
var yjSub = clauseDraft(m[1] + yjSplit.head, "seq");
var yjMainText = (yjSplit.subj || "") + m[3];
var yjMain = clauseDraft(yjMainText, "main");
if (yjSub.verb && yjMain.verb) {
var yjWords = yjSub.words.concat(["uthai"], yjMain.words);
return finish(yjWords, ["一…就用 -fi uthai（jefi uthai johombi）"].concat(yjSub.notes, yjMain.notes));
}
}
/* T25 只有…才：damu+-ci … teni */
m = body.match(/^只有(.+?)[，,]?才(.+)$/);
if (m) {
var ocSplit = splitTailSubject(m[1].replace(/[，,]$/, ""));
var ocSub = clauseDraft(ocSplit.head, "cond");
var ocMain = clauseDraft((ocSplit.subj || "") + "才" + m[2], "main");
return finish(["damu"].concat(ocSub.words, ocMain.words),
["只有…才用 damu+-ci…teni（gidaci teni ombi）·待核组合"].concat(ocSub.notes, ocMain.notes));
}
/* T29 目的为了：分词形+jalin */
m = body.match(/^为了(.+?)[，,](.+)$/);
if (m) {
var pp1 = purposeWords(m[1]), ppMain1 = clauseDraft(m[2], "main");
return finish(pp1.words.concat(ppMain1.words),
["为了…用分词形+jalin（simnere jalin）"].concat(pp1.notes, ppMain1.notes));
}
m = body.match(/^为了(.{2,}?)(我|你|他|她|我们|你们|他们|她们)(每天|明天|今天)?(来|去|看|学|吃|喝|读|写|回)(.*)$/);
if (m) {
var pp0 = purposeWords(m[1]);
var ppMain0 = clauseDraft(m[2] + (m[3] || "") + m[4] + m[5], "main");
return finish(pp0.words.concat(ppMain0.words),
["为了…用分词形+jalin（simnere jalin）"].concat(pp0.notes, ppMain0.notes));
}
m = body.match(/^(.+?)为了(.+?)(每天|明天|今天)?(来|去|看|学|吃|喝|读|写|回)(.*)$/);
if (m) {
var pp2 = purposeWords(m[2]);
var ppMain2 = clauseDraft(m[1] + (m[3] || "") + m[4] + m[5], "main");
return finish(pp2.words.concat(ppMain2.words),
["为了…用分词形+jalin（simnere jalin）"].concat(pp2.notes, ppMain2.notes));
}
/* 多分句先拆分，避免的时候/以前/比/被/让跨逗号误触发（实测高频错） */
if (/[，；：]/.test(body)) {
var mc0 = clauseDraft(body, "main");
return finish(mc0.words, mc0.notes);
}
/* 情感谓语+否定从句：我很高兴至今没有遇到坏人。否定辖域在从句动词，
不挂 urgunjembi；从句在前+ofi（因为）+jaci urgunjembi·待核。 */
m = body.match(/^(我|你|他|她|我们|你们|他们|她们)(很|非常|真)?(高兴|开心|快乐)(至今为止|至今|到现在)?(没有|没|不曾)(.+)$/);
if (m) {
var emoSub = clauseDraft((m[4]? "至今": "") + "没有" + m[6], "main");
var emoSubj = ZH_LEX[m[1]] || "bi";
return finish([emoSubj].concat(emoSub.words, ["ofi", "jaci", "urgunjembi"]),
["很高兴+否定从句：否定挂从句动词，ofi+jaci urgunjembi·待核"].concat(emoSub.notes));
}
/* 从X开始：我从今天开始每天学习… -> enenggi ci deribume …（待核） */
m = body.match(/^(我|你|他|她|我们|你们|他们|她们)?从(今天|明天|现在|今年|明年)开始(.+)$/);
if (m) {
var startRest = clauseDraft((m[1] || "") + m[3], "main");
var startTime = ZH_LEX[m[2]] || m[2];
return finish([startTime, "ci", "deribume"].concat(startRest.words),
["从X开始用 X ci deribume·待核"].concat(startRest.notes));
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
/* 「V了…后（再）…」：过去式+manggi（jeke manggi，语料），不用 -me…amala be；
「再」在此用 teni（才/再），不用 geli（又/还）；吩咐句主句祈使形 ji/gene，
不用过去式 jihe。以后/然后/后天不走此路。 */
m = body.match(/^(.+?)后(再)?(.+)$/);
if (m && !/以$/.test(m[1]) && m[1] !== "然" && !/^天/.test(m[3]) &&
(/了/.test(m[1]) || m[1].length >= 3)) {
var subA = clauseDraft(m[1].replace(/了$/, ""), "after");
var mainA = clauseDraft(m[3], "main");
var mw = mainA.words.slice();
if (/你/.test(m[1]) && mw.length &&
(mw[mw.length - 1] === "jimbi" || mw[mw.length - 1] === "genembi"))
mw[mw.length - 1] = mw[mw.length - 1] === "jimbi"? "ji": "gene";
if (m[2] && mw.length) mw.splice(mw.length - 1, 0, "teni");
return finish(subA.words.concat(mw),
["…后用过去式+manggi" + (m[2]? "；再用 teni": "")].concat(subA.notes, mainA.notes));
}
for (var pi2 = 0; pi2 < patterns.length; pi2++) {
var p = patterns[pi2];
m = body.match(p.re);
if (m) {
var sub, main, ws;
if (p.subjPrefix) {
var pre = clauseDraft(m[1], "main");
/* 一边前缀「我和夫人在家」是地点状语不是存在谓语，句末 bi 删 */
if (pre.verb === "bimbi" && pre.words[pre.words.length - 1] === "bi") pre.words.pop();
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
/* T22 等比：A和B一样+形容词 -> A B i adali 形容词 */
m = body.match(/^(.+?)(?:和|跟|与)(.+?)一样(高|大|小|好|多|少|远|近|快|慢|冷|热|忙)?$/);
if (m) {
var eqA = clauseDraft(m[1], "main");
var eqBText = m[2], eqBWords;
if (ZH_POSS[eqBText]) eqBWords = [ZH_POSS[eqBText]];
else eqBWords = clauseDraft(eqBText, "main").words.concat(["i"]);
var eqWords = eqA.words.concat(eqBWords, ["adali"]);
if (m[3]) eqWords.push(ZH_LEX[m[3]] || m[3]);
return finish(eqWords, ["等比用 B i adali+形容词（ajige jui i adali、abkai adali amba）·待核组合"]);
}
/* T23 否定比较：A没有/不如B+形容词 -> A B ci 形容词 akū */
m = body.match(/^(.+?)(?:没有|没|不如)(.+?)(高|大|小|好|多|少|远|近|快|慢|冷|热|忙)$/);
if (m && m[2].length <= 6) {
var ncA = clauseDraft(m[1], "main"), ncB = clauseDraft(m[2], "main");
return finish(ncA.words.concat(ncB.words, ["ci", ZH_LEX[m[3]] || m[3], "akū"]),
["否定比较用 B ci 形容词 akū（boo ci goro akū）·待核，相等义涵盖"].concat(ncA.notes, ncB.notes));
}
/* T28 结果/可能补语 */
m = body.match(/^(.+?)(看|听)(得|不)(懂|见)(.+)$/);
if (m && !ZH_ACC[m[5]]) {
var rcSubj = clauseDraft(m[1], "main"), rcObj = clauseDraft(m[5], "main");
var rcVerb = m[2] === "看" && m[4] === "见"? (m[3] === "得"? "sabumbi": "saburakū"):
m[4] === "懂"? (m[3] === "得"? "ulhimbi": "ulhirakū"):
(m[3] === "得"? "donjimbi": "donjirakū");
return finish(rcSubj.words.concat(rcObj.words, ["be", rcVerb]),
["可能补语：懂 ulhimbi/ulhirakū（gisun be ulhirakū）、看得见 sabumbi、听得见 donjimbi·待核"]);
}
m = body.match(/^(.+?)(看|听)懂了?(.+)?$/);
if (m && m[1].length <= 4) {
var rc2Subj = clauseDraft(m[1], "main");
var rc2Words = rc2Subj.words.slice();
if (m[3]) rc2Words = rc2Words.concat(clauseDraft(m[3], "main").words, ["be"]);
rc2Words.push("ulhihe");
return finish(rc2Words, ["结果补语看/听懂用 ulhihe·待核"]);
}
m = body.match(/^(.+?)(吃|写|读|做|学|买|走|说)(得|不)(完|到|住|开|动|成|了)(.*)$/);
if (m) {
var rc3VerbMap = { "吃": "jembi", "写": "arambi", "读": "hūlambi", "做": "arambi",
"学": "tacimbi", "买": "udambi", "走": "yabumbi", "说": "gisurembi" };
var rc3Subj = clauseDraft(m[1], "main");
var rc3Words = rc3Subj.words.slice();
if (m[5]) rc3Words = rc3Words.concat(clauseDraft(m[5], "main").words, ["be"]);
rc3Words.push(verbForm(rc3VerbMap[m[2]], "conv"), m[3] === "得"? "mutembi": "muterakū");
return finish(rc3Words, ["可能补语 V得/V不+补语用 -me mutembi/muterakū（arame mutembi、omime muterakū）·待核"]);
}
/* T26 是…的强调：是/的 drop，过去式+话题前置·待核 */
m = body.match(/^(.+?)是(.+?)的$/);
if (m && !/^(我|你|他|她)$/.test(m[2])) {
var sdTopic, sdRest;
if (ZH_PRON[m[1]] && /^(今天|昨天|明天|早上|晚上|今年|去年)/.test(m[2])) {
sdRest = clauseDraft(m[1] + m[2] + "了", "main");
return finish(sdRest.words, ["是…的：是/的不出词，时间提前+过去式，强调靠语序·待核"].concat(sdRest.notes));
}
if (/^(我|你|他|她|我们|你们|他们|她们|妈妈|爸爸|老师|朋友|哥哥|姐姐|弟弟|妹妹)/.test(m[2])) {
sdTopic = clauseDraft(m[1], "main");
sdRest = clauseDraft(m[2] + "了", "main");
if (sdRest.words.length === 3 && sdRest.words[1] === "be") sdRest.words.splice(1, 1);
return finish(sdTopic.words.concat(sdRest.words),
["是…的：话题前置+过去式（udaha bithe），是/的不出词·待核"].concat(sdRest.notes));
}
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
var adjAt = -1;
bSegs.forEach(function (x, i) { if (adjAt < 0 && i > 0 && ZH_ADJ[x.seg]) adjAt = i;});
if (adjAt < 0) adjAt = bSegs.length - 1;
var adjSeg = bSegs[adjAt];
var bText = bSegs.slice(0, adjAt).map(function (x) { return x.seg;}).join("");
var degText = bSegs.slice(adjAt + 1).map(function (x) { return x.seg;}).join("");
var aC = clauseDraft(m[1], "main"), bC = clauseDraft(bText, "main");
var adjW = ZH_LEX[adjSeg.seg] || (adjSeg.hits[0]? adjSeg.hits[0].w: "…");
var degW = degText? clauseDraft(degText, "main").words: [];
return finish(aC.words.concat(bC.words, ["ci", adjW], degW),
["比较句用 ci（ere aniya ci amba）"].concat(aC.notes, bC.notes));
}
}
/* T27 兼语使役叫/让：A 叫/让 B + 动词 -> A B(宾格) … 使役 -bu-
（tacibumbi/tuwabumbi/omibumbi/dosimbumbi/jibumbi/benebuhe） */
m = body.match(/^(.+?)(?:叫|让)(.+)$/);
if (m && !/^醒/.test(m[2])) {
var restSegs = mergeSegs(chineseSegments(m[2]) || []);
if (restSegs.length >= 2) {
var causeeSeg = restSegs[0].seg;
var causeeWords = ZH_ACC[causeeSeg]? [ZH_ACC[causeeSeg]]:
(ZH_LEX[causeeSeg] && !/mbi$/.test(ZH_LEX[causeeSeg])? [ZH_LEX[causeeSeg], "be"]: null);
if (causeeWords) {
var aSubj = clauseDraft(m[1], "main");
var vText = restSegs.slice(1).map(function (x) { return x.seg;}).join("");
var vC = clauseDraft(vText, "main");
var vw = vC.words.slice();
if (vC.verb && vw.length) {
vw[vw.length - 1] = verbForm(vC.verb, "caus");
return finish(aSubj.words.concat(causeeWords, vw),
["兼语叫/让用使役 -bu-（tacibumbi/dosimbumbi）·待核"].concat(vC.notes));
}
}
}
}
/* 请+祈使（清单26）：请不出词，动词祈使词干句末 */
m = body.match(/^请(你|你们)?(.+)$/);
if (m && !/^(客|假|教)/.test(m[2])) {
var impC = clauseDraft((m[1] || "") + m[2], "main");
var impW = impC.words.slice();
if (impC.verb && impW.length) {
impW[impW.length - 1] = verbForm(impC.verb, "imp");
var biAt = impW.indexOf("bi"), beAt2 = impW.indexOf("be");
if (biAt >= 0 && beAt2 > biAt) {
impW.splice(beAt2, 1); impW.splice(biAt, 1);
impW.splice(biAt === 0? 0: biAt, 0, "mimbe");
}
return finish(impW,
["请+祈使：请不出词，动词祈使词干句末（te/omi/aliya），礼貌式·待核"].concat(impC.notes));
}
}
/* 选择问（清单35）：A还是B -> eici A-mbio eici B-mbio·待核 */
m = question && body.match(/^(.+?)还是(.+)$/);
if (m) {
var altL = clauseDraft(m[1], "main");
var subjM = m[1].match(/^(我|你|他|她|我们|你们|他们|她们)/);
var altR = clauseDraft((subjM && !/^(我|你|他|她|我们|你们|他们|她们)/.test(m[2])? subjM[1]: "") + m[2], "main");
var altLW = altL.words.slice(), altRW = altR.words.slice();
if (altL.verb && altLW.length) altLW[altLW.length - 1] = verbForm(altL.verb, "ques");
if (altR.verb && altRW.length) {
altRW[altRW.length - 1] = verbForm(altR.verb, "ques");
if (subjM) { var altSubjAt = altRW.indexOf(ZH_LEX[subjM[1]]);
if (altSubjAt >= 0 && altSubjAt <= 1) altRW.splice(altSubjAt, 1); }
}
return finish(["eici"].concat(altLW, ["eici"], altRW),
["选择问用 eici…eici（要么…要么…语料），疑问形·待核"].concat(altL.notes, altR.notes));
}
/* 正反问（清单34）：V不V=-mbio akūn·待核，V没V=过去式 akūn */
m = body.match(/^(.+?)(学习|去|来|吃|喝|看|读|写|说|买|学|听|见|回)没\2(.*)$/);
if (m) {
var pfC = clauseDraft(m[1] + m[2] + m[3], "main");
var pfW = pfC.words.slice();
if (pfC.verb && pfW.length) pfW[pfW.length - 1] = verbForm(pfC.verb, "past");
return finish(pfW.concat(["akūn"]),
["正反问 V没V 用过去式+akūn（budalaha akūn）"].concat(pfC.notes));
}
m = body.match(/^(.+?)(学习|去|来|吃|喝|看|读|写|说|买|学|听|见|回)不\2(.*)$/);
if (m) {
var pnC = clauseDraft(m[1] + m[2] + m[3], "main");
var pnW = pnC.words.slice();
if (pnC.verb && pnW.length) pnW[pnW.length - 1] = verbForm(pnC.verb, "ques");
return finish(pnW.concat(["akūn"]),
["正反问 V不V 用 -mbio akūn（nakabumbio akūn 语料）·待核"].concat(pnC.notes));
}
/* 感叹句模板（清单25）：(时间)+名词+真/很/非常/太+形容词(啊)
-> 时间 名词 umesi/jaci 形容词，形容词句末作谓语 */
m = body.match(/^(今晚|今天晚上|今天|明天|昨天|今年|现在)?(.+?)(真|很|非常|太)(美|美丽|漂亮|好|圆|大|小|高|亮|冷|热|远|近)(啊|呀|哇)?$/);
if (m) {
var exTime = { "今晚": "enenggi yamji", "今天晚上": "enenggi yamji",
"今天": "enenggi", "明天": "cimari", "昨天": "sikse",
"今年": "ere aniya", "现在": "te" };
var exNoun = m[2] === "天气"? "abka": ZH_LEX[m[2]]; /* enenggi abka sain */
if (!exNoun) {
var exSegs = mergeSegs(chineseSegments(m[2]) || []);
if (exSegs.length === 1 && exSegs[0].hits[0]) exNoun = exSegs[0].hits[0].w;
}
var exAdj = ZH_LEX[m[4]];
if (exNoun && exAdj && !/mbi$/.test(exNoun)) {
var exDeg = (m[3] === "非常" || m[3] === "太")? "jaci": "umesi";
var exWords = [];
if (m[1]) exWords.push(exTime[m[1]]);
exWords.push(exNoun, exDeg, exAdj);
return finish(exWords,
["感叹句：时间+名词+umesi+形容词句末谓语（景色 tuwabun、美 hocikon）·待核"]);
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
fullGloss: fullGloss, itemFullGloss: itemFullGloss, validateDraft: validateDraft};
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
