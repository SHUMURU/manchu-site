/* 动词变形：按词干规则生成 + 反向识别。浏览器与 node 共用。
 * 词干 = 词典形去掉 -mbi。元音和谐：a/o 阳性、e 阴性、i/u 中性。
 * 规则只给“默认形”；个别动词的词尾靠语料/维基词典校正，放在 data/verb-prof.js（PROF）。
 * 不规则：ji→jidere, o→ojoro, bi→bisire, je→jetere。 */
(function (g) {
  "use strict";
  var NEUTRAL = /[iuū]/;
  function lastNonNeutral(s) { var m = s.match(/[aeo](?=[^aeo]*$)/); return m ? m[0] : ""; }
  function lastVowel(s) { var m = s.match(/[aeiouū](?=[^aeiouū]*$)/); return m ? m[0] : ""; }
  /* 完成形元音：最后一个 a/e/o 决定；o 只有在词干以 o 结尾时才是 -ho，否则 -ha；全是 i/u 的默认 -he */
  function perfV(s) {
    var n = lastNonNeutral(s), lv = lastVowel(s);
    if (n === "a") return "a";
    if (n === "e") return "e";
    if (n === "o") return lv === "o" ? "o" : "a";
    return "e";
  }
  /* 未完成形元音：看最后一个元音；i/u 一律 -re */
  function imperfV(s) { var lv = lastVowel(s); return lv === "a" ? "a" : lv === "o" ? "o" : "e"; }
  /* -tala/-nggala 一类：同完成形，但全 i/u 的默认 a（isitala） */
  function tV(s) { var n = lastNonNeutral(s), lv = lastVowel(s); if (n === "a") return "a"; if (n === "e") return "e"; if (n === "o") return lv === "o" ? "o" : "a"; return "a"; }
  var IRREG = {   // 词干 -> {Rs: 带 -r- 的各形所用词干, imp: 命令式, imp2: 另一种命令式}
    ji: { Rs: "jide", imp: "jio", imp2: "ju", note: "jimbi 的未完成形是 jidere（不是 jire）；命令式 jio／ju。" },
    o: { Rs: "ojo", imp: "o", note: "ombi 的 -r- 各形用词干 ojo-：ojoro、ojorakū、ojorahū。" },
    bi: { Rs: "bisi", imp: "bi", note: "bimbi 的未完成形是 bisire（也有 bire）。" },
    je: { Rs: "jete", imp: "je", note: "jembi（吃）的未完成形是 jetere。" },
    gai: { imp: "gaisu", note: "gaimbi 的命令式是 gaisu。" }
  };
  var lemmaSet = {}, PROF = {}, RSREV = {};
  Object.keys(IRREG).forEach(function (k) { if (IRREG[k].Rs) RSREV[IRREG[k].Rs] = k; });

  /* 词的“规则默认档案”；over 是校正（P: 完成形词尾 ha/he/ho/ka/ke/ko；R: ra/re/ro；mbu: 使动用 -mbu-） */
  function ruleProfile(stem) {
    var ir = IRREG[stem] || {};
    var pv = perfV(stem);
    return { stem: stem, Rs: ir.Rs || stem, P: "h" + pv, R: "r" + imperfV(stem), tv: tV(stem), imp: ir.imp || stem, imp2: ir.imp2 || "", note: ir.note || "", mbu: false, src: { P: "rule", R: "rule" } };
  }
  function profile(lemma) {
    var stem = lemma.replace(/mbi$/, "");
    var p = ruleProfile(stem), o = PROF[lemma];
    if (o) {
      if (o.P || o.sP) { if (o.P) p.P = o.P; p.src.P = o.sP || "corpus"; p.cP = o.cP || 0; }
      if (o.R || o.sR) { if (o.R) p.R = o.R; p.src.R = o.sR || "corpus"; p.cR = o.cR || 0; }
      if (o.mbu) p.mbu = true;
      if (o.alt) p.altP = o.alt;
      if (o.altR) p.altR = o.altR;
    }
    p.lemma = lemma;
    if (p.src.P === "rule") {   // 规则推定、语料/维基里都没见到：给出另一种可能的写法，提醒核对词典
      p.unsureP = true;
      var b = p.P.charAt(1);
      p.altP = /[aeo]/.test(stem) ? ["k" + b] : [b === "e" ? "ha" : "he"];
    }
    return p;
  }

  /* ---------- 形式表 ----------
   * id, g(分组), label(中文类别), sx(后缀示意), ja(日语对应), d(中文说明), mk(profile -> {main, alts[]}), an(识别用后缀 [{s, rs}]) */
  function A(main, alts) { return { main: main, alts: (alts || []).filter(function (x) { return x && x !== main; }) }; }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  function perfAlts(p, tail) { return uniq((p.altP || []).map(function (v) { return p.stem + v + tail; })); }
  function impAlts(p, tail) { return uniq((p.altR || []).map(function (v) { return p.Rs + v + tail; })); }
  function negP(p) { return p.P.charAt(0) + (p.P.charAt(1) === "o" ? "a" : p.P.charAt(1)); }   // 过去否定：o 类词干也用 -hakū（bodohakū）
  function negAlts(p, tail) { var a = []; if (p.P === "he") a.push(p.stem + "hakū" + tail.slice(2)); return uniq(a.concat(perfAlts(p, tail))); }
  function hOf(p) { return "h" + p.P.charAt(1); }   // k 形的持续形仍用 h 形
  var G = ["基本形", "接续·副动词", "句末·语气", "否定", "疑问", "名词化·复合", "派生动词"];
  var FORMS = [
    { id: "pres", g: 0, label: "现在·将来时（陈述）", sx: "-mbi", ja: "〜する／〜します（終止形：現在・習慣・未来）",
      d: "词典形，也是最常用的句末陈述形：表现在正在做、习惯做，也可表将来要做。多个动作连用时，最后一个动作才用它收尾。",
      mk: function (p) { return A(p.stem + "mbi"); }, an: [{ s: "mbi" }] },
    { id: "perf", g: 0, label: "完成形动词（过去）", sx: "-ha / -he / -ho（少数 -ka / -ke / -ko）", ja: "〜した／〜している（連体形・終止形の過去・完了）",
      d: "表动作已经完成。可以直接作句末谓语（过去），也可以放在名词前作定语（出发了的人）。词尾元音随词干：a/o 类用 -ha、e 类用 -he、词干以 o 结尾用 -ho；另有一批动词是 -ka/-ke/-ko（如 jurambi→juraka，tucimbi→tucike），这要查词典，规则推不出来。",
      mk: function (p) { return A(p.stem + p.P, perfAlts(p, "")); }, an: ["ha", "he", "ho", "ka", "ke", "ko"].map(function (s) { return { s: s }; }) },
    { id: "impf", g: 0, label: "未完成形动词（将来·定语）", sx: "-ra / -re / -ro", ja: "〜する〜（連体形）／〜するだろう（未然・将来）",
      d: "表动作还没做完或将要做，也表一般性、习惯的动作。最常作定语放在名词前（出发的日子）；后面可接 -ngge、de、be、jakade 等。词尾随词干最后一个元音：a→-ra，e/i/u→-re，o→-ro。",
      mk: function (p) { return A(p.Rs + p.R, impAlts(p, "")); }, an: ["ra", "re", "ro"].map(function (s) { return { s: s, rs: 1 }; }) },
    { id: "dur", g: 0, label: "持续形副动词（～着·一直～）", sx: "-hai / -hei / -hoi", ja: "〜したまま／〜しつづけて／〜しっぱなしで",
      d: "表动作的结果状态持续着，或一直在做，作状语（ilihai 站着、daruhai 常常）。",
      mk: function (p) { return A(p.stem + hOf(p) + "i"); }, an: ["hai", "hei", "hoi"].map(function (s) { return { s: s }; }) },
    { id: "fi", g: 1, label: "顺接副动词（～了之后接着～）", sx: "-fi", ja: "〜して／〜してから（テ形・連用中止）",
      d: "表这个动作做完以后接着做下一个，是叙事里最常用的“……了，（然后）……”；前后动作主语通常相同。",
      mk: function (p) { return A(p.stem + "fi"); }, an: [{ s: "fi" }] },
    { id: "me", g: 1, label: "并列·同时副动词（～着·一边～）", sx: "-me", ja: "〜しながら／〜して（並列・同時）",
      d: "表与后面的动作同时进行，或只是并列连用、说明方式（“这样做着”），不强调先后。",
      mk: function (p) { return A(p.stem + "me"); }, an: [{ s: "me" }] },
    { id: "mbime", g: 1, label: "并列·递进（～而且～）", sx: "-mbime", ja: "〜するうえに／〜でありながら（並列・累加）",
      d: "表“既……又……”“……而且……”，前一件事成立的同时，后面还有补充。",
      mk: function (p) { return A(p.stem + "mbime"); }, an: [{ s: "mbime" }] },
    { id: "ci", g: 1, label: "条件（～的话·～就）", sx: "-ci", ja: "〜すれば／〜したら／〜なら（条件）",
      d: "表假设或条件：“如果做了……就……”。前面的动作是后面结果的前提。",
      mk: function (p) { return A(p.stem + "ci"); }, an: [{ s: "ci" }] },
    { id: "cibe", g: 1, label: "让步（虽然～也～）", sx: "-cibe", ja: "〜ても／〜けれども／〜とはいえ（逆接・譲歩）",
      d: "表让步或转折：“虽然做了/即使做……，（但是）……”。",
      mk: function (p) { return A(p.stem + "cibe"); }, an: [{ s: "cibe" }] },
    { id: "tala", g: 1, label: "界限·直到（～为止）", sx: "-tala / -tele / -tolo", ja: "〜するまで／〜するほどに（終点・限界）",
      d: "表动作持续到某个界限：“一直到……为止”，也可表程度“到……的地步”。词尾 a/e/o 随词干。",
      mk: function (p) { return A(p.stem + "t" + p.tv + (p.tv === "a" ? "la" : p.tv === "e" ? "le" : "lo")); }, an: ["tala", "tele", "tolo"].map(function (s) { return { s: s }; }) },
    { id: "nggala", g: 1, label: "先行·预备（～之前）", sx: "-nggala / -nggele / -nggolo", ja: "〜する前に／〜しないうちに（先行・準備）",
      d: "表“在做……之前、趁……未”。书里很少见，只能当作了解；常用的“～之前”是 -ra onggolo。",
      mk: function (p) { return A(p.stem + "ngg" + (p.tv === "a" ? "ala" : p.tv === "e" ? "ele" : "olo")); }, an: ["nggala", "nggele", "nggolo"].map(function (s) { return { s: s }; }) },
    { id: "perf_de", g: 1, label: "时间·条件（～了的时候·～了的话）", sx: "-hade（ohode）／-ha de", ja: "〜した時／〜したら／〜してみると",
      d: "完成形加 de：表“做了以后的时候/做了的话”，ohode（ombi 的完成形 oho＋de）最常见。书中多连写（-hade），也有分写（-ha de）。",
      mk: function (p) { return A(p.stem + p.P + "de", [p.stem + p.P + " de"].concat(perfAlts(p, "de"))); }, an: ["hade", "hede", "hode", "kade", "kede", "kode"].map(function (s) { return { s: s }; } ) },
    { id: "impf_de", g: 1, label: "时间（～的时候）", sx: "-ra de／-rade", ja: "〜する時に／〜するとき（時）",
      d: "未完成形加 de：表“做……的时候、在做的时候”。书中分写（-ra de）和连写（-rade／-rede）都有。",
      mk: function (p) { return A(p.Rs + p.R + " de", [p.Rs + p.R + "de"]); }, an: ["rade", "rede", "rode"].map(function (s) { return { s: s, rs: 1 }; }) },
    { id: "impf_be", g: 1, label: "宾格（把～·～这件事）", sx: "-ra be", ja: "〜することを（連体形＋を）",
      d: "未完成形加 be：把动作整个当作名词，作后面动词的宾语：“把做……这件事（拿来……）”。两个词分写。",
      mk: function (p) { return A(p.Rs + p.R + " be"); }, an: [] },
    { id: "perf_manggi", g: 1, label: "之后（～以后才）", sx: "-ha manggi", ja: "〜した後で／〜してから（やっと）",
      d: "完成形加 manggi：“做了……之后”，常和 teni（才）搭配（-ha manggi teni）。",
      mk: function (p) { return A(p.stem + p.P + " manggi", perfAlts(p, " manggi")); }, an: [] },
    { id: "impf_onggolo", g: 1, label: "之前（～以前）", sx: "-ra onggolo", ja: "〜する前に／〜しないうちに",
      d: "未完成形加 onggolo：“在做……以前”。",
      mk: function (p) { return A(p.Rs + p.R + " onggolo"); }, an: [] },
    { id: "impf_jakade", g: 1, label: "原因·因为（～所以）", sx: "-ra jakade", ja: "〜ので／〜したところ（原因・契機）",
      d: "未完成形加 jakade：“因为……（于是）……”，表后面的事是由前面的事引起的。",
      mk: function (p) { return A(p.Rs + p.R + " jakade"); }, an: [] },
    { id: "imp", g: 2, label: "命令（词干形）", sx: "词干本身", ja: "〜しろ／〜せよ（命令形）",
      d: "直接用词干对晚辈、平辈下命令，口气较硬；对长辈、客气一点要用敬请形 -reo/-rao。",
      mk: function (p) { return A(p.imp, uniq([p.imp2])); }, an: [] },
    { id: "reo", g: 2, label: "敬请·恳求（请～）", sx: "-reo / -rao / -roo（书中也写 -reu / -rau / -rou）", ja: "〜してください／〜なさい（丁寧な依頼・命令）",
      d: "未完成形加 -o：客气地请对方做某事。字法举一歌写作 -rau。因为同形，-rao/-reo 也可能是“未完成形＋疑问 -o”，要看上下文。",
      mk: function (p) { var r = p.Rs + p.R; return A(r + "o", [r + "u"]); }, an: ["rao", "reo", "roo", "rau", "reu", "rou"].map(function (s) { return { s: s, rs: 1 }; }) },
    { id: "ume", g: 2, label: "禁止（别～）", sx: "ume … -ra / -re", ja: "〜するな／〜しないで（禁止）",
      d: "ume 加未完成形（-ra/-re/-ro）：表禁止，“不要做……”。ume 是副词，放在动词前面，动词本身不变成 -rakū。",
      mk: function (p) { return A("ume " + p.Rs + p.R); }, an: [] },
    { id: "ki", g: 2, label: "愿望·意志（想～·让我～）", sx: "-ki", ja: "〜したい／〜しよう（意志・願望）",
      d: "表说话人自己的愿望或打算：“我想……”“让我……吧”，也用在“咱们……吧”。",
      mk: function (p) { return A(p.stem + "ki"); }, an: [{ s: "ki" }] },
    { id: "kini", g: 2, label: "祈愿·让他～（愿～）", sx: "-kini", ja: "〜させよ／〜しますように（他者への願望・命令）",
      d: "表希望或命令第三者去做：“让他……”“愿……”。比命令形温和，常用于祝愿。",
      mk: function (p) { return A(p.stem + "kini"); }, an: [{ s: "kini" }] },
    { id: "cina", g: 2, label: "委婉·允许（～吧·请便～）", sx: "-cina", ja: "〜してもよい／〜なさいませ（許可・婉曲な命令）",
      d: "对对方语气很委婉：“那就……吧”“请……”，带有允许、听便的意思。",
      mk: function (p) { return A(p.stem + "cina"); }, an: [{ s: "cina" }] },
    { id: "rahū", g: 2, label: "恐怕·担心（唯恐～）", sx: "-rahū", ja: "〜するといけない／〜しはしないかと心配（懸念）",
      d: "表担心某事发生：“恐怕会……”“免得……”。后面常接 seme（以为、担心）。",
      mk: function (p) { return A(p.Rs + "rahū"); }, an: [{ s: "rahū", rs: 1 }] },
    { id: "habi", g: 2, label: "已然·体（已经～了）", sx: "-habi / -hebi / -hobi", ja: "〜している／〜してある／〜したのだ（完了・確認）",
      d: "完成形加 -bi：强调动作已经完成并有结果存在，带“确实……了”的确认语气，常作书信、记叙的句末。",
      mk: function (p) { return A(p.stem + p.P + "bi", perfAlts(p, "bi")); }, an: ["habi", "hebi", "hobi", "kabi", "kebi", "kobi"].map(function (s) { return { s: s }; }) },
    { id: "mbihe", g: 2, label: "过去经常·曾经（过去～着）", sx: "-mbihe", ja: "〜していた／〜したものだ（過去の継続・習慣）",
      d: "现在时 -mbi 加 bihe（是过）：表过去一段时间里持续或经常做的事。",
      mk: function (p) { return A(p.stem + "mbihe"); }, an: [{ s: "mbihe" }] },
    { id: "mbihebi", g: 2, label: "过去完成·强调（本来就～了）", sx: "-mbihebi", ja: "〜していたのだった（過去完了・確認）",
      d: "-mbihe 再加 -bi：对过去的情况加以确认，书里少见。",
      mk: function (p) { return A(p.stem + "mbihebi"); }, an: [{ s: "mbihebi" }] },
    { id: "mbikai", g: 2, label: "感叹·强调（～啊！）", sx: "-mbi kai", ja: "〜だよ／〜ことよ（強調・詠嘆）",
      d: "句末加 kai：强调、感叹或提醒对方，“……啊！”“……呢”。书中连写。",
      mk: function (p) { return A(p.stem + "mbikai"); }, an: [{ s: "mbikai" }] },
    { id: "mbini", g: 2, label: "句尾 ni（叹想·反问）", sx: "-mbi ni", ja: "〜のだなあ／〜ことか（詠嘆・反語）",
      d: "句末加 ni：表感叹、回想或反问的语气（《字法举一歌》第04节：句尾 ni 叹想、反问）。",
      mk: function (p) { return A(p.stem + "mbini"); }, an: [{ s: "mbini" }] },
    { id: "rakū", g: 3, label: "否定·现在将来（不～）", sx: "-rakū", ja: "〜しない／〜できない（否定形）",
      d: "表现在、将来或一般性的否定：“不……”。-rakū 固定不变，不随元音和谐。-rakū 后面可再接 -ngge、ohode 等。",
      mk: function (p) { return A(p.Rs + "rakū"); }, an: [{ s: "rakū", rs: 1 }] },
    { id: "hakū", g: 3, label: "否定·过去（没～）", sx: "-hakū / -hekū / -hokū", ja: "〜しなかった（過去否定）",
      d: "完成形加 kū：表“没有做、不曾做”。词尾 a/o 类都是 -hakū，e 类是 -hekū（维基词典的变位表一律写 -hakū）；k 类动词保持 k 形（tucikekū、jurakakū）。",
      mk: function (p) { return A(p.stem + negP(p) + "kū", negAlts(p, "kū")); }, an: ["hakū", "hekū", "hokū", "kakū", "kekū", "kokū"].map(function (s) { return { s: s }; }) },
    { id: "q_pres", g: 4, label: "疑问（～吗？）", sx: "-mbio（也写 -mbiu）", ja: "〜するか？／〜ですか（疑問）",
      d: "现在时 -mbi 接疑问助词 -o，问“做不做、是不是”。-o 在《字法举一歌》里写作 -u。",
      mk: function (p) { return A(p.stem + "mbio", [p.stem + "mbiu"]); }, an: [{ s: "mbio" }, { s: "mbiu" }] },
    { id: "q_perf", g: 4, label: "疑问·已然（～了吗？）", sx: "-hao / -heo / -hoo（书中 -hau / -heu / -hou）", ja: "〜したか？（完了の疑問）",
      d: "完成形接 -o：问“做了没有”。书中多写 -hau、-heu。",
      mk: function (p) { return A(p.stem + p.P + "o", [p.stem + p.P + "u"].concat(perfAlts(p, "o"))); }, an: ["hao", "heo", "hoo", "hau", "heu", "hou", "kao", "keo", "koo", "kau", "keu", "kou"].map(function (s) { return { s: s }; }) },
    { id: "q_neg", g: 4, label: "否定疑问（不～吗？）", sx: "-rakūn / -rakūo", ja: "〜しないか？／〜しませんか（否定の疑問）",
      d: "否定形 -rakū 后接 -n（书中写法，“-kū-n”不……么）或 -o：问“不……吗”，也常带劝说、反问的口气。",
      mk: function (p) { return A(p.Rs + "rakūn", [p.Rs + "rakūo", p.Rs + "rakūu"]); }, an: [{ s: "rakūn", rs: 1 }, { s: "rakūo", rs: 1 }, { s: "rakūu", rs: 1 }] },
    { id: "q_negp", g: 4, label: "否定疑问·过去（没～吗？）", sx: "-hakūn / -hekūn", ja: "〜しなかったか？（過去の否定疑問）",
      d: "过去否定 -hakū 加 -n：问“没有做吗”。",
      mk: function (p) { return A(p.stem + negP(p) + "kūn", [p.stem + negP(p) + "kūo"].concat(negAlts(p, "kūn"))); }, an: ["hakūn", "hekūn", "hokūn", "kakūn", "kekūn", "kokūn", "hakūo", "hekūo", "hokūo"].map(function (s) { return { s: s }; }) },
    { id: "impf_ngge", g: 5, label: "名词化·未完成（～的事·～的人）", sx: "-rangge / -rengge / -rongge", ja: "〜すること／〜するもの・人（名詞化）",
      d: "未完成形加 -ngge：把动作变成名词，“做……的人/事/东西”，也用来下定义（……serengge）。",
      mk: function (p) { return A(p.Rs + p.R + "ngge"); }, an: ["rangge", "rengge", "rongge"].map(function (s) { return { s: s, rs: 1 }; }) },
    { id: "perf_ngge", g: 5, label: "名词化·完成（～了的事·～了的人）", sx: "-hangge / -hengge / -hongge", ja: "〜したもの・人・こと（過去の名詞化）",
      d: "完成形加 -ngge：“已经做了的人/事/东西”。",
      mk: function (p) { return A(p.stem + p.P + "ngge", perfAlts(p, "ngge")); }, an: ["hangge", "hengge", "hongge", "kangge", "kengge", "kongge"].map(function (s) { return { s: s }; }) },
    { id: "perf_bihe", g: 5, label: "过去完成（曾～过·～了）", sx: "-ha bihe", ja: "〜していた／〜してしまっていた（過去完了）",
      d: "完成形后加 bihe（曾是）：表过去某个时点之前已经完成的事，“早就……了”。",
      mk: function (p) { return A(p.stem + p.P + " bihe", perfAlts(p, " bihe")); }, an: [] }
  ];
  var DERIV = [
    { id: "d_bu", label: "使动·被动（使～·被～）", ja: "〜させる／〜される（使役・受身）", d: "词干加 -bu-（部分词用 -mbu-）：使别人做，或被别人……。派生出来的仍是 -mbi 动词，可继续变形。", mk: function (p) { return p.stem + (p.mbu ? "mbu" : "bu") + "mbi"; } },
    { id: "d_na", label: "去～（去做）", ja: "〜しに行く", d: "词干加 -na-：到别处去做这个动作。", mk: function (p) { return p.stem + "nambi"; } },
    { id: "d_nji", label: "来～（来做）", ja: "〜しに来る", d: "词干加 -nji-：到这里来做这个动作。", mk: function (p) { return p.stem + "njimbi"; } },
    { id: "d_ca", label: "一起～·共同", ja: "一緒に〜する", d: "词干加 -ca-（e 类词干用 -ce-，o 类 -co-）：大家一起做。", mk: function (p) { var v = tV(p.stem); return p.stem + "c" + v + "mbi"; } },
    { id: "d_ndu", label: "互相～", ja: "互いに〜する", d: "词干加 -ndu-：相互做同一动作。", mk: function (p) { return p.stem + "ndumbi"; } }
  ];
  var PERFFAM = { perf: 1, perf_de: 1, perf_manggi: 1, habi: 1, hakū: 1, q_perf: 1, q_negp: 1, perf_ngge: 1, perf_bihe: 1 };
  var BYID = {}; FORMS.forEach(function (f) { BYID[f.id] = f; });

  function conjugate(lemma) {
    var p = profile(lemma);
    return FORMS.map(function (f) { var r = f.mk(p); return { id: f.id, g: f.g, label: f.label, sx: f.sx, ja: f.ja, d: f.d, main: r.main, alts: r.alts, unsure: !!(p.unsureP && PERFFAM[f.id]) }; });
  }
  function derived(lemma) {
    var p = profile(lemma);
    return DERIV.map(function (f) { return { id: f.id, label: f.label, ja: f.ja, d: f.d, lemma: f.mk(p) }; });
  }
  function surfaces(lemma, id) { var f = BYID[id]; if (!f) return []; var r = f.mk(profile(lemma)); return [r.main].concat(r.alts); }
  function allSurfaces(lemma) { var out = []; conjugate(lemma).forEach(function (r) { out.push(r.main); r.alts.forEach(function (a) { out.push(a); }); }); return out; }

  function init(lemmas, prof) {
    lemmaSet = {}; (lemmas || []).forEach(function (l) { lemmaSet[l] = 1; });
    PROF = prof || {};
  }
  function isLemma(w) { return !!lemmaSet[w]; }

  /* 反向识别：token -> [{lemma, id, label, exact, deriv}]。exact=该动词按规则/校正生成的形式正好等于 token */
  var SUFLIST = null;
  function sufList() {
    if (SUFLIST) return SUFLIST;
    SUFLIST = [];
    FORMS.forEach(function (f) { f.an.forEach(function (a) { SUFLIST.push({ id: f.id, s: a.s, rs: !!a.rs }); }); });
    SUFLIST.sort(function (a, b) { return b.s.length - a.s.length; });
    return SUFLIST;
  }
  function baseOf(stem) {   // 词干 -> 词典动词（含不规则的 -r- 词干），否则 null
    if (lemmaSet[stem + "mbi"]) return stem + "mbi";
    return null;
  }
  var PEEL = [["mbu", "d_bu"], ["bu", "d_bu"], ["nji", "d_nji"], ["ndu", "d_ndu"], ["na", "d_na"], ["ne", "d_na"], ["no", "d_na"], ["ca", "d_ca"], ["ce", "d_ca"], ["co", "d_ca"]];
  var DBY = {}; DERIV.forEach(function (d) { DBY[d.id] = d; });
  function derivInfo(lemma) {
    var st = lemma.slice(0, -3);
    for (var i = 0; i < PEEL.length; i++) {
      var pe = PEEL[i];
      if (st.length > pe[0].length + 1 && st.slice(-pe[0].length) === pe[0]) { var bb = baseOf(st.slice(0, -pe[0].length)); if (bb) return { deriv: pe[1], base: bb }; }
    }
    return null;
  }
  function resolveStem(sp, rs) {
    var out = [], b = baseOf(sp);
    if (b) { var di = derivInfo(b); out.push({ lemma: b, deriv: di ? di.deriv : "", base: di ? di.base : "" }); }
    if (rs && RSREV[sp] && lemmaSet[RSREV[sp] + "mbi"]) out.push({ lemma: RSREV[sp] + "mbi", deriv: "" });
    for (var i = 0; i < PEEL.length; i++) {
      var pe = PEEL[i];
      if (sp.length > pe[0].length + 1 && sp.slice(-pe[0].length) === pe[0]) {
        var bb = baseOf(sp.slice(0, -pe[0].length));
        if (bb) out.push({ lemma: sp + "mbi", deriv: pe[1], base: bb });
      }
    }
    return out;
  }
  function analyze(tok) {
    tok = (tok || "").toLowerCase();
    var res = [], seen = {};
    if (tok.length < 3) return res;
    function push(lemma, id, deriv, base) {
      var k = lemma + "|" + id; if (seen[k]) return; seen[k] = 1;
      var ex = surfaces(lemma, id).indexOf(tok) >= 0;
      res.push({ lemma: lemma, id: id, label: BYID[id].label, exact: ex, deriv: deriv || "", base: base || "" });
    }
    // -mbi 现在时本身：词典动词（或派生），不必再提示“识别”，由调用方决定
    sufList().forEach(function (e) {
      if (tok.length <= e.s.length || tok.slice(-e.s.length) !== e.s) return;
      var sp = tok.slice(0, -e.s.length);
      resolveStem(sp, e.rs).forEach(function (r) { push(r.lemma, e.id, r.deriv, r.base); });
    });
    if (lemmaSet[tok + "mbi"]) push(tok + "mbi", "imp", "");
    Object.keys(RSREV).forEach(function (k) { if (tok === IRREG[RSREV[k]].imp && lemmaSet[RSREV[k] + "mbi"]) push(RSREV[k] + "mbi", "imp", ""); });
    Object.keys(IRREG).forEach(function (k) { var ir = IRREG[k]; if ((tok === ir.imp || tok === ir.imp2) && lemmaSet[k + "mbi"]) push(k + "mbi", "imp", ""); });
    res.sort(function (a, b) { return (b.exact - a.exact) || ((a.deriv ? 1 : 0) - (b.deriv ? 1 : 0)); });
    return res;
  }

  g.MVerbs = { init: init, isLemma: isLemma, profile: profile, ruleProfile: ruleProfile, conjugate: conjugate, derived: derived, surfaces: surfaces, allSurfaces: allSurfaces, analyze: analyze,
    FORMS: FORMS, DERIV: DERIV, GROUPS: G, BYID: BYID, IRREG: IRREG, perfV: perfV, imperfV: imperfV, tV: tV };
  if (typeof module !== "undefined") module.exports = g.MVerbs;
})(typeof window !== "undefined" ? window : globalThis);
