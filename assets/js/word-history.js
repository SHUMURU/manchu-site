/* 单词历史：词典页与输入法共用同一份记录。
 * 只保存在当前设备的浏览器 localStorage 里，不上传服务器；
 * 同一设备、同一浏览器打开词典或输入法都能看到。 */
(function () {
  "use strict";
  var KEY = "manju-word-history-v1";
  var MAX = 300;

  function clean(s, n) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n || 160);
  }
  function keyOf(w) { return clean(w, 160).toLowerCase(); }
  function list() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (e) { return e && clean(e.w, 160); }).slice(0, MAX).map(function (e) {
        return { w: clean(e.w, 160), zh: clean(e.zh, 240), src: clean(e.src, 40), t: +e.t || 0 };
      });
    } catch (e) { return []; }
  }
  function save(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr.slice(0, MAX))); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("manju-word-history", { detail: { count: arr.length } })); } catch (e) {}
    return arr;
  }
  function add(w, zh, src) {
    w = clean(w, 160); zh = clean(zh, 240); src = clean(src, 40);
    if (!w) return list();
    var k = keyOf(w), old = list(), prev = null;
    var rest = old.filter(function (e) {
      if (keyOf(e.w) === k) { prev = e; return false; }
      return true;
    });
    rest.unshift({ w: w, zh: zh || (prev && prev.zh) || "", src: src || (prev && prev.src) || "", t: Date.now() });
    return save(rest);
  }
  function remove(w) {
    var k = keyOf(w);
    return save(list().filter(function (e) { return keyOf(e.w) !== k; }));
  }
  function clear() { return save([]); }

  window.ManjuWordHistory = { list: list, add: add, remove: remove, clear: clear, max: MAX };
})();
