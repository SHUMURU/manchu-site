# 满文输入法 · 许可说明

- **程序代码**（index.html、app.js、engine.js、app.css、sw.js）：随 SHUMURU/manchu-site 仓库发布。mnc.js 与站点 assets/js/mnc.js 相同。
- **data/dict-primary.js**：SHUMURU/manchu-site 入门 60 词 + SHUMURU/Manchu-advanced 进阶词表（7,465 条）。保留原有「【待核】」标记与「英文未核对」标记。
- **data/dict-wiktionary.js**：Wiktionary 英文版、中文版满语词条（经 kaikki.org / wiktextract 提取，中文释义繁转简）。许可 CC BY-SA 4.0（https://creativecommons.org/licenses/by-sa/4.0/），并适用 GFDL；作者为维基词典编者。本文件按同一许可再发布。
- **data/ngram.js**：由用户自己的逐句对照转写统计的词频与双词联想。
- **fonts/NotoSansMongolian-Regular.woff2**：SIL Open Font License 1.1，见 fonts/OFL.txt。
- **tts/ 机器合成朗读音频（单声道 mp3（词头、变形、例句；2026.12.06-22 起，不含发音栏））**：用 Piper（https://github.com/rhasspy/piper ，MIT）合成，满语转写由本项目的音位映射（tools/mnc_phon.py、tools/lib_ph.py）直接转成音素交给 Piper，是电脑合成声音，不是母语者录音。两个声音：**男声 ♂ sl_SI-artur-medium**（斯洛文尼亚语，语音数据来自 rhasspy/piper-voices，https://huggingface.co/rhasspy/piper-voices/tree/main/sl/sl_SI/artur/medium ），许可 **CC BY 4.0**（https://creativecommons.org/licenses/by/4.0/，需署名，页面「声音来源」处已署名；合成音频按同一许可提供）；**女声 ♀ pl_PL-gosia-medium**（波兰语，https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium ），许可 **CC0 1.0**（公共领域；合成音频同样按 CC0 提供）。
- **例句的男声（2026.12.08-29 起）**：与发音栏相同，用波兰语 **pl_PL-mc_speech-medium**（CC0 1.0）。词头/变形的男声仍是 sl_SI-artur-medium（CC BY 4.0），例句女声仍是 pl_PL-gosia-medium（CC0）。
- **发音栏（元音、辅音、十二字头）的 336 条机器合成音频（tts/ 下另一套文件名；2026.12.07-27 起只有这一个声音，没有男女两套）**：用 Piper 和波兰语声库 **pl_PL-mc_speech-medium** 合成；语音数据来自 rhasspy/piper-voices（https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/mc_speech/medium ），许可 **CC0 1.0（公共领域）**；合成音频同样按 CC0 提供。满语转写由本项目的音位映射（tools/mnc_phon.py）直接转成音素交给 Piper，是电脑合成声音，不是母语者录音。（-22 曾给发音栏用男声 sl_SI-artur 和女声 pl_PL-gosia，-27 起发音栏改回 mc_speech。）
- **tts/ 里仍沿用旧录音的 104 条**（词或句里有本项目音位映射认不出的字符，没有换成新声音）：土耳其语声音 **tr_TR-dfki-medium**，语音数据 © DFKI，许可 **CC BY-NC-SA 4.0**（https://creativecommons.org/licenses/by-nc-sa/4.0/）；这 104 条按同一许可（署名、非商业、相同方式共享）提供。其余音频不受这一条限制。
- **发音栏的发音描写**：摘自公版文献 Möllendorff 1892、Harlez 1884、Adam 1873、Gabelentz 1832、Fraser 1924、Wylie 1855、Zakharov 1875（archive.org 扫描件），注明页码；中文为转译，待核。示意图（侧面发音部位图、元音图）为本项目自绘。第一字头音节表顺序来自 Wikipedia「Manchu alphabet」。
- **锡伯语录音**：不存放在本站，点播放时从 minibuleku.github.io 取原文件；CC BY-NC-ND 4.0，不剪辑、不拼接。
