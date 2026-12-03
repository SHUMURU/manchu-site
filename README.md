# 满语交流社· Manju Gisun Commons — 网站

满文·满语爱好者社区网站。纯静态 HTML/CSS/JS，无需构建、无需服务器代码，免费部署在 **GitHub Pages**：<https://shumuru.github.io/manchu-site/>。社区发帖使用 GitHub Discussions（免费）。

## 本地打开

```bash
cd /workspace/manchu-site && python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/
```
（直接双击 index.html 用 file:// 打开也能浏览，语言文件都是 .js，不依赖 fetch。）

## 页面

| 文件 | 内容 |
|---|---|
| index.html | 首页：主视觉、竖排满文 manju gisun、宗旨、导览卡片、最近更新 |
| learn.html | 学习区：入门 PDF、进阶教程入口、读本与四本转写对照专书 |
| reader.html?t=… | 在线读本（样张）：尸语、满蒙消遣、字法举一歌、满汉类书、庸言知旨、算法纂要 |
| dictionary.html | 入门 60 词；搜索时可同时查找进阶教程词表 7,465 条 |
| texts.html | 文献库列表、校对进度，以及内容来源与许可 |
| input.html | 满文输入：输入穆麟德夫转写 → 竖排 Unicode 满文，可复制；页顶链接到 ime/ |
| ime/ | 满文输入法（PWA）：带词典联想、下一词联想、学习选词、一键转竖排满文、离线可用、可添加到主屏幕。含例句面板（书中真实例句＋自拟·待核的日常句，懒加载）。源码与数据脚本在 /workspace/manchu-ime，用 tools/publish.sh 同步到这里 |
| community.html | 社区：说明如何用 GitHub 发帖、按分类发新讨论、最近讨论列表，以及 giscus 公共讨论区 |
| thread.html | 旧帖子页，会跳转到 GitHub Discussions |
| about.html | 关于·加入我们（#join 参与方式、路线图）|
| login.html / register.html | 说明发帖使用 GitHub 账号，并链到 github.com/login 与 github.com/signup |
| 404.html | GitHub Pages 的 404 页 |

## 多语言（i18n）

- 界面语言：**中文（zh）、English（en）、日本語（ja）**。右上角下拉切换，选择记在 `localStorage`（键 `mgc-lang`），也可用 `?lang=en` 指定。
- 字典文件：`assets/i18n/zh.js`、`en.js`、`ja.js`。页面元素用 `data-i18n="键名"` 取词。
- **韩语槽位**：`assets/i18n/ko.js` 已有全部键（值为空）和 `ready:false`，所以切换器里显示灰色「한국어（准备中）」，暂时不可选。上线韩语时：把 ko.js 每个键填上译文，把 `ready` 改成 `true`，不用改任何页面。词典数据里每个词条也已留好 `ko` 字段。
- 字体：按 `lang` 属性选字形——中文用 Noto Sans SC、日文用 Noto Sans JP、韩文用 Noto Sans KR（都是只含本站用字的子集 woff2，放在 `assets/fonts/`），拉丁字母用 Nunito。

## 满文显示

- 满文都是真正的 Unicode 满文（U+1800 区），`lang="mnc"`，字体 Noto Sans Mongolian（随站打包为 woff2），CSS `writing-mode: vertical-lr` 竖排。字头/字中/字尾形由浏览器（HarfBuzz）自动选择；已在 Chrome 无头截图里和教程用的 HarfBuzz SVG 渲染逐形对比过，一致。
- 转写→满文的转换在 `assets/js/mnc.js`，映射与教程的 `mnc.py` 相同；另支持 v/uu=ū、x=š、z=ž，sy 里的 y→ᡟ，英文逗号句号→满文标点。


## 进阶教程与转写对照专书

- **进阶教程**只做链接，不复制课文：<https://shumuru.github.io/Manchu-advanced/>（对话篇 18 课、档案篇 13 课、词表篇 7,465 条、语法速查）。词典搜索会一并查找词表篇的本地副本 `assets/js/vocab-advanced.js`。
- **转写对照专书**（清代原书＋我们的转写、译文和语法注）：

| 书 | 在线样张 | PDF（`assets/pdf/`） |
|---|---|---|
| 《清文字法举一歌》 | 寿荣原序、第 1 节 | `zifajiuyige.pdf`（已去掉 2022 年整理序，262 页） |
| 《满汉类书》 | 桑额原序、卷一「天类」（已去掉整理本按语） | 暂不提供：现稿含 2022 年整理本的凡例、整理序、按语、补入词条和罕用词汇编 |
| 《庸言知旨新编》 | 宜兴原序、第 1 篇（附日文译） | `yongyan-zhizhi.pdf`（已去掉 2017、2023 年整理序，222 页） |
| 《算法纂要总纲》 | 第 1 章定位法（附日文译） | `suanfa-zunyao.pdf`（已去掉 2021 年整理序，337 页；注栏仍有少量「整理者注」） |

没有收录任何现代整理本的扫描页。详见文献库和关于页的「内容来源与许可」。

## 社区讨论（免费、无需自建后台）

社区发帖和回复都走仓库的 **[GitHub Discussions](https://github.com/SHUMURU/manchu-site/discussions)**，网站本身仍是静态页面，不花钱、也不需要数据库。

- 社区页嵌入 [giscus](https://giscus.app/)：公共讨论区对应一条固定标题的 Discussion（「满语交流社 · 公共讨论区」）。读本页、词典页也有按页面路径划分的留言。
- 发帖需要免费的 GitHub 账号。访客可先到 [注册页](https://github.com/signup) 注册，再用 GitHub 登录后发言。
- 「最近的讨论」列表通过 GitHub 公开 API 读取（不需要令牌）。点分类按钮会打开发新讨论的页面。
- 欢迎帖：[欢迎来到满语交流社 · Welcome · ようこそ](https://github.com/SHUMURU/manchu-site/discussions/1)（Announcements）。若要把它置顶，请在该帖页面用 GitHub 网页点 **Pin discussion**（公开 API 目前不能置顶）。

切换界面语言时，giscus 会同步换成中文、英语或日语。

## 部署到 GitHub Pages（免费）

> 先注册/登录 GitHub（github.com）。仓库需要设为 **Public**（公开）才能免费使用 Pages。网址会是 `https://你的用户名.github.io/仓库名/`。全站用相对路径，放在子路径下也能正常工作。

### 方法 A：电脑（旧电脑也行，只要有浏览器）

1. GitHub 右上角 **＋ → New repository**，名字例如 `manchu-site`，选 **Public**，点 **Create repository**。
2. 在新仓库页面点 **uploading an existing file**（或 **Add file → Upload files**）。
3. 打开本文件夹 `manchu-site`，**全选里面的所有文件和 `assets` 文件夹**，一起拖进网页（Chrome、Edge、Firefox 都支持拖文件夹）。全站共不到 50 个文件，一次就能传完（网页上传一次最多 100 个文件、单个文件最大 25 MB）。
4. 页面下方点 **Commit changes**。
5. 打开仓库的 **Settings → Pages**，Source 选 **Deploy from a branch**，Branch 选 **main**、文件夹选 **/ (root)**，点 **Save**。
6. 等 1–3 分钟刷新 Settings → Pages，上方会显示网址，点开就是网站。

以后要更新：同样用 Upload files 把改过的文件再拖进去，同名文件会被覆盖。

### 方法 B：手机（iPhone / Android 浏览器）

手机网页一次上传很难保留文件夹结构，所以改为**只上传一个 zip**，让 GitHub 自动解压发布：

1. 把 `manchu-site.zip`（整站压缩包）存到手机的“文件”App（iCloud Drive / 本机）里。
2. 用手机浏览器打开 github.com 并登录（建议在浏览器菜单里切到“桌面版网站”，按钮更全）。新建 **Public** 仓库，例如 `manchu-site`。
3. 仓库页 **Add file → Upload files → choose your files**，选 `manchu-site.zip`，点 **Commit changes**。
4. 再点 **Add file → Create new file**，文件名一栏输入：`.github/workflows/pages.yml`（输入 `/` 会自动变成文件夹），把下面「工作流内容」整段粘贴进去，点 **Commit changes**。
5. 打开 **Settings → Pages**，Source 选 **GitHub Actions**。
6. 打开 **Actions** 标签页，等“Deploy to GitHub Pages”变成绿色 ✓（约 1–2 分钟），点进去能看到网址。

以后要更新：重新上传新的 `manchu-site.zip`（覆盖旧的）即可，会自动重新发布。

#### 工作流内容（`.github/workflows/pages.yml`）

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - name: Prepare site
        run: |
          mkdir -p _site
          if [ -f manchu-site.zip ]; then
            unzip -q manchu-site.zip -d _site
            if [ ! -f _site/index.html ]; then
              d=$(dirname "$(find _site -name index.html | head -1)")
              cp -r "$d"/. _site/
            fi
          else
            rsync -a --exclude '.git' --exclude '.github' ./ _site/
          fi
          touch _site/.nojekyll
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: _site
      - id: deployment
        uses: actions/deploy-pages@v4
```

（这个工作流在电脑上也能用：仓库里没有 zip 时，它会直接发布仓库里的文件。）

## 目前的限制

- 社区发帖已经可以使用（GitHub Discussions + giscus）。登录/注册页不再收集本站密码，而是引导到 GitHub。
- 词典的编辑功能尚未开放。入门词的英文释义是机器草拟、未经审核（页面上已标注）；中文、日文释义来自两本教程。dzi（字）标【待核】。搜索时可查找进阶词表，默认列表仍只显示入门词。
- 在线读本以样张为主，不是全书；满文字形由转写自动生成。《庸言知旨》《算法纂要》样张有日文译。《满汉类书》不提供全书 PDF。
- 韩语界面未上线（槽位已留好）。

## 重新生成（可选，开发用）

生成脚本在站外的 `/workspace/manchu-site-tools/`：`strings.py`（三语文案）、`dictdata.py`（词条）、`build_data.py`（i18n、词典、读本数据、单词雪碧图）、`build_pages.py`（各页面）、`build_fonts.sh`（字体子集，改了文字后要重跑）。 社区、登录、注册页、学习区／文献库新增内容，以及相关 i18n 键已在仓库里直接维护；重新生成页面时请不要覆盖这些改动，也不要只跑旧的 `build_data.py`（它不会生成新的读本样张）。
