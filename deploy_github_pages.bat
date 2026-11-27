@echo off
chcp 65001 >nul
echo === 正在推送《流沙滑块消消乐》至 https://github.com/chunlan1995/sand-block-puzzle ===
git init
git checkout -B main
git add index.html .nojekyll manifest.json icon.svg README.md audio
git commit -m "Deploy Sand Block Puzzle H5 to GitHub Pages"
git remote remove origin 2>nul
git remote add origin https://github.com/chunlan1995/sand-block-puzzle.git
git push -u origin main --force
echo.
echo [完成] 已推送至 main 分支！稍等约 30-60 秒即可访问：
echo https://chunlan1995.github.io/sand-block-puzzle/
pause
