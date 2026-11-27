# 流沙滑块消消乐 (Sand Block Puzzle H5)

纯静态 HTML5 + Canvas 2D 物理流沙益智游戏（内置 10 大章节 100 关原创绘本彩砂插画、无缝木琴欢快背景音乐、SIV 防篡改加密存档码与自定义传图造关），可直接通过 [GitHub Pages](https://docs.github.com/en/pages/quickstart) 零成本免审托管，手机微信、Safari、Chrome 与电脑浏览器点开即玩。

## 1 分钟上线步骤

1. 在 GitHub 新建一个公开仓库（Public），例如 `sand-block-puzzle`。
2. 上传并推送本目录全部文件：
   - **方式 A（双击脚本一键推送）**：在解压目录双击 `deploy_github_pages.bat`，粘贴仓库地址回车即可自动推送到 `main` 分支。
   - **方式 B（网页拖拽上传）**：在新建仓库页面点击 `uploading an existing file`，将本目录下的 `index.html`、`audio`、`manifest.json`、`icon.svg`、`.nojekyll` 拖入并点击 `Commit changes`。
3. 开启 [GitHub Pages 发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)：
   - 进入仓库 **Settings -> Pages**。
   - 若使用脚本推送了 `.github/workflows/deploy-pages.yml`，将 **Source** 设为 **GitHub Actions**；若通过网页直接拖拽上传，将 **Source** 设为 **Deploy from a branch**（分支选 `main` / `/(root)`）并点击 **Save**。
4. 等待约 30–60 秒后，即可直接访问 `https://<你的用户名>.github.io/sand-block-puzzle/`（手机端打开链接或发到微信聊天框均可全屏畅玩，通关支持原生 H5 一键邀请好友，道具全局每 5 分钟离线/在线自动补充并同步至加密存档码）。
