/* BlueWebGameCollection — Game #2: 飞刀斩弦 (Blade String Slicer)
 * - 1:1 Level-to-Layers: Lv.N weapon slices up to N layers per strike
 * - Global Spin Speed Cap (MAX_SPIN_VEL = 7.2 rad/s) so rapid tapping stays readable & controllable
 * - Distinct Evolved Weapon Silhouettes:
 *   Lv.1 霜影短匕 (Dagger) -> Lv.2 断骨菜刀 (Single-edge Cleaver) -> Lv.3 赤霄炎剑 (Flame Greatsword)
 *   -> Lv.4 星陨死神镰 (Curved Scythe) -> Lv.5 紫极电锯刃 (Animated Long Chainsaw) -> Lv.6+ 苍穹斩龙刃 (Plasma Saw-Sword)
 * - Elastic side walls rebound the blade cleanly back toward center
 * - Reliable Leveled Blocker Plate Collision & Downgrade Risk-Reward:
 *   - Tip-down hits Plate (sharpness <= plate.level): Rebounds & drops sharpness by (plate.level - sharpness + 1) (min Lv.1)
 *   - Tip-down hits Plate (sharpness > plate.level): Shatters plate & continues, costing -1 sharpness
 *   - Blade-back hits Plate: Safe defensive bounce (preserves sharpness)
 */
(function () {
  const MAX_SPIN_VEL = 7.2;

  const BAND_PALETTE = [
    '#f8fafc', // White
    '#4ade80', // Emerald
    '#3b82f6', // Royal Blue
    '#22d3ee', // Cyan
    '#f472b6', // Sakura Pink
    '#facc15', // Gold
    '#fb923c', // Tangerine
    '#f87171', // Crimson
    '#a855f7'  // Violet
  ];

  const SHARPNESS_TIERS = [
    { level: 1, shape: 'dagger',       reach: 34, name: '霜影短匕',   blade: '#e2e8f0', edge: '#ffffff', glow: 'rgba(226,232,240,0.45)', hilt: '#94a3b8' },
    { level: 2, shape: 'cleaver',      reach: 34, name: '断骨菜刀',   blade: '#cbd5e1', edge: '#fef08a', glow: 'rgba(251,191,36,0.68)',  hilt: '#92400e' },
    { level: 3, shape: 'greatsword',   reach: 40, name: '赤霄炎剑',   blade: '#f97316', edge: '#fed7aa', glow: 'rgba(249,115,22,0.82)',  hilt: '#dc2626' },
    { level: 4, shape: 'scythe',       reach: 38, name: '星陨死神镰', blade: '#ec4899', edge: '#fbcfe8', glow: 'rgba(236,72,153,0.88)',  hilt: '#581c87' },
    { level: 5, shape: 'chainsaw',     reach: 46, name: '紫极电锯刃', blade: '#a855f7', edge: '#f5d0fe', glow: 'rgba(168,85,247,0.92)',  hilt: '#312e81' },
    { level: 6, shape: 'dragonslayer', reach: 48, name: '苍穹斩龙刃', blade: '#22d3ee', edge: '#cffafe', glow: 'rgba(34,211,238,0.95)',  hilt: '#0369a1' }
  ];

  const PLATE_STYLES = {
    1: { fill: '#475569', accent: '#e2e8f0', border: '#cbd5e1' },
    2: { fill: '#b45309', accent: '#fde68a', border: '#fbbf24' },
    3: { fill: '#b91c1c', accent: '#fecaca', border: '#f87171' },
    4: { fill: '#7e22ce', accent: '#f3e8ff', border: '#c084fc' },
    5: { fill: '#0f172a', accent: '#38bdf8', border: '#22d3ee' },
    6: { fill: '#1e1b4b', accent: '#f472b6', border: '#ec4899' }
  };

  function clampSpin(v) {
    return Math.max(-MAX_SPIN_VEL, Math.min(MAX_SPIN_VEL, v));
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getSharpnessSpec(sharpness) {
    const lv = Math.max(1, Math.floor(sharpness || 1));
    const base = lv <= SHARPNESS_TIERS.length
      ? SHARPNESS_TIERS[lv - 1]
      : {
          level: lv,
          shape: 'dragonslayer',
          reach: 48,
          name: `混沌神兵·${lv}阶`,
          blade: '#38bdf8',
          edge: '#fef08a',
          glow: 'rgba(56,189,248,0.95)',
          hilt: '#7c3aed'
        };
    return {
      ...base,
      level: lv,
      attackLayers: lv,
      scale: Math.min(1.42, 0.94 + (lv - 1) * 0.08),
      gravity: 760 + (lv - 1) * 30,
      spinMult: Math.min(1.28, 1.0 + (lv - 1) * 0.05)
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
    playTap() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.08);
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
    playDowngrade() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [360, 220, 150].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.05);
        osc.frequency.exponentialRampToValueAtTime(f * 0.62, now + i * 0.05 + 0.12);
        g.gain.setValueAtTime(0.12, now + i * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.14);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.05); osc.stop(now + i * 0.05 + 0.15);
      });
    }
    playBlocked(isPlate) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isPlate ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(isPlate ? 520 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(isPlate ? 240 : 150, now + 0.12);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.15);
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
    const rng = mulberry32(levelId * 2654435761 + 424242);
    const tierProg = Math.min(1, (levelId - 1) / 50);
    const totalStrings = Math.min(58, Math.round(16 + Math.min(26, Math.floor(Math.sqrt(levelId) * 2.8)) + (levelId % 4)));

    let maxReqSharpness = 3;
    if (levelId >= 25) maxReqSharpness = 6;
    else if (levelId >= 10) maxReqSharpness = 5;
    else if (levelId >= 4) maxReqSharpness = 4;

    const paletteOffset = (levelId - 1) % BAND_PALETTE.length;
    const strings = [];

    let currentTilt = (levelId % 2 === 0 ? 1 : -1) * 7;
    let tiltHold = 3 + Math.floor(rng() * 3);

    const plateChance = 0.16 + tierProg * 0.10;
    let lastPlateIdx = -3;
    let plateCount = 0;

    for (let i = 0; i < totalStrings; i++) {
      const progress = i / Math.max(1, totalStrings - 1);
      const reqSharpness = Math.min(maxReqSharpness, 1 + Math.floor(progress * maxReqSharpness));
      const colorIdx = (paletteOffset + Math.floor(progress * Math.min(BAND_PALETTE.length, maxReqSharpness + 3))) % BAND_PALETTE.length;
      const isBandStart = (i === 0) || (reqSharpness > strings[i - 1].reqSharpness);

      if (i > 0) {
        tiltHold--;
        if (tiltHold <= 0) {
          const maxTiltPx = 11 + tierProg * 11;
          const flip = rng() < 0.7 ? -Math.sign(currentTilt || 1) : (rng() < 0.5 ? 1 : -1);
          currentTilt = flip * (6 + rng() * maxTiltPx);
          tiltHold = 3 + Math.floor(rng() * 3);
        }
      }

      const guards = [];
      const canPlacePlate = i >= 2 && i < totalStrings - 2 && (i - lastPlateIdx >= 3);
      if (canPlacePlate && (rng() < plateChance || (plateCount < 2 && i === Math.floor(totalStrings * 0.45)))) {
        lastPlateIdx = i;
        plateCount++;
        const extraLv = (i > totalStrings * 0.45 && rng() < 0.42) ? 2 : 1;
        const plateLevel = Math.min(6, reqSharpness + extraLv);
        guards.push({
          level: plateLevel,
          u: 0.22 + rng() * 0.56,
          dir: rng() < 0.5 ? 1 : -1,
          speed: 0.17 + rng() * 0.11 + tierProg * 0.08,
          halfW: 0.105 + Math.min(0.02, (plateLevel - 2) * 0.006),
          broken: false
        });
      }

      strings.push({
        idx: i,
        yBase: 285 + i * 23,
        tiltOffset: currentTilt,
        color: BAND_PALETTE[colorIdx],
        reqSharpness,
        thickness: 2.5 + (reqSharpness - 1) * 1.9,
        isBandStart,
        guards,
        cut: false,
        bend: 0,
        bendVel: 0,
        bendU: 0.5,
        cutAnim: 0
      });
    }

    const temperNeeded = Math.max(0, maxReqSharpness - 1);
    const avgAtk = Math.max(2, Math.round((1 + maxReqSharpness) * 0.62));
    const parBounces = Math.max(9, temperNeeded + Math.ceil(totalStrings / avgAtk) + Math.ceil(plateCount * 0.6) + 3);
    const maxBounces = Math.max(parBounces + 11, Math.ceil(parBounces * 2.35));

    return {
      levelId,
      title: (baseLvl && baseLvl.title) || `第 ${levelId} 关`,
      totalStrings,
      maxReqSharpness,
      plateCount,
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
            <div class="blade-hud-sub" id="blade-hud-sub">余绳 0 · Lv.1 · 弹跳 0/12</div>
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

      const onTap = () => {
        if (!this.active || !this.state || this.state.ended) return;
        this.applyTapImpulse();
      };

      this.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        onTap();
      }, { passive: false });

      this.canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) onTap();
      });

      window.addEventListener('keydown', (e) => {
        if (!this.active || e.repeat) return;
        if (e.code === 'Space' || e.code === 'ArrowDown') {
          e.preventDefault();
          onTap();
        }
      });
    }

    applyTapImpulse() {
      const st = this.state;
      if (!st || st.ended) return;
      const spec = getSharpnessSpec(st.sharpness);
      this.audio.ensure();
      this.audio.playTap();

      const downImpulse = 410 + (spec.level - 1) * 16;
      st.vy = Math.max(st.vy + downImpulse, 440 + (spec.level - 1) * 14);
      st.angVel = clampSpin(st.angVel + 2.5 * spec.spinMult);
      st.hintFade = Math.max(0, st.hintFade - 0.25);

      const railL = 18;
      const spanW = this.W - 36;
      st.tapRings.push({
        x: railL + st.bx * spanW,
        y: st.by - st.cameraY,
        r: 14 * spec.scale,
        life: 1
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

      const rb = this.overlay.querySelector('#blade-result-backdrop');
      if (rb) rb.classList.remove('open');

      this.state = {
        bx: 0.5,
        by: 125,
        vxPx: 0,
        vy: -80,
        angle: -0.95,
        angVel: 3.4,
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
        animTime: 0,
        shake: 0,
        flash: 0,
        flashColor: '#fbbf24',
        hintFade: 1.0,
        ended: false,
        won: false,
        particles: [],
        confetti: [],
        popups: [],
        tapRings: []
      };
      this.syncHud();
    }

    isTipDown(angle) {
      const norm = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
      return norm <= 0.78;
    }

    getStringYAtU(s, u) {
      return s.yBase + (u - 0.5) * 2 * s.tiltOffset;
    }

    getStringNormal(s) {
      const spanW = Math.max(100, this.W - 36);
      const dy = 2 * s.tiltOffset;
      const len = Math.hypot(spanW, dy) || 1;
      return { nx: dy / len, ny: -spanW / len };
    }

    spawnSparks(x, y, color, count) {
      const st = this.state;
      for (let i = 0; i < count && st.particles.length < 180; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 220;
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

    reboundAlongRope(s, speedBoost) {
      const st = this.state;
      const spec = getSharpnessSpec(st.sharpness);
      const { nx, ny } = this.getStringNormal(s);
      const gravComp = Math.sqrt(spec.gravity / 760);
      const speed = (speedBoost || 600) * gravComp;
      const scatter = (Math.random() - 0.5) * 70;
      let centerAssist = 0;
      if (st.bx < 0.22) centerAssist = 140 * (0.22 - st.bx) / 0.22;
      else if (st.bx > 0.78) centerAssist = -140 * (st.bx - 0.78) / 0.22;
      st.vxPx = st.vxPx * 0.32 + nx * speed * 0.98 + scatter + centerAssist;
      st.vxPx = Math.max(-290, Math.min(290, st.vxPx));
      st.vy = Math.min(-485 * gravComp, ny * speed);
      st.inSlicePass = false;
      st.strikePowerLeft = 0;

      const slopeSign = nx >= 0 ? 1 : -1;
      const rawSpin = slopeSign * (3.2 + Math.abs(nx) * 4.2) + (Math.random() - 0.5) * 1.8;
      st.angVel = clampSpin((st.angVel * 0.25 + rawSpin) * spec.spinMult);
    }

    update(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl) return;
      st.animTime += dt;

      for (let i = st.confetti.length - 1; i >= 0; i--) {
        const c = st.confetti[i];
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 420 * dt; c.rot += c.vrot * dt; c.life -= dt * 0.42;
        if (c.life <= 0) st.confetti.splice(i, 1);
      }
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 460 * dt; p.rot += p.vrot * dt; p.life -= dt * 1.9;
        if (p.life <= 0) st.particles.splice(i, 1);
      }
      for (let i = st.popups.length - 1; i >= 0; i--) {
        st.popups[i].y -= 38 * dt; st.popups[i].life -= dt * 1.05;
        if (st.popups[i].life <= 0) st.popups.splice(i, 1);
      }
      for (let i = st.tapRings.length - 1; i >= 0; i--) {
        st.tapRings[i].r += 115 * dt; st.tapRings[i].life -= dt * 4.5;
        if (st.tapRings[i].life <= 0) st.tapRings.splice(i, 1);
      }
      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);
      if (st.flash > 0) st.flash = Math.max(0, st.flash - dt * 2.8);

      for (const s of lvl.strings) {
        if (s.cut) {
          s.cutAnim = Math.min(1, s.cutAnim + dt * 4.8);
        } else {
          if (Math.abs(s.bend) > 0.05 || Math.abs(s.bendVel) > 0.05) {
            const k = 220, damp = 9.5;
            s.bendVel += (-k * s.bend - damp * s.bendVel) * dt;
            s.bend += s.bendVel * dt;
          } else {
            s.bend = 0; s.bendVel = 0;
          }
          for (const g of s.guards) {
            if (g.broken) continue;
            g.u += g.dir * g.speed * dt;
            if (g.u < 0.08 + g.halfW) { g.u = 0.08 + g.halfW; g.dir = 1; }
            if (g.u > 0.92 - g.halfW) { g.u = 0.92 - g.halfW; g.dir = -1; }
          }
        }
      }

      if (st.ended) return;

      const railL = 18;
      const spanW = Math.max(100, this.W - 36);
      const spec = getSharpnessSpec(st.sharpness);

      st.vy += spec.gravity * dt;
      st.vxPx *= Math.pow(0.90, dt);
      st.angVel = clampSpin(st.angVel * Math.pow(0.88, dt));
      st.angle += st.angVel * dt;

      const wallPad = Math.min(0.16, 0.095 + (spec.scale - 0.9) * 0.048);
      st.bx += (st.vxPx * dt) / spanW;
      if (st.bx <= wallPad) {
        st.bx = wallPad + 0.004;
        const inward = Math.min(320, Math.max(205, Math.abs(st.vxPx) * 1.08));
        st.vxPx = inward;
        if (st.vy > -120 && st.vy < 180) st.vy -= 55;
        st.angVel = clampSpin(-st.angVel * 0.65 + 2.0 * spec.spinMult);
        this.spawnSparks(railL + 4, st.by - st.cameraY, '#38bdf8', 8);
      } else if (st.bx >= 1 - wallPad) {
        st.bx = 1 - wallPad - 0.004;
        const inward = Math.min(320, Math.max(205, Math.abs(st.vxPx) * 1.08));
        st.vxPx = -inward;
        if (st.vy > -120 && st.vy < 180) st.vy -= 55;
        st.angVel = clampSpin(-st.angVel * 0.65 - 2.0 * spec.spinMult);
        this.spawnSparks(railL + spanW - 4, st.by - st.cameraY, '#38bdf8', 8);
      }

      const prevY = st.by;
      st.by += st.vy * dt;

      const firstUncut = lvl.strings.find((s) => !s.cut);
      if (firstUncut) {
        st.targetCamY = Math.max(0, firstUncut.yBase - this.H * 0.45);
        st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 7.5);
      }

      if (st.vy > 0) {
        const tipOffset = spec.reach * spec.scale;
        const bladeHalfU = Math.max(0.035, (14 * spec.scale) / spanW);
        const tipDown = this.isTipDown(st.angle);

        for (const s of lvl.strings) {
          if (s.cut) continue;
          const sy = this.getStringYAtU(s, st.bx);
          if (prevY + tipOffset <= sy + 16 && st.by + tipOffset >= sy - 4) {
            const hitX = railL + st.bx * spanW;

            const hitPlate = s.guards.find((g) => !g.broken && Math.abs(st.bx - g.u) <= (g.halfW + bladeHalfU));
            if (hitPlate) {
              if (tipDown || st.inSlicePass) {
                const oldLv = st.sharpness;
                if (st.sharpness > hitPlate.level) {
                  hitPlate.broken = true;
                  st.sharpness = Math.max(1, st.sharpness - 1);
                  st.strikePowerLeft = Math.min(st.strikePowerLeft || st.sharpness, st.sharpness);
                  st.shake = 8;
                  st.flash = 0.48;
                  st.flashColor = '#fbbf24';
                  this.audio.playDowngrade();
                  this.spawnSparks(hitX, sy - st.cameraY, '#fbbf24', 18);
                  this.addPopup(`💥 硬破 盾${hitPlate.level}！降级 Lv.${oldLv} → Lv.${st.sharpness}`, '#fde047');
                  this.syncHud();
                } else {
                  const drop = Math.max(1, hitPlate.level - st.sharpness + 1);
                  st.sharpness = Math.max(1, st.sharpness - drop);
                  const actualDrop = oldLv - st.sharpness;
                  s.bend = 20; s.bendVel = 150; s.bendU = st.bx;
                  st.by = sy - tipOffset - 6;
                  st.bounces++;
                  st.shake = 8.5;
                  st.flash = 0.55;
                  st.flashColor = '#ef4444';
                  this.audio.playDowngrade();
                  this.spawnSparks(hitX, sy - st.cameraY, '#f87171', 18);
                  const msg = actualDrop > 0
                    ? `💥 撞 盾${hitPlate.level}！降 ${actualDrop} 阶：Lv.${oldLv} → Lv.${st.sharpness}`
                    : `💥 盾${hitPlate.level} 挡住！（需 >Lv.${hitPlate.level} 硬破或绕开）`;
                  this.addPopup(msg, '#fca5a5');
                  this.reboundAlongRope(s, 610);
                  this.syncHud();
                  this.checkEndCondition();
                  break;
                }
              } else {
                s.bend = 16; s.bendVel = 135; s.bendU = st.bx;
                st.by = sy - tipOffset - 6;
                st.bounces++;
                st.shake = 4;
                this.audio.playBlocked(true);
                this.spawnSparks(hitX, sy - st.cameraY, '#e2e8f0', 10);
                this.addPopup(`🛡️ 刀背借 盾${hitPlate.level} 安全弹开`, '#cbd5e1');
                this.reboundAlongRope(s, 590);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            }

            if (tipDown || st.inSlicePass) {
              const curSpec = getSharpnessSpec(st.sharpness);
              if (!st.inSlicePass) {
                st.inSlicePass = true;
                st.strikePowerLeft = curSpec.attackLayers;
              }

              if (st.sharpness < s.reqSharpness) {
                s.bend = 22; s.bendVel = 155; s.bendU = st.bx;
                st.by = sy - tipOffset - 6;
                st.bounces++;
                st.shake = 6;
                this.audio.playBlocked(false);
                this.spawnSparks(hitX, sy - st.cameraY, '#fde047', 12);
                this.addPopup(`绳强度 Lv.${s.reqSharpness}！用刀背弹绳淬刃`, '#fda4af');
                this.reboundAlongRope(s, 590);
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
              this.spawnSparks(hitX, sy - st.cameraY, s.color, 9);
              this.audio.playSnap(st.combo);
              this.syncHud();

              if (st.cutCount >= lvl.totalStrings) {
                this.finishGame(true);
                break;
              }

              if (st.strikePowerLeft <= 0) {
                st.bounces++;
                this.reboundAlongRope(s, 580);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            } else {
              s.bend = 26; s.bendVel = 185; s.bendU = st.bx;
              st.by = sy - tipOffset - 6;
              st.bounces++;
              st.sharpness++;
              if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
              const nextSpec = getSharpnessSpec(st.sharpness);
              st.flash = 0.58;
              st.flashColor = nextSpec.blade;
              st.shake = 5;
              this.audio.playTemperBounce(st.sharpness);
              this.spawnSparks(hitX, sy - st.cameraY, nextSpec.edge, 15);
              this.addPopup(`🔥 形态进化！Lv.${st.sharpness} ${nextSpec.name}（1刀破${nextSpec.attackLayers}层）`, nextSpec.edge);
              this.reboundAlongRope(s, 610);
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
        `斩断绳线：${st.cutCount} / ${lvl.totalStrings} · 最终兵器：Lv.${st.sharpness} ${spec.name}（破${spec.attackLayers}层）`,
        `使用弹跳：${st.bounces} 次（三星目标 ≤ ${lvl.parBounces} 次）`
      ];
      if (progressInfo) {
        statsLines.push(`本关独立星级：流沙 ${window.BlueGameCollection.formatStars(progressInfo.sandStars)} ｜ 飞刀 ${window.BlueGameCollection.formatStars(progressInfo.bladeStars)}`);
        statsLines.push(`万关总星数：★${progressInfo.stats.totalStarsSum} / ${progressInfo.stats.maxStarsSum}`);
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
        `余绳 ${rem}/${lvl.totalStrings} · Lv.${st.sharpness} ${spec.name}(破${spec.attackLayers}层) · 弹跳 ${st.bounces}/${lvl.maxBounces}`;
    }

    drawWeaponShape(ctx, spec, animTime) {
      ctx.shadowColor = spec.glow;
      ctx.shadowBlur = 14 + spec.level * 2;

      if (spec.shape === 'cleaver') {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(-11, -12);
        ctx.lineTo(13, -12);
        ctx.lineTo(15, 29);
        ctx.lineTo(4, 34);
        ctx.lineTo(-11, 28);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = spec.edge;
        ctx.beginPath();
        ctx.moveTo(10, -10);
        ctx.lineTo(15, 29);
        ctx.lineTo(4, 34);
        ctx.lineTo(-9, 28);
        ctx.lineTo(-8, 23);
        ctx.lineTo(4, 28);
        ctx.lineTo(10, 24);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#05060a';
        ctx.beginPath();
        ctx.arc(-5, 20, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-7, -16, 14, 5);
        ctx.fillStyle = spec.hilt;
        ctx.fillRect(-4.5, -32, 9, 16);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, -24, 1.8, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (spec.shape === 'scythe') {
        ctx.shadowBlur = 0;
        ctx.fillStyle = spec.hilt;
        ctx.fillRect(-3.2, -36, 6.4, 58);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-5, 14, 10, 6);

        ctx.shadowColor = spec.glow;
        ctx.shadowBlur = 18;
        ctx.fillStyle = spec.blade;
        ctx.beginPath();
        ctx.moveTo(-4, 14);
        ctx.quadraticCurveTo(26, 12, 24, 34);
        ctx.quadraticCurveTo(10, 42, -16, 34);
        ctx.quadraticCurveTo(8, 28, 12, 20);
        ctx.lineTo(-4, 21);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = spec.edge;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(22, 33);
        ctx.quadraticCurveTo(8, 39, -15, 34);
        ctx.stroke();
        return;
      }

      if (spec.shape === 'chainsaw') {
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = spec.blade;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.lineTo(8, -8);
        ctx.lineTo(9, 39);
        ctx.quadraticCurveTo(0, 48, -9, 39);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = spec.blade;
        ctx.fillRect(-3.5, -3, 7, 38);

        ctx.fillStyle = spec.edge;
        const phase = (animTime * 22) % 8;
        for (let y = -4; y <= 38; y += 8) {
          const ly = y + phase;
          if (ly <= 40) {
            ctx.beginPath();
            ctx.moveTo(-9, ly); ctx.lineTo(-14, ly + 2.5); ctx.lineTo(-9, ly + 5);
            ctx.fill();
          }
          const ry = y + (8 - phase);
          if (ry <= 40) {
            ctx.beginPath();
            ctx.moveTo(9, ry); ctx.lineTo(14, ry + 2.5); ctx.lineTo(9, ry + 5);
            ctx.fill();
          }
        }

        ctx.shadowBlur = 0;
        ctx.fillStyle = spec.hilt;
        ctx.fillRect(-12, -24, 24, 16);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(-12, -24, 24, 16);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-6, -34, 12, 10);
        return;
      }

      if (spec.shape === 'dragonslayer') {
        ctx.fillStyle = spec.blade;
        ctx.beginPath();
        ctx.moveTo(0, 48);
        ctx.lineTo(12, 24);
        ctx.lineTo(9, 18);
        ctx.lineTo(13, 6);
        ctx.lineTo(9, -14);
        ctx.lineTo(-9, -14);
        ctx.lineTo(-13, 6);
        ctx.lineTo(-9, 18);
        ctx.lineTo(-12, 24);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = spec.edge;
        ctx.beginPath();
        ctx.moveTo(0, 44);
        ctx.lineTo(3.5, 6);
        ctx.lineTo(2.5, -13);
        ctx.lineTo(-2.5, -13);
        ctx.lineTo(-3.5, 6);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-20, -14);
        ctx.lineTo(20, -14);
        ctx.lineTo(15, -21);
        ctx.lineTo(-15, -21);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = spec.hilt;
        ctx.fillRect(-4.5, -35, 9, 14);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, -36, 5.5, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (spec.shape === 'greatsword') {
        ctx.fillStyle = spec.blade;
        ctx.beginPath();
        ctx.moveTo(0, 40);
        ctx.lineTo(10.5, 10);
        ctx.lineTo(8.5, -14);
        ctx.lineTo(-8.5, -14);
        ctx.lineTo(-10.5, 10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = spec.edge;
        ctx.beginPath();
        ctx.moveTo(0, 35);
        ctx.lineTo(3.5, 6);
        ctx.lineTo(2.4, -13);
        ctx.lineTo(-2.4, -13);
        ctx.lineTo(-3.5, 6);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-16, -18, 32, 5.5);
        ctx.fillStyle = spec.hilt;
        ctx.fillRect(-4.5, -32, 9, 14);
        ctx.beginPath();
        ctx.arc(0, -33, 5.5, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      ctx.fillStyle = spec.blade;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.lineTo(9.5, 6);
      ctx.lineTo(7.5, -14);
      ctx.lineTo(-7.5, -14);
      ctx.lineTo(-9.5, 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = spec.edge;
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(3, 4);
      ctx.lineTo(2, -13);
      ctx.lineTo(-2, -13);
      ctx.lineTo(-3, 4);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-12, -18, 24, 5);
      ctx.fillStyle = spec.hilt;
      ctx.fillRect(-4, -30, 8, 12);
      ctx.beginPath();
      ctx.arc(0, -31, 5, 0, Math.PI * 2);
      ctx.fill();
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
      ctx.font = '900 25px system-ui, sans-serif';
      ctx.fillStyle = spec.blade;
      ctx.shadowColor = spec.glow;
      ctx.shadowBlur = 14;
      ctx.fillText(`Lv.${st.sharpness} ${spec.name} · 破${spec.attackLayers}层`, this.W * 0.5, 38, this.W - 44);
      ctx.shadowBlur = 0;

      ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.fillStyle = tipReady ? '#4ade80' : '#fbbf24';
      ctx.fillText(tipReady ? '▼ 刃口朝下（破层 / 撞盾降级）' : '▲ 刀背朝下（弹绳进化 / 碰盾安全弹开）', this.W * 0.5, 64);

      for (const s of lvl.strings) {
        const yL = (s.yBase - s.tiltOffset) - st.cameraY;
        const yR = (s.yBase + s.tiltOffset) - st.cameraY;
        if (Math.max(yL, yR) < -36 || Math.min(yL, yR) > this.H + 36) continue;

        if (!s.cut) {
          const canCut = st.sharpness >= s.reqSharpness;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.thickness;
          ctx.beginPath();
          ctx.moveTo(railL + 2, yL);
          if (Math.abs(s.bend) > 0.2) {
            const ctrlX = railL + s.bendU * spanW;
            const ctrlY = (this.getStringYAtU(s, s.bendU) - st.cameraY) + s.bend * 1.6;
            ctx.quadraticCurveTo(ctrlX, ctrlY, railR - 2, yR);
          } else {
            ctx.lineTo(railR - 2, yR);
          }
          ctx.stroke();

          if (s.reqSharpness >= 2) {
            ctx.strokeStyle = canCut ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.78)';
            ctx.lineWidth = Math.max(1, s.thickness * 0.28);
            ctx.setLineDash([7, 6]);
            ctx.beginPath();
            ctx.moveTo(railL + 4, yL);
            ctx.lineTo(railR - 4, yR);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          if (s.guards.length > 0) {
            const slopeAng = Math.atan2(yR - yL, spanW);
            for (const g of s.guards) {
              if (g.broken) continue;
              const pStyle = PLATE_STYLES[g.level] || PLATE_STYLES[6];
              const canShatter = st.sharpness > g.level;
              const gx = railL + g.u * spanW;
              const gy = this.getStringYAtU(s, g.u) - st.cameraY;
              const gw = g.halfW * 2 * spanW;
              ctx.save();
              ctx.translate(gx, gy);
              ctx.rotate(slopeAng);
              ctx.fillStyle = pStyle.fill;
              ctx.strokeStyle = canShatter ? '#4ade80' : pStyle.border;
              ctx.lineWidth = canShatter ? 2.2 : 1.8;
              ctx.fillRect(-gw * 0.5, -8, gw, 16);
              ctx.strokeRect(-gw * 0.5, -8, gw, 16);
              ctx.fillStyle = pStyle.accent;
              ctx.font = '900 10.5px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(`盾${g.level}`, 0, 0.5);
              ctx.restore();
            }
          }

          if (s.isBandStart && s.reqSharpness >= 2) {
            const label = canCut ? `Lv.${s.reqSharpness} 可斩` : `强度 Lv.${s.reqSharpness}`;
            ctx.font = '800 10px system-ui, sans-serif';
            const tw = ctx.measureText(label).width + 10;
            const bx = railR - tw - 6;
            const by = yR - 9;
            ctx.fillStyle = canCut ? 'rgba(22,163,74,0.88)' : 'rgba(220,38,38,0.9)';
            ctx.fillRect(bx, by, tw, 17);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(label, bx + tw * 0.5, by + 8.5);
          }
        } else {
          const t = s.cutAnim;
          const coilLen = Math.max(10, (1 - t) * (spanW * 0.34));
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(2.2, s.thickness * 0.72);
          const drawCoil = (startX, anchorY, dir) => {
            ctx.beginPath();
            const segs = 7;
            for (let k = 0; k <= segs; k++) {
              const frac = k / segs;
              const px = startX + dir * frac * coilLen;
              const py = anchorY + Math.sin(frac * Math.PI * 3 + t * 10) * (5 + (1 - t) * 4);
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          };
          drawCoil(railL + 2, yL, 1);
          drawCoil(railR - 2, yR, -1);
        }
      }

      for (const ring of st.tapRings) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.life * 0.7);
        ctx.strokeStyle = tipReady ? '#4ade80' : '#fbbf24';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (!st.won) {
        const bx = railL + st.bx * spanW;
        const by = st.by - st.cameraY;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(st.angle);
        ctx.scale(spec.scale, spec.scale);
        this.drawWeaponShape(ctx, spec, st.animTime);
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
        ctx.font = '700 11.5px system-ui, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText('短匕→菜刀→炎剑→死神镰→电锯刃 · 控旋防撞盾降级', this.W * 0.5, this.H - 18);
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
      shortName: '飞刀',
      name: '飞刀斩弦',
      icon: '🗡️',
      tag: '点击博弈',
      desc: '短匕/菜刀/炎剑/死神镰/电锯刃形态进化，高阶护盾博弈',
      launch: (levelIndex) => slicer.open(levelIndex)
    });
  }
})();
