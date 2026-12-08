/* Embed and reload giscus (GitHub Discussions comments), matching the UI language. */
(function () {
  var REPO = "SHUMURU/manchu-site";
  var REPO_ID = "R_kgDOV_1BNA";
  var CAT = "General";
  var CAT_ID = "DIC_kwDOV_1BNM4DMNnf";
  var LANG = { zh: "zh-CN", en: "en", ja: "ja", ko: "ko" };

  function uiLang() {
    return (window.Site && Site.lang && LANG[Site.lang()]) ? LANG[Site.lang()] : "zh-CN";
  }
  function themeUrl() {
    try { return new URL("assets/css/giscus-theme.css", document.baseURI || location.href).href; }
    catch (e) { return "https://shumuru.github.io/manchu-site/assets/css/giscus-theme.css"; }
  }
  function mount(el, opts) {
    if (!el) return;
    el.querySelectorAll("script[src*='giscus.app'], .giscus, iframe.giscus-frame").forEach(function (n) { n.remove(); });
    var t = (window.Site && Site.t) ? Site.t : function (k) { return k; };
    el.innerHTML = '<p class="loading-box" role="status">' + t("loading_comments") + '</p>' +
      '<p class="small giscus-slow" hidden>' + t("comments_slow") +
      ' <a href="https://github.com/SHUMURU/manchu-site/discussions" target="_blank" rel="noopener">' + t("comm_open_all") + "</a></p>";
    setTimeout(function () {
      if (!el.querySelector("iframe.giscus-frame")) {
        var slow = el.querySelector(".giscus-slow"); if (slow) slow.hidden = false;
      }
    }, 6000);
    var s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.setAttribute("data-repo", REPO);
    s.setAttribute("data-repo-id", REPO_ID);
    s.setAttribute("data-category", opts.category || CAT);
    s.setAttribute("data-category-id", opts.categoryId || CAT_ID);
    s.setAttribute("data-mapping", opts.mapping || "pathname");
    if (opts.term) s.setAttribute("data-term", opts.term);
    s.setAttribute("data-strict", "0");
    s.setAttribute("data-reactions-enabled", "1");
    s.setAttribute("data-emit-metadata", "0");
    s.setAttribute("data-input-position", "top");
    s.setAttribute("data-theme", themeUrl());
    s.setAttribute("data-lang", uiLang());
    s.setAttribute("data-loading", "lazy");
    el.appendChild(s);
  }
  function setConfig() {
    var iframe = document.querySelector("iframe.giscus-frame");
    if (!iframe || !iframe.contentWindow) return false;
    iframe.contentWindow.postMessage({
      giscus: { setConfig: { lang: uiLang(), theme: themeUrl() } }
    }, "https://giscus.app");
    return true;
  }
  function bind(el, opts) {
    if (!el) return;
    function go() { mount(el, opts); }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
    else go();
    document.addEventListener("langchange", function () { if (!setConfig()) go(); });
  }
  window.GiscusBoard = { bind: bind, mount: mount, setConfig: setConfig };
})();
