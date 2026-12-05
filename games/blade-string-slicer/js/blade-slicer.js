/* BlueWebGameCollection — Game #2: 飞刀斩弦 (Blade String Slicer)
 * Stage-based 10,000-level adaptation inspired by elastic string-slicing blade physics:
 * - Tip-down landing slices strings & curls snapped ends onto side spring rails
 * - Hilt/flat landing rebounds elastically off taut strings like a trampoline
 * - Controls: Tap to air-flip/align blade, Hold/Swipe-down for Power Dive, Drag left/right to steer
 * - Progressive mechanics across 10,000 levels: Reinforced strings (Lv11+), Moving steel guards (Lv21+), Resonance rings (Lv31+)
 * - 4-Tier Blade Evolution (Silver -> Gold -> Flame -> Neon Plasma) + Web Audio pentatonic chimes
 */
(function () {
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

  const BLADE_TIERS = [
    { minCombo: 0,  name: '银刃短剑', blade: '#e2e8f0', edge: '#ffffff', glow: 'rgba(226,232,240,0.45)', hilt: '#d97706', power: 1.0 },
    { minCombo: 5,  name: '黄金之刃', blade: '#fbbf24', edge: '#fef08a', glow: 'rgba(251,191,36,0.65)',  hilt: '#b45309', power: 1.3 },
    { minCombo: 12, name: '烈焰长刃', blade: '#f97316', edge: '#fed7aa', glow: 'rgba(249,115,22,0.75)',  hilt: '#dc2626', power: 1.65 },
    { minCombo: 20, name: '星霓光刃', blade: '#ec4899', edge: '#fbcfe8', glow: 'rgba(236,72,153,0.85)',  hilt: '#a855f7', power: 2.05 }
  ];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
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
    playSnap(combo) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const freq = scale[Math.min(scale.length - 1, Math.max(0, combo % scale.length))] * (combo >= 11 ? 1.25 : 1);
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
    playBounce(metallic) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = metallic ? 'square' : 'sine';
      osc.frequency.setValueAtTime(metallic ? 520 : 155, now);
      osc.frequency.exponentialRampToValueAtTime(metallic ? 210 : 285, now + 0.13);
      gain.gain.setValueAtTime(metallic ? 0.11 : 0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.16);
    }
    playTierUp() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.045);
        gain.gain.setValueAtTime(0.12, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.2);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.045); osc.stop(now + i * 0.045 + 0.22);
      });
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
    const rng = mulberry32(levelId * 2654435761 + 918273);
    const tierProg = Math.min(1, (levelId - 1) / 80);
    const totalStrings = Math.min(64, Math.round(18 + Math.min(28, Math.floor(Math.sqrt(levelId) * 3.1)) + (levelId % 5)));
    const bandCount = Math.min(BAND_PALETTE.length, 4 + Math.floor(tierProg * 5));
    const paletteOffset = (levelId - 1) % BAND_PALETTE.length;

    const strings = [];
    for (let i = 0; i < totalStrings; i++) {
      const bandIdx = Math.floor((i / totalStrings) * bandCount);
      const color = BAND_PALETTE[(paletteOffset + bandIdx) % BAND_PALETTE.length];

      const reinforced = levelId >= 11 && i > 2 && i < totalStrings - 1 && (i % 7 === 0) && rng() < (0.35 + tierProg * 0.35);
      const hasGuard = levelId >= 21 && i > 3 && i < totalStrings - 2 && !reinforced && (i % 6 === 3) && rng() < (0.38 + tierProg * 0.35);
      const hasSweetSpot = levelId >= 31 && !reinforced && !hasGuard && (i % 8 === 4) && rng() < 0.55;

      strings.push({
        idx: i,
        color,
        cut: false,
        reinforced,
        guard: hasGuard ? {
          u: 0.2 + rng() * 0.6,
          dir: rng() < 0.5 ? 1 : -1,
          speed: 0.22 + rng() * 0.24 + tierProg * 0.14,
          halfW: 0.095
        } : null,
        sweetSpot: hasSweetSpot ? { u: 0.22 + rng() * 0.56, r: 0.065 } : null,
        bend: 0,
        bendVel: 0,
        bendX: 0.5,
        cutAnim: 0,
        cutX: 0.5
      });
    }

    const parBounces = Math.max(7, Math.ceil(totalStrings / 3.4) + (levelId >= 21 ? 2 : 0));
    const maxBounces = Math.max(parBounces + 7, Math.ceil(parBounces * 2.1));

    return {
      levelId,
      title: (baseLvl && baseLvl.title) || `第 ${levelId} 关`,
      totalStrings,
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

      this.pointerDown = false;
      this.pointerStartAt = 0;
      this.pointerStartY = 0;
      this.pointerX = 0.5;
      this.diveActive = false;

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
            <div class="blade-hud-sub" id="blade-hud-sub">剩余弦线 0 · 弹跳 0/12</div>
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

      const onDown = (clientX, clientY) => {
        if (!this.active || !this.state || this.state.ended) return;
        this.audio.ensure();
        const rect = this.canvas.getBoundingClientRect();
        this.pointerDown = true;
        this.pointerStartAt = performance.now();
        this.pointerStartY = clientY;
        this.pointerX = Math.max(0.12, Math.min(0.88, (clientX - rect.left) / Math.max(1, rect.width)));
        this.diveActive = false;
        this.state.hintFade = Math.max(0, this.state.hintFade - 0.35);
      };
      const onMove = (clientX, clientY) => {
        if (!this.pointerDown || !this.active || !this.state || this.state.ended) return;
        const rect = this.canvas.getBoundingClientRect();
        this.pointerX = Math.max(0.12, Math.min(0.88, (clientX - rect.left) / Math.max(1, rect.width)));
        if (clientY - this.pointerStartY > 26) {
          this.diveActive = true;
        }
      };
      const onUp = () => {
        if (!this.pointerDown) return;
        const heldMs = performance.now() - this.pointerStartAt;
        this.pointerDown = false;
        if (!this.diveActive && heldMs < 210 && this.state && !this.state.ended) {
          this.triggerAirFlip();
        }
        this.diveActive = false;
      };

      this.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        if (t) onDown(t.clientX, t.clientY);
      }, { passive: false });
      this.canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        if (t) onMove(t.clientX, t.clientY);
      }, { passive: false });
      this.canvas.addEventListener('touchend', (e) => { e.preventDefault(); onUp(); }, { passive: false });
      this.canvas.addEventListener('touchcancel', (e) => { e.preventDefault(); onUp(); }, { passive: false });

      this.canvas.addEventListener('mousedown', (e) => { if (e.button === 0) onDown(e.clientX, e.clientY); });
      window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
      window.addEventListener('mouseup', () => onUp());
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
        by: 135,
        vx: 0,
        vy: -120,
        angle: -0.35,
        angVel: 5.4,
        tierIdx: 0,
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

    triggerAirFlip() {
      const st = this.state;
      const norm = Math.atan2(Math.sin(st.angle), Math.cos(st.angle));
      st.angle = norm * 0.32;
      st.angVel = norm > 0 ? -2.2 : 2.2;
      if (st.vy > -140) st.vy = Math.min(st.vy, -190);
      this.spawnSparks(st.bx * this.W, st.by - st.cameraY, '#fde68a', 6);
    }

    getTier(combo) {
      let idx = 0;
      for (let i = BLADE_TIERS.length - 1; i >= 0; i--) {
        if (combo >= BLADE_TIERS[i].minCombo) { idx = i; break; }
      }
      return idx;
    }

    getStringY(i) {
      return 270 + i * 16;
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
      this.state.popups.push({ text, color, y: 118, life: 1 });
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
        st.popups[i].y -= 36 * dt;
        st.popups[i].life -= dt * 1.15;
        if (st.popups[i].life <= 0) st.popups.splice(i, 1);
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
          if (s.guard) {
            s.guard.u += s.guard.dir * s.guard.speed * dt;
            if (s.guard.u < 0.14) { s.guard.u = 0.14; s.guard.dir = 1; }
            if (s.guard.u > 0.86) { s.guard.u = 0.86; s.guard.dir = -1; }
          }
        }
      }

      if (st.ended) return;

      if (this.pointerDown && (performance.now() - this.pointerStartAt > 170)) {
        this.diveActive = true;
      }

      if (this.pointerDown) {
        st.bx += (this.pointerX - st.bx) * Math.min(1, dt * 11);
      } else {
        st.bx += st.vx * dt;
        if (st.bx < 0.16) { st.bx = 0.16; st.vx = Math.abs(st.vx) * 0.7; }
        if (st.bx > 0.84) { st.bx = 0.84; st.vx = -Math.abs(st.vx) * 0.7; }
        st.vx *= Math.pow(0.35, dt);
      }

      const gravity = this.diveActive ? 2150 : 980;
      st.vy += gravity * dt;
      if (this.diveActive) {
        const norm = Math.atan2(Math.sin(st.angle), Math.cos(st.angle));
        st.angle = norm * Math.pow(0.002, dt);
        st.angVel *= Math.pow(0.02, dt);
        st.vy = Math.max(st.vy, 540);
      } else {
        st.angle += st.angVel * dt;
      }

      const prevY = st.by;
      st.by += st.vy * dt;

      const firstUncut = lvl.strings.find((s) => !s.cut);
      if (firstUncut) {
        const topStringY = this.getStringY(firstUncut.idx);
        st.targetCamY = Math.max(0, topStringY - this.H * 0.44);
        st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 7.5);
      }

      if (st.vy > 0) {
        const tipOffset = 30;
        const normAng = Math.abs(Math.atan2(Math.sin(st.angle), Math.cos(st.angle)));
        const isTipDown = normAng < 0.62 || this.diveActive;
        const tier = BLADE_TIERS[st.tierIdx];

        for (const s of lvl.strings) {
          if (s.cut) continue;
          const sy = this.getStringY(s.idx);
          if (prevY + tipOffset <= sy + 6 && st.by + tipOffset >= sy - 2) {
            if (s.guard && Math.abs(st.bx - s.guard.u) <= s.guard.halfW) {
              this.reboundOffString(s, true, '铁栓格挡！');
              break;
            }
            const canCutReinforced = this.diveActive || st.combo >= 4 || st.tierIdx >= 1;
            if (s.reinforced && !canCutReinforced) {
              this.reboundOffString(s, true, '长按俯冲斩断双韧弦！');
              break;
            }
            if (isTipDown) {
              this.sliceString(s, tier);
              const drag = this.diveActive ? 78 : (138 / tier.power);
              st.vy -= drag;
              if (st.vy < 130) {
                st.bounces++;
                st.vy = -(520 + Math.min(150, st.combo * 5));
                st.vx = (Math.random() - 0.5) * 0.25;
                st.angVel = (Math.random() < 0.5 ? 1 : -1) * (4.6 + Math.random() * 2.4);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            } else {
              this.reboundOffString(s, false, '');
              break;
            }
          }
        }
      }

      if (st.cutCount >= lvl.totalStrings && !st.ended) {
        this.finishGame(true);
      }
    }

    sliceString(s, tier) {
      const st = this.state;
      const lvl = this.levelDef;
      s.cut = true;
      s.cutAnim = 0.01;
      s.cutX = st.bx;
      st.cutCount++;
      st.combo++;
      if (st.combo > st.maxCombo) st.maxCombo = st.combo;
      st.shake = Math.min(8, st.shake + 2.2);

      const syScreen = this.getStringY(s.idx) - st.cameraY;
      this.spawnSparks(st.bx * this.W, syScreen, s.color, 9);
      this.audio.playSnap(st.combo);

      if (s.sweetSpot && Math.abs(st.bx - s.sweetSpot.u) <= s.sweetSpot.r + 0.04) {
        this.addPopup('⚡ 共振爆斩 +3!', '#fde047');
        st.flash = 0.45;
        st.flashColor = '#fde047';
        let bonus = 0;
        for (let k = s.idx + 1; k < lvl.strings.length && bonus < 3; k++) {
          const ns = lvl.strings[k];
          if (!ns.cut) {
            ns.cut = true; ns.cutAnim = 0.01; ns.cutX = st.bx;
            st.cutCount++; st.combo++;
            if (st.combo > st.maxCombo) st.maxCombo = st.combo;
            this.spawnSparks(st.bx * this.W, this.getStringY(ns.idx) - st.cameraY, ns.color, 6);
            bonus++;
          }
        }
      }

      const newTier = this.getTier(st.combo);
      if (newTier > st.tierIdx) {
        st.tierIdx = newTier;
        st.flash = 0.65;
        st.flashColor = BLADE_TIERS[newTier].blade;
        this.audio.playTierUp();
        this.addPopup(`刃具升阶 · ${BLADE_TIERS[newTier].name}!`, BLADE_TIERS[newTier].edge);
      }
      this.syncHud();
    }

    reboundOffString(s, metallic, msg) {
      const st = this.state;
      s.bend = 22;
      s.bendVel = 160;
      s.bendX = st.bx;
      st.by = this.getStringY(s.idx) - 34;
      st.vy = -(540 + Math.random() * 60);
      st.vx = (Math.random() - 0.5) * 0.4;
      st.angVel = (Math.random() < 0.5 ? 1 : -1) * (5.2 + Math.random() * 2.6);
      st.bounces++;
      st.combo = Math.max(0, Math.floor(st.combo * 0.5));
      st.shake = metallic ? 6 : 3;
      this.diveActive = false;
      this.audio.playBounce(metallic);
      if (metallic) this.spawnSparks(st.bx * this.W, this.getStringY(s.idx) - st.cameraY, '#fde047', 10);
      if (msg) this.addPopup(msg, '#fda4af');
      this.syncHud();
      this.checkEndCondition();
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
      const rb = this.overlay.querySelector('#blade-result-backdrop');
      this.overlay.querySelector('#blade-res-title').textContent = won ? `第 ${lvl.levelId} 关 · 斩弦通关！` : '弹跳次数用尽';
      this.overlay.querySelector('#blade-res-stars').textContent = won ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';

      const statsLines = [
        `斩断弦线：${st.cutCount} / ${lvl.totalStrings} · 最高连击：x${st.maxCombo}`,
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
      const rem = Math.max(0, lvl.totalStrings - st.cutCount);
      this.overlay.querySelector('#blade-hud-lvl').textContent = `第 ${lvl.levelId} 关 · ${lvl.title}`;
      this.overlay.querySelector('#blade-hud-sub').textContent =
        `剩余弦线 ${rem}/${lvl.totalStrings} · 弹跳 ${st.bounces}/${lvl.maxBounces} (三星≤${lvl.parBounces})`;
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
        ctx.globalAlpha = st.flash * 0.22;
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

      const tier = BLADE_TIERS[st.tierIdx];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 44px system-ui, sans-serif';
      ctx.fillStyle = st.combo > 0 ? tier.blade : '#e2e8f0';
      ctx.shadowColor = tier.glow;
      ctx.shadowBlur = st.combo > 0 ? 16 : 0;
      ctx.fillText(`x${Math.max(1, st.combo)}`, this.W * 0.5, 48);
      ctx.shadowBlur = 0;

      for (const s of lvl.strings) {
        const y = this.getStringY(s.idx) - st.cameraY;
        if (y < -30 || y > this.H + 30) continue;

        if (!s.cut) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.reinforced ? 4.5 : 2.8;
          ctx.beginPath();
          ctx.moveTo(railL + 2, y);
          if (Math.abs(s.bend) > 0.2) {
            ctx.quadraticCurveTo(railL + s.bendX * spanW, y + s.bend * 1.6, railR - 2, y);
          } else {
            ctx.lineTo(railR - 2, y);
          }
          ctx.stroke();

          if (s.reinforced) {
            ctx.strokeStyle = 'rgba(255,255,255,0.65)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(railL + 4, y); ctx.lineTo(railR - 4, y);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          if (s.sweetSpot) {
            const rx = railL + s.sweetSpot.u * spanW;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(rx, y, 8, 0, Math.PI * 2);
            ctx.stroke();
          }

          if (s.guard) {
            const gx = railL + s.guard.u * spanW;
            const gw = s.guard.halfW * 2 * spanW;
            ctx.fillStyle = '#94a3b8';
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 1.5;
            ctx.fillRect(gx - gw * 0.5, y - 5, gw, 10);
            ctx.strokeRect(gx - gw * 0.5, y - 5, gw, 10);
          }
        } else {
          const t = s.cutAnim;
          const coilLen = Math.max(10, (1 - t) * (spanW * 0.34));
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 2.4;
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

        if (this.diveActive) {
          ctx.strokeStyle = tier.edge;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.moveTo(-10, -44); ctx.lineTo(-10, -68);
          ctx.moveTo(0, -50);   ctx.lineTo(0, -78);
          ctx.moveTo(10, -44);  ctx.lineTo(10, -68);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.shadowColor = tier.glow;
        ctx.shadowBlur = 16;

        ctx.fillStyle = tier.blade;
        ctx.beginPath();
        ctx.moveTo(0, 34);
        ctx.lineTo(9, 6);
        ctx.lineTo(7, -14);
        ctx.lineTo(-7, -14);
        ctx.lineTo(-9, 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = tier.edge;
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
        ctx.fillRect(-13, -18, 26, 5);
        ctx.fillStyle = tier.hilt;
        ctx.fillRect(-4, -30, 8, 12);
        ctx.beginPath();
        ctx.arc(0, -31, 5, 0, Math.PI * 2);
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
        ctx.font = '800 15px system-ui, sans-serif';
        ctx.fillStyle = pop.color;
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, this.W * 0.5, pop.y);
        ctx.restore();
      }

      if (st.hintFade > 0.05 && !st.ended) {
        ctx.save();
        ctx.globalAlpha = st.hintFade * 0.82;
        ctx.font = '700 12px system-ui, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText('轻点屏幕翻刃对准 · 长按俯冲连斩 · 左右拖动避开铁栓', this.W * 0.5, this.H - 18);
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
      tag: '解压闯关',
      desc: '翻刃对准刀尖俯冲连斩彩弦，冲高连击升阶武器',
      launch: (levelIndex) => slicer.open(levelIndex)
    });
  }
})();
