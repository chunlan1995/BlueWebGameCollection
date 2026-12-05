@echo off
chcp 65001 >nul
echo === 正在推送 10000 关新版《流沙滑块消消乐》至 https://github.com/chunlan1995/sand-block-puzzle ===
git init
git checkout -B main
git add index.html .nojekyll manifest.json icon.svg README.md audio
git commit -m "feat: organic hybrid sand physics combining vertical cascade and cohesive steep slump"
git remote remove origin 2>nul
git remote add origin https://github.com/chunlan1995/sand-block-puzzle.git
git push -u origin main --force
echo.
echo [完成] 已推送至 main 分支！稍等约 30-60 秒刷新线上页面即可体验 10000 关新版（原本地存档完全保留）！
pause
