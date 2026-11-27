#!/usr/bin/env bash
set -e
echo "=== 正在推送《流沙滑块消消乐》至 https://github.com/chunlan1995/sand-block-puzzle ==="
git init
git checkout -B main
git add index.html .nojekyll manifest.json icon.svg README.md audio
git commit -m "Deploy Sand Block Puzzle H5 to GitHub Pages"
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/chunlan1995/sand-block-puzzle.git
git push -u origin main --force
echo "[完成] 稍等约 30-60 秒即可访问: https://chunlan1995.github.io/sand-block-puzzle/"
