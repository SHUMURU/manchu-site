/* 公共：页眉页脚、语言切换（localStorage 记忆）、i18n 替换。全部相对路径，可直接部署到 GitHub Pages。 */
(function () {
  var LS_KEY = "mgc-lang";
  var ORDER = ["zh", "en", "ja", "ko"];
  function readyLangs() { return ORDER.filter(function (l) { return I18N_META[l] && I18N_META[l].ready; }); }
  function detect() {
    var saved = null;
    try { saved = localStorage.getItem(LS_KEY); } catch (e) {}
    var q = new URLSearchParams(location.search).get("lang");
    var cands = [q, saved].concat((navigator.languages || [navigator.language || "zh"]).map(function (x) { return (x || "").slice(0, 2).toLowerCase(); }));
    for (var i = 0; i < cands.length; i++) if (cands[i] && readyLangs().indexOf(cands[i]) >= 0) return cands[i];
    return "zh";
  }
  var lang = detect();
  function t(key, vars) {
    var chain = [lang, "en", "zh"], s;
    for (var i = 0; i < chain.length; i++) { var d = I18N[chain[i]]; if (d && d[key]) { s = d[key]; break; } }
    if (s == null) s = key;
    if (vars) for (var k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }
  function apply(root) {
    root = root || document;
    root.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    root.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    root.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    root.querySelectorAll("[data-i18n-title]").forEach(function (el) { el.setAttribute("title", t(el.getAttribute("data-i18n-title"))); });
  }
  var NAV = [
    ["index.html", "nav_home"], ["learn.html", "nav_learn"], ["dictionary.html", "nav_dict"], ["texts.html", "nav_texts"],
    ["input.html", "nav_input"], ["community.html", "nav_community"], ["about.html", "nav_about"]
  ];
  function header() {
    var page = document.body.getAttribute("data-page");
    var h = document.createElement("header");
    h.className = "site-header";
    var links = NAV.map(function (n) {
      var cur = (n[0] === page + ".html") ? ' aria-current="page"' : "";
      return '<a href="' + n[0] + '"' + cur + ' data-i18n="' + n[1] + '"></a>';
    }).join("");
    var opts = ORDER.filter(function (l) { return I18N_META[l]; }).map(function (l) {
      var m = I18N_META[l];
      var label = m.ready ? m.label : t("ko_soon");
      return '<option value="' + l + '"' + (m.ready ? "" : " disabled") + (l === lang ? " selected" : "") + ' lang="' + m.htmlLang + '">' + label + "</option>";
    }).join("");
    h.innerHTML =
      '<div class="hdr-inner">' +
      '<a class="brand" href="index.html"><img src="assets/icons/apple-touch-icon.png" alt="" class="brand-av">' +
      '<span class="brand-txt"><span class="brand-name" data-i18n="site_short"></span>' +
      '<span class="mnc brand-mnc" lang="mnc">' + Manchu.toManchu("manju gisun") + "</span></span></a>" +
      '<button class="menu-btn" aria-expanded="false" aria-controls="mainnav"><span></span><span></span><span></span><b class="sr" data-i18n="nav_menu"></b></button>' +
      '<nav id="mainnav" class="mainnav">' + links +
      '<a class="nav-login" href="login.html"' + (page === "login" || page === "register" ? ' aria-current="page"' : "") + ' data-i18n="nav_login"></a>' +
      '<label class="lang-sw"><span class="sr" data-i18n="lang_label"></span><span aria-hidden="true">🌐</span>' +
      '<select id="langSel" aria-label="Language">' + opts + "</select></label></nav></div>";
    document.body.insertBefore(h, document.body.firstChild);
    var btn = h.querySelector(".menu-btn"), nav = h.querySelector(".mainnav");
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    h.querySelector("#langSel").addEventListener("change", function (e) { setLang(e.target.value); });
  }
  function footer() {
    var f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML =
      '<div class="ftr-inner"><div class="ftr-mascots"><img src="assets/img/ilha.jpg" alt="ilha"><img src="assets/img/dobi.jpg" alt="dobi"></div>' +
      '<p class="proto"><span class="badge" data-i18n="proto_badge"></span> <span data-i18n="proto_note"></span></p>' +
      '<p class="small" data-i18n="footer_about"></p>' +
      '<p class="small ftr-links">' + NAV.map(function (n) { return '<a href="' + n[0] + '" data-i18n="' + n[1] + '"></a>'; }).join(" · ") +
      ' · <a href="login.html" data-i18n="nav_login"></a> · <a href="register.html" data-i18n="register_title"></a></p></div>';
    document.body.appendChild(f);
  }
  function setLang(l) {
    if (!I18N_META[l] || !I18N_META[l].ready) return;
    lang = l;
    try { localStorage.setItem(LS_KEY, l); } catch (e) {}
    document.documentElement.lang = I18N_META[l].htmlLang;
    apply();
    var sel = document.getElementById("langSel"); if (sel) sel.value = l;
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
    var tk = document.body.getAttribute("data-title");
    if (tk) document.title = t(tk) + " · " + t("site_short");
  }
  /* 把 [data-mnc] 元素的转写变成竖排满文 */
  function renderMnc(root) {
    (root || document).querySelectorAll("[data-mnc]").forEach(function (el) {
      el.textContent = Manchu.toManchu(el.getAttribute("data-mnc"));
      el.setAttribute("lang", "mnc"); el.classList.add("mnc");
      if (!el.title) el.title = el.getAttribute("data-mnc");
    });
  }
  window.Site = { t: t, apply: apply, lang: function () { return lang; }, setLang: setLang, renderMnc: renderMnc };
  document.addEventListener("DOMContentLoaded", function () {
    header(); footer(); renderMnc(); setLang(lang);
  });
})();
