# 满语之家（暂名）· Manju Gisun Commons — 网站原型

满文·满语爱好者社区的**可点击原型**。纯静态 HTML/CSS/JS，无需构建、无需服务器代码，可以原样免费部署到 **GitHub Pages**。

## 本地打开

```bash
cd /workspace/manchu-site && python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/
```
（直接双击 index.html 用 file:// 打开也能浏览，语言文件都是 .js，不依赖 fetch。）

## 页面

| 文件 | 内容 |
|---|---|
| index.html | 首页：主视觉、竖排满文站名 manju gisun i boo、宗旨、导览卡片、最近更新 |
| learn.html | 学习区：中文版/日文版入门 PDF、《尸语故事》《满蒙消遣》PDF 与在线读本入口、英文版/韩文版“即将推出” |
| reader.html?t=shiyu01 / manmeng01 / manmeng02 | 在线读本：由「逐句对照」md 生成的表格，竖排示例句，可切换表格内满文列 |
| dictionary.html | 演示词典：60 词，竖排满文＋转写＋中/日/英释义，可搜索、按词性筛选 |
| texts.html | 文献库列表与校对进度 |
| input.html | 满文输入：输入穆麟德夫转写 → 竖排 Unicode 满文，可复制 |
| community.html / thread.html?id=1..6 | 社区（示例数据）|
| about.html | 关于·加入我们（#join 参与方式、路线图）|
| login.html / register.html | 登录/注册（原型，不发送任何数据）|
| 404.html | GitHub Pages 的 404 页 |

## 多语言（i18n）

- 界面语言：**中文（zh）、English（en）、日本語（ja）**。右上角下拉切换，选择记在 `localStorage`（键 `mgc-lang`），也可用 `?lang=en` 指定。
- 字典文件：`assets/i18n/zh.js`、`en.js`、`ja.js`。页面元素用 `data-i18n="键名"` 取词。
- **韩语槽位**：`assets/i18n/ko.js` 已有全部键（值为空）和 `ready:false`，所以切换器里显示灰色「한국어（准备中）」，暂时不可选。上线韩语时：把 ko.js 每个键填上译文，把 `ready` 改成 `true`，不用改任何页面。词典数据里每个词条也已留好 `ko` 字段。
- 字体：按 `lang` 属性选字形——中文用 Noto Sans SC、日文用 Noto Sans JP、韩文用 Noto Sans KR（都是只含本站用字的子集 woff2，放在 `assets/fonts/`），拉丁字母用 Nunito。

## 满文显示

- 满文都是真正的 Unicode 满文（U+1800 区），`lang="mnc"`，字体 Noto Sans Mongolian（随站打包为 woff2），CSS `writing-mode: vertical-lr` 竖排。字头/字中/字尾形由浏览器（HarfBuzz）自动选择；已在 Chrome 无头截图里和教程用的 HarfBuzz SVG 渲染逐形对比过，一致。
- 转写→满文的转换在 `assets/js/mnc.js`，映射与教程的 `mnc.py` 相同；另支持 v/uu=ū、x=š、z=ž，sy 里的 y→ᡟ，英文逗号句号→满文标点。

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

## 原型的限制

- 登录、注册、发帖、编辑词条都只是界面，没有后台；社区帖子全部是示例数据。
- 词典的英文释义是机器草拟、未经审核（页面上已标注）；中文、日文释义来自两本教程。dzi（字）标【待核】。
- 在线读本的译文和注释目前只有中文；表格里的满文是由转写自动生成的。
- 韩语界面未上线（槽位已留好）。

## 重新生成（可选，开发用）

生成脚本在站外的 `/workspace/manchu-site-tools/`：`strings.py`（三语文案）、`dictdata.py`（词条）、`build_data.py`（i18n、词典、读本数据、单词雪碧图）、`build_pages.py`（各页面）、`build_fonts.sh`（字体子集，改了文字后要重跑）。
