# BlueWebGameCollection

一个专注于**收纳各种各样的小游戏玩法，并将其转换为闯关游戏**的 H5 网页小游戏合集仓库。无需下载安装，打开浏览器即可在手机与桌面端直接畅玩。

## 项目理念

- **多元玩法收纳**：持续收集、复刻并打磨各类有趣且易上手的休闲、益智、物理、动作等小游戏玩法。
- **万关并行闯关**：全仓库共享 109 章 / 10,000 关闯关地图，每一关均可自由选择任意已收录的小游戏来通关；各玩法独立累计星级并取最高星计入联合总进度，任意玩法过关即可解锁下一关。
- **轻量化模块化架构**：基于原生 HTML5 / Canvas / Web Audio 构建，按 `games/<game-id>/` 与 `games/common/` 清晰解耦，支持 GitHub Pages 直接访问与 PWA 添加到主屏幕。

## 已收录游戏

| 游戏名称 | 核心玩法与闯关改造 | 目录 | 状态 |
| :--- | :--- | :--- | :--- |
| **🏜️ 流沙滑块消消乐** | 结合经典方块拼接与 60Hz 均衡流沙物理，通过同色吸附消除完成 10,000 关步数三星挑战 | `games/sand-block-puzzle/` | 已上线 |
| **🗡️ 飞刀斩弦** | 空中翻刃对准刀尖、长按俯冲连斩彩弦并触发 4 阶武器进化；随关卡递进引入双韧弦、滑动铁栓与共振爆斩点 | `games/blade-string-slicer/` | 已上线 |
| *更多玩法筹备中* | 通过 `BlueGameCollection.registerGame()` 即可一键接入万关并行选关体系 | `games/` | 规划中 |

## 在线游玩与部署

- **GitHub Pages 在线访问**：`https://chunlan1995.github.io/BlueWebGameCollection/`
- **本地运行**：克隆仓库后使用任意本地静态服务器启动根目录 `index.html`。
- **快捷部署**：可使用根目录下的 `deploy_github_pages.bat`（Windows）或 `deploy_github_pages.sh`（macOS / Linux）快速推送更新。
