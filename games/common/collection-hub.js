/* BlueWebGameCollection — Multi-Game Registry, Independent Star Engine,
 * Multi-Game Loading Screen, 10,000-Level Parallel Saga Map & Per-Level Picker
 */
(function () {
  const GAMES = [];

  function getShortName(g) {
    if (!g) return '';
    if (g.shortName) return g.shortName;
    if (g.id === 'sand') return '流沙';
    if (g.id === 'blade') return '飞刀';
    return g.name || g.id;
  }

  function ensureParallelStore(slot) {
    if (!slot) return {};
    if (!slot.gameStars || typeof slot.gameStars !== 'object') {
      slot.gameStars = {};
    }
    for (const g of GAMES) {
      if (!slot.gameStars[g.id]) slot.gameStars[g.id] = {};
    }
    if (!slot.gameStars.sand) slot.gameStars.sand = {};
    if (!slot.gameStars.blade) slot.gameStars.blade = {};

    // Backfill legacy sand stars once so existing saves keep their Sand stars
    if (!slot._parallelMigrated && slot.stars) {
      for (const k in slot.stars) {
        if (Object.prototype.hasOwnProperty.call(slot.stars, k)) {
          const v = Number(slot.stars[k]) || 0;
          if (v > 0 && !(Number(slot.gameStars.sand[k]) > 0)) {
            slot.gameStars.sand[k] = v;
          }
        }
      }
      slot._parallelMigrated = true;
    }
    return slot.gameStars;
  }

  function sumGameMap(starMap) {
    if (!starMap) return { cleared: 0, stars: 0 };
    let cleared = 0;
    let stars = 0;
    for (const k in starMap) {
      if (Object.prototype.hasOwnProperty.call(starMap, k)) {
        const v = Math.max(0, Math.min(3, Number(starMap[k]) || 0));
        if (v > 0) {
          cleared++;
          stars += v;
        }
      }
    }
    return { cleared, stars };
  }

  function formatStars(n) {
    const v = Math.max(0, Math.min(3, Number(n) || 0));
    if (v === 0) return '未通关';
    return '★'.repeat(v) + '☆'.repeat(3 - v);
  }

  function formatStarsCompact(n) {
    const v = Math.max(0, Math.min(3, Number(n) || 0));
    return '★'.repeat(v) + '☆'.repeat(3 - v);
  }

  function registerGame(def) {
    if (!def || !def.id) return;
    const idx = GAMES.findIndex((g) => g.id === def.id);
    if (idx >= 0) GAMES[idx] = def;
    else GAMES.push(def);
  }

  function getEngine() {
    return window.SandBlockGame && window.SandBlockGame.engine;
  }

  function getGameLevelStars(slot, gameId, levelId) {
    const gs = ensureParallelStore(slot);
    return Math.max(0, Math.min(3, Number(gs[gameId] && gs[gameId][levelId]) || 0));
  }

  function getLevelIndependentStarSum(slot, levelId) {
    const gs = ensureParallelStore(slot);
    let sum = 0;
    for (const g of GAMES) {
      sum += Math.max(0, Math.min(3, Number(gs[g.id] && gs[g.id][levelId]) || 0));
    }
    return sum;
  }

  function getParallelStats(slot) {
    const gs = ensureParallelStore(slot);
    const byGame = {};
    let totalStarsSum = 0;
    for (const g of GAMES) {
      const s = sumGameMap(gs[g.id]);
      byGame[g.id] = s;
      totalStarsSum += s.stars;
    }
    const unifiedCleared = sumGameMap(slot && slot.stars).cleared;
    const totalLevels = (window.SandBlockGame && window.SandBlockGame.CAMPAIGN_LEVELS && window.SandBlockGame.CAMPAIGN_LEVELS.length) || 10000;
    const gameCount = Math.max(1, GAMES.length);
    return {
      byGame,
      sandCleared: (byGame.sand && byGame.sand.cleared) || 0,
      sandStars: (byGame.sand && byGame.sand.stars) || 0,
      bladeCleared: (byGame.blade && byGame.blade.cleared) || 0,
      bladeStars: (byGame.blade && byGame.blade.stars) || 0,
      totalStarsSum,
      maxStarsSum: totalLevels * 3 * gameCount,
      unifiedCleared,
      totalLevels,
      gameCount
    };
  }

  function recordGameWin(gameId, levelId, stars) {
    const eng = getEngine();
    if (!eng || !eng.saves) return null;
    const slot = eng.saves.getActiveSlot();
    const gs = ensureParallelStore(slot);
    if (!gs[gameId]) gs[gameId] = {};

    const clamped = Math.max(1, Math.min(3, Number(stars) || 1));
    const prevGame = Number(gs[gameId][levelId]) || 0;
    gs[gameId][levelId] = Math.max(prevGame, clamped);

    let maxAcrossGames = Number(slot.stars[levelId]) || 0;
    for (const gid in gs) {
      if (Object.prototype.hasOwnProperty.call(gs, gid)) {
        const gv = Number(gs[gid][levelId]) || 0;
        if (gv > maxAcrossGames) maxAcrossGames = gv;
      }
    }
    slot.stars[levelId] = maxAcrossGames;
    slot.updatedAt = Date.now();
    eng.saves.persist();

    return {
      unifiedStars: slot.stars[levelId],
      levelStarSum: getLevelIndependentStarSum(slot, levelId),
      sandStars: Number(gs.sand[levelId]) || 0,
      bladeStars: Number(gs.blade[levelId]) || 0,
      stats: getParallelStats(slot)
    };
  }

  let pickerEl = null;
  function ensurePickerDom() {
    if (pickerEl) return pickerEl;
    const stageWrap = document.getElementById('stage-wrap') || document.body;
    const wrap = document.createElement('div');
    wrap.id = 'bgc-picker-overlay';
    wrap.className = 'bgc-overlay';
    wrap.innerHTML = `
      <div class="bgc-picker-card" role="dialog" aria-modal="true">
        <div class="bgc-picker-head">
          <div>
            <div class="bgc-picker-title" id="bgc-picker-title">第 1 关 · 选择通关玩法</div>
            <div class="bgc-picker-sub" id="bgc-picker-sub">第一章</div>
          </div>
          <button class="bgc-close-btn" id="bgc-picker-close" type="button" aria-label="关闭">✕</button>
        </div>
        <div class="bgc-parallel-bar" id="bgc-parallel-bar"></div>
        <div class="bgc-game-list" id="bgc-game-list"></div>
        <div class="bgc-picker-foot">每个玩法在本关独立计算 0–3★ 并累计进总星数；任意玩法通关本关即可解锁下一关。</div>
      </div>
    `;
    stageWrap.appendChild(wrap);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) closeLevelPicker();
    });
    wrap.querySelector('#bgc-picker-close').addEventListener('click', closeLevelPicker);
    pickerEl = wrap;
    return pickerEl;
  }

  function closeLevelPicker() {
    if (pickerEl) pickerEl.classList.remove('open');
  }

  function openLevelPicker(levelIndex) {
    const eng = getEngine();
    if (!eng || !window.SandBlockGame) return;
    const levels = window.SandBlockGame.CAMPAIGN_LEVELS;
    const lvl = levels[levelIndex];
    if (!lvl) return;

    const slot = eng.saves.getActiveSlot();
    const gs = ensureParallelStore(slot);
    const stats = getParallelStats(slot);
    const ch = eng.saves.getChapterForLevel(lvl.id);
    const lvSum = getLevelIndependentStarSum(slot, lvl.id);

    const el = ensurePickerDom();
    el.querySelector('#bgc-picker-title').textContent = `第 ${lvl.id} 关 · ${lvl.title || '闯关挑战'}`;
    el.querySelector('#bgc-picker-sub').textContent =
      `${ch ? ch.name + ' · ' : ''}本关累计 ★${lvSum}/${GAMES.length * 3}`;
    el.querySelector('#bgc-parallel-bar').innerHTML =
      `<span>总星 <b>★${stats.totalStarsSum}</b></span>` +
      GAMES.map((g) => {
        const st = stats.byGame[g.id] || { cleared: 0, stars: 0 };
        return `<span>${g.icon} <b>★${st.stars}</b>(${st.cleared}关)</span>`;
      }).join('');

    const listEl = el.querySelector('#bgc-game-list');
    listEl.innerHTML = '';
    for (const g of GAMES) {
      const gStars = Number((gs[g.id] && gs[g.id][lvl.id]) || 0);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bgc-game-card ${g.id === 'blade' ? 'blade-card' : ''}`;
      btn.innerHTML = `
        <div class="bgc-game-icon">${g.icon}</div>
        <div class="bgc-game-meta">
          <div class="bgc-game-name">${g.name} <span class="bgc-game-tag">${g.tag}</span></div>
          <div class="bgc-game-desc">${g.desc}</div>
          <div class="bgc-game-stars">本玩法星级：${formatStars(gStars)}</div>
        </div>
        <div class="bgc-play-pill">${gStars > 0 ? '再玩' : '开战'}</div>
      `;
      btn.addEventListener('click', () => {
        closeLevelPicker();
        g.launch(levelIndex, lvl, eng);
      });
      listEl.appendChild(btn);
    }

    el.classList.add('open');
  }

  function launchSandLevel(levelIndex) {
    const eng = getEngine();
    if (!eng) return;
    if (window.BladeStringSlicer) window.BladeStringSlicer.close(false);
    eng.modal = null;
    eng.initLevel(levelIndex);
    eng.screen = 'game';
    eng.state.paused = false;
    eng.sfx.startBgm();
  }

  // Register Game #1: Sand Block Puzzle
  registerGame({
    id: 'sand',
    shortName: '流沙',
    name: '流沙滑块消消乐',
    icon: '🏜️',
    tag: '策略消除',
    desc: '拖拽彩块吸附同色流沙，巧算步数冲三星',
    accent: '#d97706',
    launch: (levelIndex) => launchSandLevel(levelIndex)
  });

  // Multi-game Loading / Splash Screen Renderer
  function renderMultiGameSplash(ctx) {
    const cx = this.W * 0.5;
    const cy = this.H * 0.36;

    this.drawStorybookCabinet(ctx, cx - 78, cy - 96, 156, 84, 24);
    const gList = GAMES.length ? GAMES : [{ icon: '🏜️', shortName: '流沙' }];
    const spacing = Math.min(54, 130 / Math.max(1, gList.length));
    const startX = cx - ((gList.length - 1) * spacing) * 0.5;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    gList.forEach((g, idx) => {
      const ix = startX + idx * spacing;
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(251, 191, 36, 0.25)' : 'rgba(236, 72, 153, 0.22)';
      this.roundRect(ctx, ix - 22, cy - 76, 44, 44, 13);
      ctx.fill();
      ctx.font = '24px sans-serif';
      ctx.fillText(g.icon || '🎮', ix, cy - 53);
    });

    ctx.fillStyle = '#3f2310';
    ctx.font = '900 22px sans-serif';
    ctx.fillText('BlueWebGameCollection', cx, cy + 12, this.W - 36);

    ctx.fillStyle = '#9a5219';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`万关多玩法并行闯关合集 · 已收录 ${gList.length} 款玩法`, cx, cy + 38);

    const pillW = Math.min(136, (this.W - 52) / Math.max(1, gList.length));
    const pillGap = 8;
    const totalPillW = gList.length * pillW + (gList.length - 1) * pillGap;
    let px = cx - totalPillW * 0.5;
    gList.forEach((g, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(254, 243, 199, 0.92)' : 'rgba(30, 27, 46, 0.9)';
      this.roundRect(ctx, px, cy + 56, pillW, 28, 14);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = idx % 2 === 0 ? '#f59e0b' : '#8b5cf6';
      ctx.stroke();
      ctx.fillStyle = idx % 2 === 0 ? '#78350f' : '#f8fafc';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(`${g.icon} ${getShortName(g)}`, px + pillW * 0.5, cy + 70.5, pillW - 10);
      px += pillW + pillGap;
    });

    const prog = Math.max(0.08, Math.min(1, 1 - (this.splashTimer || 0) / 1.4));
    const barW = Math.min(220, this.W - 80);
    const barX = cx - barW * 0.5;
    const barY = cy + 102;
    ctx.fillStyle = 'rgba(180, 120, 60, 0.22)';
    this.roundRect(ctx, barX, barY, barW, 8, 4);
    ctx.fill();
    const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    grad.addColorStop(0, '#f59e0b');
    grad.addColorStop(1, '#ec4899');
    ctx.fillStyle = grad;
    this.roundRect(ctx, barX, barY, barW * prog, 8, 4);
    ctx.fill();

    ctx.fillStyle = '#8a5a32';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('正在加载 10,000 关独立星级档案 · 适龄提示 8+', cx, barY + 22);

    const boxY = this.H - this.botSafe - 104;
    ctx.fillStyle = 'rgba(255, 250, 242, 0.86)';
    this.roundRect(ctx, 20, boxY, this.W - 40, 88, 16);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#e2b784';
    ctx.stroke();

    ctx.fillStyle = '#9a5219';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('《健康游戏忠告》', cx, boxY + 20);
    ctx.fillStyle = '#6b4223';
    ctx.font = '11px sans-serif';
    ctx.fillText('抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。', cx, boxY + 43);
    ctx.fillText('适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。', cx, boxY + 64);
  }

  // Multi-Game Compatible 10,000-Level Saga Map Renderer (with Independent Per-Game Stars on Every Node!)
  function renderMultiGameMapScreen(ctx) {
    const CHAPTERS = window.SandBlockGame.CHAPTERS;
    const CAMPAIGN_LEVELS = window.SandBlockGame.CAMPAIGN_LEVELS;
    const slot = this.saves.getActiveSlot();
    const stats = getParallelStats(slot);
    const totalStars = stats.totalStarsSum;
    const maxStars = stats.maxStarsSum;
    const frontierIdx = this.saves.getFrontierIndex(slot);

    const padX = 12;
    const cardW = this.W - padX * 2;
    let curY = this.topSafe;

    const headH = 56;
    this.drawStorybookCabinet(ctx, padX, curY, cardW, headH, 16);

    ctx.fillStyle = '#fef3c7';
    this.roundRect(ctx, padX + 9, curY + 9, 38, 38, 11);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '20px sans-serif';
    ctx.fillText('🎮', padX + 28, curY + 28.5);

    const sndW = 34, btnW = 55, btnH = 32;
    const sndX = padX + cardW - sndW - 9;
    const artX = sndX - btnW - 5;
    const saveX = artX - btnW - 5;
    const maxTitleW = Math.max(82, saveX - (padX + 54) - 6);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3f2310';
    ctx.font = `900 ${maxTitleW < 115 ? 12.5 : 14}px sans-serif`;
    ctx.fillText('万关多玩法合集', padX + 54, curY + 19, maxTitleW);

    this.drawStar(ctx, padX + 60, curY + 38, 6.0, true);
    ctx.fillStyle = '#9a4d18';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText(`${totalStars} / ${maxStars}`, padX + 71, curY + 38.5);

    this.drawTactileButton(ctx, saveX, curY + 12, btnW, btnH, 10, 'cream');
    this.drawTactileButton(ctx, artX, curY + 12, btnW, btnH, 10, 'cream');
    this.drawTactileButton(ctx, sndX, curY + 12, sndW, btnH, 10, 'cream');

    this.drawVectorIcon(ctx, 'save', saveX + 14, curY + 28, 6.2);
    this.drawVectorIcon(ctx, 'art', artX + 14, curY + 28, 6.2);
    this.drawVectorIcon(ctx, this.sfx.muted ? 'music-off' : 'music-on', sndX + sndW * 0.5 - (this.sfx.muted ? 0 : 1.5), curY + 28 - (this.sfx.muted ? 0 : 1.2), 7.2);
    this.drawMusicTrackBadge(ctx, sndX, curY + 12, sndW, btnH);

    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('存档', saveX + 25, curY + 28.5);
    ctx.fillText('传图', artX + 25, curY + 28.5);

    this.addHit('map-saves', saveX, curY + 12, btnW, btnH, 'open-saves', null, 2);
    this.addHit('map-art', artX, curY + 12, btnW, btnH, 'custom-art', null, 2);
    this.addHit('map-snd', sndX, curY + 12, sndW, btnH, 'toggle-sound', null, 2);

    curY += headH + 6;

    // Independent Per-Game Progress Ribbon
    const ribH = 26;
    ctx.fillStyle = 'rgba(255, 248, 235, 0.92)';
    this.roundRect(ctx, padX, curY, cardW, ribH, 10);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#e2c295';
    ctx.stroke();

    const segW = cardW / Math.max(1, GAMES.length);
    GAMES.forEach((g, idx) => {
      const gs = stats.byGame[g.id] || { cleared: 0, stars: 0 };
      const sx = padX + idx * segW;
      if (idx > 0) {
        ctx.strokeStyle = 'rgba(180, 120, 60, 0.28)';
        ctx.beginPath();
        ctx.moveTo(sx, curY + 5);
        ctx.lineTo(sx, curY + ribH - 5);
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = idx % 2 === 0 ? '#78350f' : '#4c1d95';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`${g.icon} ${getShortName(g)} ★${gs.stars} (${gs.cleared}关)`, sx + segW * 0.5, curY + ribH * 0.5 + 0.5, segW - 8);
    });

    curY += ribH + 6;

    const ddH = 34;
    const jumpW = 54;
    const ddW = cardW - jumpW - 6;
    const curCh = CHAPTERS.find((c) => c.id === this.activeDropdownChapterId) || CHAPTERS[0];
    const curChLen = curCh.endLevel - curCh.startLevel + 1;
    let curChStars = 0;
    for (let lid = curCh.startLevel; lid <= curCh.endLevel; lid++) {
      curChStars += getLevelIndependentStarSum(slot, lid);
    }

    this.drawTactileButton(ctx, padX, curY, ddW, ddH, 12, this.chapterDropdownOpen ? 'amber' : 'cream');
    this.drawVectorIcon(ctx, 'map', padX + 16, curY + ddH * 0.5, 6.0);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(curCh.name, padX + 27, curY + ddH * 0.5 + 0.5, Math.max(80, ddW - 118));

    ctx.textAlign = 'right';
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`★${curChStars}/${curChLen * 3 * stats.gameCount} ${this.chapterDropdownOpen ? '▲' : '▼'}`, padX + ddW - 10, curY + ddH * 0.5 + 0.5);
    this.addHit('dd-bar', padX, curY, ddW, ddH, 'toggle-dd', null, 5);

    const jumpX = padX + ddW + 6;
    this.drawTactileButton(ctx, jumpX, curY, jumpW, ddH, 12, 'cream');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('跳关', jumpX + jumpW * 0.5, curY + ddH * 0.5 + 0.5);
    this.addHit('map-jump', jumpX, curY, jumpW, ddH, 'open-jump-box', null, 5);

    const ddBottomY = curY + ddH;
    curY += ddH + 8;

    const botBarH = 48;
    const streamH = this.H - this.botSafe - botBarH - 8 - curY;
    this.mapViewportBox = { x: padX, y: curY, w: cardW, h: streamH };

    ctx.save();
    this.roundRect(ctx, padX, curY, cardW, streamH, 18);
    const sbg = ctx.createLinearGradient(0, curY, 0, curY + streamH);
    sbg.addColorStop(0, '#eef8f3');
    sbg.addColorStop(0.5, '#fff7ed');
    sbg.addColorStop(1, '#f8eefc');
    ctx.fillStyle = sbg;
    ctx.fill();
    ctx.clip();

    ctx.strokeStyle = 'rgba(234, 168, 86, 0.32)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let sy = -40; sy < streamH + 60; sy += 24) {
      const wy = sy + (this.mapScrollY % 24);
      const wx = padX + cardW * 0.5 + Math.sin((sy + this.mapScrollY) * 0.015) * (cardW * 0.24);
      if (sy === -40) ctx.moveTo(wx, curY + sy);
      else ctx.lineTo(wx, curY + wy);
    }
    ctx.stroke();

    let vy = 12;
    let frontierOffsetY = 0;
    const nodeW = Math.floor((cardW - 20) * 0.90);
    const nodeH = 70;
    const rowStep = nodeH + 10;

    for (let cIdx = 0; cIdx < CHAPTERS.length; cIdx++) {
      const ch = CHAPTERS[cIdx];
      this.chapterAnchorsY[ch.id] = ch.id === 1 ? 0 : Math.max(0, vy - 8);
      const gateOpen = this.saves.isGateOpen(ch, slot);

      const chH = gateOpen ? 28 : 38;
      const chDrawY = curY + vy - this.mapScrollY;
      if (chDrawY + chH >= curY - 10 && chDrawY <= curY + streamH + 10) {
        if (!gateOpen) {
          this.drawTactileButton(ctx, padX + 12, chDrawY, cardW - 24, chH, 11, 'amber');
          ctx.textAlign = 'left';
          ctx.fillStyle = '#3f2310';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText(`🔒 ${ch.name}`, padX + 22, chDrawY + chH * 0.5 + 0.5);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#9a3412';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.fillText(`需 ${ch.reqStars}★ 解锁`, padX + cardW - 22, chDrawY + chH * 0.5 + 0.5);

          if (!this.chapterDropdownOpen && !this.modal) {
            const clipTop = Math.max(curY, chDrawY);
            const clipBot = Math.min(curY + streamH, chDrawY + chH);
            if (clipBot > clipTop) {
              this.addHit(`gate-${ch.id}`, padX + 12, clipTop, cardW - 24, clipBot - clipTop, 'tap-gate', ch.id, 1);
            }
          }
        } else {
          ctx.fillStyle = 'rgba(224, 179, 124, 0.25)';
          this.roundRect(ctx, padX + 14, chDrawY, cardW - 28, chH, 9);
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#6b3812';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.fillText(`${ch.name} (${ch.startLevel}-${ch.endLevel}关)`, padX + cardW * 0.5, chDrawY + chH * 0.5 + 0.5);
        }
      }
      vy += chH + 10;

      const chCount = ch.endLevel - ch.startLevel + 1;
      const chBlockH = chCount * rowStep;

      if (frontierIdx >= ch.startLevel - 1 && frontierIdx <= ch.endLevel - 1) {
        frontierOffsetY = Math.max(0, vy + (frontierIdx - (ch.startLevel - 1)) * rowStep - 90);
      }

      const blockScreenTop = curY + vy - this.mapScrollY;
      const blockScreenBot = blockScreenTop + chBlockH;
      if (blockScreenBot < curY - 16 || blockScreenTop > curY + streamH + 16) {
        vy += chBlockH;
        continue;
      }

      const kStart = Math.max(0, Math.floor((this.mapScrollY - vy - 16) / rowStep));
      const kEnd = Math.min(chCount - 1, Math.ceil((this.mapScrollY + streamH - vy + 16) / rowStep));

      for (let k = kStart; k <= kEnd; k++) {
        const gIdx = (ch.startLevel - 1) + k;
        const lvl = CAMPAIGN_LEVELS[gIdx];
        if (!lvl) continue;
        const mod = gIdx % 4;
        const nx = mod === 0 ? padX + 10 : (mod === 2 ? padX + cardW - 10 - nodeW : padX + Math.floor((cardW - nodeW) * 0.5));
        const drawY = curY + vy + k * rowStep - this.mapScrollY;
        const acc = this.saves.getLevelAccess(lvl.id, slot);
        const isFrontier = acc.unlocked && gIdx === frontierIdx;

        if (drawY + nodeH >= curY - 12 && drawY <= curY + streamH + 12) {
          this.drawTactileButton(ctx, nx, drawY, nodeW, nodeH, 15, isFrontier ? 'amber' : (acc.unlocked ? 'cream' : 'muted'));

          const thumb = this.getLevelThumbCanvas(lvl, !acc.unlocked);
          ctx.save();
          this.roundRect(ctx, nx + 8, drawY + 10, 52, 50, 9);
          ctx.clip();
          ctx.drawImage(thumb, nx + 8, drawY + 10, 52, 50);
          ctx.restore();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = isFrontier ? '#b45309' : '#d6b084';
          this.roundRect(ctx, nx + 8, drawY + 10, 52, 50, 9);
          ctx.stroke();

          const tx = nx + 68;
          const rightBadgeW = isFrontier ? 44 : 26;
          const titleMaxW = Math.max(84, nodeW - 68 - rightBadgeW - 6);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = acc.unlocked ? '#3f2310' : '#786655';
          ctx.font = lvl.id >= 1000 ? 'bold 12.5px sans-serif' : 'bold 13.5px sans-serif';
          ctx.fillText(`第 ${lvl.id} 关 · ${lvl.title}`, tx, drawY + 22, titleMaxW);

          if (isFrontier) {
            ctx.fillStyle = '#059669';
            this.roundRect(ctx, nx + nodeW - 44, drawY + 12, 36, 18, 9);
            ctx.fill();
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText('当前', nx + nodeW - 26, drawY + 21.5);
          } else if (!acc.unlocked) {
            ctx.textAlign = 'right';
            ctx.fillStyle = '#8c7662';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('🔒', nx + nodeW - 10, drawY + 22);
          }

          // Independent Per-Game Star Pills Row
          const badgeAvailW = nodeW - 76;
          const badgeGap = 6;
          const badgeW = Math.floor((badgeAvailW - badgeGap * (GAMES.length - 1)) / Math.max(1, GAMES.length));
          const badgeY = drawY + 37;
          const badgeH = 23;
          GAMES.forEach((g, gPos) => {
            const bx = tx + gPos * (badgeW + badgeGap);
            const gStars = getGameLevelStars(slot, g.id, lvl.id);
            const isBlade = g.id === 'blade';
            ctx.fillStyle = !acc.unlocked
              ? 'rgba(148, 130, 112, 0.16)'
              : (isBlade ? 'rgba(30, 27, 48, 0.88)' : 'rgba(254, 243, 199, 0.92)');
            this.roundRect(ctx, bx, badgeY, badgeW, badgeH, 8);
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = !acc.unlocked
              ? 'rgba(148, 130, 112, 0.3)'
              : (gStars > 0 ? (isBlade ? '#ec4899' : '#f59e0b') : 'rgba(180, 140, 100, 0.35)');
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = 'bold 10.5px sans-serif';
            ctx.fillStyle = !acc.unlocked
              ? '#8c7662'
              : (gStars > 0 ? (isBlade ? '#fbbf24' : '#b45309') : (isBlade ? '#94a3b8' : '#a16207'));
            ctx.fillText(`${g.icon} ${formatStarsCompact(gStars)}`, bx + badgeW * 0.5, badgeY + badgeH * 0.5 + 0.5, badgeW - 6);
          });

          if (!this.chapterDropdownOpen && !this.modal) {
            const clipTop = Math.max(curY, drawY);
            const clipBot = Math.min(curY + streamH, drawY + nodeH);
            if (clipBot > clipTop) {
              this.addHit(`lv-${lvl.id}`, nx, clipTop, nodeW, clipBot - clipTop, 'tap-level', gIdx, 1);
            }
          }
        }
      }
      vy += chBlockH;
    }

    vy += 12;
    this.mapMaxScrollY = Math.max(0, vy - streamH);

    if (this.scrollMapToFrontierOnNextOpen) {
      this.scrollMapToFrontierOnNextOpen = false;
      this.mapScrollY = Math.min(this.mapMaxScrollY, frontierOffsetY);
    }

    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#dca970';
    this.roundRect(ctx, padX, curY, cardW, streamH, 18);
    ctx.stroke();

    const botY = curY + streamH + 8;
    const ruleW = 58;
    const playW = cardW - ruleW - 8;

    this.drawTactileButton(ctx, padX, botY, playW, botBarH, 14, 'green');
    ctx.fillStyle = '#052e16';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    const fLvl = CAMPAIGN_LEVELS[frontierIdx];
    const playTxt = slot.midGame
      ? `▶ 继续第 ${slot.midGame.levelId} 关`
      : `▶ 选择第 ${fLvl.id} 关玩法`;
    ctx.fillText(playTxt, padX + playW * 0.5, botY + botBarH * 0.5 + 0.5);
    this.addHit('quick-play', padX, botY, playW, botBarH, 'quick-play', null, 2);

    this.drawTactileButton(ctx, padX + playW + 8, botY, ruleW, botBarH, 14, 'cream');
    ctx.fillStyle = '#5c3010';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('玩法', padX + playW + 8 + ruleW * 0.5, botY + botBarH * 0.5 + 0.5);
    this.addHit('map-help', padX + playW + 8, botY, ruleW, botBarH, 'open-help', null, 2);

    if (this.chapterDropdownOpen) {
      const menuY = ddBottomY + 5;
      const menuH = Math.min(264, streamH - 12);
      this.ddMenuBox = { x: padX, y: menuY, w: cardW, h: menuH };

      ctx.save();
      ctx.fillStyle = 'rgba(255, 251, 245, 0.98)';
      this.roundRect(ctx, padX, menuY, cardW, menuH, 15);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d99148';
      ctx.stroke();
      ctx.clip();

      const itemH = 38;
      this.ddMaxScrollY = Math.max(0, CHAPTERS.length * (itemH + 4) + 12 - menuH);
      CHAPTERS.forEach((ch, idx) => {
        const iy = menuY + 6 + idx * (itemH + 4) - this.ddScrollY;
        if (iy + itemH < menuY || iy > menuY + menuH) return;
        const open = this.saves.isGateOpen(ch, slot);
        const chLen = ch.endLevel - ch.startLevel + 1;
        let stSum = 0;
        for (let lid = ch.startLevel; lid <= ch.endLevel; lid++) {
          stSum += getLevelIndependentStarSum(slot, lid);
        }
        const isSel = ch.id === this.activeDropdownChapterId;

        ctx.fillStyle = isSel ? '#fde68a' : 'rgba(226, 185, 138, 0.16)';
        this.roundRect(ctx, padX + 8, iy, cardW - 16, itemH, 9);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#3f2310';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(`${open ? '●' : '🔒'} ${ch.name} (${ch.startLevel}-${ch.endLevel})`, padX + 14, iy + itemH * 0.5, cardW - 116);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#b45309';
        ctx.fillText(`★${stSum}/${chLen * 3 * stats.gameCount}`, padX + cardW - 14, iy + itemH * 0.5);

        const cTop = Math.max(menuY, iy), cBot = Math.min(menuY + menuH, iy + itemH);
        if (cBot > cTop) {
          this.addHit(`dd-ch-${ch.id}`, padX + 8, cTop, cardW - 16, cBot - cTop, 'pick-chapter', ch.id, 8);
        }
      });
      ctx.restore();
    } else {
      this.ddMenuBox = null;
    }
  }

  function attachEngineHooks() {
    const eng = getEngine();
    if (!eng || eng.__bgcHooked) return;
    eng.__bgcHooked = true;

    eng.saves.getTotalStars = function (slot = this.getActiveSlot()) {
      return getParallelStats(slot).totalStarsSum;
    };
    eng.saves.getMaxStars = function () {
      return window.SandBlockGame.CAMPAIGN_LEVELS.length * 3 * Math.max(1, GAMES.length);
    };

    eng.renderSplash = renderMultiGameSplash.bind(eng);
    eng.renderMapScreen = renderMultiGameMapScreen.bind(eng);

    const origExecuteAction = eng.executeAction.bind(eng);
    eng.executeAction = function (action, payload) {
      if (action === 'tap-level') {
        this.chapterDropdownOpen = false;
        const lvl = window.SandBlockGame.CAMPAIGN_LEVELS[payload];
        const slot = this.saves.getActiveSlot();
        const acc = this.saves.getLevelAccess(lvl.id, slot);
        if (!acc.unlocked) {
          if (acc.reason === 'star_gate') this.modal = { type: 'gate', chapter: acc.chapter };
          else this.showToast(`通关第 ${acc.prevLevelId} 关解锁`);
          return;
        }
        openLevelPicker(payload);
        return;
      }
      if (action === 'quick-play') {
        const slot = this.saves.getActiveSlot();
        if (!slot.midGame) {
          this.chapterDropdownOpen = false;
          openLevelPicker(this.saves.getFrontierIndex(slot));
          return;
        }
      }
      return origExecuteAction(action, payload);
    };

    const origCheckVictory = eng.checkVictory.bind(eng);
    eng.checkVictory = function () {
      const wasWon = this.state && this.state.won;
      const res = origCheckVictory();
      if (!wasWon && this.state && this.state.won && !this.state.customLevel) {
        const lvl = this.getActiveLevelDef();
        const slot = this.saves.getActiveSlot();
        if (lvl && slot) {
          const earned = Number(slot.stars[lvl.id]) || 1;
          recordGameWin('sand', lvl.id, earned);
        }
      }
      return res;
    };

    ensureParallelStore(eng.saves.getActiveSlot());
  }

  function waitForBoot() {
    if (getEngine()) {
      attachEngineHooks();
    } else {
      setTimeout(waitForBoot, 50);
    }
  }
  if (typeof window !== 'undefined') {
    window.BlueGameCollection = {
      GAMES,
      registerGame,
      openLevelPicker,
      closeLevelPicker,
      launchSandLevel,
      recordGameWin,
      getGameLevelStars,
      getLevelIndependentStarSum,
      getParallelStats,
      ensureParallelStore,
      formatStars,
      attachEngineHooks
    };
    waitForBoot();
  }
})();
