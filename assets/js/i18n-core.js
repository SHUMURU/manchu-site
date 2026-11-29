/* 先于各语言文件加载。Loaded before the per-language dictionaries. */
window.I18N = {};
window.I18N_META = {
  zh: { ready: true, label: "中文", htmlLang: "zh-Hans" },
  en: { ready: true, label: "English", htmlLang: "en" },
  ja: { ready: true, label: "日本語", htmlLang: "ja" }
  /* ko: 由 assets/i18n/ko.js 注册（目前 ready:false） */
};
