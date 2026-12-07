/* BlueWebGameCollection — Game #2: 飞刀斩弦 (Blade String Slicer — Trinity 3-Mode Edition)
 * Live In-Game Switchable Three Proven Arcade Gameplay Engines:
 *   1. [⚡ 狂斩破层 (smash)] — Stack Ball × Slice It All:
 *      Hold to slam razor-first through strings at high speed; release to flip Hilt-Down and safely brake
 *      even on patrolling Red High-Voltage Blocks. 8 unbroken cuts ignite 🔥极意火刃 (smashes red blocks!).
 *      Hitting a Red Block while holding (outside Fever) shatters the blade immediately!
 *   2. [🥷 双墙空翻 (flip)] — Slice Master × Flippy Knife Climb:
 *      Full 2D chasm physics! Tap to flip-jump diagonally between Left & Right Cyber Walls.
 *      Blade-tip sticks into Cyan Wall Anchors; Hilt bounces you back; Pink Laser Spikes shatter instantly!
 *      20 weapons feature real weight/spin/reach inertia differences + Finish Multiplier Target Pillar!
 *   3. [🎱 几何弹珠 (ricochet)] — Blade Bounce × Pinball Slicer:
 *      Drag to aim laser reflection trajectory, release to fire ricocheting blades across walls, 45° prisms,
 *      shield bumpers, ⚡Forge Upgrade Rings & 💠Phantom Split Orbs while routing around 🔴Red Singularities
 *      within a strict 4-blade budget!
 * Plus: 20 Unique Glowing-Edge Weapons (click any weapon in Codex to equip & test!) + 4 Cyberpunk BGMs.
 */
(function () {
  const MAX_LEVEL = 20;
  const MODE_STORAGE_KEY = 'bgc_blade_mode_v1';
  const WEAPON_STORAGE_KEY = 'bgc_blade_equip_v1';

  const PLAY_MODES = [
    { id: 'smash',    short: '⚡ 狂斩破层', tag: '按住狂斩', desc: '按住高速连斩 · 松手刀柄绝缘防红刺 · 8连斩开极意火刃' },
    { id: 'flip',     short: '🥷 双墙空翻', tag: '空翻钉墙', desc: '点击斜抛空翻 · 刀尖钉墙驻留 · 刀柄弹回 · 避开粉红激光刺' },
    { id: 'ricochet', short: '🎱 几何弹珠', tag: '折射清屏', desc: '拖拽激光瞄准反射角 · 触发分身与淬锋环 · 绕开红核一刀清屏' }
  ];

  const BAND_PALETTE = [
    '#38bdf8', '#4ade80', '#f472b6', '#facc15', '#22d3ee',
    '#a855f7', '#fb923c', '#34d399', '#60a5fa', '#e879f9'
  ];

  // 20 Completely Unique Glowing Silhouettes
  const WEAPON_TIERS = [
    { level: 1,  shape: 'dagger',     reach: 32, weight: 0.82, name: '霜影短匕',   blade: '#cbd5e1', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(56,189,248,0.65)',  hilt: '#64748b' },
    { level: 2,  shape: 'cleaver',    reach: 34, weight: 0.96, name: '断骨菜刀',   blade: '#94a3b8', edge: '#fef08a', rim: '#facc15', glow: 'rgba(250,204,21,0.75)',  hilt: '#92400e' },
    { level: 3,  shape: 'scimitar',   reach: 38, weight: 0.92, name: '月牙弯刀',   blade: '#fde68a', edge: '#ffffff', rim: '#f59e0b', glow: 'rgba(245,158,11,0.78)',  hilt: '#b45309' },
    { level: 4,  shape: 'shears',     reach: 36, weight: 0.94, name: '剪铁巨剪',   blade: '#cbd5e1', edge: '#ffffff', rim: '#f97316', glow: 'rgba(249,115,22,0.78)',  hilt: '#c2410c' },
    { level: 5,  shape: 'buzzsaw',    reach: 35, weight: 0.95, name: '疾风圆锯',   blade: '#94a3b8', edge: '#fef08a', rim: '#fb923c', glow: 'rgba(251,146,60,0.82)',  hilt: '#7c2d12' },
    { level: 6,  shape: 'guandao',    reach: 42, weight: 1.08, name: '青龙偃月',   blade: '#34d399', edge: '#ecfdf5', rim: '#10b981', glow: 'rgba(16,185,129,0.84)',  hilt: '#065f46' },
    { level: 7,  shape: 'scythe',     reach: 40, weight: 1.04, name: '星陨死神镰', blade: '#ec4899', edge: '#ffffff', rim: '#f472b6', glow: 'rgba(236,72,153,0.86)',  hilt: '#581c87' },
    { level: 8,  shape: 'shuriken',   reach: 34, weight: 0.80, name: '疾风十字镖', blade: '#38bdf8', edge: '#ffffff', rim: '#0ea5e9', glow: 'rgba(56,189,248,0.86)',  hilt: '#0369a1' },
    { level: 9,  shape: 'trident',    reach: 43, weight: 1.06, name: '雷霆三叉戟', blade: '#60a5fa', edge: '#ffffff', rim: '#3b82f6', glow: 'rgba(96,165,250,0.88)',  hilt: '#1e40af' },
    { level: 10, shape: 'sawblade',   reach: 42, weight: 1.02, name: '虎齿锯刀',   blade: '#fb923c', edge: '#fef08a', rim: '#ef4444', glow: 'rgba(239,68,68,0.88)',   hilt: '#7f1d1d' },
    { level: 11, shape: 'chainsaw',   reach: 46, weight: 1.12, name: '紫极电锯刃', blade: '#a855f7', edge: '#ffffff', rim: '#e879f9', glow: 'rgba(168,85,247,0.92)',  hilt: '#312e81' },
    { level: 12, shape: 'icicle',     reach: 46, weight: 0.98, name: '寒冰晶锥枪', blade: '#67e8f9', edge: '#ffffff', rim: '#22d3ee', glow: 'rgba(34,211,238,0.92)',  hilt: '#0e7490' },
    { level: 13, shape: 'twinblade',  reach: 44, weight: 1.00, name: '烈阳双刃叉', blade: '#f59e0b', edge: '#ffffff', rim: '#fde047', glow: 'rgba(250,204,21,0.92)',  hilt: '#9a3412' },
    { level: 14, shape: 'warfan',     reach: 38, weight: 0.88, name: '绯红钢刃扇', blade: '#f43f5e', edge: '#ffffff', rim: '#fda4af', glow: 'rgba(244,63,94,0.92)',   hilt: '#881337' },
    { level: 15, shape: 'odachi',     reach: 50, weight: 1.14, name: '赤龙斩马刀', blade: '#ef4444', edge: '#ffffff', rim: '#fbbf24', glow: 'rgba(239,68,68,0.94)',   hilt: '#7f1d1d' },
    { level: 16, shape: 'lightsaber', reach: 48, weight: 0.90, name: '星河光束剑', blade: '#22d3ee', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(34,211,238,0.96)',  hilt: '#334155' },
    { level: 17, shape: 'drill',      reach: 47, weight: 1.10, name: '裂空螺旋钻', blade: '#2dd4bf', edge: '#ffffff', rim: '#5eead4', glow: 'rgba(45,212,191,0.95)',  hilt: '#115e59' },
    { level: 18, shape: 'whipblade',  reach: 49, weight: 0.96, name: '天罚雷电刃', blade: '#818cf8', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(129,140,248,0.96)', hilt: '#312e81' },
    { level: 19, shape: 'chakram',    reach: 42, weight: 0.85, name: '虚空弦月轮', blade: '#e879f9', edge: '#ffffff', rim: '#f0abfc', glow: 'rgba(232,121,249,0.96)', hilt: '#4a044e' },
    { level: 20, shape: 'genesis',    reach: 52, weight: 1.16, name: '创世神兵·终焉', blade: '#facc15', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(250,204,21,0.98)', hilt: '#b45309' }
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

  function getSharpnessSpec(sharpness) {
    const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(sharpness || 1)));
    const base = WEAPON_TIERS[lv - 1];
    return {
      ...base,
      level: lv,
      scale: Math.min(1.22, 0.92 + (lv - 1) * 0.016)
    };
  }

  function readStorage(key, fallback) {
    try {
      const v = window.localStorage && window.localStorage.getItem(key);
      return v || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStorage(key, val) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, String(val));
    } catch (e) { /* ignore */ }
  }

  // Segment intersection helper (2D)
  function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
    const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) =>
      (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
    return (ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy)) &&
           (ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy));
  }

  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const len2 = vx * vx + vy * vy;
    if (len2 <= 0.0001) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / len2));
    return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
  }

  // 4 Original Heavy Cyberpunk / Darksynth BGM Tracks
  const BLADE_BGM_TRACKS = [
    {
      id: 0, name: '夜之城·霓虹刃', badge: '1', intervalMs: 129,
      waveMain: 'sawtooth', waveSub: 'square', subMult: 0.5, detune: 11,
      cutoff: 2400, leadQ: 5.5, bassCutoff: 780, bassQ: 6.0, noteLen: 0.24, drums: 'cyber-four',
      melody: [
        369.99, 0, 0, 392.00, 440.00, 0, 392.00, 0,
        369.99, 0, 329.63, 0, 369.99, 0, 0, 0,
        554.37, 0, 0, 587.33, 554.37, 0, 493.88, 0,
        440.00, 0, 392.00, 0, 369.99, 0, 0, 0
      ],
      arp: [
        185.00, 277.18, 369.99, 440.00, 369.99, 277.18, 185.00, 277.18,
        196.00, 293.66, 392.00, 493.88, 392.00, 293.66, 196.00, 293.66
      ],
      chords: [[185.00, 220.00, 277.18], [196.00, 246.94, 293.66]],
      bass: [
        92.50, 92.50, 185.00, 92.50, 92.50, 92.50, 185.00, 92.50,
        98.00, 98.00, 196.00, 98.00, 82.41, 82.41, 164.81, 82.41
      ]
    },
    {
      id: 1, name: '义体过载·2077', badge: '2', intervalMs: 119,
      waveMain: 'sawtooth', waveSub: 'sawtooth', subMult: 0.5, detune: 14,
      cutoff: 2700, leadQ: 6.5, bassCutoff: 920, bassQ: 7.2, noteLen: 0.19, drums: 'cyber-industrial',
      melody: [
        293.66, 0, 311.13, 0, 293.66, 0, 440.00, 0,
        466.16, 0, 440.00, 311.13, 293.66, 0, 0, 0,
        587.33, 0, 622.25, 0, 587.33, 466.16, 440.00, 0,
        349.23, 0, 311.13, 0, 293.66, 0, 220.00, 0
      ],
      arp: [
        146.83, 220.00, 293.66, 311.13, 293.66, 220.00, 146.83, 220.00,
        155.56, 233.08, 311.13, 349.23, 311.13, 233.08, 155.56, 233.08
      ],
      chords: [[146.83, 174.61, 220.00], [155.56, 196.00, 233.08]],
      bass: [
        73.42, 0, 73.42, 146.83, 73.42, 73.42, 77.78, 0,
        73.42, 0, 73.42, 146.83, 116.54, 0, 110.00, 73.42
      ]
    },
    {
      id: 2, name: '零号协议·骇客', badge: '3', intervalMs: 114,
      waveMain: 'square', waveSub: 'sawtooth', subMult: 2, detune: 9,
      cutoff: 2900, leadQ: 5.0, bassCutoff: 840, bassQ: 5.8, noteLen: 0.17, drums: 'cyber-four',
      melody: [
        659.25, 0, 783.99, 659.25, 0, 987.77, 880.00, 783.99,
        659.25, 0, 587.33, 659.25, 0, 493.88, 0, 0,
        659.25, 783.99, 987.77, 0, 1174.66, 0, 987.77, 880.00,
        739.99, 0, 783.99, 659.25, 493.88, 0, 659.25, 0
      ],
      arp: [
        329.63, 392.00, 493.88, 659.25, 493.88, 392.00, 329.63, 493.88,
        261.63, 329.63, 392.00, 523.25, 293.66, 369.99, 440.00, 587.33
      ],
      chords: [[164.81, 196.00, 246.94], [130.81, 164.81, 196.00]],
      bass: [
        82.41, 82.41, 164.81, 82.41, 82.41, 82.41, 164.81, 82.41,
        65.41, 65.41, 130.81, 65.41, 73.42, 73.42, 146.83, 73.42
      ]
    },
    {
      id: 3, name: '赛博武士·终焉', badge: '4', intervalMs: 108,
      waveMain: 'sawtooth', waveSub: 'square', subMult: 2, detune: 12,
      cutoff: 3200, leadQ: 6.2, bassCutoff: 960, bassQ: 6.5, noteLen: 0.16, drums: 'cyber-double',
      melody: [
        523.25, 0, 622.25, 783.99, 1046.50, 0, 932.33, 783.99,
        698.46, 0, 830.61, 1046.50, 932.33, 783.99, 622.25, 0,
        783.99, 932.33, 1046.50, 1244.51, 0, 1046.50, 932.33, 783.99,
        932.33, 783.99, 698.46, 622.25, 523.25, 0, 783.99, 0
      ],
      arp: [
        261.63, 311.13, 392.00, 523.25, 392.00, 311.13, 261.63, 392.00,
        207.65, 261.63, 311.13, 415.30, 233.08, 293.66, 349.23, 466.16
      ],
      chords: [[130.81, 155.56, 196.00], [103.83, 130.81, 155.56]],
      bass: [
        65.41, 65.41, 130.81, 65.41, 65.41, 65.41, 130.81, 65.41,
        51.91, 51.91, 103.83, 51.91, 58.27, 58.27, 116.54, 65.41
      ]
    }
  ];

  class BladeAudio {
    constructor() { this.ctx = null; }
    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      }
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return null;
      try { this.ctx = new AC(); } catch (e) { this.ctx = null; }
      return this.ctx;
    }
    isMuted() {
      const eng = typeof window !== 'undefined' && window.SandBlockGame && window.SandBlockGame.engine;
      return !!(eng && eng.sfx && eng.sfx.muted);
    }
    playFlip() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.065);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.08);
    }
    playStick() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.06);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.075);
    }
    playSnap(step) {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
      const freq = scale[Math.min(scale.length - 1, Math.max(0, (step || 0) % scale.length))] * (step >= 12 ? 1.2 : 1);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.075);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.13);
    }
    playFever() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.025);
        g.gain.setValueAtTime(0.11, now + i * 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.025 + 0.22);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.025); osc.stop(now + i * 0.025 + 0.24);
      });
    }
    playBounce(pitch) {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const base = 320 + Math.min(480, (pitch || 0) * 32);
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.055);
      g.gain.setValueAtTime(0.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.075);
    }
    playHiltBrake() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.08);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.1);
    }
    playShatter() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [380, 215, 130].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.035);
        osc.frequency.exponentialRampToValueAtTime(48, now + i * 0.035 + 0.2);
        g.gain.setValueAtTime(0.16, now + i * 0.035);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.22);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.035); osc.stop(now + i * 0.035 + 0.24);
      });
    }
    playWin() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        gain.gain.setValueAtTime(0.14, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.4);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.42);
      });
    }
  }

  const BLADE_STAGE_ADJS = [
    '极速', '狂斩', '破禁', '飞檐', '折光', '疾电', '裂空', '幻影',
    '星陨', '无双', '赤龙', '紫极', '玄冰', '雷霆', '虚空', '终焉'
  ];
  const BLADE_STAGE_NOUNS = [
    '试炼', '斩阵', '剑狱', '断弦', '连闪', '锋芒', '破局', '绝壁',
    '刃舞', '神锋', '千弦', '极境'
  ];
  const BLADE_CHAPTER_REALMS = [
    '狂斩初试', '绝壁空翻', '折射幻阵', '高压破禁', '双轨飞刃',
    '雷霆断弦', '星陨刀阵', '紫极神兵', '裂空剑狱', '创世终焉'
  ];

  function getBladeChapterName(ch) {
    if (!ch) return '第 1 章 · 狂斩初试';
    const id = Math.max(1, Number(ch.id) || 1);
    const realm = BLADE_CHAPTER_REALMS[(id - 1) % BLADE_CHAPTER_REALMS.length];
    const cycle = Math.floor((id - 1) / BLADE_CHAPTER_REALMS.length);
    const suffix = cycle === 0 ? '' : `·${cycle + 1}阶`;
    return `第 ${id} 章 · ${realm}${suffix}`;
  }

  // =========================================================================
  // LEVEL GENERATORS FOR ALL THREE GAMEPLAY MODES (Deterministic across 10,000 levels)
  // =========================================================================

  // MODE 1: ⚡ 狂斩破层 (Stack Smash — Hold to Slice, Release Hilt-Brake, 8-Cut Fever)
  function generateSmashLevel(levelId) {
    const rng = mulberry32(levelId * 2654435761 + 10101);
    const prog = Math.min(1, (levelId - 1) / 80);
    const totalStrings = Math.min(68, Math.round(24 + Math.min(40, Math.floor(Math.sqrt(levelId) * 3.8)) + (levelId % 4)));
    const strings = [];
    let hazardRows = 0;

    for (let i = 0; i < totalStrings; i++) {
      const color = BAND_PALETTE[(levelId + Math.floor(i / 3)) % BAND_PALETTE.length];
      let special = 'normal';
      let hazard = null;

      // String 0 is always hazard-free; guaranteed early patrols on i=3, 6 so blind-holding immediately faces real danger!
      const forceSlider = (i === 3 || i === 6 || (i > 8 && i % 5 === 0));
      const hazardChance = Math.min(0.86, 0.58 + prog * 0.28);

      if (i >= 2 && (forceSlider || rng() < hazardChance)) {
        hazardRows++;
        const useShutter = levelId >= 3 && !forceSlider && rng() < (0.25 + prog * 0.22);
        if (useShutter) {
          hazard = {
            kind: 'shutter',
            speed: 2.3 + prog * 1.4 + rng() * 0.7,
            phase: rng() * Math.PI * 2,
            duty: 0.16 - prog * 0.14 // closed when sin < duty
          };
        } else {
          // Ensure i=3 starts right across center if player blindly holds from t=0!
          const travelTimeApprox = i * 0.036 + 0.18;
          const speed = 2.2 + prog * 1.5 + rng() * 0.85;
          const phase = (i === 3)
            ? (-speed * travelTimeApprox)
            : (rng() * Math.PI * 2);
          hazard = {
            kind: 'slider',
            wFrac: Math.min(0.40, 0.25 + prog * 0.11 + rng() * 0.04),
            amp: 0.31 + rng() * 0.07,
            speed,
            phase
          };
        }
      } else if (i >= 2) {
        const r2 = rng();
        if (r2 < 0.22) special = 'forge';
        else if (r2 < 0.38) special = 'frost';
      }

      strings.push({
        idx: i,
        yBase: 214 + i * 25,
        color: special === 'forge' ? '#facc15' : (special === 'frost' ? '#38bdf8' : color),
        special,
        hazard,
        thickness: 4.2,
        cut: false,
        smashedHazard: false,
        bend: 0,
        bendVel: 0,
        cutAnim: 0
      });
    }

    const parHolds = Math.max(3, Math.ceil(totalStrings / 7.5));
    return {
      mode: 'smash',
      levelId,
      totalStrings,
      hazardRows,
      parHolds,
      strings
    };
  }

  // Evaluate whether a Mode 1 string's Red Hazard currently blocks centerX (xFrac = 0.5)
  function getSmashHazardState(s, animTime) {
    if (!s || !s.hazard || s.smashedHazard) return { active: false, boxes: [] };
    const h = s.hazard;
    if (h.kind === 'shutter') {
      const wave = Math.sin(animTime * h.speed + h.phase);
      const closedFrac = Math.max(0, Math.min(1, (h.duty + 0.55 - wave) / 1.1));
      const gapHalf = 0.035 + (1 - closedFrac) * 0.24;
      const blocksCenter = gapHalf < 0.085;
      return {
        active: blocksCenter,
        kind: 'shutter',
        boxes: [
          { x0: 0, x1: Math.max(0.05, 0.5 - gapHalf) },
          { x0: Math.min(0.95, 0.5 + gapHalf), x1: 1 }
        ]
      };
    }
    const cx = 0.5 + Math.sin(animTime * h.speed + h.phase) * h.amp;
    const x0 = Math.max(0.02, cx - h.wFrac * 0.5);
    const x1 = Math.min(0.98, cx + h.wFrac * 0.5);
    const blocksCenter = (0.5 >= x0 - 0.035 && 0.5 <= x1 + 0.035);
    return {
      active: blocksCenter,
      kind: 'slider',
      boxes: [{ x0, x1 }]
    };
  }

  // MODE 2: 🥷 双墙空翻 (Zig-Zag Wall Flip & Stick — Slice Master × Flippy Knife)
  function generateFlipLevel(levelId, W) {
    const width = Math.max(300, W || 360);
    const railL = 18;
    const railR = width - 18;
    const spanW = railR - railL;
    const rng = mulberry32(levelId * 2246822519 + 20202);
    const prog = Math.min(1, (levelId - 1) / 80);
    const segments = Math.min(15, 7 + Math.floor(Math.sqrt(levelId) * 1.2));

    const strings = [];
    const wallSpikes = [];
    const midSpikes = [];
    const orbs = [];

    let curY = 215;
    for (let seg = 0; seg < segments; seg++) {
      const ribbonCount = 2 + Math.floor(rng() * (prog > 0.35 ? 3 : 2));
      const leftBias = (seg % 2 === 0) ? 0.14 : 0.22;
      const rightBias = (seg % 2 === 0) ? 0.86 : 0.78;
      const x1 = railL + spanW * leftBias;
      const x2 = railL + spanW * rightBias;
      const tilt = (rng() - 0.5) * 18;

      for (let r = 0; r < ribbonCount; r++) {
        const sy = curY + r * 22;
        strings.push({
          idx: strings.length,
          x1,
          y1: sy - tilt,
          x2,
          y2: sy + tilt,
          color: BAND_PALETTE[(levelId + seg + r) % BAND_PALETTE.length],
          cut: false,
          cutAnim: 0
        });
      }

      // Add Forge or Frost orb along jump trajectory
      if (seg % 2 === 1 || rng() < 0.45) {
        orbs.push({
          x: railL + spanW * (0.35 + rng() * 0.3),
          y: curY - 18,
          r: 12,
          kind: (seg % 2 === 1) ? 'forge' : 'crystal',
          taken: false
        });
      }

      // Alternating Pink Wall Spikes (never blocking the primary landing zone of the current zig-zag!)
      if (seg >= 1) {
        const spikeSide = (seg % 2 === 0) ? -1 : 1; // -1 = left wall, +1 = right wall
        const spikeH = 44 + Math.round(prog * 24);
        const syCenter = curY + ribbonCount * 11 + (spikeSide === -1 ? -28 : 26);
        wallSpikes.push({
          side: spikeSide,
          y1: syCenter - spikeH * 0.5,
          y2: syCenter + spikeH * 0.5
        });
      }

      // Mid-air pink rotating saw hazard on higher levels (placed away from ribbon center)
      if (levelId >= 2 && seg >= 1 && (seg % 2 === 0 || rng() < 0.4 + prog * 0.3)) {
        const sideOffset = (seg % 2 === 0) ? 0.76 : 0.24;
        midSpikes.push({
          baseX: railL + spanW * sideOffset,
          y: curY + ribbonCount * 22 + 26,
          r: 12 + Math.round(prog * 3),
          amp: levelId >= 6 ? 24 : 0,
          speed: 2.1 + prog * 1.1,
          phase: rng() * Math.PI * 2
        });
      }

      curY += ribbonCount * 22 + 88;
    }

    const finishY = curY + 56;
    return {
      mode: 'flip',
      levelId,
      totalStrings: strings.length,
      strings,
      wallSpikes,
      midSpikes,
      orbs,
      finishY
    };
  }

  // MODE 3: 🎱 几何弹珠 (Ricochet Pinball Blade — Blade Bounce)
  function generateRicochetLevel(levelId, W, H) {
    const width = Math.max(300, W || 360);
    const height = Math.max(460, H || 580);
    const railL = 18;
    const railR = width - 18;
    const spanW = railR - railL;
    const rng = mulberry32(levelId * 3266489917 + 30303);
    const prog = Math.min(1, (levelId - 1) / 80);

    const rows = Math.min(8, 5 + Math.floor(Math.sqrt(levelId) * 0.6));
    const cols = 3;
    const topY = 148;
    const usableH = Math.min(340, height - 215);
    const rowStep = usableH / Math.max(1, rows);
    const colW = (spanW - 24) / cols;

    const chords = [];
    const bumpers = [];
    const powerups = [];
    const singularities = [];

    for (let r = 0; r < rows; r++) {
      const y = topY + r * rowStep;
      for (let c = 0; c < cols; c++) {
        const x0 = railL + 12 + c * colW + 5;
        const x1 = x0 + colW - 10;
        const cx = (x0 + x1) * 0.5;
        const roll = rng();

        // Place 1-2 tactical powerups & bumpers symmetrically/deliberately
        if (r === 1 && c === 1) {
          powerups.push({ x: cx, y, r: 14, kind: 'split', taken: false });
          continue;
        }
        if (r === 2 && c === (levelId % 2 === 0 ? 0 : 2)) {
          powerups.push({ x: cx, y, r: 14, kind: 'forge', taken: false });
          continue;
        }
        if (r >= 2 && r < rows - 1 && singularities.length < (1 + (levelId >= 8 ? 1 : 0)) && roll < 0.16) {
          singularities.push({ x: cx, y, r: 13, phase: rng() * Math.PI * 2 });
          continue;
        }
        if (r >= 1 && bumpers.length < (2 + Math.floor(prog * 3)) && roll < 0.24) {
          bumpers.push({
            x: cx,
            y,
            r: 15,
            hp: 3 + Math.floor(prog * 4),
            maxHp: 3 + Math.floor(prog * 4),
            hitFlash: 0
          });
          continue;
        }

        const tilt = ((r + c) % 2 === 0 ? 1 : -1) * (r % 2 === 1 ? 8 : 0);
        const tough = (r >= rows - 2 && levelId >= 3 && rng() < 0.42);
        chords.push({
          idx: chords.length,
          x1: x0,
          y1: y - tilt,
          x2: x1,
          y2: y + tilt,
          hp: tough ? 2 : 1,
          maxHp: tough ? 2 : 1,
          color: tough ? '#f59e0b' : BAND_PALETTE[(levelId + r + c) % BAND_PALETTE.length],
          cut: false,
          cutAnim: 0
        });
      }
    }

    // Guarantee at least 1 split orb & 1 singularity so every level showcases rich pinball tactics
    if (singularities.length === 0) {
      singularities.push({
        x: railL + spanW * (levelId % 2 === 0 ? 0.24 : 0.76),
        y: topY + rowStep * 2.5,
        r: 12.5,
        phase: 0.7
      });
    }

    const maxThrows = chords.length >= 18 ? 5 : 4;
    const parThrows = 2;
    return {
      mode: 'ricochet',
      levelId,
      totalStrings: chords.length,
      chords,
      bumpers,
      powerups,
      singularities,
      maxThrows,
      parThrows
    };
  }

  function getBladeLevelMeta(levelId) {
    const id = Math.max(1, Number(levelId) || 1);
    const curModeId = (typeof slicer !== 'undefined' && slicer && slicer.mode) || readStorage(MODE_STORAGE_KEY, 'smash');
    const mInfo = PLAY_MODES.find((m) => m.id === curModeId) || PLAY_MODES[0];
    const previewTier = Math.min(MAX_LEVEL, 1 + Math.floor(Math.sqrt(id) * 1.8));
    const tierSpec = getSharpnessSpec(previewTier);
    const adj = BLADE_STAGE_ADJS[(id * 3 + previewTier) % BLADE_STAGE_ADJS.length];
    const noun = BLADE_STAGE_NOUNS[(id * 5 + Math.floor(id / 7)) % BLADE_STAGE_NOUNS.length];
    const title = id === 1 ? '霓虹初斩' : `${adj}${noun}`;
    const subtitle = `${mInfo.short} · 三玩法随时切换`;

    return {
      title,
      subtitle,
      maxReqSharpness: previewTier,
      tierSpec,
      renderThumb(ctx, x, y, w, h, locked) {
        ctx.save();
        ctx.beginPath();
        const r = 9;
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        const bg = ctx.createLinearGradient(x, y, x, y + h);
        bg.addColorStop(0, locked ? '#1e2436' : '#1c1836');
        bg.addColorStop(1, locked ? '#141826' : '#0b0d1a');
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.clip();

        for (let i = 0; i < 3; i++) {
          const sy = y + h - 6 - i * 5.5;
          ctx.beginPath();
          ctx.moveTo(x + 3, sy);
          ctx.lineTo(x + w - 3, sy);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = locked ? 'rgba(148,163,184,0.28)' : BAND_PALETTE[(id + i * 2) % BAND_PALETTE.length];
          ctx.stroke();
        }

        ctx.save();
        ctx.translate(x + w * 0.5, y + h * 0.42);
        ctx.rotate(-0.35);
        ctx.scale(0.46, 0.46);
        if (locked) ctx.globalAlpha = 0.35;
        slicer.drawWeaponShape(ctx, tierSpec, 0.4);
        ctx.restore();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = locked ? 'rgba(100,116,139,0.4)' : tierSpec.rim;
        ctx.stroke();
        ctx.restore();
      }
    };
  }

  // =========================================================================
  // MAIN TRINITY GAME ENGINE CLASS
  // =========================================================================
  class BladeStringSlicerGame {
    constructor() {
      this.audio = new BladeAudio();
      this.overlay = null;
      this.canvas = null;
      this.ctx = null;
      this.codexEl = null;
      this.rafId = 0;
      this.active = false;
      this.mode = readStorage(MODE_STORAGE_KEY, 'smash');
      if (!PLAY_MODES.some((m) => m.id === this.mode)) this.mode = 'smash';
      const savedEquip = Number(readStorage(WEAPON_STORAGE_KEY, '0')) || 0;
      this.equippedWeaponLv = (savedEquip >= 1 && savedEquip <= MAX_LEVEL) ? savedEquip : 0; // 0 = auto-evolve
      this.levelIndex = 0;
      this.levelDef = null;
      this.lastTs = 0;
      this.W = 360;
      this.H = 580;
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
            <div class="blade-hud-sub" id="blade-hud-sub">余绳 0 · Lv.1</div>
          </div>
          <div class="blade-hud-right">
            <button class="blade-hud-btn codex-btn" id="blade-btn-codex" type="button">🗡️选刀</button>
            <button class="blade-hud-btn bgm-btn" id="blade-btn-bgm" type="button">♪1</button>
            <button class="blade-hud-btn" id="blade-btn-restart" type="button">重来</button>
          </div>
        </div>
        <div class="blade-mode-bar" id="blade-mode-bar">
          ${PLAY_MODES.map((m) => `<button type="button" class="blade-mode-pill${m.id === this.mode ? ' active' : ''}" data-mode="${m.id}">${m.short}</button>`).join('')}
        </div>
        <canvas id="blade-canvas"></canvas>
        <div class="blade-result-backdrop" id="blade-result-backdrop">
          <div class="blade-result-card">
            <div class="blade-result-title" id="blade-res-title">斩弦通关！</div>
            <div class="blade-result-stars" id="blade-res-stars">★★★</div>
            <div class="blade-result-stats" id="blade-res-stats"></div>
            <div class="blade-result-modes" id="blade-res-modes"></div>
            <div class="blade-result-actions" id="blade-res-actions"></div>
          </div>
        </div>
      `;
      stageWrap.appendChild(el);
      this.overlay = el;
      this.canvas = el.querySelector('#blade-canvas');
      this.ctx = this.canvas.getContext('2d');

      ['touchstart', 'mousedown', 'wheel'].forEach((ev) => {
        el.addEventListener(ev, (e) => e.stopPropagation());
      });

      el.querySelector('#blade-btn-back').addEventListener('click', (e) => {
        e.stopPropagation();
        this.close(true);
      });
      el.querySelector('#blade-btn-restart').addEventListener('click', (e) => {
        e.stopPropagation();
        this.startLevel(this.levelIndex);
      });
      el.querySelector('#blade-btn-codex').addEventListener('click', (e) => {
        e.stopPropagation();
        this.openWeaponCodex();
      });
      el.querySelector('#blade-btn-bgm').addEventListener('click', (e) => {
        e.stopPropagation();
        const eng = window.SandBlockGame && window.SandBlockGame.engine;
        if (!eng || !eng.sfx) return;
        if (typeof eng.sfx.setBgmBank === 'function') eng.sfx.setBgmBank('blade', false);
        const res = eng.sfx.cycleMusicTrack();
        this.syncBgmButton();
        if (res && res.label && this.state) this.addPopup(res.label, '#fbbf24');
      });

      el.querySelectorAll('.blade-mode-pill').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const m = btn.getAttribute('data-mode');
          if (m) this.setMode(m);
        });
      });

      const getCanvasPos = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: ((clientX - rect.left) / Math.max(1, rect.width)) * this.W,
          y: ((clientY - rect.top) / Math.max(1, rect.height)) * this.H
        };
      };

      this.canvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        const p = getCanvasPos(e.clientX, e.clientY);
        this.handlePointerDown(p.x, p.y);
      });
      window.addEventListener('mousemove', (e) => {
        if (!this.active || !this.state) return;
        const p = getCanvasPos(e.clientX, e.clientY);
        this.handlePointerMove(p.x, p.y);
      });
      window.addEventListener('mouseup', (e) => {
        if (!this.active || !this.state) return;
        const p = getCanvasPos(e.clientX, e.clientY);
        this.handlePointerUp(p.x, p.y);
      });

      this.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const p = getCanvasPos(t.clientX, t.clientY);
        this.handlePointerDown(p.x, p.y);
      }, { passive: false });
      this.canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const p = getCanvasPos(t.clientX, t.clientY);
        this.handlePointerMove(p.x, p.y);
      }, { passive: false });
      const onTouchEnd = (e) => {
        if (!this.active || !this.state) return;
        const t = e.changedTouches && e.changedTouches[0];
        const p = t ? getCanvasPos(t.clientX, t.clientY) : { x: this.W * 0.5, y: this.H * 0.5 };
        this.handlePointerUp(p.x, p.y);
      };
      window.addEventListener('touchend', onTouchEnd);
      window.addEventListener('touchcancel', onTouchEnd);

      window.addEventListener('keydown', (e) => {
        if (!this.active || !this.state) return;
        if (e.code === 'Digit1') { this.setMode('smash'); return; }
        if (e.code === 'Digit2') { this.setMode('flip'); return; }
        if (e.code === 'Digit3') { this.setMode('ricochet'); return; }
        if (e.code === 'KeyR') { this.startLevel(this.levelIndex); return; }
        if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'ArrowUp') {
          e.preventDefault();
          if (this.state.ended) {
            if (!e.repeat && !this.state.won) this.startLevel(this.levelIndex);
            return;
          }
          if (!e.repeat) this.handlePointerDown(this.W * 0.5, this.H * 0.6);
        }
        if (this.mode === 'ricochet' && !this.state.ended) {
          if (e.code === 'ArrowLeft') {
            this.state.aimAngle = Math.min(Math.PI - 0.22, (this.state.aimAngle || Math.PI * 0.5) + 0.08);
          } else if (e.code === 'ArrowRight') {
            this.state.aimAngle = Math.max(0.22, (this.state.aimAngle || Math.PI * 0.5) - 0.08);
          }
        }
      });
      window.addEventListener('keyup', (e) => {
        if (!this.active || !this.state) return;
        if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'ArrowUp') {
          this.handlePointerUp(this.W * 0.5, this.H * 0.6);
        }
      });
      window.addEventListener('blur', () => {
        if (this.state && this.mode === 'smash') this.releaseSmashHold();
      });
      window.addEventListener('resize', () => {
        if (this.active) this.resize();
      });
    }

    setMode(modeId) {
      if (!PLAY_MODES.some((m) => m.id === modeId)) return;
      this.mode = modeId;
      writeStorage(MODE_STORAGE_KEY, modeId);
      if (this.overlay) {
        this.overlay.querySelectorAll('.blade-mode-pill').forEach((btn) => {
          btn.classList.toggle('active', btn.getAttribute('data-mode') === modeId);
        });
      }
      if (this.active || this.state) {
        this.startLevel(this.levelIndex);
        const mInfo = PLAY_MODES.find((m) => m.id === modeId);
        if (mInfo && this.state) this.addPopup(`已切换：${mInfo.short}`, '#facc15');
      }
    }

    setEquippedWeapon(lv) {
      const clean = (lv >= 1 && lv <= MAX_LEVEL) ? Math.floor(lv) : 0;
      this.equippedWeaponLv = clean;
      writeStorage(WEAPON_STORAGE_KEY, clean);
      this.syncCodexSelection();
      if (this.state && !this.state.ended) {
        this.state.sharpness = clean > 0 ? clean : Math.max(1, this.state.sharpness);
        const spec = getSharpnessSpec(this.state.sharpness);
        this.addPopup(clean > 0 ? `🗡️ 已佩带 Lv.${clean} ${spec.name}` : '🔄 已切换为连击自动升阶', spec.rim);
        this.syncHud();
      }
    }

    // =========================================================================
    // UNIFIED POINTER DISPATCH FOR ALL 3 MODES
    // =========================================================================
    handlePointerDown(x, y) {
      const st = this.state;
      if (!st || st.ended) return;
      this.audio.ensure();

      if (this.mode === 'smash') {
        if (!st.holding) {
          st.holding = true;
          st.holdCountedThisPress = false;
          st.holdChain = 0;
          st.hintFade = Math.max(0, st.hintFade - 0.35);
          this.audio.playFlip();
        }
      } else if (this.mode === 'flip') {
        this.triggerFlipJump();
      } else if (this.mode === 'ricochet') {
        // Check bottom-right turbo/recall button when projectiles are flying
        if (st.projectiles && st.projectiles.length > 0) {
          if (x > this.W - 108 && y > this.H - 48) {
            // Recall button tapped
            st.projectiles = [];
            this.onRicochetWaveEnded();
          } else {
            st.turbo = !st.turbo;
            this.addPopup(st.turbo ? '⏩ 2.2× 极速弹射' : '▶ 1.0× 常速', '#38bdf8');
          }
          return;
        }
        st.aiming = true;
        this.updateRicochetAim(x, y);
      }
    }

    handlePointerMove(x, y) {
      const st = this.state;
      if (!st || st.ended) return;
      if (this.mode === 'ricochet' && st.aiming) {
        this.updateRicochetAim(x, y);
      }
    }

    handlePointerUp(x, y) {
      const st = this.state;
      if (!st || st.ended) return;
      if (this.mode === 'smash') {
        this.releaseSmashHold();
      } else if (this.mode === 'ricochet' && st.aiming) {
        this.updateRicochetAim(x, y);
        st.aiming = false;
        if (y > 54) {
          this.fireRicochetBlade();
        }
      }
    }

    releaseSmashHold() {
      const st = this.state;
      if (!st || !st.holding) return;
      st.holding = false;
      st.holdChain = 0;
    }

    triggerFlipJump() {
      const st = this.state;
      if (!st || st.ended) return;
      if (st.animTime - st.lastFlipAt < 0.12) return;
      st.lastFlipAt = st.animTime;
      const spec = getSharpnessSpec(st.sharpness);

      if (st.stuckSide !== 0) {
        st.dirX = -st.stuckSide;
        st.stuckSide = 0;
        st.stuckTimer = 0;
      }

      const jumpVx = (this.W * 0.58) / Math.pow(spec.weight, 0.35);
      st.vx = st.dirX * jumpVx;
      st.vy = -360 / Math.pow(spec.weight, 0.18);
      st.angVel = st.dirX * (10.8 / spec.weight);
      st.hintFade = Math.max(0, st.hintFade - 0.3);
      this.audio.playFlip();
      st.tapRings.push({ x: st.bx, y: st.by - st.cameraY, r: 16, color: spec.rim, life: 1 });
    }

    updateRicochetAim(x, y) {
      const st = this.state;
      const lx = this.W * 0.5;
      const ly = 72;
      const dx = x - lx;
      const dy = Math.max(24, y - ly);
      const raw = Math.atan2(dy, dx); // [0..PI] downward
      st.aimAngle = Math.max(0.20, Math.min(Math.PI - 0.20, raw));
    }

    fireRicochetBlade() {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl || st.ended || (st.projectiles && st.projectiles.length > 0)) return;
      const lx = this.W * 0.5;
      const ly = 72;
      const speed = 640;
      st.throwsUsed++;
      st.turbo = false;
      st.hintFade = Math.max(0, st.hintFade - 0.5);
      st.projectiles.push({
        x: lx,
        y: ly,
        vx: Math.cos(st.aimAngle) * speed,
        vy: Math.sin(st.aimAngle) * speed,
        angle: 0,
        angVel: 18,
        bouncesLeft: 18,
        isClone: false
      });
      this.audio.playFlip();
      this.syncHud();
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      this.W = Math.max(280, Math.floor(rect.width || 360));
      this.H = Math.max(400, Math.floor(rect.height || 560));
      this.dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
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
        if (typeof eng.sfx.setBgmBank === 'function') eng.sfx.setBgmBank('blade', true);
        else eng.sfx.startBgm();
      }
      this.syncBgmButton();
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
        if (window.BlueGameCollection && typeof window.BlueGameCollection.syncOuterTheme === 'function') {
          window.BlueGameCollection.syncOuterTheme(window.BlueGameCollection.getActiveTab(), true);
        }
      }
    }

    startLevel(levelIndex) {
      const levels = (typeof window !== 'undefined' && window.SandBlockGame && window.SandBlockGame.CAMPAIGN_LEVELS) || [];
      const baseLvl = levels[levelIndex] || { id: levelIndex + 1, title: `第 ${levelIndex + 1} 关` };
      this.levelIndex = levelIndex;

      if (this.mode === 'flip') {
        this.levelDef = generateFlipLevel(baseLvl.id, this.W);
      } else if (this.mode === 'ricochet') {
        this.levelDef = generateRicochetLevel(baseLvl.id, this.W, this.H);
      } else {
        this.levelDef = generateSmashLevel(baseLvl.id);
      }
      this.levelDef.title = getBladeLevelMeta(baseLvl.id).title;

      if (this.overlay) {
        const rb = this.overlay.querySelector('#blade-result-backdrop');
        if (rb) rb.classList.remove('open');
        this.overlay.querySelectorAll('.blade-mode-pill').forEach((btn) => {
          btn.classList.toggle('active', btn.getAttribute('data-mode') === this.mode);
        });
      }

      const startLv = this.equippedWeaponLv > 0 ? this.equippedWeaponLv : 1;

      this.state = {
        mode: this.mode,
        sharpness: startLv,
        maxSharpness: startLv,
        cutCount: 0,
        combo: 0,
        maxCombo: 0,
        cameraY: 0,
        targetCamY: 0,
        animTime: 0,
        hitstopTimer: 0,
        shake: 0,
        flash: 0,
        flashColor: '#facc15',
        hintFade: 1.0,
        ended: false,
        won: false,
        failReason: '',
        particles: [],
        shards: [],
        slicedHalves: [],
        confetti: [],
        popups: [],
        tapRings: [],
        bladeTrail: [],

        // Mode 1 (smash) specific state
        bx: this.W * 0.5,
        by: 152,
        vx: 0,
        vy: 0,
        angle: Math.PI,
        angVel: 13.5,
        holding: false,
        holdCountedThisPress: false,
        holdsUsed: 0,
        holdChain: 0,
        maxHoldChain: 0,
        feverCharge: 0,
        feverTimer: 0,
        frostTimer: 0,

        // Mode 2 (flip) specific state
        stuckSide: -1, // starts safely stuck on upper-left wall!
        stuckTimer: 0,
        dirX: 1,
        lastFlipAt: -1,
        pillarMult: 1,

        // Mode 3 (ricochet) specific state
        aiming: false,
        aimAngle: Math.PI * 0.36,
        throwsUsed: 0,
        projectiles: [],
        turbo: false,
        ricochetBounces: 0
      };

      if (this.mode === 'flip') {
        this.state.bx = 18 + 20;
        this.state.by = 152;
        this.state.angle = Math.PI * 0.48; // blade tip embedded into left wall
        this.state.angVel = 0;
      }

      this.syncHud();
    }

    spawnSparks(x, y, color, count) {
      const st = this.state;
      for (let i = 0; i < count && st.particles.length < 220; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 85 + Math.random() * 250;
        st.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          w: 5 + Math.random() * 7,
          h: 2.2 + Math.random() * 2.4,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 15,
          color,
          life: 1
        });
      }
    }

    spawnBladeShatter(x, y, spec) {
      const st = this.state;
      this.audio.playShatter();
      st.shake = 14;
      st.flash = 0.78;
      st.flashColor = '#ff2a85';
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const spd = 110 + Math.random() * 260;
        st.shards.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          size: 7 + Math.random() * 10,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 18,
          color: i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? spec.rim : '#ff2a85'),
          life: 1.25
        });
      }
    }

    addPopup(text, color) {
      if (!this.state) return;
      this.state.popups.push({ text, color, y: 112, life: 1 });
    }

    maybeAutoEvolve(stepGain) {
      const st = this.state;
      if (this.equippedWeaponLv > 0) return; // Keep user-selected weapon when explicitly equipped
      const target = Math.min(MAX_LEVEL, 1 + Math.floor(st.cutCount / 4) + (stepGain || 0));
      if (target > st.sharpness) {
        st.sharpness = target;
        if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
      }
    }

    // =========================================================================
    // MASTER UPDATE LOOP & PER-MODE PHYSICS UPDATES
    // =========================================================================
    update(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl) return;

      if (st.hitstopTimer > 0) {
        st.hitstopTimer = Math.max(0, st.hitstopTimer - dt);
        if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 18);
        return;
      }

      // Common FX updates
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
      for (let i = st.shards.length - 1; i >= 0; i--) {
        const s = st.shards[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 520 * dt; s.rot += s.vrot * dt; s.life -= dt * 1.05;
        if (s.life <= 0) st.shards.splice(i, 1);
      }
      for (let i = st.popups.length - 1; i >= 0; i--) {
        st.popups[i].y -= 34 * dt; st.popups[i].life -= dt * 0.95;
        if (st.popups[i].life <= 0) st.popups.splice(i, 1);
      }
      for (let i = st.tapRings.length - 1; i >= 0; i--) {
        st.tapRings[i].r += 140 * dt; st.tapRings[i].life -= dt * 4.0;
        if (st.tapRings[i].life <= 0) st.tapRings.splice(i, 1);
      }
      for (let i = st.bladeTrail.length - 1; i >= 0; i--) {
        st.bladeTrail[i].life -= dt * 6.5;
        if (st.bladeTrail[i].life <= 0) st.bladeTrail.splice(i, 1);
      }
      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);
      if (st.flash > 0) st.flash = Math.max(0, st.flash - dt * 2.8);

      if (this.mode === 'smash') {
        this.updateSmashMode(dt);
      } else if (this.mode === 'flip') {
        this.updateFlipMode(dt);
      } else {
        this.updateRicochetMode(dt);
      }
    }

    // --- MODE 1 UPDATE: ⚡ 狂斩破层 ---
    updateSmashMode(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      const hazardTimeScale = st.frostTimer > 0 ? 0.42 : 1.0;
      st.animTime += dt * hazardTimeScale;
      if (st.frostTimer > 0) st.frostTimer = Math.max(0, st.frostTimer - dt);
      if (st.feverTimer > 0) st.feverTimer = Math.max(0, st.feverTimer - dt);

      for (const s of lvl.strings) {
        if (s.cut) {
          s.cutAnim = Math.min(1, s.cutAnim + dt * 5.2);
        } else if (Math.abs(s.bend) > 0.05 || Math.abs(s.bendVel) > 0.05) {
          s.bendVel += (-240 * s.bend - 10 * s.bendVel) * dt;
          s.bend += s.bendVel * dt;
        } else {
          s.bend = 0; s.bendVel = 0;
        }
      }

      if (st.ended) return;

      const spec = getSharpnessSpec(st.sharpness);
      const centerX = this.W * 0.5;
      st.bx = centerX;

      if (!st.holding) {
        // Decay fever gauge slowly while idle so players feel urgency to press!
        st.feverCharge = Math.max(0, st.feverCharge - dt * 2.8);
        st.vy += 1360 * dt;
        st.angle += 13.8 * dt;
      } else {
        // Holding: lock razor tip straight down & slam at high speed!
        st.angle = 0;
        st.vy = st.feverTimer > 0 ? 940 : 730;
        st.bladeTrail.push({
          x: centerX,
          y: st.by,
          angle: 0,
          scale: spec.scale * (st.feverTimer > 0 ? 1.25 : 1),
          color: st.feverTimer > 0 ? '#facc15' : spec.rim,
          life: 1
        });
        if (st.bladeTrail.length > 8) st.bladeTrail.shift();
      }

      const prevY = st.by;
      st.by += st.vy * dt;

      const firstUncut = lvl.strings.find((s) => !s.cut);
      if (firstUncut) {
        st.targetCamY = Math.max(0, firstUncut.yBase - this.H * 0.42);
        st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 11);
      }

      const reach = spec.reach * spec.scale;
      if (st.vy > 0) {
        for (let i = 0; i < lvl.strings.length; i++) {
          const s = lvl.strings[i];
          if (s.cut) continue;
          const sy = s.yBase;

          if (prevY + reach <= sy + 20 && st.by + reach >= sy - 3) {
            const hz = getSmashHazardState(s, st.animTime);

            // CASE A: Finger RELEASED -> Hilt-Down Safe Brake (bounces safely even off red blocks!)
            if (!st.holding) {
              s.bend = 16; s.bendVel = 120;
              st.by = sy - reach - 4;
              st.vy = -305;
              st.angle = Math.PI; // Hilt touches down visibly!
              if (hz.active) {
                this.audio.playHiltBrake();
                this.spawnSparks(centerX, sy - st.cameraY, '#38bdf8', 10);
              }
              break;
            }

            // CASE B: Finger HELD (Razor Down!)
            if (!st.holdCountedThisPress) {
              st.holdCountedThisPress = true;
              st.holdsUsed++;
            }

            // Lethal Red Hazard Check!
            if (hz.active && st.feverTimer <= 0) {
              st.by = sy - reach;
              this.spawnBladeShatter(centerX, sy - st.cameraY, spec);
              this.finishGame(false, '刀刃狂斩撞上赤红高压禁区！红块逼近中轴时请松手用刀柄绝缘急停');
              return;
            }

            // FEVER SMASH or CLEAN SLICE!
            if (hz.active && st.feverTimer > 0) {
              s.smashedHazard = true;
              st.shake = 10;
              st.hitstopTimer = 0.025;
              this.spawnSparks(centerX, sy - st.cameraY, '#facc15', 22);
              this.addPopup('💥 极意火刃！粉碎高压禁区！', '#fde047');
            }

            s.cut = true;
            s.cutAnim = 0.01;
            st.cutCount++;
            st.combo++;
            if (st.combo > st.maxCombo) st.maxCombo = st.combo;
            st.holdChain++;
            if (st.holdChain > st.maxHoldChain) st.maxHoldChain = st.holdChain;

            if (s.special === 'frost') {
              st.frostTimer = 2.8;
              this.addPopup('❄️ 冰晶减速！红块移速降低 58%', '#7dd3fc');
            } else if (s.special === 'forge') {
              st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 2);
              if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
              st.feverCharge += 2;
              this.addPopup(`⚡ 淬锋弦！升至 Lv.${st.sharpness}`, '#facc15');
            } else {
              this.maybeAutoEvolve(0);
            }

            if (st.feverTimer <= 0) {
              st.feverCharge++;
              if (st.feverCharge >= 8) {
                st.feverTimer = 1.85;
                st.feverCharge = 0;
                if (this.equippedWeaponLv === 0) {
                  st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 1);
                  if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
                }
                st.flash = 0.6;
                st.flashColor = '#facc15';
                st.hitstopTimer = 0.045;
                this.audio.playFever();
                this.addPopup('🔥 8连斩·极意火刃！无视红刺狂碾 1.8s！', '#facc15');
              }
            }

            st.shake = Math.min(8, st.shake + 1.5);
            this.spawnSparks(centerX, sy - st.cameraY, st.feverTimer > 0 ? '#facc15' : s.color, 11);
            this.audio.playSnap(st.holdChain);
            this.syncHud();

            if (st.cutCount >= lvl.totalStrings) {
              this.finishGame(true);
              return;
            }
          }
        }
      }
    }

    // --- MODE 2 UPDATE: 🥷 双墙空翻 ---
    updateFlipMode(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      st.animTime += dt;

      for (const s of lvl.strings) {
        if (s.cut) s.cutAnim = Math.min(1, s.cutAnim + dt * 4.5);
      }
      if (st.ended) return;

      const spec = getSharpnessSpec(st.sharpness);
      const railL = 18;
      const railR = this.W - 18;
      const prevX = st.bx;
      const prevY = st.by;

      if (st.stuckSide !== 0) {
        st.stuckTimer += dt;
        // After 1.1s stuck on wall, gently slide down with sparks
        if (st.stuckTimer > 1.1) {
          st.by += 48 * dt;
        }
      } else {
        st.vy += 820 * dt;
        st.bx += st.vx * dt;
        st.by += st.vy * dt;
        st.angle += st.angVel * dt;

        st.bladeTrail.push({
          x: st.bx,
          y: st.by,
          angle: st.angle,
          scale: spec.scale,
          color: spec.rim,
          life: 1
        });
        if (st.bladeTrail.length > 7) st.bladeTrail.shift();
      }

      // Smooth camera tracking blade downward
      st.targetCamY = Math.max(0, Math.min(lvl.finishY - this.H * 0.72, st.by - this.H * 0.36));
      st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 7.5);

      // Prevent flying off top of camera
      if (st.by < st.cameraY + 42) {
        st.by = st.cameraY + 42;
        if (st.vy < 0) st.vy = 40;
      }

      const reach = spec.reach * spec.scale;
      const tipX = st.bx - Math.sin(st.angle) * reach;
      const tipY = st.by + Math.cos(st.angle) * reach;
      const hiltX = st.bx + Math.sin(st.angle) * (24 * spec.scale);
      const hiltY = st.by - Math.cos(st.angle) * (24 * spec.scale);

      // 1. Slice suspended strings with the sharp blade half (center -> tip, plus swept path!)
      for (const s of lvl.strings) {
        if (s.cut) continue;
        const hitBlade = segmentsIntersect(st.bx, st.by, tipX, tipY, s.x1, s.y1, s.x2, s.y2) ||
                         segmentsIntersect(prevX, prevY, st.bx, st.by, s.x1, s.y1, s.x2, s.y2);
        if (hitBlade) {
          s.cut = true;
          s.cutAnim = 0.01;
          st.cutCount++;
          st.combo++;
          if (st.combo > st.maxCombo) st.maxCombo = st.combo;
          this.maybeAutoEvolve(0);
          this.audio.playSnap(st.combo);
          this.spawnSparks((s.x1 + s.x2) * 0.5, ((s.y1 + s.y2) * 0.5) - st.cameraY, s.color, 13);
          this.syncHud();
        }
      }

      // 2. Collect Forge / Crystal Orbs
      for (const orb of lvl.orbs) {
        if (orb.taken) continue;
        if (pointToSegmentDist(orb.x, orb.y, hiltX, hiltY, tipX, tipY) <= orb.r + 8) {
          orb.taken = true;
          if (orb.kind === 'forge') {
            st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 2);
            if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
            const nSpec = getSharpnessSpec(st.sharpness);
            this.addPopup(`⚡ 空中淬锋 → Lv.${st.sharpness} ${nSpec.name}`, '#facc15');
          } else {
            st.combo += 2;
            this.addPopup('💎 霓虹晶核！连击 +2', '#38bdf8');
          }
          this.audio.playFever();
          this.spawnSparks(orb.x, orb.y - st.cameraY, '#facc15', 16);
          this.syncHud();
        }
      }

      // 3. Mid-air Pink Laser Saws (Lethal!)
      for (const ms of lvl.midSpikes) {
        const mx = ms.baseX + Math.sin(st.animTime * ms.speed + ms.phase) * ms.amp;
        const dist = pointToSegmentDist(mx, ms.y, hiltX, hiltY, tipX, tipY);
        if (dist <= ms.r + 3) {
          this.spawnBladeShatter(st.bx, st.by - st.cameraY, spec);
          this.finishGame(false, '空中触碰粉红激光锯！可提前二段点击补翻越过障碍');
          return;
        }
      }

      // 4. Left & Right Wall Interactions (Pink Spikes vs Blade-Tip Stick vs Hilt Bounce!)
      if (st.stuckSide === 0) {
        const hitLeft = (st.bx <= railL + 22 || tipX <= railL + 4) && st.vx < 0;
        const hitRight = (st.bx >= railR - 22 || tipX >= railR - 4) && st.vx > 0;

        if (hitLeft || hitRight) {
          const side = hitLeft ? -1 : 1;
          const checkY = st.by;

          // Check wall pink spike strips
          const hitWallSpike = lvl.wallSpikes.some((ws) => ws.side === side && checkY >= ws.y1 - 8 && checkY <= ws.y2 + 8);
          if (hitWallSpike) {
            this.spawnBladeShatter(st.bx, st.by - st.cameraY, spec);
            this.finishGame(false, '撞上护墙粉红激光刺！观察墙面青色能量桩落点或空中补翻变轨');
            return;
          }

          // Check whether Blade Tip is facing the wall (-sin(angle) is tip X direction)
          const tipDirX = -Math.sin(st.angle);
          const isTipFirst = (side === -1 && tipDirX < -0.15) || (side === 1 && tipDirX > 0.15);

          if (isTipFirst) {
            st.stuckSide = side;
            st.stuckTimer = 0;
            st.vx = 0;
            st.vy = 0;
            st.angVel = 0;
            st.bx = side === -1 ? railL + 21 : railR - 21;
            st.angle = side === -1 ? Math.PI * 0.48 : -Math.PI * 0.48;
            this.audio.playStick();
            this.spawnSparks(side === -1 ? railL + 3 : railR - 3, st.by - st.cameraY, '#22d3ee', 10);
          } else {
            // Hilt Bounce! (Just like Slice Master — bounces backward into free-fall without dying!)
            st.dirX = -side;
            st.bx = side === -1 ? railL + 24 : railR - 24;
            st.vx = st.dirX * (this.W * 0.34);
            st.vy = Math.min(st.vy, -140);
            st.angVel = st.dirX * (9.5 / spec.weight);
            this.audio.playHiltBrake();
            this.spawnSparks(side === -1 ? railL + 4 : railR - 4, st.by - st.cameraY, '#fbbf24', 9);
            this.addPopup('↩ 刀柄弹回！（点击可空中补翻）', '#fde047');
          }
        }
      } else {
        // If sliding while stuck hits a wall spike below
        const hitSlideSpike = lvl.wallSpikes.some((ws) => ws.side === st.stuckSide && st.by >= ws.y1 - 4 && st.by <= ws.y2 + 4);
        if (hitSlideSpike) {
          this.spawnBladeShatter(st.bx, st.by - st.cameraY, spec);
          this.finishGame(false, '驻留过久下滑触碰粉红激光刺！钉墙后请及时起跳');
          return;
        }
      }

      // 5. Bottom Finish Multiplier Pillar!
      if (st.by + reach * 0.6 >= lvl.finishY) {
        const distCenter = Math.abs(st.bx - this.W * 0.5);
        st.pillarMult = distCenter <= 42 ? 3 : (distCenter <= 96 ? 2 : 1);
        this.addPopup(st.pillarMult === 3 ? '🎯 正中黄金×3靶心！' : `🎯 命中×${st.pillarMult}终点台！`, '#facc15');
        this.finishGame(true);
      }
    }

    // --- MODE 3 UPDATE: 🎱 几何弹珠 ---
    updateRicochetMode(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      st.animTime += dt;

      for (const ch of lvl.chords) {
        if (ch.cut) ch.cutAnim = Math.min(1, ch.cutAnim + dt * 5.0);
      }
      for (const b of lvl.bumpers) {
        if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 5.0);
      }
      if (st.ended || !st.projectiles || st.projectiles.length === 0) return;

      const simDt = dt * (st.turbo ? 2.2 : 1.0);
      const subSteps = 3;
      const stepDt = simDt / subSteps;
      const railL = 18;
      const railR = this.W - 18;
      const topCeil = 42;
      const spec = getSharpnessSpec(st.sharpness);
      const bladeRadius = Math.min(26, 15 + spec.level * 0.45);

      for (let step = 0; step < subSteps; step++) {
        for (let pIdx = st.projectiles.length - 1; pIdx >= 0; pIdx--) {
          const p = st.projectiles[pIdx];
          p.x += p.vx * stepDt;
          p.y += p.vy * stepDt;
          p.angle += p.angVel * stepDt;

          if (step === 0) {
            st.bladeTrail.push({
              x: p.x,
              y: p.y,
              angle: p.angle,
              scale: spec.scale * (p.isClone ? 0.82 : 0.92),
              color: p.isClone ? '#e879f9' : spec.rim,
              life: 0.9
            });
            if (st.bladeTrail.length > 16) st.bladeTrail.shift();
          }

          // Wall Ricochets
          let wallHit = false;
          if (p.x - bladeRadius < railL && p.vx < 0) {
            p.x = railL + bladeRadius;
            p.vx = -p.vx;
            wallHit = true;
          } else if (p.x + bladeRadius > railR && p.vx > 0) {
            p.x = railR - bladeRadius;
            p.vx = -p.vx;
            wallHit = true;
          }
          if (p.y - bladeRadius < topCeil && p.vy < 0) {
            p.y = topCeil + bladeRadius;
            p.vy = -p.vy;
            wallHit = true;
          }
          if (wallHit) {
            p.bouncesLeft--;
            st.ricochetBounces++;
            this.audio.playBounce(st.ricochetBounces % 12);
            this.spawnSparks(p.x, p.y, '#38bdf8', 6);
          }

          // Red Singularity Trap (Devours projectile!)
          let devoured = false;
          for (const sg of lvl.singularities) {
            if (Math.hypot(p.x - sg.x, p.y - sg.y) <= sg.r + bladeRadius * 0.55) {
              this.spawnSparks(p.x, p.y, '#ff2a85', 18);
              this.audio.playShatter();
              this.addPopup('🔴 误触赤红黑洞！飞刀损毁', '#fda4af');
              st.projectiles.splice(pIdx, 1);
              devoured = true;
              break;
            }
          }
          if (devoured) continue;

          // Powerup Orbs (Split & Forge)
          for (const pw of lvl.powerups) {
            if (pw.taken) continue;
            if (Math.hypot(p.x - pw.x, p.y - pw.y) <= pw.r + bladeRadius * 0.75) {
              pw.taken = true;
              this.audio.playFever();
              this.spawnSparks(pw.x, pw.y, '#facc15', 16);
              if (pw.kind === 'forge') {
                st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 4);
                if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
                p.bouncesLeft += 6;
                this.addPopup(`⚡ 淬锋环！神兵升至 Lv.${st.sharpness}`, '#facc15');
              } else if (pw.kind === 'split' && st.projectiles.length < 6) {
                const baseAng = Math.atan2(p.vy, p.vx);
                const spd = Math.hypot(p.vx, p.vy);
                [-0.42, 0.42].forEach((delta) => {
                  st.projectiles.push({
                    x: p.x,
                    y: p.y,
                    vx: Math.cos(baseAng + delta) * spd,
                    vy: Math.sin(baseAng + delta) * spd,
                    angle: p.angle,
                    angVel: 20,
                    bouncesLeft: 14,
                    isClone: true
                  });
                });
                this.addPopup('💠 幻影三刃分身！', '#e879f9');
              }
            }
          }

          // Pinball Shield Bumpers
          for (let bIdx = lvl.bumpers.length - 1; bIdx >= 0; bIdx--) {
            const b = lvl.bumpers[bIdx];
            const dx = p.x - b.x;
            const dy = p.y - b.y;
            const dist = Math.hypot(dx, dy);
            const minDist = b.r + bladeRadius * 0.72;
            if (dist > 0.001 && dist <= minDist) {
              const nx = dx / dist;
              const ny = dy / dist;
              const dot = p.vx * nx + p.vy * ny;
              if (dot < 0) {
                p.vx = (p.vx - 2 * dot * nx) * 1.04;
                p.vy = (p.vy - 2 * dot * ny) * 1.04;
                const spd = Math.hypot(p.vx, p.vy);
                if (spd > 880) { p.vx = (p.vx / spd) * 880; p.vy = (p.vy / spd) * 880; }
              }
              p.x = b.x + nx * (minDist + 1);
              p.y = b.y + ny * (minDist + 1);
              b.hp--;
              b.hitFlash = 1;
              st.ricochetBounces++;
              this.audio.playBounce(st.ricochetBounces % 12);
              this.spawnSparks(b.x, b.y, '#a855f7', 10);
              if (b.hp <= 0) {
                lvl.bumpers.splice(bIdx, 1);
                this.spawnSparks(b.x, b.y, '#e879f9', 18);
              }
            }
          }

          // Chord Segments (Slice through 1-HP chords; ricochet & crack 2-HP armored chords unless Lv >= 5!)
          for (const ch of lvl.chords) {
            if (ch.cut) continue;
            const d = pointToSegmentDist(p.x, p.y, ch.x1, ch.y1, ch.x2, ch.y2);
            if (d <= bladeRadius * 0.85) {
              const dmg = st.sharpness >= 5 ? 2 : 1;
              ch.hp -= dmg;
              if (ch.hp <= 0) {
                ch.cut = true;
                ch.cutAnim = 0.01;
                st.cutCount++;
                st.combo++;
                if (st.combo > st.maxCombo) st.maxCombo = st.combo;
                this.maybeAutoEvolve(0);
                this.audio.playSnap(st.combo);
                this.spawnSparks((ch.x1 + ch.x2) * 0.5, (ch.y1 + ch.y2) * 0.5, ch.color, 12);
                this.syncHud();
                if (st.cutCount >= lvl.totalStrings) {
                  st.projectiles = [];
                  this.finishGame(true);
                  return;
                }
              } else {
                // Ricochet off tough chord while cracking its armor!
                p.vy = -p.vy;
                p.y += p.vy > 0 ? 6 : -6;
                ch.color = '#4ade80';
                this.audio.playBounce(4);
                this.spawnSparks(p.x, p.y, '#facc15', 8);
              }
            }
          }

          // Floor exit or bounce exhaustion
          if (p.y - bladeRadius > this.H + 16 || p.bouncesLeft <= 0) {
            if (p.bouncesLeft <= 0) this.spawnSparks(p.x, p.y, spec.rim, 10);
            st.projectiles.splice(pIdx, 1);
          }
        }
      }

      if (st.projectiles.length === 0 && !st.ended) {
        this.onRicochetWaveEnded();
      }
    }

    onRicochetWaveEnded() {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl || st.ended) return;
      st.turbo = false;
      this.syncHud();
      if (st.cutCount >= lvl.totalStrings) {
        this.finishGame(true);
      } else if (st.throwsUsed >= lvl.maxThrows) {
        this.finishGame(false, `飞刀次数已用尽（剩余 ${lvl.totalStrings - st.cutCount} 根弦未斩断）！尝试瞄准墙壁折射角与💠分身核`);
      }
    }

    // =========================================================================
    // WIN / LOSS GRADING & RESULT MODAL (WITH 1-TAP MODE SWITCHERS)
    // =========================================================================
    finishGame(won, failReason) {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || st.ended) return;
      st.ended = true;
      st.won = won;
      st.holding = false;
      st.failReason = failReason || '';

      let stars = 0;
      let progressInfo = null;

      if (won) {
        if (this.mode === 'smash') {
          const h = Math.max(1, st.holdsUsed);
          if (h <= lvl.parHolds || st.maxHoldChain >= 12) stars = 3;
          else if (h <= Math.ceil(lvl.parHolds * 1.65)) stars = 2;
          else stars = 1;
        } else if (this.mode === 'flip') {
          const ratio = st.cutCount / Math.max(1, lvl.totalStrings);
          if ((ratio >= 0.80 && st.pillarMult >= 2) || ratio >= 0.95) stars = 3;
          else if (ratio >= 0.50 || st.pillarMult === 3) stars = 2;
          else stars = 1;
        } else {
          if (st.throwsUsed <= lvl.parThrows) stars = 3;
          else if (st.throwsUsed <= lvl.parThrows + 1) stars = 2;
          else stars = 1;
        }

        this.audio.playWin();
        for (let i = 0; i < 60; i++) {
          st.confetti.push({
            x: this.W * 0.5 + (Math.random() - 0.5) * 100,
            y: this.H * 0.42,
            vx: (Math.random() - 0.5) * 340,
            vy: -220 - Math.random() * 260,
            size: 6 + Math.random() * 6,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 12,
            color: BAND_PALETTE[i % BAND_PALETTE.length],
            life: 1
          });
        }

        if (typeof window !== 'undefined' && window.BlueGameCollection) {
          progressInfo = window.BlueGameCollection.recordGameWin('blade', lvl.levelId, stars);
        }
      }

      if (this.overlay) {
        setTimeout(() => {
          if (!this.active) return;
          this.showResultModal(won, stars, progressInfo);
        }, won ? 650 : 420);
      }
    }

    showResultModal(won, stars, progressInfo) {
      const st = this.state;
      const lvl = this.levelDef;
      const spec = getSharpnessSpec(st.sharpness);
      const mInfo = PLAY_MODES.find((m) => m.id === this.mode) || PLAY_MODES[0];
      const rb = this.overlay.querySelector('#blade-result-backdrop');

      this.overlay.querySelector('#blade-res-title').textContent = won
        ? `第 ${lvl.levelId} 关 · ${mInfo.tag}通关！`
        : `💥 断刃挑战失败`;
      this.overlay.querySelector('#blade-res-stars').textContent = won
        ? ('★'.repeat(stars) + '☆'.repeat(3 - stars))
        : '☆☆☆';

      const statsLines = [];
      if (!won && st.failReason) {
        statsLines.push(`<span style="color:#fda4af;font-weight:800;">${st.failReason}</span>`);
      }
      if (this.mode === 'smash') {
        statsLines.push(`斩断琴弦：${st.cutCount}/${lvl.totalStrings} · 按压次数：${st.holdsUsed}（三星 ≤ ${lvl.parHolds} 次）`);
        statsLines.push(`最高一口气连斩：${st.maxHoldChain} 层 · 神兵：Lv.${st.sharpness} ${spec.name}`);
      } else if (this.mode === 'flip') {
        statsLines.push(`空中斩弦：${st.cutCount}/${lvl.totalStrings} · 终点靶柱：×${st.pillarMult}倍区`);
        statsLines.push(`当前佩剑：Lv.${st.sharpness} ${spec.name}（可在🗡️选刀体验不同重量手感）`);
      } else {
        statsLines.push(`折射清弦：${st.cutCount}/${lvl.totalStrings} · 出刀：${st.throwsUsed}/${lvl.maxThrows}（三星 ≤ ${lvl.parThrows} 刀）`);
        statsLines.push(`累计弹射：${st.ricochetBounces} 次 · 神兵：Lv.${st.sharpness} ${spec.name}`);
      }
      if (progressInfo && window.BlueGameCollection) {
        statsLines.push(`本关星级：流沙 ${window.BlueGameCollection.formatStars(progressInfo.sandStars)} ｜ 飞刀 ${window.BlueGameCollection.formatStars(progressInfo.bladeStars)}`);
      }
      this.overlay.querySelector('#blade-res-stats').innerHTML = statsLines.join('<br>');

      // Quick 3-mode switcher buttons right inside result card!
      const modesWrap = this.overlay.querySelector('#blade-res-modes');
      if (modesWrap) {
        modesWrap.innerHTML = '';
        PLAY_MODES.forEach((m) => {
          const mb = document.createElement('button');
          mb.type = 'button';
          mb.className = `blade-res-mode-btn${m.id === this.mode ? ' current' : ''}`;
          mb.textContent = m.id === this.mode ? `${m.short}(当前)` : `换 ${m.short}`;
          mb.addEventListener('click', () => this.setMode(m.id));
          modesWrap.appendChild(mb);
        });
      }

      const actions = this.overlay.querySelector('#blade-res-actions');
      actions.innerHTML = '';

      if (won && this.levelIndex + 1 < 10000) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'blade-res-btn primary';
        nextBtn.textContent = `下一关 · 第 ${lvl.levelId + 1} 关（${mInfo.tag}）`;
        nextBtn.addEventListener('click', () => this.startLevel(this.levelIndex + 1));
        actions.appendChild(nextBtn);
      } else {
        const retryMain = document.createElement('button');
        retryMain.className = 'blade-res-btn primary';
        retryMain.textContent = '⚡ 立即重来本关';
        retryMain.addEventListener('click', () => this.startLevel(this.levelIndex));
        actions.appendChild(retryMain);
      }

      if (typeof window !== 'undefined' && window.BlueGameCollection) {
        const sandBtn = document.createElement('button');
        sandBtn.className = 'blade-res-btn sand';
        sandBtn.textContent = '🏜️ 换流沙玩本关';
        sandBtn.addEventListener('click', () => window.BlueGameCollection.launchSandLevel(this.levelIndex));
        actions.appendChild(sandBtn);

        const mapBtn = document.createElement('button');
        mapBtn.className = 'blade-res-btn';
        mapBtn.textContent = '返回万关地图';
        mapBtn.addEventListener('click', () => this.close(true));
        actions.appendChild(mapBtn);
      } else {
        const retrySub = document.createElement('button');
        retrySub.className = 'blade-res-btn';
        retrySub.textContent = '重玩本关';
        retrySub.addEventListener('click', () => this.startLevel(this.levelIndex));
        actions.appendChild(retrySub);

        const codexBtn = document.createElement('button');
        codexBtn.className = 'blade-res-btn sand';
        codexBtn.textContent = '🗡️ 换把神兵试玩';
        codexBtn.addEventListener('click', () => this.openWeaponCodex());
        actions.appendChild(codexBtn);
      }

      rb.classList.add('open');
    }

    syncBgmButton() {
      if (!this.overlay) return;
      const btn = this.overlay.querySelector('#blade-btn-bgm');
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (!btn || !eng || !eng.sfx) return;
      if (eng.sfx.muted) {
        btn.textContent = '🔇';
      } else {
        const tr = typeof eng.sfx.getCurrentTrack === 'function' ? eng.sfx.getCurrentTrack() : null;
        btn.textContent = `♪${(tr && tr.badge) || '1'}`;
      }
    }

    syncHud() {
      if (!this.overlay || !this.levelDef || !this.state) return;
      const lvl = this.levelDef;
      const st = this.state;
      const spec = getSharpnessSpec(st.sharpness);
      const rem = Math.max(0, lvl.totalStrings - st.cutCount);
      this.overlay.querySelector('#blade-hud-lvl').textContent = `第 ${lvl.levelId} 关 · ${lvl.title}`;

      let sub = '';
      if (this.mode === 'smash') {
        const fTxt = st.feverTimer > 0 ? '🔥极意破禁中' : `蓄力 ${Math.floor(st.feverCharge)}/8`;
        sub = `余弦 ${rem} · 按压 ${st.holdsUsed}/${lvl.parHolds}★ · ${fTxt}`;
      } else if (this.mode === 'flip') {
        sub = `已斩 ${st.cutCount}/${lvl.totalStrings} · Lv.${st.sharpness} ${spec.name}`;
      } else {
        const knivesLeft = Math.max(0, lvl.maxThrows - st.throwsUsed);
        sub = `余弦 ${rem} · 飞刀 ${ '🗡️'.repeat(knivesLeft) || '0' } (${knivesLeft}/${lvl.maxThrows})`;
      }
      this.overlay.querySelector('#blade-hud-sub').textContent = sub;
    }

    // =========================================================================
    // 20 UNIQUE WEAPON SILHOUETTE RENDERER
    // =========================================================================
    strokeEdgeRim(ctx, spec, pathFn) {
      ctx.save();
      ctx.shadowColor = spec.rim;
      ctx.shadowBlur = 13;
      ctx.strokeStyle = spec.rim;
      ctx.lineWidth = 4.0;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      pathFn();
      ctx.stroke();

      ctx.shadowBlur = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      pathFn();
      ctx.stroke();
      ctx.restore();
    }

    drawWeaponShape(ctx, spec, animTime) {
      ctx.shadowColor = spec.glow;
      ctx.shadowBlur = 11;

      switch (spec.shape) {
        case 'dagger': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(0, 32); ctx.lineTo(9, 6); ctx.lineTo(7, -14); ctx.lineTo(-7, -14); ctx.lineTo(-9, 6);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(-9, 6); ctx.lineTo(0, 32); ctx.lineTo(9, 6); });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-12, -18, 24, 5);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4, -30, 8, 12);
          break;
        }
        case 'cleaver': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-11, -12); ctx.lineTo(13, -12); ctx.lineTo(15, 29); ctx.lineTo(4, 34); ctx.lineTo(-11, 28);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(13, -6); ctx.lineTo(15, 29); ctx.lineTo(4, 34); ctx.lineTo(-11, 28); });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(-5, 19, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-7, -16, 14, 5);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4.5, -32, 9, 16);
          break;
        }
        case 'scimitar': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-5, -14); ctx.quadraticCurveTo(18, 10, 4, 38); ctx.quadraticCurveTo(-8, 22, -9, -14);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(-1, -10); ctx.quadraticCurveTo(18, 11, 4, 38); });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-13, -18, 26, 5);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4, -32, 8, 14);
          break;
        }
        case 'shears': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-14, 4); ctx.lineTo(-5, 36); ctx.lineTo(0, 12); ctx.lineTo(5, 36); ctx.lineTo(14, 4);
          ctx.lineTo(6, -12); ctx.lineTo(-6, -12);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(-14, 4); ctx.lineTo(-5, 36); ctx.lineTo(0, 14); ctx.lineTo(5, 36); ctx.lineTo(14, 4);
          });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, 2, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = spec.hilt; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(-8, -22, 6, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(8, -22, 6, 0, Math.PI * 2); ctx.stroke();
          break;
        }
        case 'buzzsaw': {
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-5, -34, 10, 42);
          ctx.save();
          ctx.translate(0, 16);
          ctx.rotate(animTime * 9);
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          const teeth = 12;
          for (let i = 0; i < teeth * 2; i++) {
            const a = (i / (teeth * 2)) * Math.PI * 2;
            const r = i % 2 === 0 ? 19 : 13;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath(); ctx.fill();
          ctx.restore();
          this.strokeEdgeRim(ctx, spec, () => { ctx.arc(0, 16, 19, 0.15, Math.PI - 0.15); });
          ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, 16, 5, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'guandao': {
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-3, -38, 6, 54);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-6, 9, 12, 4);
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-4, 11); ctx.lineTo(17, 16); ctx.quadraticCurveTo(18, 35, 0, 42); ctx.lineTo(-7, 26);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(16, 16); ctx.quadraticCurveTo(18, 35, 0, 42); ctx.lineTo(-7, 26); });
          break;
        }
        case 'scythe': {
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-3.2, -36, 6.4, 56);
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-5, 13, 10, 6);
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-4, 14); ctx.quadraticCurveTo(26, 12, 24, 34); ctx.quadraticCurveTo(10, 42, -17, 34); ctx.quadraticCurveTo(8, 28, 12, 20); ctx.lineTo(-4, 21);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(24, 34); ctx.quadraticCurveTo(10, 42, -17, 34); });
          break;
        }
        case 'shuriken': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(0, 34); ctx.lineTo(8, 8); ctx.lineTo(24, 2); ctx.lineTo(8, -6);
          ctx.lineTo(0, -24); ctx.lineTo(-8, -6); ctx.lineTo(-24, 2); ctx.lineTo(-8, 8);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(-14, 6); ctx.lineTo(0, 34); ctx.lineTo(14, 6); });
          ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(0, 2, 5, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'trident': {
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-3.2, -36, 6.4, 50);
          ctx.fillStyle = spec.blade; ctx.fillRect(-15, 12, 30, 5);
          [-13, 0, 13].forEach((px, idx) => {
            const len = idx === 1 ? 43 : 36;
            ctx.beginPath(); ctx.moveTo(px - 3.5, 14); ctx.lineTo(px, len); ctx.lineTo(px + 3.5, 14); ctx.closePath(); ctx.fill();
          });
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(-16, 16); ctx.lineTo(-13, 36); ctx.lineTo(-10, 16);
            ctx.moveTo(-3.5, 16); ctx.lineTo(0, 43); ctx.lineTo(3.5, 16);
            ctx.moveTo(10, 16); ctx.lineTo(13, 36); ctx.lineTo(16, 16);
          });
          break;
        }
        case 'sawblade': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.lineTo(12, 34); ctx.lineTo(0, 42); ctx.lineTo(-9, 34);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(9, -6); ctx.lineTo(14, 2); ctx.lineTo(9, 9); ctx.lineTo(14, 17); ctx.lineTo(9, 24); ctx.lineTo(13, 33); ctx.lineTo(0, 42); ctx.lineTo(-9, 34);
          });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-13, -17, 26, 5);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4.5, -32, 9, 15);
          break;
        }
        case 'chainsaw': {
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(10, 39); ctx.quadraticCurveTo(0, 48, -10, 39);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = spec.blade; ctx.fillRect(-3.8, -3, 7.6, 38);
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(-10, 0); ctx.lineTo(-10, 39); ctx.quadraticCurveTo(0, 48, 10, 39); ctx.lineTo(10, 0); });
          ctx.fillStyle = '#ffffff';
          const phase = (animTime * 24) % 8;
          for (let y = -4; y <= 38; y += 8) {
            const ly = y + phase;
            if (ly <= 40) { ctx.beginPath(); ctx.moveTo(-10, ly); ctx.lineTo(-15, ly + 2.5); ctx.lineTo(-10, ly + 5); ctx.fill(); }
            const ry = y + (8 - phase);
            if (ry <= 40) { ctx.beginPath(); ctx.moveTo(10, ry); ctx.lineTo(15, ry + 2.5); ctx.lineTo(10, ry + 5); ctx.fill(); }
          }
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-12, -24, 24, 16);
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.strokeRect(-12, -24, 24, 16);
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-6, -34, 12, 10);
          break;
        }
        case 'icicle': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(0, 46); ctx.lineTo(10, 14); ctx.lineTo(6, 8); ctx.lineTo(12, -6); ctx.lineTo(-12, -6); ctx.lineTo(-6, 8); ctx.lineTo(-10, 14);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(-10, 14); ctx.lineTo(0, 46); ctx.lineTo(10, 14); });
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4, -32, 8, 26);
          break;
        }
        case 'twinblade': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-12, -8); ctx.lineTo(-6, 44); ctx.lineTo(-3, 8); ctx.lineTo(3, 8); ctx.lineTo(6, 44); ctx.lineTo(12, -8);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(-12, 0); ctx.lineTo(-6, 44); ctx.lineTo(-3, 12);
            ctx.moveTo(3, 12); ctx.lineTo(6, 44); ctx.lineTo(12, 0);
          });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fde047'; ctx.fillRect(-15, -14, 30, 6);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4, -32, 8, 18);
          break;
        }
        case 'warfan': {
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4, -30, 8, 24);
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.arc(0, -4, 40, Math.PI * 0.24, Math.PI * 0.76);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.arc(0, -4, 40, Math.PI * 0.24, Math.PI * 0.76); });
          break;
        }
        case 'odachi': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-4, -14); ctx.lineTo(4, -14); ctx.quadraticCurveTo(9, 18, 2, 50); ctx.quadraticCurveTo(-5, 22, -4, -14);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(4, -12); ctx.quadraticCurveTo(9, 18, 2, 50); });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-10, -18, 20, 4.5);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-3.5, -36, 7, 18);
          break;
        }
        case 'lightsaber': {
          ctx.fillStyle = spec.blade;
          ctx.fillRect(-5, -10, 10, 54);
          ctx.beginPath(); ctx.arc(0, 44, 5, 0, Math.PI * 2); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.moveTo(-5, -6); ctx.lineTo(-5, 44); ctx.arc(0, 44, 5, Math.PI, 0, true); ctx.lineTo(5, -6); });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(-16, -15, 32, 5);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4.5, -34, 9, 19);
          break;
        }
        case 'drill': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.lineTo(0, 47);
          ctx.closePath(); ctx.fill();
          const ph = (animTime * 28) % 10;
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(-14, -6); ctx.lineTo(0, 47); ctx.lineTo(14, -6);
            for (let y = -2 + ph; y < 40; y += 10) {
              const hw = Math.max(2, (1 - (y + 8) / 55) * 14);
              ctx.moveTo(-hw, y); ctx.lineTo(hw, y + 4);
            }
          });
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-11, -24, 22, 16);
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-5, -34, 10, 10);
          break;
        }
        case 'whipblade': {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(-6, -12); ctx.lineTo(8, -12); ctx.lineTo(-3, 8); ctx.lineTo(11, 16); ctx.lineTo(-4, 34); ctx.lineTo(5, 49);
          ctx.lineTo(-10, 32); ctx.lineTo(2, 17); ctx.lineTo(-11, 8);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(6, -10); ctx.lineTo(-3, 8); ctx.lineTo(11, 16); ctx.lineTo(-4, 34); ctx.lineTo(5, 49);
          });
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(-13, -17, 26, 5);
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4, -33, 8, 16);
          break;
        }
        case 'chakram': {
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4, -32, 8, 22);
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.arc(0, 16, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#05060a';
          ctx.beginPath();
          ctx.arc(0, 12, 14, 0, Math.PI * 2);
          ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.arc(0, 16, 24, 0.1, Math.PI - 0.1); });
          break;
        }
        case 'genesis':
        default: {
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(0, 52); ctx.lineTo(13, 24); ctx.lineTo(9, 18); ctx.lineTo(14, 4); ctx.lineTo(9, -14);
          ctx.lineTo(-9, -14); ctx.lineTo(-14, 4); ctx.lineTo(-9, 18); ctx.lineTo(-13, 24);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(-14, 4); ctx.lineTo(-9, 18); ctx.lineTo(-13, 24); ctx.lineTo(0, 52); ctx.lineTo(13, 24); ctx.lineTo(9, 18); ctx.lineTo(14, 4);
          });
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(-8, -14); ctx.lineTo(-26, -24); ctx.lineTo(-18, -10);
          ctx.moveTo(8, -14); ctx.lineTo(26, -24); ctx.lineTo(18, -10);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = spec.hilt; ctx.fillRect(-4.5, -36, 9, 22);
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, -37, 6, 0, Math.PI * 2); ctx.fill();
          break;
        }
      }
    }

    // =========================================================================
    // RENDER DISPATCHER & PER-MODE ARENA RENDERERS
    // =========================================================================
    render() {
      const ctx = this.ctx;
      const st = this.state;
      const lvl = this.levelDef;
      if (!ctx || !st || !lvl) return;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      ctx.fillStyle = st.frostTimer > 0 ? '#061426' : (st.feverTimer > 0 ? '#180d06' : '#060711');
      ctx.fillRect(0, 0, this.W, this.H);

      if (st.flash > 0) {
        ctx.fillStyle = st.flashColor;
        ctx.globalAlpha = st.flash * 0.26;
        ctx.fillRect(0, 0, this.W, this.H);
        ctx.globalAlpha = 1;
      }

      const sx = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
      const sy = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
      ctx.translate(sx, sy);

      if (this.mode === 'smash') {
        this.renderSmashMode(ctx, st, lvl);
      } else if (this.mode === 'flip') {
        this.renderFlipMode(ctx, st, lvl);
      } else {
        this.renderRicochetMode(ctx, st, lvl);
      }

      // Common FX: trails, shards, particles, confetti, popups
      for (const ring of st.tapRings) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.life * 0.75);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (const s of st.shards) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.55, s.size * 0.65);
        ctx.lineTo(-s.size * 0.65, s.size * 0.45);
        ctx.closePath();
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
        ctx.font = '800 13px system-ui, sans-serif';
        ctx.fillStyle = pop.color;
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, this.W * 0.5, pop.y, this.W - 24);
        ctx.restore();
      }

      if (st.hintFade > 0.05 && !st.ended) {
        const mInfo = PLAY_MODES.find((m) => m.id === this.mode) || PLAY_MODES[0];
        ctx.save();
        ctx.globalAlpha = st.hintFade * 0.92;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(14, this.H - 32, this.W - 28, 22);
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mInfo.desc, this.W * 0.5, this.H - 21, this.W - 36);
        ctx.restore();
      }

      ctx.restore();
    }

    drawCutCoils(ctx, railL, railR, y, color, anim, thickness) {
      const spanW = railR - railL;
      const coilLen = Math.max(8, (1 - anim) * (spanW * 0.34));
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, thickness * 0.72);
      [1, -1].forEach((dir) => {
        const startX = dir === 1 ? railL + 2 : railR - 2;
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) {
          const frac = k / 6;
          const px = startX + dir * frac * coilLen;
          const py = y + Math.sin(frac * Math.PI * 3 + anim * 10) * (4 + (1 - anim) * 4);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      });
    }

    // --- RENDER MODE 1: ⚡ 狂斩破层 ---
    renderSmashMode(ctx, st, lvl) {
      const railL = 18;
      const railR = this.W - 18;
      const spanW = railR - railL;
      const centerX = this.W * 0.5;
      const spec = getSharpnessSpec(st.sharpness);

      // Rails & Center Drop Laser
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.82)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(railL, 10); ctx.lineTo(railL, this.H - 10);
      ctx.moveTo(railR, 10); ctx.lineTo(railR, this.H - 10);
      ctx.stroke();

      const firstUncut = lvl.strings.find((s) => !s.cut);
      const nextHz = firstUncut ? getSmashHazardState(firstUncut, st.animTime) : { active: false };

      ctx.strokeStyle = st.feverTimer > 0
        ? 'rgba(250, 204, 21, 0.65)'
        : (nextHz.active ? 'rgba(255, 42, 133, 0.65)' : 'rgba(74, 222, 128, 0.25)');
      ctx.lineWidth = st.holding ? 2.8 : 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(centerX, 38); ctx.lineTo(centerX, this.H - 14);
      ctx.stroke();
      ctx.setLineDash([]);

      if (st.feverTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        ctx.fillRect(centerX - 24, 0, 48, this.H);
        ctx.restore();
      }

      // Top Fever & Progress Bar
      const barX = railL + 6;
      const barW = spanW - 12;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.fillRect(barX, 8, barW, 9);
      const feverPct = st.feverTimer > 0 ? (st.feverTimer / 1.85) : Math.min(1, st.feverCharge / 8);
      ctx.fillStyle = st.feverTimer > 0 ? '#facc15' : '#38bdf8';
      ctx.fillRect(barX, 8, barW * feverPct, 9);

      ctx.font = '800 10.5px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = st.feverTimer > 0 ? '#facc15' : '#cbd5e1';
      ctx.fillText(st.feverTimer > 0 ? `🔥 极意火刃 ${st.feverTimer.toFixed(1)}s（无视红刺！）` : `⚡ 连斩蓄力 ${Math.floor(st.feverCharge)}/8`, barX, 26);

      ctx.textAlign = 'right';
      ctx.fillStyle = nextHz.active && st.feverTimer <= 0 ? '#ff2a85' : '#4ade80';
      ctx.fillText(nextHz.active && st.feverTimer <= 0 ? '⚠ 红刺封路·松手急停' : '▼ 中轴安全·按住狂斩', barX + barW, 26);

      // Strings & Sliding Red High-Voltage Hazards
      for (const s of lvl.strings) {
        const y = s.yBase - st.cameraY;
        if (y < 36 || y > this.H + 26) continue;

        if (!s.cut) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.thickness;
          ctx.beginPath();
          ctx.moveTo(railL + 2, y);
          if (Math.abs(s.bend) > 0.2) ctx.quadraticCurveTo(centerX, y + s.bend * 1.5, railR - 2, y);
          else ctx.lineTo(railR - 2, y);
          ctx.stroke();

          if (s.special === 'forge') {
            this.drawBadge(ctx, centerX, y, '⚡+2', '#422006', '#facc15');
          } else if (s.special === 'frost') {
            this.drawBadge(ctx, centerX, y, '❄️', '#082f49', '#38bdf8');
          }

          const hz = getSmashHazardState(s, st.animTime);
          for (const box of hz.boxes) {
            const bx0 = railL + box.x0 * spanW;
            const bw = Math.max(10, (box.x1 - box.x0) * spanW);
            ctx.fillStyle = hz.active ? 'rgba(255, 24, 96, 0.95)' : 'rgba(225, 29, 72, 0.78)';
            ctx.strokeStyle = hz.active ? '#ffffff' : '#fda4af';
            ctx.lineWidth = hz.active ? 2 : 1.3;
            ctx.fillRect(bx0, y - 6.5, bw, 13);
            ctx.strokeRect(bx0, y - 6.5, bw, 13);

            // High-voltage hazard stripes
            ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
            for (let sx0 = bx0 + 6; sx0 < bx0 + bw - 6; sx0 += 12) {
              ctx.fillRect(sx0, y - 5, 4, 10);
            }
          }
        } else {
          this.drawCutCoils(ctx, railL, railR, y, s.color, s.cutAnim, s.thickness);
        }
      }

      // Blade & Trails
      for (const tr of st.bladeTrail) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, tr.life * 0.34);
        ctx.translate(tr.x, tr.y - st.cameraY);
        ctx.rotate(tr.angle);
        ctx.scale(tr.scale, tr.scale);
        this.drawWeaponShape(ctx, { ...spec, blade: tr.color, rim: tr.color }, st.animTime);
        ctx.restore();
      }

      if (!st.ended || st.won) {
        ctx.save();
        ctx.translate(centerX, st.by - st.cameraY);
        ctx.rotate(st.angle);
        const sc = spec.scale * (st.feverTimer > 0 ? 1.22 : 1);
        ctx.scale(sc, sc);
        this.drawWeaponShape(ctx, st.feverTimer > 0 ? { ...spec, rim: '#facc15', glow: 'rgba(250,204,21,0.95)' } : spec, st.animTime);
        ctx.restore();
      }
    }

    // --- RENDER MODE 2: 🥷 双墙空翻 ---
    renderFlipMode(ctx, st, lvl) {
      const railL = 18;
      const railR = this.W - 18;
      const spanW = railR - railL;
      const spec = getSharpnessSpec(st.sharpness);

      // Cyan Anchor Wall Rails
      ctx.fillStyle = 'rgba(14, 116, 144, 0.26)';
      ctx.fillRect(4, 10, railL - 2, this.H - 20);
      ctx.fillRect(railR - 2, 10, railL - 2, this.H - 20);

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(railL, 10); ctx.lineTo(railL, this.H - 10);
      ctx.moveTo(railR, 10); ctx.lineTo(railR, this.H - 10);
      ctx.stroke();

      // Pink Laser Wall Spike Strips
      for (const ws of lvl.wallSpikes) {
        const y1 = ws.y1 - st.cameraY;
        const y2 = ws.y2 - st.cameraY;
        if (y2 < -20 || y1 > this.H + 20) continue;
        ctx.save();
        ctx.fillStyle = '#ff2a85';
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 12;
        const wallX = ws.side === -1 ? railL : railR;
        const dir = ws.side === -1 ? 1 : -1;
        ctx.fillRect(ws.side === -1 ? 4 : railR - 2, y1, 16, y2 - y1);
        ctx.beginPath();
        for (let py = y1; py < y2 - 4; py += 11) {
          ctx.moveTo(wallX, py);
          ctx.lineTo(wallX + dir * 13, py + 5.5);
          ctx.lineTo(wallX, py + 11);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Suspended Chord Ribbons
      for (const s of lvl.strings) {
        const y1 = s.y1 - st.cameraY;
        const y2 = s.y2 - st.cameraY;
        if (Math.max(y1, y2) < -20 || Math.min(y1, y2) > this.H + 20) continue;
        if (!s.cut) {
          ctx.save();
          ctx.strokeStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = 8;
          ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(s.x1, y1);
          ctx.lineTo(s.x2, y2);
          ctx.stroke();
          // Anchor nodes
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(s.x1, y1, 3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(s.x2, y2, 3, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          const mx = (s.x1 + s.x2) * 0.5;
          const my = (y1 + y2) * 0.5;
          const gap = s.cutAnim * 48;
          ctx.globalAlpha = Math.max(0, 1 - s.cutAnim * 0.85);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(s.x1, y1); ctx.lineTo(mx - gap, my + gap * 0.4);
          ctx.moveTo(s.x2, y2); ctx.lineTo(mx + gap, my + gap * 0.4);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Orbs
      for (const orb of lvl.orbs) {
        if (orb.taken) continue;
        const oy = orb.y - st.cameraY;
        if (oy < -20 || oy > this.H + 20) continue;
        this.drawBadge(ctx, orb.x, oy, orb.kind === 'forge' ? '⚡' : '💎', '#1e1b4b', orb.kind === 'forge' ? '#facc15' : '#38bdf8');
      }

      // Mid-air Pink Laser Saws
      for (const ms of lvl.midSpikes) {
        const my = ms.y - st.cameraY;
        if (my < -25 || my > this.H + 25) continue;
        const mx = ms.baseX + Math.sin(st.animTime * ms.speed + ms.phase) * ms.amp;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(st.animTime * 6);
        ctx.fillStyle = '#ff2a85';
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        const teeth = 8;
        for (let i = 0; i < teeth * 2; i++) {
          const a = (i / (teeth * 2)) * Math.PI * 2;
          const r = i % 2 === 0 ? ms.r : ms.r * 0.52;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Bottom Finish Multiplier Target Pillar
      const fy = lvl.finishY - st.cameraY;
      if (fy < this.H + 50) {
        const cx = this.W * 0.5;
        ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
        ctx.fillRect(railL, fy, spanW, 28);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(cx - 96, fy, 192, 28);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx - 42, fy - 4, 84, 32);

        ctx.font = '900 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0f172a';
        ctx.fillText('★×3 黄金靶心', cx, fy + 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('×2', cx - 68, fy + 14);
        ctx.fillText('×2', cx + 68, fy + 14);
      }

      // Launch trajectory hint arrow when stuck on wall
      if (st.stuckSide !== 0 && !st.ended) {
        const by = st.by - st.cameraY;
        const dir = -st.stuckSide;
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(st.bx, by);
        ctx.quadraticCurveTo(st.bx + dir * 75, by - 78, st.bx + dir * 150, by - 22);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Blade & Trails
      for (const tr of st.bladeTrail) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, tr.life * 0.32);
        ctx.translate(tr.x, tr.y - st.cameraY);
        ctx.rotate(tr.angle);
        ctx.scale(tr.scale, tr.scale);
        this.drawWeaponShape(ctx, { ...spec, blade: tr.color, rim: tr.color }, st.animTime);
        ctx.restore();
      }
      if (!st.ended || st.won) {
        ctx.save();
        ctx.translate(st.bx, st.by - st.cameraY);
        ctx.rotate(st.angle);
        ctx.scale(spec.scale, spec.scale);
        this.drawWeaponShape(ctx, spec, st.animTime);
        ctx.restore();
      }
    }

    // --- RENDER MODE 3: 🎱 几何弹珠 ---
    renderRicochetMode(ctx, st, lvl) {
      const railL = 18;
      const railR = this.W - 18;
      const topCeil = 42;
      const lx = this.W * 0.5;
      const ly = 72;
      const spec = getSharpnessSpec(st.sharpness);

      // Pinball Chamber Frame
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(railL, this.H - 12);
      ctx.lineTo(railL, topCeil);
      ctx.lineTo(railR, topCeil);
      ctx.lineTo(railR, this.H - 12);
      ctx.stroke();

      // Top status readout
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(`🗡️ 剩余飞刀 ${Math.max(0, lvl.maxThrows - st.throwsUsed)}/${lvl.maxThrows}（≤${lvl.parThrows}刀三星）`, railL + 4, 22);
      ctx.textAlign = 'right';
      ctx.fillStyle = spec.rim;
      ctx.fillText(`Lv.${st.sharpness} ${spec.name}`, railR - 4, 22);

      // Aiming Laser + 1st Wall Reflection Preview (when ready to fire)
      if ((!st.projectiles || st.projectiles.length === 0) && !st.ended) {
        const dx = Math.cos(st.aimAngle);
        const dy = Math.sin(st.aimAngle);
        let hitT = 320;
        let hitSide = 0;
        if (dx < -0.001) {
          const tL = (railL + 14 - lx) / dx;
          if (tL > 0 && tL < hitT) { hitT = tL; hitSide = -1; }
        } else if (dx > 0.001) {
          const tR = (railR - 14 - lx) / dx;
          if (tR > 0 && tR < hitT) { hitT = tR; hitSide = 1; }
        }
        const hx = lx + dx * hitT;
        const hy = ly + dy * hitT;

        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(hx, hy);
        if (hitSide !== 0) {
          ctx.lineTo(hx - dx * 95, hy + dy * 95);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Launcher preview blade
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(st.aimAngle - Math.PI * 0.5);
        ctx.scale(spec.scale * 0.85, spec.scale * 0.85);
        this.drawWeaponShape(ctx, spec, st.animTime);
        ctx.restore();
      }

      // Chords
      for (const ch of lvl.chords) {
        if (!ch.cut) {
          ctx.save();
          ctx.strokeStyle = ch.color;
          ctx.shadowColor = ch.color;
          ctx.shadowBlur = 8;
          ctx.lineWidth = ch.hp >= 2 ? 6.2 : 4.0;
          ctx.beginPath();
          ctx.moveTo(ch.x1, ch.y1);
          ctx.lineTo(ch.x2, ch.y2);
          ctx.stroke();
          if (ch.hp >= 2) {
            this.drawBadge(ctx, (ch.x1 + ch.x2) * 0.5, (ch.y1 + ch.y2) * 0.5, '盾2', '#451a03', '#f59e0b');
          }
          ctx.restore();
        } else if (ch.cutAnim < 1) {
          ctx.globalAlpha = Math.max(0, 1 - ch.cutAnim);
          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ch.x1, ch.y1);
          ctx.lineTo(ch.x1 + 14, ch.y1 + ch.cutAnim * 24);
          ctx.moveTo(ch.x2, ch.y2);
          ctx.lineTo(ch.x2 - 14, ch.y2 + ch.cutAnim * 24);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Pinball Bumpers
      for (const b of lvl.bumpers) {
        ctx.save();
        ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#2e1065';
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc';
        ctx.font = '900 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.hp), b.x, b.y + 0.5);
        ctx.restore();
      }

      // Powerups (Forge & Split)
      for (const pw of lvl.powerups) {
        if (pw.taken) continue;
        this.drawBadge(
          ctx,
          pw.x,
          pw.y,
          pw.kind === 'split' ? '💠×3' : '⚡+4',
          pw.kind === 'split' ? '#4a044e' : '#422006',
          pw.kind === 'split' ? '#e879f9' : '#facc15'
        );
      }

      // Red Singularities (Lethal blade-eaters!)
      for (const sg of lvl.singularities) {
        const pulse = 1 + Math.sin(st.animTime * 5 + sg.phase) * 0.14;
        ctx.save();
        ctx.fillStyle = '#090206';
        ctx.strokeStyle = '#ff2a85';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(sg.x, sg.y, sg.r * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ff2a85';
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('☠', sg.x, sg.y + 0.5);
        ctx.restore();
      }

      // Trails & Active Flying Blades
      for (const tr of st.bladeTrail) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, tr.life * 0.3);
        ctx.translate(tr.x, tr.y);
        ctx.rotate(tr.angle);
        ctx.scale(tr.scale, tr.scale);
        this.drawWeaponShape(ctx, { ...spec, blade: tr.color, rim: tr.color }, st.animTime);
        ctx.restore();
      }
      for (const p of st.projectiles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const sc = spec.scale * (p.isClone ? 0.80 : 0.92);
        ctx.scale(sc, sc);
        this.drawWeaponShape(ctx, p.isClone ? { ...spec, rim: '#e879f9' } : spec, st.animTime);
        ctx.restore();
      }

      // In-flight Turbo / Recall HUD pill
      if (st.projectiles && st.projectiles.length > 0 && !st.ended) {
        ctx.save();
        ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.fillRect(this.W - 102, this.H - 42, 88, 28);
        ctx.strokeRect(this.W - 102, this.H - 42, 88, 28);
        ctx.fillStyle = '#bae6fd';
        ctx.font = '800 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⏹ 提前收刀', this.W - 58, this.H - 28);
        ctx.restore();
      }
    }

    drawBadge(ctx, cx, cy, label, bg, border) {
      ctx.save();
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = border;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy + 0.5);
      ctx.restore();
    }

    // =========================================================================
    // 20-WEAPON CODEX & CLICK-TO-EQUIP SELECTOR
    // =========================================================================
    syncCodexSelection() {
      if (!this.codexEl) return;
      const autoBtn = this.codexEl.querySelector('#bgc-codex-auto');
      if (autoBtn) autoBtn.classList.toggle('selected', this.equippedWeaponLv === 0);
      this.codexEl.querySelectorAll('.bgc-weapon-item').forEach((card) => {
        const lv = Number(card.getAttribute('data-lv')) || 0;
        card.classList.toggle('selected', lv === this.equippedWeaponLv);
      });
    }

    ensureCodexDom() {
      if (this.codexEl) return this.codexEl;
      const stageWrap = document.getElementById('stage-wrap') || document.body;
      const wrap = document.createElement('div');
      wrap.id = 'bgc-blade-codex-overlay';
      wrap.className = 'bgc-overlay';
      wrap.innerHTML = `
        <div class="bgc-codex-card" role="dialog" aria-modal="true">
          <div class="bgc-codex-head">
            <div>
              <div class="bgc-codex-title">🗡️ 20 阶神兵图鉴 · 点击直接佩带试玩</div>
              <div class="bgc-codex-sub">轻刃空翻敏捷 · 重兵斩幅宽广 · 三种玩法通用</div>
            </div>
            <button class="bgc-close-btn" id="bgc-codex-close" type="button" aria-label="关闭">✕</button>
          </div>
          <div class="bgc-codex-toolbar">
            <button class="bgc-codex-auto-btn" id="bgc-codex-auto" type="button">🔄 默认模式：从 Lv.1 随连斩自动升阶进化</button>
          </div>
          <div class="bgc-codex-grid" id="bgc-codex-grid"></div>
        </div>
      `;
      stageWrap.appendChild(wrap);
      wrap.addEventListener('click', (e) => {
        if (e.target === wrap) this.closeWeaponCodex();
      });
      wrap.querySelector('#bgc-codex-close').addEventListener('click', () => this.closeWeaponCodex());
      wrap.querySelector('#bgc-codex-auto').addEventListener('click', () => {
        this.setEquippedWeapon(0);
        this.closeWeaponCodex();
      });

      const grid = wrap.querySelector('#bgc-codex-grid');
      const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
      for (let lv = 1; lv <= MAX_LEVEL; lv++) {
        const spec = getSharpnessSpec(lv);
        const weightLabel = spec.weight <= 0.90 ? '轻盈极速' : (spec.weight >= 1.06 ? '重刃宽幅' : '均衡灵动');
        const card = document.createElement('div');
        card.className = 'bgc-weapon-item';
        card.setAttribute('data-lv', String(lv));
        card.style.borderColor = spec.rim;
        card.innerHTML = `
          <div class="bgc-weapon-top">
            <span class="bgc-weapon-lv" style="color:${spec.rim}">Lv.${lv}</span>
            <span class="bgc-weapon-atk">${weightLabel}</span>
          </div>
          <canvas class="bgc-weapon-canvas" width="${Math.round(108 * dpr)}" height="${Math.round(92 * dpr)}"></canvas>
          <div class="bgc-weapon-name">${spec.name}</div>
          <div class="bgc-weapon-spec">斩幅 ${spec.reach} · 惯量 ${spec.weight.toFixed(2)}</div>
        `;
        card.addEventListener('click', () => {
          this.setEquippedWeapon(lv);
          this.closeWeaponCodex();
        });
        grid.appendChild(card);

        const c = card.querySelector('canvas');
        const cctx = c && c.getContext && c.getContext('2d');
        if (cctx) {
          cctx.save();
          cctx.scale(dpr, dpr);
          cctx.translate(54, 42);
          cctx.rotate(-0.24);
          cctx.scale(0.84, 0.84);
          this.drawWeaponShape(cctx, spec, 0.9);
          cctx.restore();
        }
      }

      this.codexEl = wrap;
      this.syncCodexSelection();
      return this.codexEl;
    }

    openWeaponCodex() {
      const el = this.ensureCodexDom();
      this.syncCodexSelection();
      el.classList.add('open');
    }

    closeWeaponCodex() {
      if (this.codexEl) this.codexEl.classList.remove('open');
    }
  }

  const slicer = new BladeStringSlicerGame();
  if (typeof window !== 'undefined') {
    window.BladeStringSlicer = slicer;
  }

  if (typeof window !== 'undefined' && window.BlueGameCollection) {
    window.BlueGameCollection.registerGame({
      id: 'blade',
      shortName: '飞刀',
      name: '飞刀斩弦',
      icon: '🗡️',
      tag: '三玩法合一',
      desc: '狂斩破层 / 双墙空翻 / 几何弹珠 · 局内随时一键切换试玩',
      accent: '#ec4899',
      darkTheme: true,
      bgmTracks: BLADE_BGM_TRACKS,
      getChapterName: (ch) => getBladeChapterName(ch),
      getLevelMeta: (levelId) => getBladeLevelMeta(levelId),
      headerActions: [
        {
          id: 'blade-codex',
          label: '选刀',
          icon: '🗡️',
          onClick: () => slicer.openWeaponCodex()
        }
      ],
      launch: (levelIndex) => slicer.open(levelIndex)
    });
    if (typeof window.BlueGameCollection.syncOuterTheme === 'function') {
      window.BlueGameCollection.syncOuterTheme(window.BlueGameCollection.getActiveTab());
    }
  }
})();
