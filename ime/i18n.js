/* IME 界面四语（批2，2026-12-17）：语言跟随主站 localStorage "mgc-lang"，
 * 也可用 ?lang=zh|en|ja|ko 指定；页眉下拉切换并写回同一键。
 * 只译用户可见文案（按钮/标签/提示/面板标题）；汉译满规则数据、
 * 关于/说明长文暂保持中文（后续批次）。译文为机器翻译，欢迎校对。 */
(function () {
  var D = {
    zh: {
      title: "满文输入", home: "← 满语交流社", font_down: "缩小字号", font_up: "放大字号",
      ta_label: "拉丁满文（穆麟德夫转写）", ta_ph: "在这里打穆麟德夫转写，例如 bi manju gisun be tacimbi",
      clear: "清空", cand_label: "候选词", more: "更多<br>▾", less: "收起<br>▴", more_aria: "展开全部候选",
      exbar: "查看例句", exbar_none: "查看例句（先打一个词）", exbar_word: "查看「{w}」的例句",
      exbar_toast: "先打一个词，再看例句", forms_go: "变形 ›", space: "空格", backspace: "退格",
      conv: "转成满文 ▼", conv_up: "收起满文", read: "朗读", read_aria: "朗读输入框内容", stop: "停止",
      copy_lat: "复制拉丁", copy_mnc: "复制满文", copied: "已复制", copy_fail: "复制失败，请长按文字手动复制",
      out_title: "满文（竖排）", size: "字号",
      out_hint: "满文为 Unicode（U+1800 区），复制后可粘贴到微信、备忘录、Obsidian 等。对方设备要有满文字体才能正确显示。",
      history: "单词历史", history_hint: "查过或选过的单词会自动留在这里，最多 300 个。记录只保存在这台设备的浏览器里，输入法和词典共用；点单词可重新查看例句。",
      history_empty: "还没有记录。查看一个词的例句，或选一个候选词后，这里会留下来。",
      history_clear: "清空历史", history_clear_q: "清空全部单词历史？", history_del: "删除历史",
      help: "输入说明 · 快捷键", phon: "满语发音：元音·辅音·十二字头",
      sibe: "锡伯语有声例句（157 句，Mini Buleku）", settings: "设置",
      opt_auto: "自动替换 x v uu z zh", opt_wikt: "候选里包含副词典（维基词典）",
      opt_corpus: "候选里包含语料词（部分无释义）", opt_ja: "显示日文释义（有的话）",
      opt_forms: "打完动词按空格后，先显示它的变形",
      reset_learn: "清除学习记录", reset_q: "清除学习记录？", check_update: "检查更新",
      about: "关于 · 词典来源与许可", version: "版本", back_home: "返回满语交流社",
      insert_word: "插入这个词", close: "关闭", back_verb: "返回上一个动词",
      updated: "有新版本，已更新", no_match: "没有匹配的词", start_typing: "开始打字就会出现候选词",
      no_cand: "没有候选", no_gloss: "（无释义）", corpus_nogloss: "语料词·无释义",
      tag_form: "变形", tag_next: "联想", tag_check: "待核", tag_sibe: "锡伯语", tag_tr: "转译·待核",
      tag_wiki: "维基", tag_corpus: "语料", tag_added: "补词", tag_en_unchecked: "英文未核对",
      all_forms: "全部 {w} 的变形", all_forms_full: "全部 {w} 的变形（完整列表、说明、例句）",
      form_of: "变形：{w} 的{label}", form_tap: "点一下：把刚打的词换成这个形式",
      gloss_zh: "汉：", gloss_ja: "日：", gloss_en: "英：", gloss_ko: "韩：", gloss_fr: "法：",
      mt_badge: "机器翻译·待校订",
      src_primary: "主词典 ", src_wiki: "维基词典（CC BY-SA 4.0）", src_added: "补释义层新词",
      src_corpus: "语料词：在你的转写文本里出现 {n} 次，词典未收", gloss_src: " · 释义来源：",
      ex_btn: "例句", form_btn: "变形", ex_aria: "查看{w}的例句", form_aria: "查看{w}的变形",
      added_input: "已加到输入框", inserted: "已插入 ", cleared: "已清除", nothing: "还没有内容",
      clear_all_q: "清空全部文字？",
      lookup: "查词", lookup_sub: "汉→满 · 满→汉", lookup_mode_zh: "汉→满 ⇄", lookup_mode_mnc: "满→汉 ⇄",
      lookup_ph_zh: "输入中文（或日文）查满语", lookup_ph_mnc: "输入拉丁转写查中文",
      lookup_hint_zh: "输入中文或日文，例如：水、马、学习、说话、人",
      lookup_hint_mnc: "输入穆麟德夫拉丁转写，例如：muke、tacimbi",
      tier_exact: "完全相同", tier_prefix: "开头相同", tier_contains: "包含",
      found_n: "找到 {n} 个词", found_first: "，先显示 {n} 个", show_more: "再显示 {n} 个",
      not_found: "没有找到「{q}」。可以换个说法，或者用更短的词再试。",
      no_match_dot: "没有匹配的词。", mnc_cands: "满→汉：{n} 个候选",
      sent_exact: "例句原译", sent_ref: "满语参考·待核",
      sent_none: "没有找到整句译法，可以换个说法，或者用更短的词再试。",
      view_words: "查看逐词", seg_contains: "（没有整条释义，按包含查）", seg_none: "没有找到。",
      lang_label: "语言"
    },
    en: {
      title: "Manchu input", home: "← Manju Gisun Commons", font_down: "Smaller text", font_up: "Larger text",
      ta_label: "Latin Manchu (Möllendorff transliteration)", ta_ph: "Type Möllendorff transliteration here, e.g. bi manju gisun be tacimbi",
      clear: "Clear", cand_label: "Candidates", more: "More<br>▾", less: "Less<br>▴", more_aria: "Show all candidates",
      exbar: "View examples", exbar_none: "View examples (type a word first)", exbar_word: "Examples for “{w}”",
      exbar_toast: "Type a word first, then view examples", forms_go: "Forms ›", space: "Space", backspace: "Backspace",
      conv: "Convert to Manchu script ▼", conv_up: "Hide Manchu script", read: "Read aloud", read_aria: "Read the input aloud", stop: "Stop",
      copy_lat: "Copy Latin", copy_mnc: "Copy Manchu", copied: "Copied", copy_fail: "Copy failed; long-press the text to copy manually",
      out_title: "Manchu script (vertical)", size: "Size",
      out_hint: "The Manchu script is Unicode (U+1800 block); paste it into WeChat, Notes, Obsidian, etc. The other device needs a Manchu font to display it.",
      history: "Word history", history_hint: "Words you look up or pick are kept here, up to 300. Stored only in this device's browser, shared with the dictionary; tap a word to see its examples again.",
      history_empty: "Nothing yet. View a word's examples or pick a candidate and it will appear here.",
      history_clear: "Clear history", history_clear_q: "Clear all word history?", history_del: "Delete history entry",
      help: "Input help · Shortcuts", phon: "Manchu pronunciation: vowels · consonants · twelve heads",
      sibe: "Sibe audio examples (157 sentences, Mini Buleku)", settings: "Settings",
      opt_auto: "Auto-replace x v uu z zh", opt_wikt: "Include secondary dictionary (Wiktionary) in candidates",
      opt_corpus: "Include corpus words (some without glosses)", opt_ja: "Show Japanese glosses (when available)",
      opt_forms: "After a verb + space, show its forms first",
      reset_learn: "Clear learning record", reset_q: "Clear the learning record?", check_update: "Check for updates",
      about: "About · Dictionary sources & licences", version: "Version", back_home: "Back to Manju Gisun Commons",
      insert_word: "Insert this word", close: "Close", back_verb: "Back to previous verb",
      updated: "New version installed", no_match: "No matching words", start_typing: "Start typing to see candidates",
      no_cand: "No candidates", no_gloss: "(no gloss)", corpus_nogloss: "Corpus word · no gloss",
      tag_form: "form", tag_next: "next", tag_check: "to verify", tag_sibe: "Sibe", tag_tr: "retranslated · to verify",
      tag_wiki: "Wiktionary", tag_corpus: "corpus", tag_added: "added", tag_en_unchecked: "English unverified",
      all_forms: "All forms of {w}", all_forms_full: "All forms of {w} (full list, notes, examples)",
      form_of: "Form: {label} of {w}", form_tap: "Tap: replace the word you typed with this form",
      gloss_zh: "ZH: ", gloss_ja: "JA: ", gloss_en: "EN: ", gloss_ko: "KO: ", gloss_fr: "FR: ",
      mt_badge: "Machine translation · to proofread",
      src_primary: "Main dictionary ", src_wiki: "Wiktionary (CC BY-SA 4.0)", src_added: "Added gloss layer",
      src_corpus: "Corpus word: appears {n} times in your transliterations, not in the dictionary", gloss_src: " · Gloss source: ",
      ex_btn: "Examples", form_btn: "Forms", ex_aria: "View examples for {w}", form_aria: "View forms of {w}",
      added_input: "Added to input", inserted: "Inserted ", cleared: "Cleared", nothing: "Nothing yet",
      clear_all_q: "Clear all text?",
      lookup: "Look up", lookup_sub: "Chinese→Manchu · Manchu→Chinese", lookup_mode_zh: "ZH→Manchu ⇄", lookup_mode_mnc: "Manchu→ZH ⇄",
      lookup_ph_zh: "Type Chinese (or Japanese) to find Manchu", lookup_ph_mnc: "Type Latin transliteration to find Chinese",
      lookup_hint_zh: "Type Chinese or Japanese, e.g. 水、马、学习、说话、人",
      lookup_hint_mnc: "Type Möllendorff transliteration, e.g. muke, tacimbi",
      tier_exact: "Exact", tier_prefix: "Starts with", tier_contains: "Contains",
      found_n: "Found {n} words", found_first: ", showing first {n}", show_more: "Show {n} more",
      not_found: "No match for “{q}”. Try another wording, or a shorter word.",
      no_match_dot: "No matching words.", mnc_cands: "Manchu→Chinese: {n} candidates",
      sent_exact: "Example translation", sent_ref: "Manchu reference · to verify",
      sent_none: "No whole-sentence rendering found; try another wording or shorter words.",
      view_words: "Word by word", seg_contains: "(no whole gloss; matched by containment)", seg_none: "Not found.",
      lang_label: "Language"
    },
    ja: {
      title: "満文入力", home: "← 満語交流社", font_down: "文字を小さく", font_up: "文字を大きく",
      ta_label: "ラテン満文（メレンドルフ転写）", ta_ph: "ここにメレンドルフ転写を入力、例：bi manju gisun be tacimbi",
      clear: "クリア", cand_label: "候補", more: "もっと<br>▾", less: "閉じる<br>▴", more_aria: "候補をすべて表示",
      exbar: "例文を見る", exbar_none: "例文を見る（先に単語を入力）", exbar_word: "「{w}」の例文",
      exbar_toast: "先に単語を入力してから例文を見てください", forms_go: "活用 ›", space: "スペース", backspace: "バックスペース",
      conv: "満文に変換 ▼", conv_up: "満文を閉じる", read: "読み上げ", read_aria: "入力内容を読み上げ", stop: "停止",
      copy_lat: "ラテンをコピー", copy_mnc: "満文をコピー", copied: "コピーしました", copy_fail: "コピー失敗。長押しで手動コピーしてください",
      out_title: "満文（縦書き）", size: "字号",
      out_hint: "満文は Unicode（U+1800 区）です。WeChat、メモ、Obsidian などに貼れます。相手の端末に満文字体が必要です。",
      history: "単語履歴", history_hint: "調べた・選んだ単語が最大300件まで残ります。この端末のブラウザ内のみ保存、辞書と共有。単語をタップで例文を再表示。",
      history_empty: "まだ記録がありません。単語の例文を見るか候補を選ぶとここに残ります。",
      history_clear: "履歴をクリア", history_clear_q: "単語履歴をすべて消しますか？", history_del: "履歴を削除",
      help: "入力説明 · ショートカット", phon: "満語の発音：母音・子音・十二字頭",
      sibe: "シベ語音声例文（157文、Mini Buleku）", settings: "設定",
      opt_auto: "x v uu z zh を自動置換", opt_wikt: "候補に副辞書（ウィクショナリー）を含む",
      opt_corpus: "候補にコーパス語を含む（一部釈義なし）", opt_ja: "日本語釈義を表示（ある場合）",
      opt_forms: "動詞＋スペースの後、まず活用形を表示",
      reset_learn: "学習記録を消去", reset_q: "学習記録を消去しますか？", check_update: "更新を確認",
      about: "このサイトについて · 辞書の出典とライセンス", version: "バージョン", back_home: "満語交流社に戻る",
      insert_word: "この単語を挿入", close: "閉じる", back_verb: "前の動詞に戻る",
      updated: "新しいバージョンに更新しました", no_match: "一致する単語がありません", start_typing: "入力すると候補が出ます",
      no_cand: "候補なし", no_gloss: "（釈義なし）", corpus_nogloss: "コーパス語・釈義なし",
      tag_form: "活用", tag_next: "連想", tag_check: "要確認", tag_sibe: "シベ語", tag_tr: "再訳・要確認",
      tag_wiki: "ウィキ", tag_corpus: "コーパス", tag_added: "補語", tag_en_unchecked: "英語未確認",
      all_forms: "{w} の活用すべて", all_forms_full: "{w} の活用すべて（一覧・説明・例文）",
      form_of: "活用：{w} の{label}", form_tap: "タップ：入力した単語をこの形に置換",
      gloss_zh: "中：", gloss_ja: "日：", gloss_en: "英：", gloss_ko: "韓：", gloss_fr: "仏：",
      mt_badge: "機械翻訳・校訂待ち",
      src_primary: "主辞書 ", src_wiki: "ウィクショナリー（CC BY-SA 4.0）", src_added: "補釈義層の新語",
      src_corpus: "コーパス語：転写テキストに {n} 回出現、辞書未収", gloss_src: " · 釈義の出典：",
      ex_btn: "例文", form_btn: "活用", ex_aria: "{w}の例文を見る", form_aria: "{w}の活用を見る",
      added_input: "入力欄に追加しました", inserted: "挿入しました ", cleared: "クリアしました", nothing: "まだ内容がありません",
      clear_all_q: "すべての文字を消しますか？",
      lookup: "単語検索", lookup_sub: "中→満 · 満→中", lookup_mode_zh: "中→満 ⇄", lookup_mode_mnc: "満→中 ⇄",
      lookup_ph_zh: "中国語（または日本語）で満語を検索", lookup_ph_mnc: "ラテン転写で中国語を検索",
      lookup_hint_zh: "中国語または日本語を入力、例：水、马、学习、说话、人",
      lookup_hint_mnc: "メレンドルフ転写を入力、例：muke、tacimbi",
      tier_exact: "完全一致", tier_prefix: "前方一致", tier_contains: "部分一致",
      found_n: "{n} 語見つかりました", found_first: "、まず {n} 語を表示", show_more: "さらに {n} 語表示",
      not_found: "「{q}」は見つかりません。別の言い方か短い語で試してください。",
      no_match_dot: "一致する単語がありません。", mnc_cands: "満→中：候補 {n} 件",
      sent_exact: "例文の原訳", sent_ref: "満語参考・要確認",
      sent_none: "文全体の訳が見つかりません。別の言い方か短い語で試してください。",
      view_words: "語ごとを見る", seg_contains: "（釈義全体なし、部分一致で検索）", seg_none: "見つかりません。",
      lang_label: "言語"
    },
    ko: {
      title: "만주 문자 입력", home: "← 만주어 교류회", font_down: "글자 작게", font_up: "글자 크게",
      ta_label: "라틴 만주어 (뮐렌도르프 전사)", ta_ph: "여기에 뮐렌도르프 전사를 입력하세요. 예: bi manju gisun be tacimbi",
      clear: "지우기", cand_label: "후보", more: "더 보기<br>▾", less: "접기<br>▴", more_aria: "후보 전체 펼치기",
      exbar: "예문 보기", exbar_none: "예문 보기 (먼저 단어를 입력)", exbar_word: "「{w}」 예문",
      exbar_toast: "먼저 단어를 입력한 뒤 예문을 보세요", forms_go: "활용 ›", space: "스페이스", backspace: "백스페이스",
      conv: "만주 문자로 변환 ▼", conv_up: "만주 문자 접기", read: "읽어주기", read_aria: "입력 내용 읽어주기", stop: "정지",
      copy_lat: "라틴 복사", copy_mnc: "만주 문자 복사", copied: "복사했습니다", copy_fail: "복사 실패. 길게 눌러 수동으로 복사하세요",
      out_title: "만주 문자 (세로쓰기)", size: "글자 크기",
      out_hint: "만주 문자는 유니코드(U+1800 영역)입니다. 위챗, 메모, Obsidian 등에 붙여넣을 수 있습니다. 상대 기기에 만주 문자 글꼴이 필요합니다.",
      history: "단어 기록", history_hint: "찾아보거나 선택한 단어가 최대 300개까지 남습니다. 이 기기의 브라우저에만 저장되며 사전과 공유됩니다. 단어를 누르면 예문을 다시 볼 수 있습니다.",
      history_empty: "아직 기록이 없습니다. 단어 예문을 보거나 후보를 선택하면 여기에 남습니다.",
      history_clear: "기록 지우기", history_clear_q: "단어 기록을 모두 지울까요?", history_del: "기록 삭제",
      help: "입력 설명 · 단축키", phon: "만주어 발음: 모음·자음·십이자두",
      sibe: "시버어 음성 예문 (157문장, Mini Buleku)", settings: "설정",
      opt_auto: "x v uu z zh 자동 치환", opt_wikt: "후보에 부사전(위키낱말사전) 포함",
      opt_corpus: "후보에 코퍼스 단어 포함 (일부 뜻풀이 없음)", opt_ja: "일본어 뜻풀이 표시 (있을 경우)",
      opt_forms: "동사 입력 후 스페이스를 누르면 활용형 먼저 표시",
      reset_learn: "학습 기록 지우기", reset_q: "학습 기록을 지울까요?", check_update: "업데이트 확인",
      about: "소개 · 사전 출처와 라이선스", version: "버전", back_home: "만주어 교류회로 돌아가기",
      insert_word: "이 단어 삽입", close: "닫기", back_verb: "이전 동사로 돌아가기",
      updated: "새 버전으로 업데이트했습니다", no_match: "일치하는 단어가 없습니다", start_typing: "입력을 시작하면 후보가 나타납니다",
      no_cand: "후보 없음", no_gloss: "(뜻풀이 없음)", corpus_nogloss: "코퍼스 단어·뜻풀이 없음",
      tag_form: "활용", tag_next: "연상", tag_check: "확인 필요", tag_sibe: "시버어", tag_tr: "재번역·확인 필요",
      tag_wiki: "위키", tag_corpus: "코퍼스", tag_added: "보충어", tag_en_unchecked: "영어 미확인",
      all_forms: "{w} 활용 전체", all_forms_full: "{w} 활용 전체 (목록·설명·예문)",
      form_of: "활용: {w}의 {label}", form_tap: "누르기: 입력한 단어를 이 형태로 교체",
      gloss_zh: "중: ", gloss_ja: "일: ", gloss_en: "영: ", gloss_ko: "한: ", gloss_fr: "프: ",
      mt_badge: "기계 번역·교정 대기",
      src_primary: "주사전 ", src_wiki: "위키낱말사전 (CC BY-SA 4.0)", src_added: "보충 뜻풀이층 새 단어",
      src_corpus: "코퍼스 단어: 전사 텍스트에 {n}회 등장, 사전 미수록", gloss_src: " · 뜻풀이 출처: ",
      ex_btn: "예문", form_btn: "활용", ex_aria: "{w} 예문 보기", form_aria: "{w} 활용 보기",
      added_input: "입력란에 추가했습니다", inserted: "삽입했습니다 ", cleared: "지웠습니다", nothing: "아직 내용이 없습니다",
      clear_all_q: "모든 글자를 지울까요?",
      lookup: "단어 찾기", lookup_sub: "중→만 · 만→중", lookup_mode_zh: "중→만 ⇄", lookup_mode_mnc: "만→중 ⇄",
      lookup_ph_zh: "중국어(또는 일본어)로 만주어 찾기", lookup_ph_mnc: "라틴 전사로 중국어 찾기",
      lookup_hint_zh: "중국어 또는 일본어를 입력하세요. 예: 水、马、学习、说话、人",
      lookup_hint_mnc: "뮐렌도르프 전사를 입력하세요. 예: muke, tacimbi",
      tier_exact: "완전 일치", tier_prefix: "앞부분 일치", tier_contains: "포함",
      found_n: "{n}개 단어를 찾았습니다", found_first: ", 먼저 {n}개 표시", show_more: "{n}개 더 보기",
      not_found: "「{q}」를 찾지 못했습니다. 다른 표현이나 더 짧은 단어로 시도하세요.",
      no_match_dot: "일치하는 단어가 없습니다.", mnc_cands: "만→중: 후보 {n}개",
      sent_exact: "예문 원역", sent_ref: "만주어 참고·확인 필요",
      sent_none: "문장 전체 번역을 찾지 못했습니다. 다른 표현이나 더 짧은 단어로 시도하세요.",
      view_words: "단어별로 보기", seg_contains: "(뜻풀이 전체 없음, 포함으로 검색)", seg_none: "찾지 못했습니다.",
      lang_label: "언어"
    }
  };
  var LANGS = ["zh", "en", "ja", "ko"];
  function detect() {
    var q = null, saved = null;
    try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    try { saved = localStorage.getItem("mgc-lang"); } catch (e) {}
    var cands = [q, saved].concat(((navigator.languages || [navigator.language || "zh"])).map(function (x) { return (x || "").slice(0, 2).toLowerCase(); }));
    for (var i = 0; i < cands.length; i++) if (LANGS.indexOf(cands[i]) >= 0) return cands[i];
    return "zh";
  }
  var lang = detect();
  function t(key, vars) {
    var s = (D[lang] && D[lang][key]) || D.zh[key] || key;
    if (vars) for (var k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }
  function apply(root) {
    root = root || document;
    root.querySelectorAll("[data-ime-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-ime-i18n")); });
    root.querySelectorAll("[data-ime-i18n-html]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-ime-i18n-html")); });
    root.querySelectorAll("[data-ime-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-ime-i18n-ph"))); });
    root.querySelectorAll("[data-ime-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-ime-i18n-aria"))); });
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  }
  window.IME_I18N = { D: D, lang: lang, t: t, apply: apply };
  document.addEventListener("DOMContentLoaded", function () {
    apply(document);
    var sel = document.getElementById("imeLangSel");
    if (sel) {
      sel.value = lang;
      sel.addEventListener("change", function () {
        try { localStorage.setItem("mgc-lang", sel.value); } catch (e) {}
        location.reload();
      });
    }
  });
})();
