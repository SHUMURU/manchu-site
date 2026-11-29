/* 穆麟德夫转写 → Unicode 满文（Möllendorff → Manchu Unicode, U+1800 block）
 * 与 /workspace/manchu-course/满文入门/tools/mnc.py 的 to_mnc 映射一致，另加：
 *   ASCII 替代键：v / uu = ū，x = š，z = ž
 *   sy / tsy / dzy 中、不接元音的 y = ᡟ (U+185F)
 *   , → ᠈ (U+1808)  . → ᠉ (U+1809)
 * 显示时由浏览器（HarfBuzz）+ Noto Sans Mongolian 按 lang="mnc" 自动选字头/字中/字尾形。 */
(function (g) {
  var TABLE = [
    ["ts'", "\u186E"], ["k'", "\u183A"], ["g'", "\u186C"], ["h'", "\u186D"], ["c'", "\u1871"], ["j'", "\u1877"],
    ["ng", "\u1829"], ["dz", "\u186F"], ["ts", "\u186E"],
    ["a", "\u1820"], ["e", "\u185D"], ["i", "\u1873"], ["o", "\u1823"], ["u", "\u1860"], ["ū", "\u1861"],
    ["n", "\u1828"], ["k", "\u1874"], ["g", "\u1864"], ["h", "\u1865"], ["b", "\u182A"], ["p", "\u1866"],
    ["s", "\u1830"], ["š", "\u1867"], ["t", "\u1868"], ["d", "\u1869"], ["l", "\u182F"], ["m", "\u182E"],
    ["c", "\u1834"], ["j", "\u1835"], ["y", "\u1836"], ["r", "\u1875"], ["f", "\u1876"], ["w", "\u1838"], ["ž", "\u1870"]
  ];
  var VOWELS = "aeiouū";
  function normalize(s) {
    s = s.normalize ? s.normalize("NFC") : s;
    s = s.toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/uu/g, "ū").replace(/v/g, "ū")
      .replace(/x/g, "š")
      .replace(/(^|[^d])z/g, function (m, p) { return p + "ž"; });
    return s;
  }
  function toManchu(src) {
    var s = normalize(src), out = [], i = 0;
    while (i < s.length) {
      var ch = s[i];
      // sy / tsy / dzy：y 后不接元音 → ᡟ
      if (ch === "y" && i > 0 && (/[sz]/.test(s[i - 1]) || s.substr(i - 3, 3) === "ts'") && VOWELS.indexOf(s[i + 1] || "#") < 0) {
        out.push("\u185F"); i++; continue;
      }
      var hit = false;
      for (var k = 0; k < TABLE.length; k++) {
        var m = TABLE[k][0];
        if (s.substr(i, m.length) === m) { out.push(TABLE[k][1]); i += m.length; hit = true; break; }
      }
      if (hit) continue;
      if (ch === ",") out.push("\u1808");
      else if (ch === ".") out.push("\u1809");
      else out.push(ch);
      i++;
    }
    return out.join("");
  }
  g.Manchu = { toManchu: toManchu, normalize: normalize, table: TABLE };
  if (typeof module !== "undefined") module.exports = g.Manchu;
})(typeof window !== "undefined" ? window : globalThis);
