/* 满语发音栏（主页，点开才生成）：元音·辅音·十二字头 + 发音部位图 + u/ū + 各家说法。
 * 规则：不拿汉语拼音或日语假名比；每个音给 穆麟德转写、满文、IPA、发音器官描写；音频是辅助。
 * 紫色＝机器合成（满语专用音位映射 + 波兰语男声 pl_PL-mc_speech-medium，CC0，非母语）。本栏不放锡伯语录音（2026.12.06-16 起）；r 为齿龈颤音（-17 起）。 */
(function (g) {
  "use strict";
  var Z = "\u200d";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sc(k) { return g.Manchu ? g.Manchu.toManchu(k) : ""; }
  function pm(k, cls) { return '<span class="pm' + (cls ? " " + cls : "") + '" lang="mnc">' + sc(k) + "</span>"; }
  function forms(k) { var c = sc(k); function f(t, st) { return '<span class="pfc"><span class="pm" lang="mnc">' + st + '</span><span class="pfl">' + t + "</span></span>"; } return '<span class="pf">' + f("词首", c + Z) + f("词中", Z + c + Z) + f("词尾", Z + c) + "</span>"; }
  function chip(s, label, compact) {   // 紫色：机器合成的音节或词，男声 ♂（A）和女声 ♀（D）各一个按钮（男声没过检查的只有女声）
    if (!g.MTts || !g.MTts.ok(s, "y")) return "";
    var h = "";
    g.MTts.VOICES.forEach(function (v) {
      if (!g.MTts.has(s, "y", v)) return;
      var ico = g.MTts.VICO[v], vl = g.MTts.VLBL[v];
      h += '<button class="abtn tbtn pchip" data-tts="' + esc(s) + '" data-k="y" data-v="' + v + '" data-ico="' + ico + '" data-lbl="' + esc(label || s) + '"' + (compact ? ' data-compact="1"' : "") + ' aria-label="机器合成' + vl + ' ' + esc(s) + '（满语专用映射，非母语）" aria-pressed="false">' + ico + (compact ? "" : " " + esc(label || s)) + "</button>";
    });
    return h;
  }
  var HC = { m: "阳性", f: "阴性", n: "中性" };
  /* ---------- 内容 ---------- */
  var VOW = [
    ["a", "ɑ", "m", "低后元音：口大张，舌位最低、偏后，舌面后部略抬；双唇不圆。", ["a"]],
    ["e", "ə~ɤ", "f", "中元音：口半开，舌位居中偏后（舌面中后部），双唇不圆；末音节的 e 各家说读得短而弱（见下）。", ["e"]],
    ["i", "i", "n", "高前元音：舌面前部高抬向硬腭，舌尖抵下齿，双唇展平。", ["i"]],
    ["o", "ɔ", "m", "半低后圆唇元音：舌位中低、偏后，双唇收圆。", ["o"]],
    ["u", "u", "n", "高后圆唇元音：舌面后部高抬靠近软腭，双唇收圆并略前突。", ["u"]],
    ["ū", "ʊ", "m", "短促的后元音：舌位靠后（喉部），圆唇较弱（比 u 松）；音质介于 o 与 u 之间。<b>本工具采用的标准读法</b>（见下「u 与 ū」）。", ["ū"]]
  ];
  var CONS = {
    bil: { t: "双唇音（b p m）", d: "bil", c: [
      ["b", "p", "双唇不送气清塞音：双唇闭合后放开，声带不振动，几乎不带气流。", ["ba", "be", "bi"]],
      ["p", "pʰ", "双唇送气清塞音：同 b，放开后有一股明显的气流。", ["pa", "pe", "pi"]],
      ["m", "m", "双唇鼻音：双唇闭合，软腭下垂，气流从鼻腔出，声带振动。", ["ma", "me", "mi"]]] },
    lab: { t: "唇齿音（f w）", d: "lab", c: [
      ["f", "f", "唇齿清擦音：上齿轻触下唇，气流从缝隙挤出，声带不振动。", ["fa", "fe", "fi"]],
      ["w", "w", "唇—软腭近音（半元音）：双唇收圆，舌面后部向软腭抬起，气流不受阻，声带振动。", ["wa", "we"]]] },
    alv: { t: "齿龈音（d t n l s r）", d: "alv", c: [
      ["d", "t", "齿龈不送气清塞音：舌尖抵上齿龈，放开，声带不振动，几乎不带气流。", ["da", "de", "di"]],
      ["t", "tʰ", "齿龈送气清塞音：同 d，放开后有明显气流。", ["ta", "te", "ti"]],
      ["n", "n", "齿龈鼻音：舌尖抵上齿龈，软腭下垂，气流从鼻腔出；i 前读成舌面前鼻音 [ɲ]（Möllendorff、Harlez、Adam 都提到）。", ["na", "ne", "ni"]],
      ["l", "l", "齿龈边音：舌尖抵上齿龈，气流从舌头两侧流出，声带振动。", ["la", "le", "li"]],
      ["s", "s", "齿龈清擦音：舌尖或舌叶靠近上齿龈，气流从窄缝挤出；i 前向舌面方向偏移，读 [ɕ]（Möllendorff、Gabelentz 提到 s 在 i 前变音）。", ["sa", "se", "si"]],
      ["r", "r", "齿龈颤音：舌尖抬向上齿龈，气流冲过使舌尖快速颤动（传统描写：Wylie 书中说「舌的颤动」），约 25–35 次／秒，一次发音里有几下轻拍。不出现在词首。", ["ra", "re", "ri", "ro", "ru"]]] },
    pal: { t: "后齿龈／舌面音（j c š y）", d: "pal", c: [
      ["j", "tʃ", "后齿龈不送气清塞擦音：舌叶抵齿龈后部，先堵后擦，不带气流；i 前舌面更前，约 [tɕ]。", ["ja", "je", "ji"]],
      ["c", "tʃʰ", "后齿龈送气清塞擦音：同 j，但擦音段带明显气流；i 前约 [tɕʰ]。", ["ca", "ce", "ci"]],
      ["š", "ʃ", "后齿龈清擦音：舌叶抬向齿龈后部，双唇略圆，气流挤出；i 前约 [ɕ]。", ["ša", "še", "ši"]],
      ["y", "j", "硬腭近音（半元音）：舌面前部抬向硬腭，气流不受阻，声带振动。", ["ya", "ye", "yo"]]] }
  };
  var KGH = [
    ["k", "kʰ ~ qʰ", "送气清塞音。e i u 前：舌面后部抵软腭，[kʰ]；a o ū 前：舌根更靠后抵小舌，[qʰ]。"],
    ["g", "k ~ q", "不送气清塞音（各家都说不是真正的浊音）。e i u 前 [k]；a o ū 前 [q]。"],
    ["h", "x ~ χ", "清擦音。e i u 前：舌面后部靠近软腭，气流摩擦 [x]；a o ū 前：舌根靠近小舌，[χ]（更深、更粗）。"]
  ];
  var SPECIAL = [
    ["k'", "kʰ", "汉语借词用：a o 前也读舌面后（软腭）送气音，不后移到小舌（Wikipedia；待核）。", ["k'a", "k'o"]],
    ["g'", "k", "汉语借词用：a o 前的软腭不送气音。", ["g'a", "g'o"]],
    ["h'", "x", "汉语借词用：a o 前的软腭擦音。", ["h'a", "h'o"]],
    ["ž", "ʐ", "卷舌浊擦音（汉语借词）：舌尖微卷向硬腭前部，气流挤出，声带振动。", ["ža", "že", "ži"]],
    ["dz", "ts", "齿龈不送气清塞擦音（汉语借词）：舌尖抵齿龈，先堵后擦。", ["dza", "dze", "dzi"]],
    ["ts'", "tsʰ", "齿龈送气清塞擦音（汉语借词）。", ["ts'a", "ts'e"]],
    ["sy", "sɨ", "s＋舌尖元音 ɨ（汉语借词）：舌位高而居中，双唇不圆。", ["sy"]],
    ["c'y", "tʂʰɨ", "卷舌送气塞擦音＋ɨ（汉语借词）。", ["c'y"]],
    ["jy", "tʂɨ", "卷舌不送气塞擦音＋ɨ（汉语借词）。", ["jy"]],
    ["ts", "tsɨ", "齿龈塞擦音＋ɨ（汉语借词；Wikipedia 的音节表里以 ts 出现）。", ["ts"]]
  ];
  var FIN = [
    ["-n", "n", "舌尖抵上齿龈，气流从鼻腔出（Adam：不是鼻化元音）。", ["an"]],
    ["-ng", "ŋ", "舌根抵软腭，气流从鼻腔出；只在词中、词尾（Adam §6）。", ["ang"]],
    ["-k", "k ~ q", "舌根抵软腭（阳性词里抵小舌），除阻不送气。", ["ak"]],
    ["-b", "p", "双唇闭合。", ["ab"]],
    ["-s", "s", "舌尖近齿龈的擦音。", ["as"]],
    ["-t", "t", "舌尖抵上齿龈的塞音。", ["at"]],
    ["-l", "l", "舌尖抵上齿龈，气流从舌两侧出（Wylie：「舌尖抬向上腭、不放下」）。", ["al"]],
    ["-m", "m", "双唇闭合，鼻音。", ["am"]],
    ["-r", "r", "舌尖颤动。", ["ar"]]
  ];
  var SRC = [
    ["Möllendorff 1892", "A Manchu Grammar, with analysed texts（Shanghai），§1–2，pp.1–2", "https://archive.org/details/cu31924023341112"],
    ["Harlez 1884", "Manuel de la langue mandchoue，Ch. I–III §1–14，pp.13–16", "https://archive.org/details/manueldelalangu00harlgoog"],
    ["Adam 1873", "Grammaire de la langue mandchou，Livre I §1–13，pp.11–13", "https://archive.org/details/bub_gb_7nUuAAAAYAAJ"],
    ["Gabelentz 1832", "Élémens de la grammaire mandchoue，§17–19，pp.16–19", "https://archive.org/details/lmensdelagrammai00gabe"],
    ["Fraser 1924", "Tanggu Meyen，Introduction，p.v", ""],
    ["Wylie 1855", "Translation of the Ts'ing wan k'e mung（清文启蒙），Book I，pp.3、15–24", "https://archive.org/details/translationoftsi00chng"],
    ["Verbiest 1696", "Elementa linguae tartaricae（载 Thévenot, Relations de divers voyages curieux），Caput IV §39，p.12（-mbi 读 -mi；转译·待核）", "https://archive.org/details/relationsdediver02th"],
    ["Langlès 1807", "Alphabet mantchou（第 3 版），pp.164–165（转译·待核）", "https://archive.org/details/bub_gb_AUpTAAAAcAAJ"],
    ["Tawney 2007", "Reading Jakdan’s Poetry（哈佛 A.M. 论文），p.57（转述早期文献；转译·待核）", ""],
    ["Kubo, Kogura & Zhuang 2011", "Basic Sibe，p.38（ILCAA；口语形 -m）", ""],
    ["Kim et al. 2008", "Materials of Spoken Manchu（三家子），pp.39–41", ""],
    ["Norman 2013", "A Guide to Manchu Pronunciation，p.xxiv（朗读式 arambi [arambi]）", ""],
    ["Zakharov 1875", "Полный маньчжурско-русский словарь，序 §7–8，pp.15–18（只谈字形）", "https://archive.org/details/polnyimanchzhurs00zakh"]
  ];
  var ANALYSIS = [
    ["ū 与 u", [
      ["Möllendorff p.1", "「a, i, o, u, ū 如德语。」「至于长短元音，只有 u 有两个单独的字符。」另列 8 个实际元音（a ä o ö y i u ü），说文字没有表示 ö ü y。"],
      ["Harlez p.13 §2、p.15 §7", "ô 归「强元音」（a、o、ô）；「ô 如德语 Sohn 里的 o」（长而闭的 o）；u 如法语 ou。"],
      ["Adam p.11 §1–2", "「ô 有拉长了的 o 的音」；a o ô 强，e 弱，i u 中性；u 读 ou。"],
      ["Gabelentz pp.16–17 §17–18", "a、o、ô 为「硬」元音，e、i、ou 为「软」元音；§18 又说 i 和 ô 是「中间」元音——与上一句不一致（待核）。"],
      ["Wylie p.3", "元音表只列 a e i o u 五个，没有 ū。"],
      ["Zakharov §7–8", "列 6 个元音字母，只讲字形（点的位置），没有发音描写（OCR 辨认待核）。"],
      ["Fraser p.v", "「元音按意大利语读」；没有单独谈 ū。"]]],
    ["e", [
      ["Möllendorff p.1", "「e = ä, ö」，并举通古斯语对应（ejen ~ äjän，edun ~ odyn，OCR 辨认待核）。"],
      ["Harlez p.15 §7", "词首、词中 e 是开口的；末音节的 e（e、en）「是弱元音，一个很弱很短的 o」。"],
      ["Adam p.11 §1", "e 相当于开口的 è；个别以 -n 收尾的词的末音节里 e 不发音。"],
      ["Gabelentz p.18 §19", "末尾 e 的读法「像一个短 o」。"],
      ["分歧", "词中 e：开口的 [ɛ] 类（Harlez、Adam）对 ä/ö（Möllendorff）；末音节 e：弱而短（Harlez、Gabelentz 一致）。现代记音 [ə~ɤ]（Wikipedia）介于其间，待核。"]]],
    ["o", [
      ["Wylie p.3", "多音节词里的 o 读如 for 里的 o（开），单独成音节的 o 读如 go 里的 o（闭）。"],
      ["Harlez p.15 §7", "o 如法语、德语（spot）的 o。"],
      ["Fraser p.v", "oo 读长音，如 oölite 里的 oo。"]]],
    ["k g h（舌根 vs 小舌）", [
      ["Möllendorff p.1", "k g h t d 各有两种字形：一种在 a o ū 前、一种在 e i u 前；「h 在 a o u ū 前是喉音，如苏格兰语或德语的 ch」。"],
      ["Harlez p.15 §7、§9", "k p t 的读法与法、德语相同；g b d 在词首「较硬」，只有词中才是浊音；h 词首更用力、更喉化，「粗，如西班牙语 x」；字形分前后两套（a o ô 前／e i u 前）。"],
      ["Adam pp.11–13 §2、§9–11", "字母 8、9、10（强元音后）与 11、12、13（弱／中性元音后）是同音的两套：8、11＝强的 k；9、12＝半强 g（词中变软）；10、13＝送气 kh（词中变 h）。"],
      ["Fraser p.v", "g「不是真正的浊音，比 k 软，后面没有 h」，对应阿拉伯语第 21 个字母（学者常写作 Q）；k＝送气 k，对应第 22 个字母；kh＝俄语 х，阿拉伯语第 7 个字母（Fraser 自己的转写，待核）。"],
      ["Gabelentz pp.17–18 §19", "g 总是硬的（如 garde）；kh 近似西班牙语 x、匈牙利语 h、德语 ch。"],
      ["分歧", "只有 Möllendorff 把 h 说成「喉音」、Fraser 把 g 对到阿拉伯语的 Q；其余几家只讲「强／弱」两套字形。前后两套在音值上是小舌还是软腭，本工具按现代描写（Wikipedia）取 [q χ] 对 [k x]，待核。"]]],
    ["s š c j（i 前变音）", [
      ["Möllendorff p.1", "š = sh；c = ch；j = judge 的 j；「k 在 i e 前 = ch'，g = ch，h、s 在 i 前 = hs」（满语词现在带有汉语的读法特点）。"],
      ["Harlez p.15 §7", "i 前 k、g、s、c'、j 变音：ki、c'i 读 tsi 类，gi、ji 读 dsi 类，si 读近 zhi。"],
      ["Gabelentz p.18 §19", "s 在 i 前常读如 j（ousikha 读 oujikha）；k 在 i 前读如 ts（或德语、意大利语的 z）；g 在 i 前读 ds；tch 在 i 前读 ts，dch 读 ds。"],
      ["分歧", "i 前变音的程度各家不同，现代描写只说 s š c j 在 i 前偏向舌面音 [ɕ tɕ tɕʰ]。"]]],
    ["n、ng", [
      ["Möllendorff p.1", "n 一般为响音；词首 n 后接 iya、iye、iyo、io 时读如 ny。"],
      ["Adam p.11–12 §5–6", "n 在 i 前变成舌面鼻音；末尾的 n 不是鼻化，读如德语 angenehm 里的 n；ng 是舌根鼻音，只在词中和词尾。"],
      ["Gabelentz p.18", "n 不带鼻化，读法如西班牙语、匈牙利语、德语。"]]],
    ["w、y、不发音的 w y", [
      ["Möllendorff p.1", "y 在两个 e 之间不读（beye「身体」读如 bee）；i 与 a、i 与 e 之间也听不到 y；词首的 y 如 yonder 里的 y；z（ž）如 jardin 里的 j。"],
      ["Harlez p.15 §7、p.16 §12", "w 如英语 w；u、ū 与 a、e 之间的 w 不发音。"],
      ["Adam §3", "u、ū 后接 a、e 时插入的 w 不发音。"]]],
    ["重音", [
      ["Möllendorff p.1", "「重音总在最后一个音节，和蒙古语一样。」"],
      ["Gabelentz p.18 §19", "倒数第二个音节常读得很短、几乎吞掉（tofohon 读 tofkhon）。"],
      ["说明", "两说不矛盾也不一致：Möllendorff 说词重音在末音节，Gabelentz 说的是弱化。本工具的合成音把重音放在每个词的末音节。待核。"]]],
    ["十二字头的发音描写", [
      ["Wylie pp.15–24", "清文启蒙对各字头的描述（节译）：第 2 头（ai）「轻唇缩舌」，在第 1 头每个音节后加 i；第 3 头（ar）「舌的颤动」；第 4 头（an）「直的齿喉音，带一点鼻音」；第 6 头（ak）「轻唇腭音」；第 8 头（at）「轻唇舌音」；第 9 头（ab）「重唇、气的爆发」；第 10 头（ao）「撅唇的喉音」，加 o；第 11 头（al）「舌尖抬向上腭、不放下」；第 12 头（am）「闭口、重唇」，加 m。"],
      ["Harlez p.14 §5；Möllendorff p.1", "字头按音节末尾（韵尾）分成 12 类（Harlez 称 uju）。"]]]
  ];
  var UU = {
    mine: "<b>本工具采用的标准读法：ū 是短促、靠后（喉部）、圆唇较弱的 [ʊ] 类元音，音质介于 o 与 u 之间；o、u 只比 a 略长，真正的长元音是 oo。</b>三个音要能分开：u 的舌面后部抬得高、接近软腭，双唇收圆；o 更低更开，双唇收圆；ū 读得短而干脆、舌位靠后，双唇只是微微收拢，所以第二共振峰比 u 高一些、第一共振峰比 o 低。",
    alt: [
      "<b>另一说 A（Möllendorff p.1）：</b>ū 是 u 的长音，两个符号只表示长短，不是两个音质。",
      "<b>另一说 B（分布角度）：</b>ū 几乎只出现在 k g h 之后（见下统计），在文字里是「后位 k g h 后的 u」的写法，可能是条件变体，不是独立的音位。",
      "<b>Harlez、Adam：</b>把 ô（ū）当 o 类，说它像「拉长的 o」（长而闭的 o）。与本工具标准同方向（更后更开），但没有说是 [ʊ]。",
      "<b>待核：</b>ū 的实际音值是 [ʊ]、[o] 还是 [uː]；ū 是否独立音位；u 是中性还是阴性（各家不一）。"
    ]
  };
  /* ---------- 渲染 ---------- */
  function pairRows(key) {   // 例词（只有合成音）：词、满文、中文释义
    var P = (g.PHON && g.PHON.pairs && g.PHON.pairs[key]) || [], h = "";
    P.forEach(function (p) {
      var t = chip(p.w, "合成"); if (!t) return;
      h += '<div class="prow"><div class="pw"><b>' + esc(p.w) + "</b> " + pm(p.w, "sm") + ' <span class="pz">' + esc(p.zh) + '</span></div><div class="audrow">' + t + "</div></div>";
    });
    return h ? '<div class="pcmp"><div class="pcmph">例词（词典里有的词；紫＝机器合成）</div>' + h + "</div>" : "";
  }
  function card(k, ipa, art, syls, key) {
    var h = '<div class="pcard"><div class="pch"><b class="pk lt">' + esc(k) + '</b><span class="pi2">[' + esc(ipa) + "]</span>" + forms(k.replace(/^-/, "")) + "</div><p class=\"pd\">" + art + '</p><div class="audrow pchips">' + syls.map(function (s) { return chip(s); }).join("") + "</div>" + pairRows(key || k) + "</div>";
    return h;
  }
  function vowelSection() {
    var h = '<h3 class="ph3">元音（6 个）与元音和谐</h3>' + g.MPhonSvg.vowelChart();
    h += '<p class="pd">颜色＝元音和谐类：<b style="color:#d9822b">阳性 a o ū</b>（后元音）、<b style="color:#2e8b57">阴性 e</b>、<b style="color:#3f7391">中性 i u</b>。◎＝圆唇。图是示意，位置按教科书常见描写（IPA）摆放，ū 的位置是本工具的标准。</p>';
    VOW.forEach(function (v) {
      var c = v[2]; h += '<div class="pcard"><div class="pch"><b class="pk lt">' + v[0] + '</b><span class="pi2">[' + v[1] + ']</span><span class="pcls pc' + c + '">' + HC[c] + "</span>" + forms(v[0]) + "</div><p class=\"pd\">" + v[3] + '</p><div class="audrow pchips">' + chip(v[0]) + "</div>" + pairRows(v[0]) + "</div>";
    });
    h += '<div class="pcard"><div class="pch"><b class="pk">元音和谐</b></div><p class="pd">规则：词里的元音倾向同类。后缀有两三种元音形式（-ha/-he/-ho 等）时，看词干：</p><ul class="pul"><li>词干元音是 <b>a、o、ū</b>（阳性）→ 用 a/o 形式：<b>araha</b>（arambi 写的过去式）、<b>bodoho</b>（bodombi 计算）；</li><li>词干元音含 <b>e</b>（阴性）→ 用 e 形式：<b>gisurehe</b>（gisurembi 说）；</li><li>词干只有 <b>i、u</b>（中性）→ 常见 e 形式：<b>bihe</b>（bimbi 在）、<b>buhe</b>（bumbi 给）；而 <b>saha</b>（sambi 知道）用 a 形式，因为词干是 a。</li></ul><p class="audnote">依据：Möllendorff p.1–2 §2 的元音和谐总原则；上面的词形都在本应用词典里出现过（araha、bodoho、gisurehe、bihe、buhe、saha），逐条规则我没有逐字核对，待核。例外很多，只是倾向。性别词也用这种对立：ama「父」 / eme「母」、haha「男」 / hehe「女」（Möllendorff p.2）。</p></div>';
    return h;
  }
  function uuSection() {
    var S = g.PHON || {}, d = S.dist || {}, c = S.synCount || {};
    var h = '<h3 class="ph3">u 与 ū：两个后圆唇元音的区别</h3><p class="pd">' + UU.mine + "</p>";
    h += '<div class="pgrid2"><div><div class="pcap">u（高后圆唇）</div>' + g.MPhonSvg.D.u() + '</div><div><div class="pcap">ū（短促，圆唇较弱）</div>' + g.MPhonSvg.D.uu() + "</div></div>" + '<div class="pcap">叠加：蓝虚线 u，红实线 ū</div>' + g.MPhonSvg.D.uuover();
    h += '<p class="pd">在上面的元音图里：u 在右上角（最高最后），ū 在它的下方偏内（短促、圆唇较弱），再往下是 o [ɔ]，最下是 a。</p>';
    h += '<div class="pcard"><div class="pch"><b class="pk">听：音节对比</b></div><div class="audrow pchips">' + ["ku", "kū", "gu", "gū", "hu", "hū"].map(function (s) { return chip(s); }).join("") + '</div><p class="audnote">合成音：o、u 只比 a 略长，ū 短促、靠后、圆唇较弱，音质介于 o 与 u 之间。实测（音节中位数）：有声时长 a 240 ms、o 270 ms、u 260 ms、ū 140 ms，oo 约 490 ms；ū 的 F1 约 450 Hz、F2 约 1050 Hz（u 约 410 / 830 Hz，o 约 640 Hz）。仍然是机器合成，以 IPA 和图为准。</p></div>';
    h += '<div class="pcard"><div class="pch"><b class="pk">各家怎么说（页码）</b></div><ul class="pul">';
    ANALYSIS[0][1].forEach(function (r) { h += "<li><b>" + esc(r[0]) + "</b>：" + esc(r[1]) + "</li>"; });
    h += '</ul><p class="audnote">以上均为转译（法、英、俄原文 → 中文）·待核。</p></div>';
    h += '<div class="pcard"><div class="pch"><b class="pk">几种解释</b></div><ul class="pul"><li>' + UU.alt.join("</li><li>") + "</li></ul></div>";
    h += '<div class="pcard"><div class="pch"><b class="pk">分布（本应用词典 ' + (S.stats ? S.stats.dictWords : "") + " 个单词的统计）</b></div><ul class=\"pul\">";
    if (d.u) h += "<li>含 ū 的词 " + d["ū"].n + " 个：其中同词里还有 a、o、ū 的占 " + Math.round(100 * d["ū"].back / d["ū"].n) + "%，有 e 的只占 " + Math.round(100 * d["ū"].e / d["ū"].n) + "% → ū 表现为阳性（后元音）。</li><li>含 u 的词 " + d.u.n + " 个（不含 ū）：和 a/o/ū 同现 " + Math.round(100 * d.u.back / d.u.n) + "%，和 e 同现 " + Math.round(100 * d.u.e / d.u.n) + "% → u 两边都能出现，表现为中性。</li>";
    h += "<li>ū 几乎只出现在 k g h 之后：kū " + c["kū"] + "、gū " + c["gū"] + "、hū " + c["hū"] + "（对照 ku " + c.ku + "、gu " + c.gu + "、hu " + c.hu + "）；在 s š b t d l m n 之后几乎没有（su " + c.su + " / sū " + c.sū + "，bu " + c.bu + " / bū " + c.bū + "，tu " + c.tu + " / tū " + c.tū + "）。这和「ū 是后位 k g h 后的 u」的说法一致。</li></ul><p class=\"audnote\">统计是切音节后的计数，只作参考。</p></div>";
    var up = (S.uPairs || []);
    h += '<div class="pcard"><div class="pch"><b class="pk">词里的 u / ū 对照</b></div><p class="audnote">词典里拼法只差 u／ū 的词对（多数其实是同一个词的两种拼法，不是意义不同的最小对立，待核）。两个拼法都有合成音。</p>';
    up.forEach(function (p) { h += '<div class="prow"><div class="pw"><b>' + esc(p[0]) + "</b> " + pm(p[0], "sm") + " ／ <b>" + esc(p[1]) + "</b> " + pm(p[1], "sm") + '</div><div class="audrow">' + chip(p[0]) + chip(p[1]) + "</div></div>"; });
    h += "</div>";
    h += pairRows("ū");
    return h;
  }
  function consonantSection() {
    var h = '<h3 class="ph3">辅音与发音部位图</h3><p class="pd">每组先看示意图：红点＝接触（最窄）的位置。侧面图，左边是嘴唇，右边是咽喉。</p>';
    ["bil", "lab", "alv", "pal"].forEach(function (k) {
      var G = CONS[k]; h += '<h4 class="ph4">' + G.t + "</h4>" + g.MPhonSvg.D[G.d]();
      G.c.forEach(function (c) { h += card(c[0], c[1], c[2], c[3]); });
    });
    h += '<h4 class="ph4">k g h：软腭（e i u 前）与小舌（a o ū 前）</h4><p class="pd">字形有前后两套：a o ū 前一套、e i u 前一套（Möllendorff p.1、Harlez §9、Adam §2）。罗马字不区分，文字区分。</p>';
    h += '<div class="pcap">软腭（velar）：ke ki ku / ge gi gu / he hi hu</div>' + g.MPhonSvg.D.vel();
    h += '<div class="pcap">小舌（uvular）：ka ko kū / ga go gū / ha ho hū——舌根更靠后，抵向喉咙深处的小舌</div>' + g.MPhonSvg.D.uvu();
    h += '<div class="pcap">对比（蓝虚线＝软腭，红实线＝小舌）</div>' + g.MPhonSvg.D.contrast();
    h += '<div class="pcard"><div class="pch"><b class="pk">听：软腭 vs 小舌</b></div><div class="audrow pchips">' + ["ke", "ka", "ge", "ga", "he", "ha"].map(function (s) { return chip(s); }).join("") + '</div><p class="audnote">合成音没有单独合成小舌音：ka ga ha 与 ke ge he 用同一套辅音（k 送气 [kʰ]、g 不送气清音 [k]、h [x]），差别只来自后面的元音（a 与 e）；软腭／小舌的区别请看示意图和 IPA。</p></div>';
    KGH.forEach(function (c) { h += card(c[0], c[1], c[2], [c[0] + "e", c[0] + "a"]); });
    h += '<h4 class="ph4">特殊字母与 ng</h4>' + g.MPhonSvg.D.nasal() + '<div class="pcap">ng [ŋ]：舌根抵软腭、软腭下垂，气流从鼻腔出</div>';
    h += card("ng", "ŋ", "舌根鼻音：舌面后部抵软腭，软腭下垂，气流从鼻腔出，声带振动；只在词中、词尾（词首没有）。", ["ang", "ong", "ung"], "ng");
    SPECIAL.forEach(function (c) { h += card(c[0], c[1], c[2], c[3]); });
    h += '<h4 class="ph4">音节末辅音（9 个）</h4><p class="pd">满语只允许这 9 个辅音收尾（Wikipedia 引传统说法；十二字头按它们分类）。</p>';
    FIN.forEach(function (c) { h += card(c[0], c[1], c[2], c[3], c[0]); });
    return h;
  }
  function mbiSection() {   // -20：词尾 -mbi 读 -mi（规则在 tools/mnc_phon.py 的 mbi_final）
    var M = (g.PHON && g.PHON.mbi) || { final: [], inner: [] }, ZH = { arambi: "做、写", yabumbi: "走", genembi: "去", gisurembi: "说", amba: "大", embici: "或者" };
    function rows(a) { return a.map(function (w) { var t = chip(w, "合成"); return t ? '<div class="prow"><div class="pw"><b>' + esc(w) + "</b> " + pm(w, "sm") + ' <span class="pz">' + esc(ZH[w] || "") + '</span></div><div class="audrow">' + t + "</div></div>" : ""; }).join(""); }
    var h = '<h4 class="ph4">词尾 -mbi：本工具读作 -mi</h4>';
    h += '<div class="pcard"><div class="pch"><b class="pk lt">-mbi</b><span class="pi2">[-mi]</span></div><p class="pd">动词词尾 <b>-mbi</b>（arambi「做」、yabumbi「走」）本工具的合成音读作 <b>-mi</b>：b 不发音，<b>arambi → arami、yabumbi → yabumi</b>。句末和句中的词尾一样处理。词<b>内部</b>的 mb（amba、embici）不变，照读 m＋b。-mbihe、-mbio 等后面还有音节的形式没有改，仍读 -mbi-。</p>';
    h += '<div class="pcmp"><div class="pcmph">词尾 -mbi（读 -mi；紫＝机器合成）</div>' + rows(M.final) + "</div>";
    h += '<div class="pcmp"><div class="pcmph">词内 mb（照读，对照）</div>' + rows(M.inner) + "</div>";
    h += '<p class="audnote">依据（转译·待核）：Verbiest 1696 p.12 与 Langlès 1807 pp.164–165 都记 -mbi 常读作 -mi；Tawney 2007 p.57 概述早期文献「一致认为动词词尾 -mbi 常读 -mi」；Mini Buleku 锡伯语口语形：以 -mbi 结尾的 1,425 个书面词条里 99.4%（1,417 个）口语读 -m 结尾；Kubo 等 2011《Basic Sibe》p.38；Kim 等 2008《Materials of Spoken Manchu》pp.39–41（三家子满语口语 -m）。另：Norman 2013 描写的朗读式仍读 [arambi]（保留 b），所以这是本工具的取舍，不是唯一读法。页码我只核对了部分原页图像，其余来自转述，待核。</p></div>';
    return h;
  }
  function headSection() {
    var S = g.PHON, h = '<h3 class="ph3">十二字头（uju）</h3><p class="pd">字头按音节末尾分 12 类：a、ai、ar、an、ang、ak、as、at、ab、ao、al、am（Wikipedia 引 Wylie 1855 等）。第一字头 a 的 131 个音节按传统顺序列在下面（分号分组＝字形和读音更相近的一组）；每个音节：满文＋紫色合成。</p><div class="pcap">第一字头 a（131 个音节）</div>';
    S.head1.forEach(function (row) {
      h += '<div class="prowh">';
      row.forEach(function (grp) { h += '<div class="pgrp">' + grp.map(function (s) { return '<div class="pcell">' + pm(s) + '<b class="pcl">' + esc(s) + "</b>" + chip(s, s, 1) + "</div>"; }).join("") + "</div>"; });
      h += "</div>";
    });
    h += '<p class="audnote">ts 在传统表里写作 ts（ᡨᡧ 类，即 ts + 舌尖元音）；k\'a g\'a h\'a 等是汉语借词专用的字母。</p><div class="pcap">其余 11 个字头：本词典里实际出现的音节（按出现频率取，最多 14 个）</div>';
    S.heads.forEach(function (hd) {
      h += '<div class="pcard"><div class="pch"><b class="pk lt">' + hd.name + "</b><span class=\"pi2\">收尾 " + (hd.code ? "-" + hd.code : "") + "，词典里 " + hd.n + " 种音节</span></div>";
      h += '<div class="prowh"><div class="pgrp">' + hd.syl.map(function (x) { return '<div class="pcell">' + pm(x[0]) + '<b class="pcl">' + esc(x[0]) + "</b>" + chip(x[0], x[0], 1) + "</div>"; }).join("") + "</div></div></div>";
    });
    h += '<p class="audnote">这些音节来自本应用的词典（约 ' + (S.stats ? S.stats.dictWords : "") + ' 个单词，按音节切分后统计），不是传统字头表；传统表里每个字头的完整音节我没有可靠的出处，不凭空补。</p>';
    return h;
  }
  function analysisSection() {
    var h = '<h3 class="ph3">各家发音说明对照（转译·待核）</h3><p class="pd">我找到的公版语法书里关于发音的话，按声音归类，附页码；它们之间不一致的地方单独标出。引文是我从法、英、俄文转写成中文的，<b>转译·待核</b>。</p>';
    ANALYSIS.forEach(function (a, i) { if (i === 0) return; h += '<details class="pcard psrc"><summary><b>' + esc(a[0]) + '</b></summary><ul class="pul">' + a[1].map(function (r) { return "<li><b>" + esc(r[0]) + "</b>：" + esc(r[1]) + "</li>"; }).join("") + "</ul></details>"; });
    h += '<div class="pcard"><div class="pch"><b class="pk">出处</b></div><ul class="pul">' + SRC.map(function (s) { return "<li><b>" + esc(s[0]) + "</b>　" + esc(s[1]) + (s[2] ? ' <a href="' + s[2] + '" target="_blank" rel="noopener">archive.org</a>' : "") + "</li>"; }).join("") + "</ul></div>";
    return h;
  }
  function voiceNote() {
    return '<div class="pcard pnote"><p class="pd"><b>怎么读这一栏</b>　<span class="pdot t"></span>紫色按钮＝<b>机器合成</b>（非母语），每个条目有两个：<b>♂ 男声</b>和<b>♀ 女声</b>。本栏只放合成音，不放锡伯语录音；只有平叙一种语气。</p><p class="pd">合成音用「满语专用映射」：把音位直接交给 Piper。<b>男声 ♂</b>：斯洛文尼亚语声库 <b>sl_SI-artur-medium</b>（<a href="https://huggingface.co/rhasspy/piper-voices/tree/main/sl/sl_SI/artur/medium" target="_blank" rel="noopener">rhasspy/piper-voices</a>，<a href="https://creativecommons.org/licenses/by/4.0/deed.zh-hans" target="_blank" rel="noopener">CC BY 4.0</a>，署名；单音节整体抬高 4 个半音，免得发嘎）。<b>女声 ♀</b>：波兰语声库 <b>pl_PL-gosia-medium</b>（<a href="https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium" target="_blank" rel="noopener">rhasspy/piper-voices</a>，CC0 公共领域；降 1.5 个半音、低频加暖）。两个声库都不是满语，是借它们的发音器官去读满语音位。映射：a [ɑ]、e [e]、i [i]、o [ɔ]、u [u]（都只比 a 略长，真正的长音 oo 约长一倍）、ū（短促、靠后、圆唇较弱）、r [r]（齿龈颤音：含 r 的条目多合成几遍、挑颤音脉冲最清楚的一遍）；k t p c 读送气音，g d b j 读不送气清音，h 读 [x]；音节末的 b t k 读成「除阻」的（闭塞后有一下轻爆破）；汉语借词的 y（sy ts c\'y jy）是舌尖元音 [ɨ]（F1 低，不是 a）；词重音放在最后一个音节。每一条都做了自动检查（响度、开头不被吞、词尾辅音、颤音）；男声个别条目词尾 b t k 的除阻在多次尝试后仍不过关的，只放女声。已知不足：软腭／小舌的区别没有单独合成；女声的颤音比男声弱。这是「声库能发出的最近似音」，不能代替母语者。</p><div class="audrow"><button class="abtn" id="phOff">离线保存本栏的全部音频</button></div><p class="audnote" id="phOffMsg"></p></div>';
  }
  function build(box) {
    var h = voiceNote() + vowelSection() + uuSection() + consonantSection() + mbiSection() + headSection() + analysisSection();
    box.innerHTML = h;
    var off = document.getElementById("phOff");
    if (off) off.addEventListener("click", function () {
      var urls = [], seen = {};
      [].forEach.call(box.querySelectorAll("button[data-tts]"), function (b) { var p = g.MTts.path(b.dataset.tts, "y", b.dataset.v); if (p && !seen[p]) { seen[p] = 1; urls.push([p, "tts"]); } });
      var msg = document.getElementById("phOffMsg"), done = 0, fail = 0, i = 0; off.disabled = true;
      function one() {
        if (i >= urls.length) return Promise.resolve();
        var u = urls[i++];
        return g.MAudio.getBlob(u[0], g.MTts.CACHE).then(function () { done++; }, function () { fail++; }).then(function () { msg.textContent = "已保存 " + done + " / " + urls.length + (fail ? "（失败 " + fail + "）" : ""); return one(); });
      }
      Promise.all([one(), one(), one(), one()]).then(function () { off.disabled = false; msg.textContent = "完成：已保存 " + done + " 条" + (fail ? "，失败 " + fail + " 条（联网后再点一次）" : "，之后离线也能听。"); });
    });
  }
  g.MPhon = { build: build, ANALYSIS: ANALYSIS, forms: forms };
})(typeof window !== "undefined" ? window : globalThis);
