/* 词典语法讲解覆盖层：六类（名词格、动词时态、动词词尾、否定、疑问、语序）。
   规则依据《满语语法》通行说法与本站教材/进阶读本已有句子；新拟例句标「新拟」。
   正文以中文为主，en/ja 只给标题与一句话简介。 */
window.DICT_GRAMMAR = [
{
  id: "cases",
  title: {zh: "名词格变化", en: "Noun cases", ja: "名詞の格変化"},
  intro: {zh: "满语不用介词，靠名词后面的小尾巴（格助词）表示“的、把、在、到、从”。",
          en: "Case particles after the noun do the work of prepositions.",
          ja: "名詞の後ろの小辞（格助詞）で「の・を・に・から」を表します。"},
  triggers: ["i", "be", "de", "ci"],
  rules: [
    {form: "主格（无标记）", zh: "主语不加尾巴。", ex: "Bi buda be jembi.", exzh: "我吃饭。（bi 是主语）", src: "教材"},
    {form: "属格 i", zh: "“……的”，也兼表工具/凭借（靠语境区分）。", ex: "mafa i boo", exzh: "爷爷的家", src: "教材"},
    {form: "宾格 be", zh: "动作落到的对象，相当于把“把”字含进去。", ex: "Bi cai be omimbi.", exzh: "我喝茶。", src: "教材"},
    {form: "与位格 de", zh: "“在……、到……、给……”，地点和时间都用它。", ex: "Bi jakūn erin de hoton de genembi.", exzh: "我八点进城。", src: "教材"},
    {form: "从格 ci", zh: "“从……”，也用于比较（拿它当标尺）。", ex: "Bi Coohiyan Wang Ging ci jihe.", exzh: "我从朝鲜王京来。", src: "清语老乞大"},
    {form: "比较 ci", zh: "“比……”不用“更”，用从格。", ex: "Mukden Beijing ci amba.", exzh: "盛京比北京大。", src: "教材"}
  ]
},
{
  id: "tense",
  title: {zh: "动词时态", en: "Verb tenses", ja: "動詞の時制"},
  intro: {zh: "词尾随元音和谐变化：a/o 班用 a，e 班用 e（-ha/-he/-ho、-ra/-re/-ro）。",
          en: "Endings follow vowel harmony (-ha/-he/-ho, -ra/-re/-ro).",
          ja: "語尾は母音調和で変わります（-ha/-he/-ho、-ra/-re/-ro）。"},
  triggers: ["mbi", "ha", "he", "ho", "ra", "re", "ro", "tacimbi", "genembi", "jihe"],
  rules: [
    {form: "-mbi 现在/习惯", zh: "现在时，也表习惯、常态。", ex: "Te absi genembi?", exzh: "现在往哪儿去？", src: "清语老乞大"},
    {form: "-ha / -he / -ho 完成", zh: "已经做完。词干元音决定用 ha、he 还是 ho。", ex: "Ere uthai tere gucu inu, sikse teni jihe.", exzh: "就是这位伙伴，昨天才到。", src: "清语老乞大"},
    {form: "-ra / -re / -ro 未完成/将来", zh: "还没发生、将要做；也作形动词修饰名词（如 ume genere 别去）。", ex: "Bi cimari genembi.", exzh: "我明天去。（将来也常用 -mbi 加时间词）", src: "新拟"},
    {form: "-mbihe 过去习惯", zh: "过去常常、当时正在。", ex: "Bi daci manju gisun be tacimbihe.", exzh: "我从前学满语。", src: "新拟"}
  ]
},
{
  id: "endings",
  title: {zh: "动词词尾", en: "Verb endings", ja: "動詞の語尾"},
  intro: {zh: "一个动词换个尾巴，就能串句、表条件、表意志和命令。",
          en: "One stem, many endings: sequence, condition, volition, command.",
          ja: "語尾を替えるだけで、接続・条件・意志・命令を表せます。"},
  triggers: ["fi", "me", "ci", "ki", "kini"],
  rules: [
    {form: "-fi 串句", zh: "“……了之后/……着”，把前后动作串起来，前句不落句号。", ex: "Bi jurafi genembi.", exzh: "我动身去。", src: "新拟"},
    {form: "-me 同时/目的", zh: "“一边……一边……”，或“为了……”。", ex: "Bi bithe hūlame tembi.", exzh: "我坐着读书。", src: "新拟"},
    {form: "-ci 条件", zh: "“如果……”。注意与从格 ci 同形，位置不同：这个接在动词后。", ex: "Si geneci, bi inu genembi.", exzh: "你去的话，我也去。", src: "新拟"},
    {form: "-ki 意志", zh: "“我要……、咱们……吧”。", ex: "Bi geneki.", exzh: "我要去。", src: "新拟"},
    {form: "词干 / -kini 祈使", zh: "命令用词干，-kini 更郑重/表愿望。", ex: "Mimbe aisila!", exzh: "帮帮我！", src: "教材"}
  ]
},
{
  id: "negation",
  title: {zh: "否定句", en: "Negation", ja: "否定文"},
  intro: {zh: "动词否定换尾巴，名词句否定用 akū，禁止用 ume。",
          en: "-rakū negates verbs, akū negates nouns, ume forbids.",
          ja: "動詞は -rakū、名詞文は akū、禁止は ume を使います。"},
  triggers: ["akū", "aku", "ume", "rakū", "raku", "rekū", "reku", "waka"],
  rules: [
    {form: "-rakū / -rekū 动词否定", zh: "把 -mbi 换成 -rakū/-rekū（随元音和谐）。", ex: "Baniha. Bi arki be omirakū.", exzh: "谢谢。我不喝酒。", src: "教材"},
    {form: "akū 没有/不", zh: "名词句否定和“没有”用 akū，放在句尾。", ex: "Bi jiha akū.", exzh: "我没有钱。", src: "教材"},
    {form: "ume 禁止", zh: "“别……”，后面接动词 -ra 形。", ex: "ume genere", exzh: "别去！", src: "教材"},
    {form: "waka 不是", zh: "判断句的否定。", ex: "Ere mini bithe waka.", exzh: "这不是我的书。", src: "新拟"}
  ]
},
{
  id: "questions",
  title: {zh: "疑问句", en: "Questions", ja: "疑問文"},
  intro: {zh: "满语问句不靠语调，靠句尾小词和疑问词。",
          en: "Questions are marked by final particles and question words, not intonation.",
          ja: "疑問は語調ではなく、文末の小辞と疑問詞で表します。"},
  triggers: ["ai", "we", "aiba", "aibici", "aibide", "ainu", "udu", "bio", "akūn", "akun"],
  rules: [
    {form: "-o / bio 吗", zh: "句尾加 -o 变问句；bio 是“有吗/是吗”。", ex: "Tere gucu te amcame isinjimbio akūn?", exzh: "那个伙伴现在赶到了吗？", src: "清语老乞大"},
    {form: "akūn 没有吗", zh: "与 bio 配对，问“……了吗/有没有”。", ex: "isinjimbio akūn?", exzh: "赶到了吗？", src: "清语老乞大"},
    {form: "ai 什么 / we 谁", zh: "疑问代词，照样带格尾巴（ai be 什么〈宾格〉）。", ex: "Wen, si ai be jembi?", exzh: "小文，你吃什么？", src: "教材"},
    {form: "aiba 哪里 / ainu 为什么 / udu 多少", zh: "aiba 加格尾巴：aibici 从哪里、aibide 在哪里。", ex: "Amba age, si aibici jihe?", exzh: "大哥，你从哪儿来？", src: "清语老乞大"}
  ]
},
{
  id: "syntax",
  title: {zh: "句子构成和语序", en: "Sentence structure & word order", ja: "文の構成と語順"},
  intro: {zh: "主语—宾语—动词（SOV），动词永远收尾；修饰语在被修饰语前面。",
          en: "SOV order: the verb comes last, modifiers precede what they modify.",
          ja: "SOV 語順で動詞が最後に来て、修飾語は被修飾語の前に置かれます。"},
  triggers: ["bi"],
  rules: [
    {form: "SOV，动词收尾", zh: "主语在前，宾语带 be，动词最后。", ex: "Bi buda be jembi.", exzh: "我吃饭。", src: "教材"},
    {form: "修饰语在前", zh: "形容词、属格短语都放在名词前面。", ex: "mafa i boo", exzh: "爷爷的家", src: "教材"},
    {form: "时间+地点+动词", zh: "先说什么时候，再说去哪儿，最后动词。", ex: "Bi jakūn erin de hoton de genembi.", exzh: "我八点进城。", src: "教材"},
    {form: "后置词", zh: "方位词站在名词后头，常与属格 i 连用。", ex: "astala i dele", exzh: "桌子上（桌子+的+上）", src: "教材"},
    {form: "否定/疑问收尾", zh: "akū、-o 等小词放在句尾定性整句。", ex: "Bi jiha akū.", exzh: "我没有钱。", src: "教材"}
  ]
}
];
/* 已有词条挂的讲解注：rom -> {cat, note} */
window.DICT_GRAMMAR_NOTES = {
  "i": {cat: "cases", note: "i 有两个身份：代词“他/她”，也是属格尾巴“……的”（mafa i boo 爷爷的家）。"},
  "bi": {cat: "syntax", note: "bi 是“我”，也是“有/在”（Bira bi. 有河。）；否定是 akū。"},
  "be": {cat: "cases", note: "宾格尾巴：动作落到的对象后面加 be（buda be jembi 吃饭）。"},
  "ainu": {cat: "questions", note: "疑问词“为什么”，放在动词前面。"},
  "tacimbi": {cat: "tense", note: "-mbi 是现在/习惯时尾巴；完成是 taciha，否定是 tacirakū。"}
};
