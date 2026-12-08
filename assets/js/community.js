/* Load recent GitHub Discussions without a token (public repo, CORS allowed). */
(function () {
  var API = "https://api.github.com/repos/SHUMURU/manchu-site/discussions?per_page=12";
  var CAT_KEY = {
    "Announcements": "disc_cat_announcements",
    "General": "disc_cat_general",
    "Ideas": "disc_cat_ideas",
    "Q&A": "disc_cat_qna",
    "Show and tell": "disc_cat_show"
  };
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmtDate(iso) {
    try {
      var loc = { zh: "zh-CN", ja: "ja-JP", en: "en-US", ko: "ko-KR" }[Site.lang()] || "zh-CN";
      return new Date(iso).toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric" });
    } catch (e) { return (iso || "").slice(0, 10); }
  }
  function catLabel(name) {
    var k = CAT_KEY[name];
    return k ? Site.t(k) : (name || "");
  }
  function render(list) {
    var box = document.getElementById("threads");
    if (!box) return;
    if (!list || !list.length) {
      box.innerHTML = '<p class="panel" style="margin:12px">'+esc(Site.t("comm_recent_empty"))+"</p>";
      return;
    }
    box.innerHTML = list.map(function (d) {
      var user = (d.user && d.user.login) || "";
      var av = (d.user && d.user.avatar_url)
        ? '<img src="'+esc(d.user.avatar_url)+'" alt="" width="44" height="44">'
        : esc(Array.from(user)[0] || "?");
      var cat = (d.category && d.category.name) || "";
      var n = typeof d.comments === "number" ? d.comments : 0;
      return '<a class="thread" href="'+esc(d.html_url)+'" target="_blank" rel="noopener">' +
        '<div class="av av-img">'+av+"</div>" +
        '<div style="flex:1;min-width:0">' +
          "<h3>"+esc(d.title)+"</h3>" +
          '<div class="meta"><span>'+esc(catLabel(cat))+"</span>" +
          "<span>"+esc(user)+"</span>" +
          "<span>"+esc(fmtDate(d.updated_at || d.created_at))+"</span>" +
          "<span>💬 "+esc(Site.t("disc_comments", { n: n }))+"</span></div>" +
        "</div></a>";
    }).join("");
  }
  function fail() {
    var box = document.getElementById("threads");
    if (!box) return;
    box.innerHTML = '<p class="panel" style="margin:12px">'+esc(Site.t("comm_recent_error")) +
      ' <a href="https://github.com/SHUMURU/manchu-site/discussions" target="_blank" rel="noopener">'+esc(Site.t("comm_open_all"))+"</a></p>";
  }
  var cache = null, loaded = false, error = false;
  function show() {
    if (error) fail();
    else if (loaded) render(cache);
  }
  function load() {
    var box = document.getElementById("threads");
    if (box && !loaded) box.innerHTML = '<p class="loading-box">' + esc(Site.t("loading_recent")) + "</p>";
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 8000) : null;
    fetch(API, { headers: { Accept: "application/vnd.github+json" }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("http "+r.status); return r.json(); })
       .then(function (data) { if (timer) clearTimeout(timer); cache = Array.isArray(data) ? data : []; loaded = true; error = false; show(); })
      .catch(function () { if (timer) clearTimeout(timer); error = true; show(); });
  }
  document.addEventListener("DOMContentLoaded", load);
  document.addEventListener("langchange", show);
})();
