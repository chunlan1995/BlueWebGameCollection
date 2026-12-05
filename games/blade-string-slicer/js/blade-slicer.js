/* BlueWebGameCollection — Game #2: 飞刀斩弦 (Blade String Slicer)
 * Pure 1-Button Downward-Force Mechanics:
 * - Single interaction: Press/Hold (or Spacebar) to push the blade downward
 * - Tip-down impact: Slices up to current blade's Base Attack Layers if Sharpness >= rope's required Sharpness
 * - Blade-back / hilt impact: Elastic trampoline bounce + upgrades Sharpness by +1 Tier (increasing both max cuttable thickness & attack layers)
 * - Deeper bands / later levels feature progressively thicker ropes requiring higher Sharpness tiers to sever
 */
(function () {
  const BAND_PALETTE = [
    '#f8fafc', // Lv1 White
    '#4ade80', // Lv1/2 Emerald
    '#3b82f6', // Lv2 Royal Blue
    '#22d3ee', // Lv2/3 Cyan
    '#f472b6', // Lv3 Sakura Pink
    '#facc15', // Lv4 Gold
    '#fb923c', // Lv4/5 Tangerine
    '#f87171', // Lv5 Crimson
    '#a855f7'  // Lv6 Violet
  ];

  const SHARPNESS_TIERS = [
    { level: 1, name: '银刃',   attackLayers: 3,  blade: '#e2e8f0', edge: '#ffffff', glow: 'rgba(226,232,240,0.45)', hilt: '#d97706' },
    { level: 2, name: '金刃',   attackLayers: 5,  blade: '#fbbf24', edge: '#fef08a', glow: 'rgba(251,191,36,0.68)',  hilt: '#b45309' },
    { level: 3, name: '烈焰刃', attackLayers: 7,  blade: '#f97316', edge: '#fed7aa', glow: 'rgba(249,115,22,0.78)',  hilt: '#dc2626' },
    { level: 4, name: '星霓刃', attackLayers: 10, blade: '#ec4899', edge: '#fbcfe8', glow: 'rgba(236,72,153,0.85)',  hilt: '#a855f7' },
    { level: 5, name: '紫极刃', attackLayers: 13, blade: '#a855f7', edge: '#e9d5ff', glow: 'rgba(168,85,247,0.88)',  hilt: '#6366f1' },
    { level: 6, name: '苍穹刃', attackLayers: 16, blade: '#22d3ee', edge: '#cffafe', glow: 'rgba(34,211,238,0.90)',  hilt: '#0284c7' }
  ];

  function getSharpnessSpec(sharpness) {
    const lv = Math.max(1, Math.floor(sharpness || 1));
    if (lv <= SHARPNESS_TIERS.length) return SHARPNESS_TIERS[lv - 1];
    const base = SHARPNESS_TIERS[SHARPNESS_TIERS.length - 1];
    return {
      level: lv,
      name: `圣刃+${lv - SHARPNESS_TIERS.length}`,
      attackLayers: base.attackLayers + (lv - SHARPNESS_TIERS.length) * 3,
      blade: base.blade,
      edge: base.edge,
      glow: base.glow,
      hilt: base.hilt
    };
  }

  class BladeAudio {
    constructor() { this.ctx = null; }
    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { this.ctx = new AC(); } catch (e) { this.ctx = null; }
      return this.ctx;
    }
    playSnap(step) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const freq = scale[Math.min(scale.length - 1, Math.max(0, step % scale.length))] * (step >= 11 ? 1.25 : 1);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.15);
    }
    playTemperBounce(newLevel) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const boing = ctx.createOscillator();
      const bg = ctx.createGain();
      boing.type = 'sine';
      boing.frequency.setValueAtTime(160, now);
      boing.frequency.exponentialRampToValueAtTime(320, now + 0.12);
      bg.gain.setValueAtTime(0.16, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      boing.connect(bg); bg.connect(ctx.destination);
      boing.start(now); boing.stop(now + 0.15);

      const baseF = 440 * Math.pow(1.12, Math.min(8, newLevel - 1));
      [baseF, baseF * 1.25].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + 0.04 + i * 0.045);
        g.gain.setValueAtTime(0.11, now + 0.04 + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22 + i * 0.045);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + 0.04 + i * 0.045); osc.stop(now + 0.24 + i * 0.045);
      });
    }
    playBlocked() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.17);
    }
    playWin() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        gain.gain.setValueAtTime(0.15, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.42);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.44);
      });
    }
  }

  function generateBladeLevel(levelId, baseLvl) {
    const totalStrings = Math.min(66, Math.round(18 + Math.min(34, Math.floor(Math.sqrt(levelId) * 3.4)) + (levelId % 5)));

    let maxReqSharpness = 2;
    if (levelId >= 61) maxReqSharpness = 6;
    else if (levelId >= 26) maxReqSharpness = 5;
    else if (levelId >= 11) maxReqSharpness = 4;
    else if (levelId >= 4) maxReqSharpness = 3;

    const paletteOffset = (levelId - 1) % BAND_PALETTE.length;
    const strings = [];

    for (let i = 0; i < totalStrings; i++) {
      const progress = i / Math.max(1, totalStrings - 1);
      const reqSharpness = Math.min(maxReqSharpness, 1 + Math.floor(progress * maxReqSharpness));
      const colorIdx = (paletteOffset + Math.floor(progress * Math.min(BAND_PALETTE.length, maxReqSharpness + 3))) % BAND_PALETTE.length;
      const isBandStart = (i === 0) || (reqSharpness > strings[i - 1].reqSharpness);

      strings.push({
        idx: i,
        color: BAND_PALETTE[colorIdx],
        reqSharpness,
        thickness: 2.4 + (reqSharpness - 1) * 1.9,
        isBandStart,
        cut: false,
        bend: 0,
        bendVel: 0,
        cutAnim: 0
      });
    }

    const temperNeeded = Math.max(0, maxReqSharpness - 1);
    const avgAtk = getSharpnessSpec(Math.ceil((1 + maxReqSharpness) * 0.5)).attackLayers;
    const parBounces = Math.max(6, temperNeeded + Math.ceil(totalStrings / Math.max(3, avgAtk)) + 2);
    const maxBounces = Math.max(parBounces + 7, Math.ceil(parBounces * 2.05));

    return {
      levelId,
      title: (baseLvl && baseLvl.title) || `第 ${levelId} 关`,
      totalStrings,
      maxReqSharpness,
      parBounces,
      maxBounces,
      strings
    };
  }

  class BladeStringSlicerGame {
    constructor() {
      this.audio = new BladeAudio();
      this.overlay = null;
      this.canvas = null;
      this.ctx = null;
      this.rafId = 0;
      this.active = false;
      this.levelIndex = 0;
      this.levelDef = null;
      this.lastTs = 0;
      this.W = 360;
      this.H = 640;
      this.dpr = 2;

      this.pushingDown = false;
      this.state = null;
    }

    ensureDom() {
      if (this.overlay) return;
      const stageWrap = document.getElementById('stage-wrap') || document.body;
      const el = document.createElement('div');
      el.id = 'blade-stage-overlay';
      el.innerHTML = `
        <div class="blade-hud">
          <button class="blade-hud-btn" id="blade-btn-back" type="button">← 地图</button>
          <div class="blade-hud-center">
            <div class="blade-hud-lvl" id="blade-hud-lvl">第 1 关 · 飞刀斩弦</div>
            <div class="blade-hud-sub" id="blade-hud-sub">剩余绳线 0 · 锋利 Lv.1 · 弹跳 0/12</div>
          </div>
          <button class="blade-hud-btn" id="blade-btn-restart" type="button">重来</button>
        </div>
        <canvas id="blade-canvas"></canvas>
        <div class="blade-result-backdrop" id="blade-result-backdrop">
          <div class="blade-result-card">
            <div class="blade-result-title" id="blade-res-title">斩弦通关！</div>
            <div class="blade-result-stars" id="blade-res-stars">★★★</div>
            <div class="blade-result-stats" id="blade-res-stats"></div>
            <div class="blade-result-actions" id="blade-res-actions"></div>
          </div>
        </div>
      `;
      stageWrap.appendChild(el);
      this.overlay = el;
      this.canvas = el.querySelector('#blade-canvas');
      this.ctx = this.canvas.getContext('2d');

      el.querySelector('#blade-btn-back').addEventListener('click', () => this.close(true));
      el.querySelector('#blade-btn-restart').addEventListener('click', () => this.startLevel(this.levelIndex));

      const startPush = () => {
        if (!this.active || !this.state || this.state.ended) return;
        this.audio.ensure();
        this.pushingDown = true;
        if (this.state.vy < 460) {
          this.state.vy = Math.max(this.state.vy + 340, 420);
        }
        this.state.hintFade = Math.max(0, this.state.hintFade - 0.3);
      };
      const stopPush = () => {
        this.pushingDown = false;
      };

      this.canvas.addEventListener('touchstart', (e) => { e.preventDefault(); startPush(); }, { passive: false });
      this.canvas.addEventListener('touchend', (e) => { e.preventDefault(); stopPush(); }, { passive: false });
      this.canvas.addEventListener('touchcancel', (e) => { e.preventDefault(); stopPush(); }, { passive: false });

      this.canvas.addEventListener('mousedown', (e) => { if (e.button === 0) startPush(); });
      window.addEventListener('mouseup', () => stopPush());

      window.addEventListener('keydown', (e) => {
        if (!this.active) return;
        if (e.code === 'Space' || e.code === 'ArrowDown') {
          e.preventDefault();
          if (!this.pushingDown) startPush();
        }
      });
      window.addEventListener('keyup', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowDown') stopPush();
      });
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      this.W = Math.max(280, Math.floor(rect.width || 360));
      this.H = Math.max(420, Math.floor(rect.height || 600));
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.floor(this.W * this.dpr);
      this.canvas.height = Math.floor(this.H * this.dpr);
    }

    open(levelIndex) {
      this.ensureDom();
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (eng) {
        eng.modal = null;
        eng.state.paused = true;
        eng.sfx.setSandFlow(0);
      }
      this.overlay.classList.add('open');
      this.active = true;
      this.resize();
      this.startLevel(levelIndex);
      this.lastTs = performance.now();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const loop = (ts) => {
        if (!this.active) return;
        const dt = Math.min(0.035, Math.max(0.004, (ts - this.lastTs) / 1000));
        this.lastTs = ts;
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    close(returnToMap) {
      this.active = false;
      this.pushingDown = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      if (this.overlay) {
        this.overlay.classList.remove('open');
        const rb = this.overlay.querySelector('#blade-result-backdrop');
        if (rb) rb.classList.remove('open');
      }
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (returnToMap && eng) {
        eng.modal = null;
        eng.screen = 'map';
        eng.state.paused = true;
      }
    }

    startLevel(levelIndex) {
      const levels = (window.SandBlockGame && window.SandBlockGame.CAMPAIGN_LEVELS) || [];
      const baseLvl = levels[levelIndex] || { id: levelIndex + 1, title: `第 ${levelIndex + 1} 关` };
      this.levelIndex = levelIndex;
      this.levelDef = generateBladeLevel(baseLvl.id, baseLvl);
      this.pushingDown = false;

      const rb = this.overlay.querySelector('#blade-result-backdrop');
      if (rb) rb.classList.remove('open');

      this.state = {
        bx: 0.5,
        by: 130,
        vy: -90,
        angle: -0.9,
        angVel: 4.2,
        sharpness: 1,
        maxSharpness: 1,
        strikePowerLeft: 0,
        inSlicePass: false,
        combo: 0,
        maxCombo: 0,
        bounces: 0,
        cutCount: 0,
        cameraY: 0,
        targetCamY: 0,
        shake: 0,
        flash: 0,
        flashColor: '#fbbf24',
        hintFade: 1.0,
        ended: false,
        won: false,
        particles: [],
        confetti: [],
        popups: []
      };
      this.syncHud();
    }

    isTipDown(angle) {
      const norm = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
      return norm <= 0.78;
    }

    getStringY(i) {
      return 275 + i * 18;
    }

    spawnSparks(x, y, color, count) {
      const st = this.state;
      for (let i = 0; i < count && st.particles.length < 180; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 210;
        st.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          w: 6 + Math.random() * 7,
          h: 2.5 + Math.random() * 2,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 14,
          color,
          life: 1
        });
      }
    }

    addPopup(text, color) {
      this.state.popups.push({ text, color, y: 126, life: 1 });
    }

    launchUp(dirHint) {
      const st = this.state;
      st.vy = -590;
      st.inSlicePass = false;
      st.strikePowerLeft = 0;
      this.pushingDown = false;
      const sign = dirHint || (Math.random() < 0.5 ? 1 : -1);
      st.angVel = sign * (3.9 + Math.random() * 1.4);
    }

    update(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl) return;

      for (let i = st.confetti.length - 1; i >= 0; i--) {
        const c = st.confetti[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 420 * dt;
        c.rot += c.vrot * dt;
        c.life -= dt * 0.42;
        if (c.life <= 0) st.confetti.splice(i, 1);
      }
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 460 * dt;
        p.rot += p.vrot * dt;
        p.life -= dt * 1.9;
        if (p.life <= 0) st.particles.splice(i, 1);
      }
      for (let i = st.popups.length - 1; i >= 0; i--) {
        st.popups[i].y -= 38 * dt;
        st.popups[i].life -= dt * 1.05;
        if (st.popups[i].life <= 0) st.popups.splice(i, 1);
      }
      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);
      if (st.flash > 0) st.flash = Math.max(0, st.flash - dt * 2.8);

      for (const s of lvl.strings) {
        if (s.cut) {
          s.cutAnim = Math.min(1, s.cutAnim + dt * 4.8);
        } else if (Math.abs(s.bend) > 0.05 || Math.abs(s.bendVel) > 0.05) {
          const k = 220, damp = 9.5;
          s.bendVel += (-k * s.bend - damp * s.bendVel) * dt;
          s.bend += s.bendVel * dt;
        } else {
          s.bend = 0; s.bendVel = 0;
        }
      }

      if (st.ended) return;

      const gravity = this.pushingDown ? 2600 : 760;
      st.vy += gravity * dt;
      if (this.pushingDown) {
        st.vy = Math.max(st.vy, 580);
        st.angVel *= Math.pow(0.08, dt);
      }
      st.angle += st.angVel * dt;

      const prevY = st.by;
      st.by += st.vy * dt;

      const firstUncut = lvl.strings.find((s) => !s.cut);
      if (firstUncut) {
        const topStringY = this.getStringY(firstUncut.idx);
        st.targetCamY = Math.max(0, topStringY - this.H * 0.46);
        st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 7.5);
      }

      if (st.vy > 0) {
        const tipOffset = 30;
        const spec = getSharpnessSpec(st.sharpness);
        const tipDown = this.isTipDown(st.angle);

        for (const s of lvl.strings) {
          if (s.cut) continue;
          const sy = this.getStringY(s.idx);
          if (prevY + tipOffset <= sy + 6 && st.by + tipOffset >= sy - 2) {
            if (tipDown || st.inSlicePass) {
              if (!st.inSlicePass) {
                st.inSlicePass = true;
                st.strikePowerLeft = spec.attackLayers;
              }

              if (st.sharpness < s.reqSharpness) {
                s.bend = 20;
                s.bendVel = 150;
                st.by = sy - 34;
                st.bounces++;
                st.shake = 6;
                this.audio.playBlocked();
                this.spawnSparks(st.bx * this.W, sy - st.cameraY, '#fde047', 12);
                this.addPopup(`绳太粗！需锋利 Lv.${s.reqSharpness}（刀背弹起升阶）`, '#fda4af');
                this.launchUp();
                this.syncHud();
                this.checkEndCondition();
                break;
              }

              s.cut = true;
              s.cutAnim = 0.01;
              st.cutCount++;
              st.combo++;
              if (st.combo > st.maxCombo) st.maxCombo = st.combo;
              st.strikePowerLeft--;
              st.shake = Math.min(7, st.shake + 2);
              this.spawnSparks(st.bx * this.W, sy - st.cameraY, s.color, 9);
              this.audio.playSnap(st.combo);
              this.syncHud();

              if (st.cutCount >= lvl.totalStrings) {
                this.finishGame(true);
                break;
              }

              if (st.strikePowerLeft <= 0) {
                st.bounces++;
                this.launchUp();
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            } else {
              s.bend = 26;
              s.bendVel = 185;
              st.by = sy - 34;
              st.bounces++;
              st.sharpness++;
              if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
              const nextSpec = getSharpnessSpec(st.sharpness);
              st.flash = 0.58;
              st.flashColor = nextSpec.blade;
              st.shake = 4.5;
              this.audio.playTemperBounce(st.sharpness);
              this.spawnSparks(st.bx * this.W, sy - st.cameraY, nextSpec.edge, 14);
              this.addPopup(`🔥 刀背淬刃！锋利 Lv.${st.sharpness} · ${nextSpec.name}（破${nextSpec.attackLayers}层）`, nextSpec.edge);
              this.launchUp();
              this.syncHud();
              this.checkEndCondition();
              break;
            }
          }
        }
      }

      if (st.cutCount >= lvl.totalStrings && !st.ended) {
        this.finishGame(true);
      }
    }

    checkEndCondition() {
      const st = this.state;
      const lvl = this.levelDef;
      if (st.cutCount >= lvl.totalStrings) {
        this.finishGame(true);
      } else if (st.bounces >= lvl.maxBounces) {
        this.finishGame(false);
      }
    }

    finishGame(won) {
      const st = this.state;
      const lvl = this.levelDef;
      if (st.ended) return;
      st.ended = true;
      st.won = won;
      this.pushingDown = false;

      let stars = 0;
      let progressInfo = null;
      if (won) {
        const b = Math.max(1, st.bounces);
        if (b <= lvl.parBounces) stars = 3;
        else if (b <= Math.ceil(lvl.parBounces * 1.65)) stars = 2;
        else stars = 1;

        this.audio.playWin();
        for (let i = 0; i < 65; i++) {
          st.confetti.push({
            x: this.W * 0.5 + (Math.random() - 0.5) * 90,
            y: this.H * 0.45,
            vx: (Math.random() - 0.5) * 340,
            vy: -220 - Math.random() * 280,
            size: 6 + Math.random() * 6,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 12,
            color: BAND_PALETTE[i % BAND_PALETTE.length],
            life: 1
          });
        }

        if (window.BlueGameCollection) {
          progressInfo = window.BlueGameCollection.recordGameWin('blade', lvl.levelId, stars);
        }
      }

      setTimeout(() => {
        if (!this.active) return;
        this.showResultModal(won, stars, progressInfo);
      }, won ? 750 : 220);
    }

    showResultModal(won, stars, progressInfo) {
      const st = this.state;
      const lvl = this.levelDef;
      const spec = getSharpnessSpec(st.sharpness);
      const rb = this.overlay.querySelector('#blade-result-backdrop');
      this.overlay.querySelector('#blade-res-title').textContent = won ? `第 ${lvl.levelId} 关 · 斩弦通关！` : '弹跳次数用尽';
      this.overlay.querySelector('#blade-res-stars').textContent = won ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';

      const statsLines = [
        `斩断绳线：${st.cutCount} / ${lvl.totalStrings} · 最终锋利：Lv.${st.sharpness} ${spec.name}（破${spec.attackLayers}层）`,
        `使用弹跳：${st.bounces} 次（三星目标 ≤ ${lvl.parBounces} 次）`
      ];
      if (progressInfo) {
        statsLines.push(`本关并行星级：流沙 ${window.BlueGameCollection.formatStars(progressInfo.sandStars)} ｜ 飞刀 ${window.BlueGameCollection.formatStars(progressInfo.bladeStars)}`);
        statsLines.push(`万关联合进度：${progressInfo.stats.unifiedCleared} / ${progressInfo.stats.totalLevels}`);
      }
      this.overlay.querySelector('#blade-res-stats').innerHTML = statsLines.join('<br>');

      const actions = this.overlay.querySelector('#blade-res-actions');
      actions.innerHTML = '';

      if (won && this.levelIndex + 1 < 10000) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'blade-res-btn primary';
        nextBtn.textContent = `下一关 · 第 ${lvl.levelId + 1} 关（飞刀）`;
        nextBtn.addEventListener('click', () => this.startLevel(this.levelIndex + 1));
        actions.appendChild(nextBtn);
      } else {
        const retryMain = document.createElement('button');
        retryMain.className = 'blade-res-btn primary';
        retryMain.textContent = '重新挑战本关';
        retryMain.addEventListener('click', () => this.startLevel(this.levelIndex));
        actions.appendChild(retryMain);
      }

      const sandBtn = document.createElement('button');
      sandBtn.className = 'blade-res-btn sand';
      sandBtn.textContent = '🏜️ 换流沙玩本关';
      sandBtn.addEventListener('click', () => {
        if (window.BlueGameCollection) window.BlueGameCollection.launchSandLevel(this.levelIndex);
      });
      actions.appendChild(sandBtn);

      const mapBtn = document.createElement('button');
      mapBtn.className = 'blade-res-btn';
      mapBtn.textContent = '返回万关地图';
      mapBtn.addEventListener('click', () => this.close(true));
      actions.appendChild(mapBtn);

      rb.classList.add('open');
    }

    syncHud() {
      if (!this.overlay || !this.levelDef || !this.state) return;
      const lvl = this.levelDef;
      const st = this.state;
      const spec = getSharpnessSpec(st.sharpness);
      const rem = Math.max(0, lvl.totalStrings - st.cutCount);
      this.overlay.querySelector('#blade-hud-lvl').textContent = `第 ${lvl.levelId} 关 · ${lvl.title}`;
      this.overlay.querySelector('#blade-hud-sub').textContent =
        `余绳 ${rem}/${lvl.totalStrings} · 锋利 Lv.${st.sharpness}(破${spec.attackLayers}层) · 弹跳 ${st.bounces}/${lvl.maxBounces}`;
    }

    render() {
      const ctx = this.ctx;
      const st = this.state;
      const lvl = this.levelDef;
      if (!ctx || !st || !lvl) return;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      ctx.fillStyle = '#05060a';
      ctx.fillRect(0, 0, this.W, this.H);

      if (st.flash > 0) {
        ctx.fillStyle = st.flashColor;
        ctx.globalAlpha = st.flash * 0.24;
        ctx.fillRect(0, 0, this.W, this.H);
        ctx.globalAlpha = 1;
      }

      const sx = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
      const sy = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
      ctx.translate(sx, sy);

      const railL = 18;
      const railR = this.W - 18;
      const spanW = railR - railL;

      ctx.strokeStyle = 'rgba(241, 245, 249, 0.88)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(railL, 12); ctx.lineTo(railL, this.H - 12);
      ctx.moveTo(railR, 12); ctx.lineTo(railR, this.H - 12);
      ctx.stroke();

      const spec = getSharpnessSpec(st.sharpness);
      const tipReady = this.isTipDown(st.angle);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 32px system-ui, sans-serif';
      ctx.fillStyle = spec.blade;
      ctx.shadowColor = spec.glow;
      ctx.shadowBlur = 14;
      ctx.fillText(`Lv.${st.sharpness} ${spec.name} · 破${spec.attackLayers}层`, this.W * 0.5, 42);
      ctx.shadowBlur = 0;

      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillStyle = tipReady ? '#4ade80' : '#fbbf24';
      ctx.fillText(tipReady ? '▼ 当前朝向：刀尖（发力破层）' : '▲ 当前朝向：刀背（发力弹起升阶）', this.W * 0.5, 70);

      for (const s of lvl.strings) {
        const y = this.getStringY(s.idx) - st.cameraY;
        if (y < -30 || y > this.H + 30) continue;

        if (!s.cut) {
          const canCut = st.sharpness >= s.reqSharpness;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.thickness;
          ctx.beginPath();
          ctx.moveTo(railL + 2, y);
          if (Math.abs(s.bend) > 0.2) {
            ctx.quadraticCurveTo(railL + spanW * 0.5, y + s.bend * 1.6, railR - 2, y);
          } else {
            ctx.lineTo(railR - 2, y);
          }
          ctx.stroke();

          if (s.reqSharpness >= 2) {
            ctx.strokeStyle = canCut ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.75)';
            ctx.lineWidth = Math.max(1, s.thickness * 0.28);
            ctx.setLineDash([7, 6]);
            ctx.beginPath();
            ctx.moveTo(railL + 4, y);
            ctx.lineTo(railR - 4, y);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          if (s.isBandStart && s.reqSharpness >= 2) {
            const label = canCut ? `Lv.${s.reqSharpness} 可斩` : `需 Lv.${s.reqSharpness}`;
            ctx.font = '800 10px system-ui, sans-serif';
            const tw = ctx.measureText(label).width + 10;
            const bx = railR - tw - 6;
            ctx.fillStyle = canCut ? 'rgba(22,163,74,0.86)' : 'rgba(220,38,38,0.88)';
            ctx.fillRect(bx, y - 9, tw, 17);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(label, bx + tw * 0.5, y - 0.5);
          }
        } else {
          const t = s.cutAnim;
          const coilLen = Math.max(10, (1 - t) * (spanW * 0.34));
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(2.2, s.thickness * 0.72);
          const drawCoil = (startX, dir) => {
            ctx.beginPath();
            const segs = 7;
            for (let k = 0; k <= segs; k++) {
              const frac = k / segs;
              const px = startX + dir * frac * coilLen;
              const py = y + Math.sin(frac * Math.PI * 3 + t * 10) * (5 + (1 - t) * 4);
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          };
          drawCoil(railL + 2, 1);
          drawCoil(railR - 2, -1);
        }
      }

      if (!st.won) {
        const bx = railL + st.bx * spanW;
        const by = st.by - st.cameraY;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(st.angle);

        if (this.pushingDown) {
          ctx.strokeStyle = tipReady ? '#4ade80' : '#fbbf24';
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.moveTo(-11, -46); ctx.lineTo(-11, -72);
          ctx.moveTo(0, -52);   ctx.lineTo(0, -82);
          ctx.moveTo(11, -46);  ctx.lineTo(11, -72);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.shadowColor = spec.glow;
        ctx.shadowBlur = 16;

        ctx.fillStyle = spec.blade;
        ctx.beginPath();
        ctx.moveTo(0, 35);
        ctx.lineTo(9.5, 6);
        ctx.lineTo(7.5, -14);
        ctx.lineTo(-7.5, -14);
        ctx.lineTo(-9.5, 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = spec.edge;
        ctx.beginPath();
        ctx.moveTo(0, 31);
        ctx.lineTo(3, 4);
        ctx.lineTo(2, -13);
        ctx.lineTo(-2, -13);
        ctx.lineTo(-3, 4);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-13, -18, 26, 5);
        ctx.fillStyle = spec.hilt;
        ctx.fillRect(-4.5, -31, 9, 13);
        ctx.beginPath();
        ctx.arc(0, -32, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      for (const p of st.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        ctx.restore();
      }
      for (const c of st.confetti) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size * 0.5, -c.size * 0.5, c.size, c.size);
        ctx.restore();
      }
      for (const pop of st.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.font = '800 14px system-ui, sans-serif';
        ctx.fillStyle = pop.color;
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, this.W * 0.5, pop.y);
        ctx.restore();
      }

      if (st.hintFade > 0.05 && !st.ended) {
        ctx.save();
        ctx.globalAlpha = st.hintFade * 0.85;
        ctx.font = '700 12px system-ui, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText('按住/轻点向下发力 · 刀尖按攻击力破层 · 刀背弹起升阶锋利度', this.W * 0.5, this.H - 18);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  const slicer = new BladeStringSlicerGame();
  window.BladeStringSlicer = slicer;

  if (window.BlueGameCollection) {
    window.BlueGameCollection.registerGame({
      id: 'blade',
      name: '飞刀斩弦',
      icon: '🗡️',
      tag: '单键淬刃',
      desc: '单键向下发力：刀尖破层、刀背弹起升阶锋利度斩粗绳',
      launch: (levelIndex) => slicer.open(levelIndex)
    });
  }
})();
