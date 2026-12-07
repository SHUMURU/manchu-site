/* 发音栏的示意图（自己画的 SVG，侧面剖面：唇、牙、齿龈、硬腭、软腭、小舌、咽壁、舌）。所有标签 ≥ 18 px（手机上约 17 px），线条粗。
 * 这是示意图，不是解剖图或 X 光描摹；接触点位置按教科书上的发音部位画。 */
(function (g) {
  "use strict";
  var C = { tongue: "#e8878f", tongueLine: "#a8404c", lip: "#f2b5a5", lipLine: "#b66a58", wall: "#5b6770", hot: "#d62839", teeth: "#fff", ink: "#16283a" };
  function cr(pts) {   // Catmull-Rom → 三次贝塞尔（平滑舌背曲线）
    var d = "M" + pts[0][0] + " " + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += " C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + "," + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + "," + p2[0] + " " + p2[1];
    }
    return d;
  }
  var BOTTOM = [[268, 248], [214, 238], [150, 222], [100, 204], [74, 186]];
  var TONGUES = {
    rest:   [[72, 180], [104, 170], [150, 164], [196, 166], [236, 182], [262, 214], [268, 248]],
    alv:    [[88, 118], [112, 138], [150, 156], [196, 164], [236, 182], [262, 214], [268, 248]],
    pal:    [[76, 172], [104, 132], [140, 90], [184, 104], [228, 142], [258, 198], [268, 248]],
    vel:    [[74, 178], [108, 172], [150, 152], [194, 110], [224, 90], [254, 150], [268, 248]],
    uvu:    [[74, 180], [108, 176], [150, 170], [196, 158], [232, 138], [250, 128], [264, 190], [268, 248]],
    u:      [[74, 176], [108, 166], [150, 140], [192, 104], [222, 94], [254, 150], [268, 248]],      // u：舌面后部高抬近软腭
    uu:     [[74, 178], [108, 170], [148, 150], [190, 120], [224, 110], [252, 156], [268, 248]]       // ū：短；舌位比 u 略靠后（喉咙方向）、略低，开口稍大一点点（-18：更接近 u）
  };
  function roof(nasal) {
    return "M64 104 Q84 88 102 92 C132 64 190 56 228 76 " + (nasal ? "Q240 100 244 126 Q246 138 254 134 L260 112 Q276 122 282 152" : "Q250 86 252 100 L251 124 Q257 130 262 120 L264 102 Q280 114 284 152") + " L288 252";
  }
  function lips(o) {
    o = o || {};
    var up = o.closed ? 0 : 0, dn = o.closed ? -8 : 0, pr = o.round ? (o.round === "weak" ? -4 : -9) : 0, op = o.round ? (o.round === "weak" ? 3 : 6) : 0, lab = o.lab ? -12 : 0;
    var s = '<path d="M' + (36 + pr) + ' ' + (110 + op) + ' Q' + (28 + pr) + ' ' + (128 + op) + ' ' + (38 + pr) + ' ' + (142 - (o.closed ? 0 : 0) + (o.closed ? 2 : 0)) + ' L58 ' + (140 + (o.closed ? 2 : 0)) + ' Q62 126 58 112 Z" fill="' + C.lip + '" stroke="' + C.lipLine + '" stroke-width="3"/>';
    s += '<path d="M' + (38 + pr) + ' ' + (148 + dn + lab - op / 2) + ' Q' + (28 + pr) + ' ' + (164 + dn + lab) + ' ' + (40 + pr) + ' ' + (180 + dn + lab / 2) + ' L60 ' + (176 + dn + lab / 2) + ' Q64 ' + (160 + dn + lab) + ' 58 ' + (148 + dn + lab) + ' Z" fill="' + C.lip + '" stroke="' + C.lipLine + '" stroke-width="3"/>';
    s += '<rect x="58" y="106" width="9" height="30" rx="3" fill="#fff" stroke="' + C.wall + '" stroke-width="2.5"/><rect x="58" y="152" width="9" height="26" rx="3" fill="#fff" stroke="' + C.wall + '" stroke-width="2.5"/>';
    return s;
  }
  function T(t, x, y, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 19) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.c || C.ink) + '" text-anchor="' + (o.a || "start") + '" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">' + t + "</text>";
  }
  function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="17" fill="' + C.hot + '" opacity=".22"/><circle cx="' + x + '" cy="' + y + '" r="9" fill="' + C.hot + '" stroke="#fff" stroke-width="3"/>'; }
  function base(inner, o) {
    o = o || {};
    var s = '<svg class="psvg" viewBox="0 0 360 290" role="img" aria-label="' + (o.aria || "发音部位示意图") + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,\'PingFang SC\',\'Noto Sans SC\',sans-serif">';
    s += '<rect x="0" y="0" width="360" height="290" fill="#fbfdff" rx="12"/>';
    s += '<path d="M44 56 Q120 40 230 58 Q252 62 256 84" fill="none" stroke="#c9d6e0" stroke-width="3" stroke-dasharray="6 6"/>' + T("鼻腔", 78, 40, { c: "#7a8b99", w: 600, s: 18, a: "middle" });
    s += '<path d="M44 190 Q60 232 120 244 L288 262" fill="none" stroke="' + C.wall + '" stroke-width="4" stroke-linecap="round"/>';
    s += '<path d="' + roof(o.nasal) + '" fill="none" stroke="' + C.wall + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
    (o.tongues || []).forEach(function (tg) {
      s += '<path d="' + cr(TONGUES[tg.k]) + " L" + BOTTOM.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + ' Z" fill="' + (tg.fill || C.tongue) + '" fill-opacity="' + (tg.op || 0.9) + '" stroke="' + (tg.line || C.tongueLine) + '" stroke-width="4" stroke-linejoin="round"' + (tg.dash ? ' stroke-dasharray="9 6"' : "") + "/>";
    });
    s += lips(o.lips);
    s += inner || "";
    return s + "</svg>";
  }
  var LBL_POS = {
    teeth: T("上齿", 60, 96, { a: "middle" }), ridge: T("齿龈", 96, 76, { a: "middle" }), palate: T("硬腭", 150, 52, { a: "middle" }), velum: T("软腭", 222, 62, { a: "middle" }),
    uvula: T("小舌", 292, 108, {}), tongue: T("舌", 160, 214, { c: C.tongueLine, a: "middle" }), pharynx: T("咽壁", 324, 214, { a: "middle" }), lips: T("唇", 22, 166, { a: "middle" })
  };
  var D = {};
  D.bil = function () { return base(dot(48, 142) + LBL_POS.lips + LBL_POS.ridge + LBL_POS.velum + T("双唇闭合", 180, 280, { s: 20, c: C.hot, a: "middle" }), { tongues: [{ k: "rest" }], lips: { closed: true }, aria: "双唇音：上下唇闭合" }); };
  D.lab = function () { return base(dot(60, 140) + LBL_POS.teeth + T("下唇", 22, 196, { a: "start" }) + T("上齿 ＋ 下唇", 180, 280, { s: 20, c: C.hot, a: "middle" }) + LBL_POS.velum, { tongues: [{ k: "rest" }], lips: { lab: true }, aria: "唇齿音：上齿轻触下唇" }); };
  D.alv = function () { return base(dot(88, 100) + LBL_POS.ridge + LBL_POS.tongue + LBL_POS.velum + T("舌尖 → 齿龈", 190, 280, { s: 20, c: C.hot, a: "middle" }), { tongues: [{ k: "alv" }], aria: "齿龈音：舌尖抵上齿龈" }); };
  D.pal = function () { return base(dot(142, 74) + LBL_POS.ridge + LBL_POS.palate + LBL_POS.velum + LBL_POS.tongue + T("舌面前部 → 硬腭", 190, 280, { s: 20, c: C.hot, a: "middle" }), { tongues: [{ k: "pal" }], aria: "舌面音：舌面前部抬向硬腭" }); };
  D.vel = function () { return base(dot(224, 80) + LBL_POS.palate + LBL_POS.velum + LBL_POS.uvula + LBL_POS.tongue + T("舌根 → 软腭", 190, 280, { s: 20, c: C.hot, a: "middle" }), { tongues: [{ k: "vel" }], aria: "软腭音：舌面后部抵软腭" }); };
  D.uvu = function () { return base(dot(251, 124) + LBL_POS.velum + LBL_POS.uvula + LBL_POS.pharynx + LBL_POS.tongue + T("舌根更靠后 → 小舌", 190, 280, { s: 20, c: C.hot, a: "middle" }), { tongues: [{ k: "uvu" }], aria: "小舌音：舌根向后抵小舌" }); };
  D.contrast = function () {
    return base(dot(224, 80) + dot(251, 124) + T("软腭 ke gi hu…", 118, 66, { c: "#2d6cdf", a: "middle", s: 18 }) + T("小舌 ka go hū…", 296, 160, { c: C.hot, a: "middle", s: 18 }) + LBL_POS.velum + LBL_POS.uvula + T("蓝虚线＝k g h 在 e i u 前；红实线＝在 a o ū 前", 180, 281, { s: 15, a: "middle", w: 600 }),
      { tongues: [{ k: "vel", fill: "#9fc0ff", op: 0.35, line: "#2d6cdf", dash: true }, { k: "uvu", op: 0.8 }], aria: "对比：软腭音与小舌音" });
  };
  D.nasal = function () { return base(dot(224, 80) + '<path d="M250 100 C238 74 150 44 56 66" fill="none" stroke="#2d6cdf" stroke-width="5" marker-end="url(#ah)"/><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#2d6cdf"/></marker></defs>' + T("气流经鼻腔", 150, 44, { c: "#2d6cdf", a: "middle" }) + LBL_POS.velum + LBL_POS.tongue + T("ng：舌根抵软腭，软腭下垂", 190, 280, { s: 19, c: C.hot, a: "middle" }), { tongues: [{ k: "vel" }], nasal: true, aria: "ng：舌根抵软腭，软腭下垂，气流从鼻腔出" }); };
  D.u = function () { return base(dot(222, 92) + LBL_POS.velum + LBL_POS.tongue + T("u：舌面后部高抬，圆唇前突", 190, 280, { s: 18, c: C.hot, a: "middle" }), { tongues: [{ k: "u" }], lips: { round: true }, aria: "u：高后圆唇元音" }); };
  D.uu = function () { return base(dot(226, 110) + LBL_POS.velum + LBL_POS.tongue + T("ū：短促，舌位靠后、圆唇较弱", 190, 280, { s: 18, c: C.hot, a: "middle" }), { tongues: [{ k: "uu" }], lips: { round: "weak" }, aria: "ū：短促的后元音，圆唇较弱，介于 o 与 u 之间" }); };
  D.uuover = function () { return base(dot(222, 92) + dot(226, 110) + LBL_POS.velum + T("蓝虚线 u　　红实线 ū", 190, 280, { s: 18, a: "middle" }), { tongues: [{ k: "u", fill: "#9fc0ff", op: 0.35, line: "#2d6cdf", dash: true }, { k: "uu", op: 0.8 }], lips: { round: true }, aria: "u 与 ū 的舌位叠加比较" }); };
  /* 元音图：梯形，横轴前—后，纵轴高—低；颜色＝元音和谐类 */
  var HC = { m: "#d9822b", f: "#2e8b57", n: "#3f7391" };
  function vpos(b, h) { var xl = 50 + 66 * h, xr = 322 - 18 * h; return [xl + b * (xr - xl), 50 + 200 * h]; }
  g.MPhonSvg = {
    D: D,
    vowelChart: function () {
      var V = [["i", "i", 0, 0, "n", 0], ["u", "u", 1, 0.02, "n", 1], ["ū", "ʊ", 0.9, 0.3, "m", 1], ["e", "ə~ɤ", 0.52, 0.55, "f", 0], ["o", "ɔ", 1, 0.68, "m", 1], ["a", "ɑ", 0.97, 1, "m", 0]];
      var s = '<svg class="psvg" viewBox="0 0 360 346" role="img" aria-label="满语元音图：按元音和谐分色" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,\'PingFang SC\',\'Noto Sans SC\',sans-serif"><rect width="360" height="346" fill="#fbfdff" rx="12"/>';
      var p = [vpos(0, 0), vpos(1, 0), vpos(1, 1), vpos(0, 1)];
      s += '<polygon points="' + p.map(function (q) { return q.join(","); }).join(" ") + '" fill="#f3f7fb" stroke="#9db2c3" stroke-width="3"/><line x1="' + vpos(0.5, 0.5)[0] + '" y1="50" x2="' + vpos(0.5, 1)[0] + '" y2="250" stroke="#d3dde6" stroke-width="2" stroke-dasharray="5 5"/>';
      s += T("高", 6, 30, { s: 18, c: "#5b6770", a: "start" }) + T("低", 6, 276, { s: 18, c: "#5b6770" }) + T("前", 70, 292, { s: 18, c: "#5b6770", a: "middle" }) + T("后", 300, 292, { s: 18, c: "#5b6770", a: "middle" });
      V.forEach(function (v) {
        var q = vpos(v[2], v[3]), c = HC[v[4]];
        s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="22" fill="' + c + '"/>' + (v[5] ? '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="27" fill="none" stroke="' + c + '" stroke-width="3"/>' : "") + '<text x="' + q[0] + '" y="' + (q[1] + 8) + '" font-size="24" font-weight="800" fill="#fff" text-anchor="middle">' + v[0] + "</text>";
        var lx = q[0] - (v[0] === "u" || v[0] === "o" || v[0] === "a" || v[0] === "ū" ? 36 : -36), anc = v[0] === "u" || v[0] === "o" || v[0] === "a" || v[0] === "ū" ? "end" : "start";
        if (v[0] === "e") { lx = q[0]; anc = "middle"; }
        s += T("[" + v[1] + "]", lx, q[1] + (v[0] === "e" ? 46 : 7), { s: 18, c: c, a: anc });
      });
      s += '<path d="M' + (vpos(1, 0.02)[0] - 4) + ' ' + (vpos(1, 0.02)[1] + 30) + ' L' + (vpos(0.92, 0.3)[0] - 2) + ' ' + (vpos(0.92, 0.3)[1] - 28) + '" stroke="#d62839" stroke-width="3" fill="none" stroke-dasharray="5 4"/>';
      s += '<rect x="14" y="304" width="14" height="14" fill="' + HC.m + '"/>' + T("阳性 a o ū", 34, 317, { s: 17 }) + '<rect x="142" y="304" width="14" height="14" fill="' + HC.f + '"/>' + T("阴性 e", 162, 317, { s: 17 }) + '<rect x="240" y="304" width="14" height="14" fill="' + HC.n + '"/>' + T("中性 i u", 260, 317, { s: 17 }) + T("◎ 外圈＝圆唇元音　红虚线：u→ū 略低、略偏内、圆唇较弱", 180, 340, { s: 15, a: "middle", w: 600 });
      return s + "</svg>";
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
