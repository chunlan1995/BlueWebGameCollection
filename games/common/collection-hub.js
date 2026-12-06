/* BlueWebGameCollection — Extensible Multi-Game Registry, Independent Star Engine,
 * Multi-Game Loading Screen, Dual-Mode 10,000-Level Saga Map (Tabs + Per-Game Metadata)
 * & Multi-Game Level Picker
 */
(function () {
  const GAMES = [];
  const TAB_STORAGE_KEY = 'bgc_active_tab_v1';
  let activeTabId = null;
  let tabScrollOffset = 0;

  // Neutral realm names for the 109 chapters (10,000 levels) in All-Collection mode
  const COLLECTION_REALMS = [
    '启程之境', '初试锋芒', '渐入佳境', '风起云涌', '破局试炼',
    '巧思迷宫', '星火燎原', '疾风骤雨', '百炼成钢', '凌云问道',
    '千钧一发', '逐光之途', '沧海横流', '破晓奇境', '秘境深渊',
    '流光溢彩', '雷霆万钧', '天工开物', '群星闪耀', '登峰造极',
    '无双试炼', '幻境轮回', '万象归一', '终极殿堂'
  ];

  function getNeutralChapterName(ch) {
    if (!ch) return '第 1 章 · 启程之境';
    const id = Math.max(1, Number(ch.id) || 1);
    const realm = COLLECTION_REALMS[(id - 1) % COLLECTION_REALMS.length];
    const cycle = Math.floor((id - 1) / COLLECTION_REALMS.length);
    const suffix = cycle === 0 ? '' : (cycle === 1 ? '·进阶' : (cycle === 2 ? '·大师' : (cycle === 3 ? '·宗师' : '·传说')));
    return `第 ${id} 章 · ${realm}${suffix}`;
  }

  function getGameById(id) {
    return GAMES.find((g) => g.id === id) || null;
  }

  function readSavedTab() {
    try {
      return window.localStorage ? window.localStorage.getItem(TAB_STORAGE_KEY) : null;
    } catch (e) {
      return null;
    }
  }

  function writeSavedTab(tabId) {
    try {
      if (window.localStorage) window.localStorage.setItem(TAB_STORAGE_KEY, tabId);
    } catch (e) { /* ignore storage errors */ }
  }

  function getActiveTab(slot) {
    if (!activeTabId) {
      activeTabId = (slot && slot.lastSelectedTab) || readSavedTab() || 'all';
    }
    if (activeTabId !== 'all' && !getGameById(activeTabId)) {
      activeTabId = 'all';
    }
    return activeTabId;
  }

  function setActiveTab(tabId, slot, autoStartAudio = false) {
    const valid = (tabId === 'all' || !!getGameById(tabId)) ? tabId : 'all';
    activeTabId = valid;
    writeSavedTab(valid);
    const eng = getEngine();
    const targetSlot = slot || (eng && eng.saves && eng.saves.getActiveSlot && eng.saves.getActiveSlot());
    if (targetSlot) {
      targetSlot.lastSelectedTab = valid;
    }
    syncOuterTheme(valid, !!autoStartAudio);
    return valid;
  }

  function syncOuterTheme(tabId, autoStartAudio = false) {
    const g = tabId && tabId !== 'all' ? getGameById(tabId) : null;
    const themeName = (g && g.darkTheme) ? g.id : 'default';
    if (typeof document !== 'undefined' && document.body && document.body.dataset) {
      document.body.dataset.bgcTheme = themeName;
    }
    const eng = getEngine();
    if (eng && eng.sfx && typeof eng.sfx.setBgmBank === 'function') {
      const bankId = (g && Array.isArray(g.bgmTracks) && g.bgmTracks.length) ? g.id : 'default';
      eng.sfx.setBgmBank(bankId, !!autoStartAudio);
    }
  }

  function drawDarkCabinet(ctx, eng, x, y, w, h, r = 16) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    eng.roundRect(ctx, x + 1, y + 6, w - 2, h, r);
    ctx.fill();
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1d1c36');
    bg.addColorStop(0.55, '#141629');
    bg.addColorStop(1, '#0e1020');
    ctx.fillStyle = bg;
    eng.roundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#6d52a8';
    ctx.stroke();
    // Subtle top neon highlight
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.32)';
    ctx.lineWidth = 1;
    eng.roundRect(ctx, x + 2, y + 2, w - 4, h - 4, Math.max(4, r - 2));
    ctx.stroke();
    // Corner neon rivets
    const pins = [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]];
    for (const [px, py] of pins) {
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ec4899';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDarkButton(ctx, eng, x, y, w, h, r = 10, variant = 'slate') {
    const palettes = {
      slate:   { lip: '#090b16', top: '#262947', bot: '#181b32', border: '#55478a' },
      magenta: { lip: '#831843', top: '#f472b6', bot: '#db2777', border: '#f9a8d4' },
      amber:   { lip: '#78350f', top: '#fbbf24', bot: '#d97706', border: '#fde68a' },
      violet:  { lip: '#3b0764', top: '#7c3aed', bot: '#5b21b6', border: '#c4b5fd' },
      muted:   { lip: '#0f1220', top: '#1d2133', bot: '#151828', border: '#334155' }
    };
    const p = palettes[variant] || palettes.slate;
    ctx.save();
    ctx.fillStyle = p.lip;
    eng.roundRect(ctx, x, y + 2.5, w, h, r);
    ctx.fill();
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, p.top);
    g.addColorStop(1, p.bot);
    ctx.fillStyle = g;
    eng.roundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = p.border;
    ctx.stroke();
    ctx.restore();
  }

  function drawDarkAmbientBackdrop(ctx, eng) {
    ctx.save();
    const bg = ctx.createLinearGradient(0, 0, 0, eng.H);
    bg.addColorStop(0, '#0c0e1c');
    bg.addColorStop(0.5, '#121024');
    bg.addColorStop(1, '#070812');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, eng.W, eng.H);

    // Subtle radial neon glow behind top & bottom
    const g1 = ctx.createRadialGradient(eng.W * 0.2, eng.H * 0.16, 10, eng.W * 0.2, eng.H * 0.16, eng.W * 0.72);
    g1.addColorStop(0, 'rgba(139, 92, 246, 0.22)');
    g1.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, eng.W, eng.H);

    const g2 = ctx.createRadialGradient(eng.W * 0.84, eng.H * 0.82, 10, eng.W * 0.84, eng.H * 0.82, eng.W * 0.65);
    g2.addColorStop(0, 'rgba(236, 72, 153, 0.16)');
    g2.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, eng.W, eng.H);

    // Subtle diagonal cyber-blade light streaks
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 2;
    for (let i = -1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 95, 0);
      ctx.lineTo(i * 95 + 140, eng.H);
      ctx.stroke();
    }
    ctx.restore();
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
    // Re-sync saved tab & outer theme/BGM bank when game scripts load after collection-hub.js
    const eng = getEngine();
    const slot = eng && eng.saves && eng.saves.getActiveSlot && eng.saves.getActiveSlot();
    const savedTab = (slot && slot.lastSelectedTab) || readSavedTab();
    if (savedTab === def.id) {
      activeTabId = def.id;
      syncOuterTheme(def.id, false);
    }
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

  function getChapterStarsForTab(slot, ch, tabId) {
    let sum = 0;
    if (tabId === 'all') {
      for (let lid = ch.startLevel; lid <= ch.endLevel; lid++) {
        sum += getLevelIndependentStarSum(slot, lid);
      }
    } else {
      for (let lid = ch.startLevel; lid <= ch.endLevel; lid++) {
        sum += getGameLevelStars(slot, tabId, lid);
      }
    }
    return sum;
  }

  function getChapterDisplayName(ch, tabId) {
    if (tabId !== 'all') {
      const g = getGameById(tabId);
      if (g && typeof g.getChapterName === 'function') {
        const custom = g.getChapterName(ch);
        if (custom) return custom;
      }
    }
    return getNeutralChapterName(ch);
  }

  function getGameLevelMetaSafe(game, lvl, eng) {
    if (game && typeof game.getLevelMeta === 'function') {
      try {
        const meta = game.getLevelMeta(lvl.id, lvl, eng);
        if (meta) return meta;
      } catch (e) { /* fallback below */ }
    }
    return {
      title: `${game ? game.name : '闯关挑战'}`,
      subtitle: (game && game.desc) || '',
      renderThumb: null
    };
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

    // Keep slot.stars[levelId] = max across games so level unlocking & legacy saves stay 100% compatible
    let maxAcrossGames = Number(slot.stars[levelId]) || 0;
    for (const gid in gs) {
      if (Object.prototype.hasOwnProperty.call(gs, gid)) {
        const gv = Number(gs[gid][levelId]) || 0;
        if (gv > maxAcrossGames) maxAcrossGames = gv;
      }
    }
    slot.stars[levelId] = maxAcrossGames;
    slot.lastSelectedTab = gameId;
    activeTabId = gameId;
    writeSavedTab(gameId);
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
            <div class="bgc-picker-title" id="bgc-picker-title">第 1 关 · 选择游玩玩法</div>
            <div class="bgc-picker-sub" id="bgc-picker-sub">第 1 章 · 启程之境</div>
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

  function launchGameLevel(game, levelIndex, lvl, eng) {
    if (!game) return;
    const targetEng = eng || getEngine();
    setActiveTab(game.id, targetEng && targetEng.saves && targetEng.saves.getActiveSlot());
    game.launch(levelIndex, lvl, targetEng);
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
    el.querySelector('#bgc-picker-title').textContent = `第 ${lvl.id} 关 · 选择游玩玩法`;
    el.querySelector('#bgc-picker-sub').textContent =
      `${getNeutralChapterName(ch)} · 本关累计 ★${lvSum}/${GAMES.length * 3}`;
    el.querySelector('#bgc-parallel-bar').innerHTML =
      `<span>总星 <b>★${stats.totalStarsSum}</b></span>` +
      GAMES.slice(0, 4).map((g) => {
        const st = stats.byGame[g.id] || { cleared: 0, stars: 0 };
        return `<span>${g.icon} <b>★${st.stars}</b>(${st.cleared}关)</span>`;
      }).join('');

    const listEl = el.querySelector('#bgc-game-list');
    listEl.innerHTML = '';
    for (const g of GAMES) {
      const gStars = Number((gs[g.id] && gs[g.id][lvl.id]) || 0);
      const meta = getGameLevelMetaSafe(g, lvl, eng);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bgc-game-card ${g.id === 'blade' ? 'blade-card' : ''}`;
      const metaText = meta.subtitle ? `${meta.title} · ${meta.subtitle}` : meta.title;
      btn.innerHTML = `
        <div class="bgc-game-icon">${g.icon}</div>
        <div class="bgc-game-meta">
          <div class="bgc-game-name">${g.name} <span class="bgc-game-tag">${g.tag}</span></div>
          <div class="bgc-game-lvlmeta">本关：${metaText}</div>
          <div class="bgc-game-stars">本玩法星级：${formatStars(gStars)}</div>
        </div>
        <div class="bgc-play-pill">${gStars > 0 ? '再玩' : '开战'}</div>
      `;
      btn.addEventListener('click', () => {
        closeLevelPicker();
        launchGameLevel(g, levelIndex, lvl, eng);
      });
      listEl.appendChild(btn);
    }

    el.classList.add('open');
  }

  function launchSandLevel(levelIndex) {
    const eng = getEngine();
    if (!eng) return;
    setActiveTab('sand', eng.saves && eng.saves.getActiveSlot(), true);
    if (window.BladeStringSlicer) window.BladeStringSlicer.close(false);
    eng.modal = null;
    eng.initLevel(levelIndex);
    eng.screen = 'game';
    eng.state.paused = false;
    eng.sfx.startBgm();
  }

  // Register Game #1: Sand Block Puzzle (with full extensible manifest)
  registerGame({
    id: 'sand',
    shortName: '流沙',
    name: '流沙滑块消消乐',
    icon: '🏜️',
    tag: '策略消除',
    desc: '拖拽彩块吸附同色流沙，巧算步数冲三星',
    accent: '#d97706',
    darkTheme: false,
    getChapterName: (ch) => ch && ch.name,
    getLevelMeta: (levelId, lvl, eng) => {
      const uniq = [];
      if (lvl && lvl.pieces) {
        for (const p of lvl.pieces) {
          if (!uniq.includes(p.color)) uniq.push(p.color);
        }
      }
      const colors = uniq.length || 3;
      return {
        title: (lvl && lvl.title) || `彩砂画作 #${levelId}`,
        subtitle: `${colors}色流沙 · 步数挑战`,
        renderThumb: (ctx, x, y, w, h, locked) => {
          if (!eng || !lvl || typeof eng.getLevelThumbCanvas !== 'function') return;
          const thumb = eng.getLevelThumbCanvas(lvl, locked);
          ctx.save();
          eng.roundRect(ctx, x, y, w, h, 9);
          ctx.clip();
          ctx.drawImage(thumb, x, y, w, h);
          ctx.restore();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = locked ? '#b8a896' : '#d6b084';
          eng.roundRect(ctx, x, y, w, h, 9);
          ctx.stroke();
        }
      };
    },
    headerActions: [
      {
        id: 'custom-art',
        label: '传图',
        iconType: 'art',
        onClick: (eng) => eng && eng.executeAction('custom-art')
      }
    ],
    launch: (levelIndex) => launchSandLevel(levelIndex)
  });

  // Draw neutral circular progress badge for All-Collection mode
  function drawCollectionProgressBadge(ctx, eng, x, y, w, h, lvSum, maxLvStars, unlocked, isFrontier) {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const r = Math.min(w, h) * 0.37;
    const pct = maxLvStars > 0 ? Math.min(1, lvSum / maxLvStars) : 0;
    const isMax = unlocked && lvSum >= maxLvStars && maxLvStars > 0;

    ctx.save();
    eng.roundRect(ctx, x, y, w, h, 10);
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    if (!unlocked) {
      bg.addColorStop(0, '#e5ddd2');
      bg.addColorStop(1, '#d4c8b8');
    } else if (isMax) {
      bg.addColorStop(0, '#fef3c7');
      bg.addColorStop(1, '#fde68a');
    } else if (isFrontier) {
      bg.addColorStop(0, '#ecfdf5');
      bg.addColorStop(1, '#d1fae5');
    } else {
      bg.addColorStop(0, '#fffaf1');
      bg.addColorStop(1, '#f3e5cf');
    }
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = !unlocked ? '#c5b7a5' : (isMax ? '#f59e0b' : (isFrontier ? '#10b981' : '#dfb98a'));
    ctx.stroke();

    // Track ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = !unlocked ? 'rgba(120,105,90,0.22)' : 'rgba(180,130,75,0.22)';
    ctx.stroke();

    // Progress arc
    if (unlocked && pct > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pct);
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = isMax ? '#f59e0b' : '#10b981';
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!unlocked) {
      ctx.font = '15px sans-serif';
      ctx.fillText('🔒', cx, cy + 1);
    } else if (isMax) {
      ctx.font = '16px sans-serif';
      ctx.fillText('👑', cx, cy + 1);
    } else {
      ctx.fillStyle = '#5c3010';
      ctx.font = '900 10.5px sans-serif';
      ctx.fillText(`${lvSum}/${maxLvStars}`, cx, cy + 0.5);
    }
    ctx.restore();
  }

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
      ctx.fillText(`${g.icon} ${g.shortName || g.name}`, px + pillW * 0.5, cy + 70.5, pillW - 10);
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

  // Dual-Mode Extensible 10,000-Level Saga Map Renderer
  function renderMultiGameMapScreen(ctx) {
    const CHAPTERS = window.SandBlockGame.CHAPTERS;
    const CAMPAIGN_LEVELS = window.SandBlockGame.CAMPAIGN_LEVELS;
    const slot = this.saves.getActiveSlot();
    const stats = getParallelStats(slot);
    const curTab = getActiveTab(slot);
    const activeGame = curTab === 'all' ? null : getGameById(curTab);
    const frontierIdx = this.saves.getFrontierIndex(slot);

    const isDarkUI = !!(activeGame && activeGame.darkTheme);
    const padX = 12;
    const cardW = this.W - padX * 2;
    let curY = this.topSafe;

    // 1. Dynamic Header Card (Theme-Aware Global + Active Game Actions)
    const headH = 56;
    if (isDarkUI) drawDarkCabinet(ctx, this, padX, curY, cardW, headH, 16);
    else this.drawStorybookCabinet(ctx, padX, curY, cardW, headH, 16);

    ctx.fillStyle = isDarkUI ? 'rgba(236, 72, 153, 0.2)' : '#fef3c7';
    this.roundRect(ctx, padX + 9, curY + 9, 38, 38, 11);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = activeGame && activeGame.accent ? activeGame.accent : '#f59e0b';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '20px sans-serif';
    ctx.fillText(activeGame ? activeGame.icon : '🎮', padX + 28, curY + 28.5);

    const sndW = 34, btnW = 55, btnH = 32;
    const sndX = padX + cardW - sndW - 9;
    const extraActions = (activeGame && Array.isArray(activeGame.headerActions)) ? activeGame.headerActions.slice(0, 1) : [];
    const hasExtra = extraActions.length > 0;
    const extraX = hasExtra ? (sndX - btnW - 5) : sndX;
    const saveX = extraX - btnW - 5;
    const maxTitleW = Math.max(82, saveX - (padX + 54) - 6);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isDarkUI ? '#f8fafc' : '#3f2310';
    ctx.font = `900 ${maxTitleW < 115 ? 12.5 : 14}px sans-serif`;
    ctx.fillText(activeGame ? activeGame.name : '万关多玩法合集', padX + 54, curY + 19, maxTitleW);

    const headStars = activeGame ? ((stats.byGame[activeGame.id] && stats.byGame[activeGame.id].stars) || 0) : stats.totalStarsSum;
    const headMaxStars = activeGame ? (stats.totalLevels * 3) : stats.maxStarsSum;
    this.drawStar(ctx, padX + 60, curY + 38, 6.0, true);
    ctx.fillStyle = isDarkUI ? '#fbbf24' : '#9a4d18';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText(`${headStars} / ${headMaxStars}`, padX + 71, curY + 38.5);

    // Save button (always shown)
    if (isDarkUI) drawDarkButton(ctx, this, saveX, curY + 12, btnW, btnH, 10, 'slate');
    else this.drawTactileButton(ctx, saveX, curY + 12, btnW, btnH, 10, 'cream');
    this.drawVectorIcon(ctx, 'save', saveX + 14, curY + 28, 6.2);
    ctx.fillStyle = isDarkUI ? '#f1f5f9' : '#3f2310';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('存档', saveX + 25, curY + 28.5);
    this.addHit('map-saves', saveX, curY + 12, btnW, btnH, 'open-saves', null, 2);

    // Dynamic per-game header action (e.g., Sand: 传图, Blade: 图鉴)
    if (hasExtra) {
      const act = extraActions[0];
      if (isDarkUI) drawDarkButton(ctx, this, extraX, curY + 12, btnW, btnH, 10, 'violet');
      else this.drawTactileButton(ctx, extraX, curY + 12, btnW, btnH, 10, 'cream');
      if (act.iconType) {
        this.drawVectorIcon(ctx, act.iconType, extraX + 14, curY + 28, 6.2);
      } else {
        ctx.textAlign = 'center';
        ctx.font = '13px sans-serif';
        ctx.fillText(act.icon || '✨', extraX + 14, curY + 28.5);
      }
      ctx.fillStyle = isDarkUI ? '#ffffff' : '#3f2310';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(act.label || '功能', extraX + 25, curY + 28.5);
      this.addHit(`hdr-act-${act.id}`, extraX, curY + 12, btnW, btnH, 'hub-header-action', { gameId: activeGame.id, actionId: act.id }, 2);
    }

    // Sound button (always shown)
    if (isDarkUI) drawDarkButton(ctx, this, sndX, curY + 12, sndW, btnH, 10, 'slate');
    else this.drawTactileButton(ctx, sndX, curY + 12, sndW, btnH, 10, 'cream');
    this.drawVectorIcon(ctx, this.sfx.muted ? 'music-off' : 'music-on', sndX + sndW * 0.5 - (this.sfx.muted ? 0 : 1.5), curY + 28 - (this.sfx.muted ? 0 : 1.2), 7.2);
    this.drawMusicTrackBadge(ctx, sndX, curY + 12, sndW, btnH);
    this.addHit('map-snd', sndX, curY + 12, sndW, btnH, 'toggle-sound', null, 2);

    curY += headH + 6;

    // 1b. Extensible Game Switcher Tab Bar (🌐 全部合集 + all registered games, auto-paged if >4 tabs)
    const tabBarH = 34;
    const allTabs = [
      { id: 'all', icon: '🌐', shortName: '全部合集', stars: stats.totalStarsSum, accent: '#059669' },
      ...GAMES.map((g) => ({
        id: g.id,
        icon: g.icon,
        shortName: g.shortName || g.name,
        stars: (stats.byGame[g.id] && stats.byGame[g.id].stars) || 0,
        accent: g.accent || '#d97706',
        darkTheme: !!g.darkTheme
      }))
    ];

    const maxVisibleTabs = 4;
    const needsPaging = allTabs.length > maxVisibleTabs;
    const arrowW = needsPaging ? 24 : 0;
    const maxOffset = Math.max(0, allTabs.length - maxVisibleTabs);
    if (tabScrollOffset > maxOffset) tabScrollOffset = maxOffset;
    if (tabScrollOffset < 0) tabScrollOffset = 0;

    const visibleTabs = needsPaging ? allTabs.slice(tabScrollOffset, tabScrollOffset + maxVisibleTabs) : allTabs;
    const tabsAreaX = padX + (needsPaging ? arrowW + 4 : 0);
    const tabsAreaW = cardW - (needsPaging ? (arrowW + 4) * 2 : 0);
    const tabGap = 5;
    const tabW = Math.floor((tabsAreaW - tabGap * (visibleTabs.length - 1)) / Math.max(1, visibleTabs.length));

    if (needsPaging) {
      this.drawTactileButton(ctx, padX, curY, arrowW, tabBarH, 9, tabScrollOffset > 0 ? 'cream' : 'muted');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = tabScrollOffset > 0 ? '#3f2310' : '#9c8c7c';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('◀', padX + arrowW * 0.5, curY + tabBarH * 0.5 + 0.5);
      if (tabScrollOffset > 0) this.addHit('tab-prev', padX, curY, arrowW, tabBarH, 'hub-tab-scroll', -1, 4);

      const rightArrowX = padX + cardW - arrowW;
      this.drawTactileButton(ctx, rightArrowX, curY, arrowW, tabBarH, 9, tabScrollOffset < maxOffset ? 'cream' : 'muted');
      ctx.fillStyle = tabScrollOffset < maxOffset ? '#3f2310' : '#9c8c7c';
      ctx.fillText('▶', rightArrowX + arrowW * 0.5, curY + tabBarH * 0.5 + 0.5);
      if (tabScrollOffset < maxOffset) this.addHit('tab-next', rightArrowX, curY, arrowW, tabBarH, 'hub-tab-scroll', 1, 4);
    }

    visibleTabs.forEach((t, idx) => {
      const tx = tabsAreaX + idx * (tabW + tabGap);
      const isSelected = t.id === curTab;
      if (isSelected) {
        if (t.darkTheme) {
          ctx.fillStyle = '#1e1b30';
          this.roundRect(ctx, tx, curY, tabW, tabBarH, 11);
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = '#ec4899';
          ctx.stroke();
        } else {
          this.drawTactileButton(ctx, tx, curY, tabW, tabBarH, 11, 'amber');
        }
      } else {
        ctx.fillStyle = isDarkUI ? 'rgba(24, 27, 48, 0.86)' : 'rgba(255, 250, 241, 0.85)';
        this.roundRect(ctx, tx, curY, tabW, tabBarH, 11);
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = isDarkUI ? '#3e3566' : '#e0c094';
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isSelected ? (t.darkTheme ? '#f8fafc' : '#3f2310') : (isDarkUI ? '#cbd5e1' : '#785636');
      ctx.font = isSelected ? '900 11.5px sans-serif' : 'bold 11px sans-serif';
      ctx.fillText(`${t.icon} ${t.shortName}`, tx + tabW * 0.5, curY + 12.5, tabW - 8);

      ctx.fillStyle = isSelected ? (t.darkTheme ? '#fbbf24' : '#9a3412') : (isDarkUI ? '#94a3b8' : '#a3774c');
      ctx.font = 'bold 9.5px sans-serif';
      ctx.fillText(`★${t.stars}`, tx + tabW * 0.5, curY + 25.5, tabW - 8);

      this.addHit(`hub-tab-${t.id}`, tx, curY, tabW, tabBarH, 'select-hub-tab', t.id, 4);
    });

    curY += tabBarH + 6;

    // 2. Chapter Selector Pill + Direct Jump Button (Tab-Aware Chapter Names & Star Totals)
    const ddH = 34;
    const jumpW = 54;
    const ddW = cardW - jumpW - 6;
    const curCh = CHAPTERS.find((c) => c.id === this.activeDropdownChapterId) || CHAPTERS[0];
    const curChLen = curCh.endLevel - curCh.startLevel + 1;
    const curChStars = getChapterStarsForTab(slot, curCh, curTab);
    const curChMaxStars = curChLen * 3 * (curTab === 'all' ? stats.gameCount : 1);
    const curChTitle = getChapterDisplayName(curCh, curTab);

    if (isDarkUI) drawDarkButton(ctx, this, padX, curY, ddW, ddH, 12, this.chapterDropdownOpen ? 'violet' : 'slate');
    else this.drawTactileButton(ctx, padX, curY, ddW, ddH, 12, this.chapterDropdownOpen ? 'amber' : 'cream');
    this.drawVectorIcon(ctx, 'map', padX + 16, curY + ddH * 0.5, 6.0);
    ctx.textAlign = 'left';
    ctx.fillStyle = isDarkUI ? '#f8fafc' : '#3f2310';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(curChTitle, padX + 27, curY + ddH * 0.5 + 0.5, Math.max(80, ddW - 118));

    ctx.textAlign = 'right';
    ctx.fillStyle = isDarkUI ? '#fbbf24' : '#b45309';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`★${curChStars}/${curChMaxStars} ${this.chapterDropdownOpen ? '▲' : '▼'}`, padX + ddW - 10, curY + ddH * 0.5 + 0.5);
    this.addHit('dd-bar', padX, curY, ddW, ddH, 'toggle-dd', null, 5);

    const jumpX = padX + ddW + 6;
    if (isDarkUI) drawDarkButton(ctx, this, jumpX, curY, jumpW, ddH, 12, 'slate');
    else this.drawTactileButton(ctx, jumpX, curY, jumpW, ddH, 12, 'cream');
    ctx.textAlign = 'center';
    ctx.fillStyle = isDarkUI ? '#f8fafc' : '#3f2310';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('跳关', jumpX + jumpW * 0.5, curY + ddH * 0.5 + 0.5);
    this.addHit('map-jump', jumpX, curY, jumpW, ddH, 'open-jump-box', null, 5);

    const ddBottomY = curY + ddH;
    curY += ddH + 8;

    // 3. O(1) Virtualized 10,000-Level Viewport (Dual-Mode Cards)
    const botBarH = 48;
    const streamH = this.H - this.botSafe - botBarH - 8 - curY;
    this.mapViewportBox = { x: padX, y: curY, w: cardW, h: streamH };

    ctx.save();
    this.roundRect(ctx, padX, curY, cardW, streamH, 18);
    const sbg = ctx.createLinearGradient(0, curY, 0, curY + streamH);
    if (activeGame && activeGame.darkTheme) {
      sbg.addColorStop(0, '#131628');
      sbg.addColorStop(0.5, '#19152c');
      sbg.addColorStop(1, '#101424');
    } else {
      sbg.addColorStop(0, '#eef8f3');
      sbg.addColorStop(0.5, '#fff7ed');
      sbg.addColorStop(1, '#f8eefc');
    }
    ctx.fillStyle = sbg;
    ctx.fill();
    ctx.clip();

    ctx.strokeStyle = (activeGame && activeGame.darkTheme) ? 'rgba(139, 92, 246, 0.22)' : 'rgba(234, 168, 86, 0.32)';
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
    const nodeW = Math.floor((cardW - 20) * 0.92);
    const nodeH = 72;
    const rowStep = nodeH + 10;

    for (let cIdx = 0; cIdx < CHAPTERS.length; cIdx++) {
      const ch = CHAPTERS[cIdx];
      this.chapterAnchorsY[ch.id] = ch.id === 1 ? 0 : Math.max(0, vy - 8);
      const gateOpen = this.saves.isGateOpen(ch, slot);
      const chLabel = getChapterDisplayName(ch, curTab);

      const chH = gateOpen ? 28 : 38;
      const chDrawY = curY + vy - this.mapScrollY;
      if (chDrawY + chH >= curY - 10 && chDrawY <= curY + streamH + 10) {
        if (!gateOpen) {
          this.drawTactileButton(ctx, padX + 12, chDrawY, cardW - 24, chH, 11, 'amber');
          ctx.textAlign = 'left';
          ctx.fillStyle = '#3f2310';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText(`🔒 ${chLabel}`, padX + 22, chDrawY + chH * 0.5 + 0.5, cardW - 125);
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
          ctx.fillStyle = (activeGame && activeGame.darkTheme) ? 'rgba(139, 92, 246, 0.24)' : 'rgba(224, 179, 124, 0.25)';
          this.roundRect(ctx, padX + 14, chDrawY, cardW - 28, chH, 9);
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = (activeGame && activeGame.darkTheme) ? '#e9d5ff' : '#6b3812';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.fillText(`${chLabel} (${ch.startLevel}-${ch.endLevel}关)`, padX + cardW * 0.5, chDrawY + chH * 0.5 + 0.5, cardW - 44);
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
          const isDarkCard = !!(activeGame && activeGame.darkTheme);
          if (isDarkCard) {
            ctx.save();
            ctx.fillStyle = !acc.unlocked ? 'rgba(30, 34, 52, 0.72)' : (isFrontier ? '#2a1f45' : '#1b1f36');
            this.roundRect(ctx, nx, drawY, nodeW, nodeH, 15);
            ctx.fill();
            ctx.lineWidth = isFrontier ? 2 : 1.3;
            ctx.strokeStyle = !acc.unlocked ? 'rgba(100, 116, 139, 0.35)' : (isFrontier ? '#ec4899' : '#4c3f7a');
            ctx.stroke();
            ctx.restore();
          } else {
            this.drawTactileButton(ctx, nx, drawY, nodeW, nodeH, 15, isFrontier ? 'amber' : (acc.unlocked ? 'cream' : 'muted'));
          }

          const thumbX = nx + 9;
          const thumbY = drawY + 10;
          const thumbW = 52;
          const thumbH = 52;
          const tx = nx + 69;

          if (curTab === 'all') {
            // --- MODE A: ALL-COLLECTION PARALLEL OVERVIEW (NEUTRAL, SCALABLE TO N GAMES) ---
            const lvSum = getLevelIndependentStarSum(slot, lvl.id);
            const maxLvStars = GAMES.length * 3;
            drawCollectionProgressBadge(ctx, this, thumbX, thumbY, thumbW, thumbH, lvSum, maxLvStars, acc.unlocked, isFrontier);

            const rightBadgeW = isFrontier ? 44 : 46;
            const titleMaxW = Math.max(84, nodeW - 69 - rightBadgeW - 8);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = acc.unlocked ? '#3f2310' : '#786655';
            ctx.font = '900 13.5px sans-serif';
            const statusSuffix = !acc.unlocked
              ? '未解锁'
              : (lvSum >= maxLvStars ? '全玩法三星' : (lvSum > 0 ? `已获 ★${lvSum}/${maxLvStars}` : '待挑战'));
            ctx.fillText(`第 ${lvl.id} 关 · ${statusSuffix}`, tx, drawY + 22, titleMaxW);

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
            } else {
              ctx.textAlign = 'right';
              ctx.fillStyle = '#9a5219';
              ctx.font = 'bold 10.5px sans-serif';
              ctx.fillText('选玩法 ▸', nx + nodeW - 10, drawY + 22);
            }

            // Adaptive Star Row: <= 3 games -> per-game pills; >= 4 games -> summary bar + dots
            const badgeAvailW = nodeW - 77;
            const badgeY = drawY + 38;
            const badgeH = 23;
            if (GAMES.length <= 3) {
              const badgeGap = 6;
              const badgeW = Math.floor((badgeAvailW - badgeGap * (GAMES.length - 1)) / Math.max(1, GAMES.length));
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
            } else {
              let clearedCount = 0;
              GAMES.forEach((g) => { if (getGameLevelStars(slot, g.id, lvl.id) > 0) clearedCount++; });
              ctx.fillStyle = !acc.unlocked ? 'rgba(148,130,112,0.16)' : 'rgba(254,243,199,0.88)';
              this.roundRect(ctx, tx, badgeY, badgeAvailW, badgeH, 8);
              ctx.fill();
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = !acc.unlocked ? '#8c7662' : '#78350f';
              ctx.font = 'bold 10.5px sans-serif';
              ctx.fillText(`已通 ${clearedCount}/${GAMES.length} 玩法 · ★${lvSum}/${maxLvStars}`, tx + 8, badgeY + badgeH * 0.5 + 0.5, badgeAvailW - 54);
              // Compact status dots on right
              const dotStart = tx + badgeAvailW - 10;
              for (let di = 0; di < Math.min(6, GAMES.length); di++) {
                const dg = GAMES[GAMES.length - 1 - di];
                const ds = getGameLevelStars(slot, dg.id, lvl.id);
                ctx.beginPath();
                ctx.arc(dotStart - di * 8, badgeY + badgeH * 0.5, 2.8, 0, Math.PI * 2);
                ctx.fillStyle = ds >= 3 ? '#f59e0b' : (ds > 0 ? '#10b981' : 'rgba(148,130,112,0.35)');
                ctx.fill();
              }
            }

            if (!this.chapterDropdownOpen && !this.modal) {
              const clipTop = Math.max(curY, drawY);
              const clipBot = Math.min(curY + streamH, drawY + nodeH);
              if (clipBot > clipTop) {
                this.addHit(`lv-${lvl.id}`, nx, clipTop, nodeW, clipBot - clipTop, 'tap-level', gIdx, 1);
              }
            }
          } else {
            // --- MODE B: SINGLE-GAME FOCUS MODE (OWN TITLE, OWN THUMB, 1-TAP DIRECT LAUNCH) ---
            const meta = getGameLevelMetaSafe(activeGame, lvl, this);
            if (typeof meta.renderThumb === 'function') {
              meta.renderThumb(ctx, thumbX, thumbY, thumbW, thumbH, !acc.unlocked);
            } else {
              drawCollectionProgressBadge(ctx, this, thumbX, thumbY, thumbW, thumbH, getGameLevelStars(slot, activeGame.id, lvl.id), 3, acc.unlocked, isFrontier);
            }

            const gStars = getGameLevelStars(slot, activeGame.id, lvl.id);
            const switchW = 42;
            const titleMaxW = Math.max(84, nodeW - 69 - switchW - 12);

            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = isDarkCard ? (acc.unlocked ? '#f8fafc' : '#64748b') : (acc.unlocked ? '#3f2310' : '#786655');
            ctx.font = lvl.id >= 1000 ? 'bold 12.5px sans-serif' : 'bold 13.5px sans-serif';
            ctx.fillText(`第 ${lvl.id} 关 · ${meta.title}`, tx, drawY + 21, titleMaxW);

            // Subtitle (level stats / parameters)
            if (meta.subtitle) {
              ctx.fillStyle = isDarkCard ? '#94a3b8' : '#8a5a32';
              ctx.font = 'bold 10.5px sans-serif';
              ctx.fillText(meta.subtitle, tx, drawY + 39, titleMaxW);
            }

            // Enlarged Single-Game Stars Row
            ctx.fillStyle = !acc.unlocked ? '#8c7662' : (gStars > 0 ? '#f59e0b' : (isDarkCard ? '#64748b' : '#b8946e'));
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText(formatStarsCompact(gStars), tx, drawY + 56);
            if (isFrontier) {
              ctx.fillStyle = '#10b981';
              this.roundRect(ctx, tx + 44, drawY + 48, 34, 16, 8);
              ctx.fill();
              ctx.textAlign = 'center';
              ctx.fillStyle = '#ffffff';
              ctx.font = 'bold 9.5px sans-serif';
              ctx.fillText('当前', tx + 61, drawY + 56.5);
            }

            // Right compact "切换" button (to pick another game for this level) or lock icon
            if (acc.unlocked) {
              const swX = nx + nodeW - switchW - 8;
              const swY = drawY + 21;
              const swH = 30;
              ctx.fillStyle = isDarkCard ? 'rgba(255,255,255,0.09)' : 'rgba(217,119,6,0.12)';
              this.roundRect(ctx, swX, swY, switchW, swH, 9);
              ctx.fill();
              ctx.lineWidth = 1;
              ctx.strokeStyle = isDarkCard ? 'rgba(236,72,153,0.45)' : 'rgba(217,119,6,0.32)';
              ctx.stroke();
              ctx.textAlign = 'center';
              ctx.fillStyle = isDarkCard ? '#f9a8d4' : '#9a5219';
              ctx.font = 'bold 10.5px sans-serif';
              ctx.fillText('切换', swX + switchW * 0.5, swY + swH * 0.5 + 0.5);

              if (!this.chapterDropdownOpen && !this.modal) {
                const clipTop = Math.max(curY, drawY);
                const clipBot = Math.min(curY + streamH, drawY + nodeH);
                if (clipBot > clipTop) {
                  this.addHit(`lv-${lvl.id}`, nx, clipTop, nodeW - switchW - 10, clipBot - clipTop, 'tap-level-direct', { gIdx, gameId: activeGame.id }, 1);
                  const swTop = Math.max(curY, swY);
                  const swBot = Math.min(curY + streamH, swY + swH);
                  if (swBot > swTop) {
                    this.addHit(`lv-sw-${lvl.id}`, swX, swTop, switchW, swBot - swTop, 'switch-level-game', gIdx, 2);
                  }
                }
              }
            } else {
              ctx.textAlign = 'right';
              ctx.fillStyle = '#8c7662';
              ctx.font = 'bold 12px sans-serif';
              ctx.fillText('🔒', nx + nodeW - 12, drawY + nodeH * 0.5);
              if (!this.chapterDropdownOpen && !this.modal) {
                const clipTop = Math.max(curY, drawY);
                const clipBot = Math.min(curY + streamH, drawY + nodeH);
                if (clipBot > clipTop) {
                  this.addHit(`lv-${lvl.id}`, nx, clipTop, nodeW, clipBot - clipTop, 'tap-level', gIdx, 1);
                }
              }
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
    ctx.strokeStyle = (activeGame && activeGame.darkTheme) ? '#4c3f7a' : '#dca970';
    this.roundRect(ctx, padX, curY, cardW, streamH, 18);
    ctx.stroke();

    // 4. Bottom Primary CTA Bar (Tab-Aware Direct Play or Multi-Game Picker)
    const botY = curY + streamH + 8;
    const ruleW = 58;
    const playW = cardW - ruleW - 8;

    if (isDarkUI) drawDarkButton(ctx, this, padX, botY, playW, botBarH, 14, 'magenta');
    else this.drawTactileButton(ctx, padX, botY, playW, botBarH, 14, 'green');
    ctx.fillStyle = isDarkUI ? '#ffffff' : '#052e16';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    const fLvl = CAMPAIGN_LEVELS[frontierIdx];
    const playTxt = (slot.midGame && (!activeGame || activeGame.id === 'sand'))
      ? `▶ 继续第 ${slot.midGame.levelId} 关`
      : (activeGame ? `▶ 游玩第 ${fLvl.id} 关 · ${activeGame.shortName}` : `▶ 选择第 ${fLvl.id} 关玩法`);
    ctx.fillText(playTxt, padX + playW * 0.5, botY + botBarH * 0.5 + 0.5);
    this.addHit('quick-play', padX, botY, playW, botBarH, 'quick-play', null, 2);

    if (isDarkUI) drawDarkButton(ctx, this, padX + playW + 8, botY, ruleW, botBarH, 14, 'slate');
    else this.drawTactileButton(ctx, padX + playW + 8, botY, ruleW, botBarH, 14, 'cream');
    ctx.fillStyle = isDarkUI ? '#e2e8f0' : '#5c3010';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('玩法', padX + playW + 8 + ruleW * 0.5, botY + botBarH * 0.5 + 0.5);
    this.addHit('map-help', padX + playW + 8, botY, ruleW, botBarH, 'open-help', null, 2);

    // 5. Floating Chapter Dropdown Menu Overlay (Tab-Aware Chapter Names & Stars)
    if (this.chapterDropdownOpen) {
      const menuY = ddBottomY + 5;
      const menuH = Math.min(264, streamH - 12);
      this.ddMenuBox = { x: padX, y: menuY, w: cardW, h: menuH };

      ctx.save();
      ctx.fillStyle = isDarkUI ? 'rgba(15, 18, 34, 0.98)' : 'rgba(255, 251, 245, 0.98)';
      this.roundRect(ctx, padX, menuY, cardW, menuH, 15);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isDarkUI ? '#6d52a8' : '#d99148';
      ctx.stroke();
      ctx.clip();

      const itemH = 38;
      this.ddMaxScrollY = Math.max(0, CHAPTERS.length * (itemH + 4) + 12 - menuH);
      CHAPTERS.forEach((ch, idx) => {
        const iy = menuY + 6 + idx * (itemH + 4) - this.ddScrollY;
        if (iy + itemH < menuY || iy > menuY + menuH) return;
        const open = this.saves.isGateOpen(ch, slot);
        const chLen = ch.endLevel - ch.startLevel + 1;
        const stSum = getChapterStarsForTab(slot, ch, curTab);
        const stMax = chLen * 3 * (curTab === 'all' ? stats.gameCount : 1);
        const isSel = ch.id === this.activeDropdownChapterId;
        const chTitle = getChapterDisplayName(ch, curTab);

        ctx.fillStyle = isDarkUI
          ? (isSel ? 'rgba(236, 72, 153, 0.28)' : 'rgba(139, 92, 246, 0.12)')
          : (isSel ? '#fde68a' : 'rgba(226, 185, 138, 0.16)');
        this.roundRect(ctx, padX + 8, iy, cardW - 16, itemH, 9);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = isDarkUI ? '#f8fafc' : '#3f2310';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(`${open ? '●' : '🔒'} ${chTitle} (${ch.startLevel}-${ch.endLevel})`, padX + 14, iy + itemH * 0.5, cardW - 116);

        ctx.textAlign = 'right';
        ctx.fillStyle = isDarkUI ? '#fbbf24' : '#b45309';
        ctx.fillText(`★${stSum}/${stMax}`, padX + cardW - 14, iy + itemH * 0.5);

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

  // Hook into MiniGameEngine once booted
  function attachEngineHooks() {
    const eng = getEngine();
    if (!eng || eng.__bgcHooked) return;
    eng.__bgcHooked = true;

    // 1. Independent multi-game total & max star calculation on SaveManager
    eng.saves.getTotalStars = function (slot = this.getActiveSlot()) {
      return getParallelStats(slot).totalStarsSum;
    };
    eng.saves.getMaxStars = function () {
      return window.SandBlockGame.CAMPAIGN_LEVELS.length * 3 * Math.max(1, GAMES.length);
    };

    // 2. Replace Splash & Saga Map renderers + Theme-Aware Ambient Backdrop
    eng.renderSplash = renderMultiGameSplash.bind(eng);
    eng.renderMapScreen = renderMultiGameMapScreen.bind(eng);
    const origRenderAmbient = eng.renderAmbientBackdrop ? eng.renderAmbientBackdrop.bind(eng) : null;
    eng.renderAmbientBackdrop = function (ctx) {
      const slot = this.saves && this.saves.getActiveSlot ? this.saves.getActiveSlot() : null;
      const curTab = getActiveTab(slot);
      const activeGame = curTab === 'all' ? null : getGameById(curTab);
      if (this.screen === 'map' && activeGame && activeGame.darkTheme) {
        drawDarkAmbientBackdrop(ctx, this);
        return;
      }
      if (origRenderAmbient) origRenderAmbient(ctx);
    };

    // 2b. Strict Isolated Per-Game BGM Channel Router (Zero Overlap Between Sand & Blade/Future Games!)
    if (eng.sfx && !eng.sfx.__bgcBgmHooked) {
      eng.sfx.__bgcBgmHooked = true;
      const sfx = eng.sfx;
      const CHANNEL_STORE_KEY = 'bgc_bgm_channels_v2';
      const channelPrefs = (() => {
        try {
          const raw = window.localStorage && window.localStorage.getItem(CHANNEL_STORE_KEY);
          return raw ? JSON.parse(raw) : {};
        } catch (e) { return {}; }
      })();

      function saveChannelPrefs() {
        try {
          if (window.localStorage) window.localStorage.setItem(CHANNEL_STORE_KEY, JSON.stringify(channelPrefs));
        } catch (e) {}
      }

      function getChannelState(bankId) {
        const key = bankId || 'default';
        if (!channelPrefs[key]) {
          channelPrefs[key] = {
            trackIdx: key === 'default' ? (Number(sfx.trackIdx) || 0) : 0,
            muted: key === 'default' ? !!sfx.muted : false
          };
        }
        return channelPrefs[key];
      }

      sfx.bgmBankId = 'default';
      sfx.customBgmTimer = null;
      sfx.customBgmPlayingKey = null;
      sfx.customBgmStep = 0;

      const origGetCurrentTrack = sfx.getCurrentTrack.bind(sfx);
      const origStartBgm = sfx.startBgm.bind(sfx);
      const origPauseBgm = sfx.pauseBgm.bind(sfx);
      const origResumeBgm = sfx.resumeBgm.bind(sfx);
      const origStartWebBgmFallback = sfx.startWebBgmFallback.bind(sfx);
      const origCycleMusicTrack = sfx.cycleMusicTrack.bind(sfx);
      const origUnlock = sfx.unlock.bind(sfx);

      function getBankTracks(bankId) {
        if (!bankId || bankId === 'default') return null;
        const g = getGameById(bankId);
        return (g && Array.isArray(g.bgmTracks) && g.bgmTracks.length) ? g.bgmTracks : null;
      }

      function stopCustomBgm() {
        if (sfx.customBgmTimer) {
          clearInterval(sfx.customBgmTimer);
          sfx.customBgmTimer = null;
        }
        sfx.customBgmPlayingKey = null;
      }

      function stopDefaultBgm() {
        sfx.stopWebBgm();
        if (sfx.bgmAudio) {
          try { sfx.bgmAudio.pause(); } catch (e) {}
        }
      }

      function stopAllBgm() {
        stopCustomBgm();
        stopDefaultBgm();
      }

      let cachedNoiseBuf = null;
      function getNoiseBuffer(ctx) {
        if (cachedNoiseBuf && cachedNoiseBuf.sampleRate === ctx.sampleRate) return cachedNoiseBuf;
        try {
          const len = Math.floor((ctx.sampleRate || 44100) * 0.5);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate || 44100);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
          cachedNoiseBuf = buf;
          return buf;
        } catch (e) {
          return null;
        }
      }

      function startCustomBgmLoop(bankId) {
        const tracks = getBankTracks(bankId);
        const st = getChannelState(bankId);
        if (!tracks || st.muted) return;
        stopDefaultBgm();
        const idx = (st.trackIdx || 0) % tracks.length;
        const playKey = `${bankId}:${idx}`;
        if (sfx.customBgmTimer && sfx.customBgmPlayingKey === playKey) return;
        stopCustomBgm();
        sfx.unlock();
        if (!sfx.ctx) return;

        const p = tracks[idx];
        const noiseBuf = getNoiseBuffer(sfx.ctx);
        sfx.customBgmPlayingKey = playKey;

        sfx.customBgmTimer = setInterval(() => {
          if (sfx.bgmBankId !== bankId || getChannelState(bankId).muted || !sfx.ctx) {
            stopCustomBgm();
            return;
          }
          if (sfx.bgmAudio) {
            try { sfx.bgmAudio.pause(); } catch (e) {}
          }
          try {
            if (sfx.ctx.state === 'suspended') {
              if (sfx.ctx.resume) sfx.ctx.resume();
              return;
            }
            const ctx = sfx.ctx;
            const t = ctx.currentTime;
            const step = sfx.customBgmStep % p.melody.length;
            const beat16 = step % 16;
            const f = p.melody[step];

            // 1. Detuned Cyberpunk Supersaw / Acid Lead with Resonant Filter Sweep
            if (f > 0) {
              const leadLen = p.noteLen || 0.22;
              const filter = ctx.createBiquadFilter();
              filter.type = 'lowpass';
              filter.Q.setValueAtTime(p.leadQ || 4.8, t);
              filter.frequency.setValueAtTime((p.cutoff || 2600) * 1.45, t);
              filter.frequency.exponentialRampToValueAtTime(Math.max(420, (p.cutoff || 2600) * 0.38), t + leadLen);

              const lg = ctx.createGain();
              lg.gain.setValueAtTime(0.001, t);
              lg.gain.linearRampToValueAtTime(0.042, t + 0.012);
              lg.gain.exponentialRampToValueAtTime(0.0008, t + leadLen);
              filter.connect(lg);
              lg.connect(ctx.destination);

              const detunes = p.detune ? [-p.detune, p.detune] : [-8, 8];
              detunes.forEach((dtVal) => {
                const o = ctx.createOscillator();
                o.type = p.waveMain || 'sawtooth';
                o.frequency.setValueAtTime(f, t);
                if (o.detune && o.detune.setValueAtTime) o.detune.setValueAtTime(dtVal, t);
                o.connect(filter);
                o.start(t);
                o.stop(t + leadLen + 0.02);
              });

              if (p.waveSub) {
                const o2 = ctx.createOscillator();
                const g2 = ctx.createGain();
                o2.type = p.waveSub;
                o2.frequency.setValueAtTime(f * (p.subMult || 0.5), t);
                g2.gain.setValueAtTime(0.018, t);
                g2.gain.exponentialRampToValueAtTime(0.0005, t + leadLen * 0.85);
                o2.connect(g2); g2.connect(ctx.destination);
                o2.start(t); o2.stop(t + leadLen);
              }
            }

            // 2. Rapid 16th-Note Cybernetic Arpeggiator Pulse
            if (p.arp && p.arp.length) {
              const af = p.arp[step % p.arp.length];
              if (af > 0) {
                const ao = ctx.createOscillator();
                const aftr = ctx.createBiquadFilter();
                const ag = ctx.createGain();
                ao.type = 'sawtooth';
                ao.frequency.setValueAtTime(af, t);
                aftr.type = 'bandpass';
                aftr.frequency.setValueAtTime(1400 + (beat16 % 4) * 320, t);
                aftr.Q.setValueAtTime(2.5, t);
                ag.gain.setValueAtTime(0.018, t);
                ag.gain.exponentialRampToValueAtTime(0.0005, t + 0.09);
                ao.connect(aftr); aftr.connect(ag); ag.connect(ctx.destination);
                ao.start(t); ao.stop(t + 0.1);
              }
            }

            // 3. Dark Synthwave Pad Chords (swells on bar boundaries)
            if (p.chords && p.chords.length && beat16 === 0) {
              const ch = p.chords[Math.floor(step / 16) % p.chords.length];
              ch.forEach((cf) => {
                const co = ctx.createOscillator();
                const cftr = ctx.createBiquadFilter();
                const cg = ctx.createGain();
                co.type = 'sawtooth';
                co.frequency.setValueAtTime(cf, t);
                cftr.type = 'lowpass';
                cftr.frequency.setValueAtTime(920, t);
                cg.gain.setValueAtTime(0.001, t);
                cg.gain.linearRampToValueAtTime(0.016, t + 0.08);
                cg.gain.exponentialRampToValueAtTime(0.0006, t + 0.65);
                co.connect(cftr); cftr.connect(cg); cg.connect(ctx.destination);
                co.start(t); co.stop(t + 0.68);
              });
            }

            // 4. Pumping Cyberpunk Reese / Acid Bassline (16th-note pulse with resonant pluck)
            if (p.bass && p.bass.length) {
              const bf = p.bass[step % p.bass.length];
              if (bf > 0) {
                const isKickStep = (beat16 === 0 || beat16 === 8 || (p.drums === 'cyber-double' && (beat16 === 4 || beat16 === 12)));
                const bflt = ctx.createBiquadFilter();
                bflt.type = 'lowpass';
                bflt.Q.setValueAtTime(p.bassQ || 5.2, t);
                bflt.frequency.setValueAtTime(p.bassCutoff || 760, t);
                bflt.frequency.exponentialRampToValueAtTime(160, t + 0.14);

                const bg = ctx.createGain();
                const peak = isKickStep ? 0.032 : 0.062; // sidechain duck on kick!
                bg.gain.setValueAtTime(peak, t);
                bg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
                bflt.connect(bg); bg.connect(ctx.destination);

                [-5, 5].forEach((bdt) => {
                  const bo = ctx.createOscillator();
                  bo.type = 'sawtooth';
                  bo.frequency.setValueAtTime(bf, t);
                  if (bo.detune && bo.detune.setValueAtTime) bo.detune.setValueAtTime(bdt, t);
                  bo.connect(bflt);
                  bo.start(t); bo.stop(t + 0.16);
                });
              }
            }

            // 5. Industrial Cyberpunk Drums (Heavy 808 Kick + Gated Noise Snare + Metallic 16th Hats)
            if (p.drums) {
              const isKick = (beat16 === 0 || beat16 === 8) ||
                (p.drums === 'cyber-four' && (beat16 === 4 || beat16 === 12)) ||
                (p.drums === 'cyber-double' && (beat16 === 6 || beat16 === 10 || beat16 === 14)) ||
                (p.drums === 'cyber-industrial' && (beat16 === 3 || beat16 === 10));
              const isSnare = (beat16 === 4 || beat16 === 12);

              if (isKick) {
                const ko = ctx.createOscillator();
                const kg = ctx.createGain();
                ko.type = 'sine';
                ko.frequency.setValueAtTime(165, t);
                ko.frequency.exponentialRampToValueAtTime(36, t + 0.095);
                kg.gain.setValueAtTime(0.13, t);
                kg.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
                ko.connect(kg); kg.connect(ctx.destination);
                ko.start(t); ko.stop(t + 0.14);
              }

              if (isSnare) {
                // Punchy snare body
                const so = ctx.createOscillator();
                const sg = ctx.createGain();
                so.type = 'triangle';
                so.frequency.setValueAtTime(210, t);
                so.frequency.exponentialRampToValueAtTime(95, t + 0.06);
                sg.gain.setValueAtTime(0.065, t);
                sg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
                so.connect(sg); sg.connect(ctx.destination);
                so.start(t); so.stop(t + 0.09);

                // Gated cyberpunk noise burst
                if (noiseBuf && typeof ctx.createBufferSource === 'function') {
                  const ns = ctx.createBufferSource();
                  ns.buffer = noiseBuf;
                  const nf = ctx.createBiquadFilter();
                  nf.type = 'bandpass';
                  nf.frequency.setValueAtTime(1950, t);
                  nf.Q.setValueAtTime(1.1, t);
                  const ng = ctx.createGain();
                  ng.gain.setValueAtTime(0.075, t);
                  ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.14);
                  ns.connect(nf); nf.connect(ng); ng.connect(ctx.destination);
                  ns.start(t); ns.stop(t + 0.15);
                }
              }

              // Crisp metallic 16th hi-hats
              if (beat16 % 2 === 1 || (p.drums === 'cyber-double' && beat16 % 4 === 2)) {
                if (noiseBuf && typeof ctx.createBufferSource === 'function') {
                  const hs = ctx.createBufferSource();
                  hs.buffer = noiseBuf;
                  const hf = ctx.createBiquadFilter();
                  hf.type = 'highpass';
                  hf.frequency.setValueAtTime(7500, t);
                  const hg = ctx.createGain();
                  hg.gain.setValueAtTime(beat16 % 4 === 2 ? 0.024 : 0.015, t);
                  hg.gain.exponentialRampToValueAtTime(0.0004, t + 0.042);
                  hs.connect(hf); hf.connect(hg); hg.connect(ctx.destination);
                  hs.start(t); hs.stop(t + 0.046);
                }
              }
            }

            sfx.customBgmStep++;
          } catch (e) {}
        }, p.intervalMs || 130);
      }

      sfx.unlock = function () {
        if (this.bgmBankId && this.bgmBankId !== 'default') {
          stopDefaultBgm();
        }
        return origUnlock();
      };

      sfx.getCurrentTrack = function () {
        const tracks = getBankTracks(this.bgmBankId);
        if (tracks) {
          const st = getChannelState(this.bgmBankId);
          return tracks[(st.trackIdx || 0) % tracks.length];
        }
        return origGetCurrentTrack();
      };

      sfx.startBgm = function () {
        this.bgmActive = true;
        const tracks = getBankTracks(this.bgmBankId);
        const st = getChannelState(this.bgmBankId);
        this.muted = !!st.muted;
        if (tracks) {
          stopDefaultBgm();
          if (!st.muted) startCustomBgmLoop(this.bgmBankId);
          return;
        }
        stopCustomBgm();
        this.trackIdx = st.trackIdx || 0;
        if (!st.muted) origStartBgm();
      };

      sfx.pauseBgm = function () {
        stopAllBgm();
        origPauseBgm();
      };

      sfx.resumeBgm = function () {
        if (!this.bgmActive) return;
        const st = getChannelState(this.bgmBankId);
        this.muted = !!st.muted;
        if (st.muted) return;
        this.startBgm();
      };

      sfx.startWebBgmFallback = function () {
        const tracks = getBankTracks(this.bgmBankId);
        if (tracks) {
          stopDefaultBgm();
          if (!getChannelState(this.bgmBankId).muted) startCustomBgmLoop(this.bgmBankId);
          return;
        }
        stopCustomBgm();
        return origStartWebBgmFallback();
      };

      sfx.setBgmBank = function (bankId, autoStart = false) {
        const target = getBankTracks(bankId) ? bankId : 'default';
        const changed = (this.bgmBankId !== target);
        if (changed) {
          stopAllBgm();
          this.bgmBankId = target;
          this.customBgmStep = 0;
          this.webBgmStep = 0;
        }
        const st = getChannelState(target);
        this.muted = !!st.muted;
        if (target === 'default') this.trackIdx = st.trackIdx || 0;

        if ((changed || autoStart) && (this.bgmActive || autoStart)) {
          this.bgmActive = true;
          if (!st.muted) {
            this.startBgm();
          }
        }
      };

      sfx.cycleMusicTrack = function () {
        const tracks = getBankTracks(this.bgmBankId);
        const st = getChannelState(this.bgmBankId);
        if (!tracks) {
          stopCustomBgm();
          this.muted = !!st.muted;
          this.trackIdx = st.trackIdx || 0;
          const res = origCycleMusicTrack();
          st.muted = !!this.muted;
          st.trackIdx = this.trackIdx;
          saveChannelPrefs();
          return res;
        }
        this.unlock();
        stopAllBgm();
        if (st.muted) {
          st.muted = false;
          st.trackIdx = 0;
        } else if ((st.trackIdx || 0) + 1 < tracks.length) {
          st.trackIdx = (st.trackIdx || 0) + 1;
        } else {
          st.muted = true;
        }
        this.muted = !!st.muted;
        saveChannelPrefs();
        this.customBgmStep = 0;

        if (st.muted) {
          return { muted: true, label: '飞刀音乐已关' };
        }
        this.bgmActive = true;
        startCustomBgmLoop(this.bgmBankId);
        const tr = this.getCurrentTrack();
        const nextIdx = (st.trackIdx || 0) + 1;
        return {
          muted: false,
          track: tr,
          label: `♪ 飞刀曲目 ${nextIdx}/${tracks.length}：${tr.name}`
        };
      };
    }

    // 2c. Prevent underlying Sand/Map canvas from capturing pointer events when any DOM overlay is open
    function isAnyOverlayOpen() {
      if (typeof document === 'undefined' || !document.getElementById) return false;
      const ids = ['blade-stage-overlay', 'bgc-picker-overlay', 'bgc-blade-codex-overlay'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.classList && el.classList.contains('open')) return true;
      }
      return false;
    }
    ['onTouchStart', 'onTouchMove', 'onTouchEnd'].forEach((fnName) => {
      if (typeof eng[fnName] === 'function') {
        const origFn = eng[fnName].bind(eng);
        eng[fnName] = function (e) {
          if (isAnyOverlayOpen()) return;
          return origFn(e);
        };
      }
    });

    // 3. Intercept map actions (tabs, header actions, direct launch, picker, quick-play)
    const origExecuteAction = eng.executeAction.bind(eng);
    eng.executeAction = function (action, payload) {
      if (action === 'select-hub-tab') {
        this.chapterDropdownOpen = false;
        setActiveTab(payload, this.saves.getActiveSlot(), true);
        return;
      }
      if (action === 'hub-tab-scroll') {
        tabScrollOffset += Number(payload) || 0;
        return;
      }
      if (action === 'hub-header-action') {
        this.chapterDropdownOpen = false;
        const g = payload && getGameById(payload.gameId);
        const act = g && g.headerActions && g.headerActions.find((a) => a.id === payload.actionId);
        if (act && typeof act.onClick === 'function') act.onClick(this);
        return;
      }
      if (action === 'tap-level-direct') {
        this.chapterDropdownOpen = false;
        const gIdx = payload && payload.gIdx;
        const lvl = window.SandBlockGame.CAMPAIGN_LEVELS[gIdx];
        const slot = this.saves.getActiveSlot();
        const acc = this.saves.getLevelAccess(lvl.id, slot);
        if (!acc.unlocked) {
          if (acc.reason === 'star_gate') this.modal = { type: 'gate', chapter: acc.chapter };
          else this.showToast(`通关第 ${acc.prevLevelId} 关解锁`);
          return;
        }
        const g = getGameById(payload.gameId);
        if (g) launchGameLevel(g, gIdx, lvl, this);
        else openLevelPicker(gIdx);
        return;
      }
      if (action === 'switch-level-game' || action === 'tap-level') {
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
        const curTab = getActiveTab(slot);
        const activeGame = curTab === 'all' ? null : getGameById(curTab);
        if (slot.midGame && (!activeGame || activeGame.id === 'sand')) {
          return origExecuteAction(action, payload);
        }
        this.chapterDropdownOpen = false;
        const fIdx = this.saves.getFrontierIndex(slot);
        if (activeGame) {
          const fLvl = window.SandBlockGame.CAMPAIGN_LEVELS[fIdx];
          launchGameLevel(activeGame, fIdx, fLvl, this);
        } else {
          openLevelPicker(fIdx);
        }
        return;
      }
      return origExecuteAction(action, payload);
    };

    // 4. Record Sand wins into independent gameStars.sand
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

    const activeSlot = eng.saves.getActiveSlot();
    ensureParallelStore(activeSlot);
    const bootTab = getActiveTab(activeSlot);
    syncOuterTheme(bootTab);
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
      getActiveTab,
      setActiveTab,
      syncOuterTheme,
      getNeutralChapterName,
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
