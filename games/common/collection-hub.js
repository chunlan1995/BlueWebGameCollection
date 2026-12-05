/* BlueWebGameCollection — Multi-Game Registry & Parallel 10,000-Level Progress Hub */
(function () {
  const GAMES = [];

  function ensureParallelStore(slot) {
    if (!slot) return { sand: {}, blade: {} };
    if (!slot.gameStars || typeof slot.gameStars !== 'object') {
      slot.gameStars = { sand: {}, blade: {} };
    }
    if (!slot.gameStars.sand) slot.gameStars.sand = {};
    if (!slot.gameStars.blade) slot.gameStars.blade = {};

    // Backfill legacy sand stars once so existing saves immediately show parallel progress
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

  function countCleared(starMap) {
    if (!starMap) return 0;
    let c = 0;
    for (const k in starMap) {
      if (Object.prototype.hasOwnProperty.call(starMap, k) && (Number(starMap[k]) || 0) > 0) c++;
    }
    return c;
  }

  function formatStars(n) {
    const v = Math.max(0, Math.min(3, Number(n) || 0));
    if (v === 0) return '未通关';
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

  function getParallelStats(slot) {
    const gs = ensureParallelStore(slot);
    return {
      sandCleared: countCleared(gs.sand),
      bladeCleared: countCleared(gs.blade),
      unifiedCleared: countCleared(slot && slot.stars),
      totalLevels: (window.SandBlockGame && window.SandBlockGame.CAMPAIGN_LEVELS && window.SandBlockGame.CAMPAIGN_LEVELS.length) || 10000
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

    const prevUnified = Number(slot.stars[levelId]) || 0;
    let maxAcrossGames = prevUnified;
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
        <div class="bgc-picker-foot">任意玩法通关本关即可解锁下一关；各玩法星级独立记录并取最高星计入 10,000 关总进度。</div>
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

    const el = ensurePickerDom();
    el.querySelector('#bgc-picker-title').textContent = `第 ${lvl.id} 关 · ${lvl.title || '闯关挑战'}`;
    el.querySelector('#bgc-picker-sub').textContent = ch ? `${ch.name} · 选择本关要游玩的模式` : '选择本关要游玩的模式';
    el.querySelector('#bgc-parallel-bar').innerHTML =
      `<span>联合进度 <b>${stats.unifiedCleared}/${stats.totalLevels}</b></span>` +
      `<span>流沙 <b>${stats.sandCleared}</b> 关</span>` +
      `<span>飞刀 <b>${stats.bladeCleared}</b> 关</span>`;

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
          <div class="bgc-game-stars">本关进度：${formatStars(gStars)}</div>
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
    name: '流沙滑块消消乐',
    icon: '🏜️',
    tag: '策略消除',
    desc: '拖拽彩块吸附同色流沙，巧算步数冲三星',
    launch: (levelIndex) => launchSandLevel(levelIndex)
  });

  // Hook into MiniGameEngine once booted to intercept tap-level & record sand parallel stars
  function attachEngineHooks() {
    const eng = getEngine();
    if (!eng || eng.__bgcHooked) return;
    eng.__bgcHooked = true;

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

    // Ensure legacy migration runs immediately on boot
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
      getParallelStats,
      ensureParallelStore,
      formatStars,
      attachEngineHooks
    };
    waitForBoot();
  }
})();
