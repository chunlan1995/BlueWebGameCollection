/* BlueWebGameCollection — Game #2: 飞刀斩弦 (Blade String Slicer)
 * - Smart Tap-to-Align: Tapping pulls the blade edge toward the ropes (angle -> 0) regardless of CW/CCW spin, while driving downward!
 * - 20 100% Unique Weapon Silhouettes (Lv.1..Lv.20): ONLY Lv.1 is a Dagger; zero axes/hammers; every weapon has a glowing outer cutting-edge rim
 * - 1:1 Level-to-Layers (Lv.N = N layers per strike) + Calm Spin Cap (MAX_SPIN_VEL = 4.2 rad/s)
 * - Aerial Power-Up Items: 🔨 铁砧+2, ⚡ 剑气猛冲, 💥 破盾波, ⏱️ 稳刃+1跳
 */
(function () {
  const MAX_LEVEL = 20;
  const MAX_SPIN_VEL = 4.2;

  const BAND_PALETTE = [
    '#f8fafc', '#4ade80', '#3b82f6', '#22d3ee', '#f472b6',
    '#facc15', '#fb923c', '#f87171', '#a855f7', '#34d399'
  ];

  // 20 Completely Unique Silhouettes (no repeated shapes, no axes/hammers, only Lv.1 is dagger)
  const WEAPON_TIERS = [
    { level: 1,  shape: 'dagger',     reach: 32, name: '霜影短匕',   blade: '#cbd5e1', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(56,189,248,0.65)',  hilt: '#64748b' },
    { level: 2,  shape: 'cleaver',    reach: 34, name: '断骨菜刀',   blade: '#94a3b8', edge: '#fef08a', rim: '#facc15', glow: 'rgba(250,204,21,0.75)',  hilt: '#92400e' },
    { level: 3,  shape: 'scimitar',   reach: 38, name: '月牙弯刀',   blade: '#fde68a', edge: '#ffffff', rim: '#f59e0b', glow: 'rgba(245,158,11,0.78)',  hilt: '#b45309' },
    { level: 4,  shape: 'shears',     reach: 36, name: '剪铁巨剪',   blade: '#cbd5e1', edge: '#ffffff', rim: '#f97316', glow: 'rgba(249,115,22,0.78)',  hilt: '#c2410c' },
    { level: 5,  shape: 'buzzsaw',    reach: 35, name: '疾风圆锯',   blade: '#94a3b8', edge: '#fef08a', rim: '#fb923c', glow: 'rgba(251,146,60,0.82)',  hilt: '#7c2d12' },
    { level: 6,  shape: 'guandao',    reach: 42, name: '青龙偃月',   blade: '#34d399', edge: '#ecfdf5', rim: '#10b981', glow: 'rgba(16,185,129,0.84)',  hilt: '#065f46' },
    { level: 7,  shape: 'scythe',     reach: 40, name: '星陨死神镰', blade: '#ec4899', edge: '#ffffff', rim: '#f472b6', glow: 'rgba(236,72,153,0.86)',  hilt: '#581c87' },
    { level: 8,  shape: 'shuriken',   reach: 34, name: '疾风十字镖', blade: '#38bdf8', edge: '#ffffff', rim: '#0ea5e9', glow: 'rgba(56,189,248,0.86)',  hilt: '#0369a1' },
    { level: 9,  shape: 'trident',    reach: 43, name: '雷霆三叉戟', blade: '#60a5fa', edge: '#ffffff', rim: '#3b82f6', glow: 'rgba(96,165,250,0.88)',  hilt: '#1e40af' },
    { level: 10, shape: 'sawblade',   reach: 42, name: '虎齿锯刀',   blade: '#fb923c', edge: '#fef08a', rim: '#ef4444', glow: 'rgba(239,68,68,0.88)',   hilt: '#7f1d1d' },
    { level: 11, shape: 'chainsaw',   reach: 46, name: '紫极电锯刃', blade: '#a855f7', edge: '#ffffff', rim: '#e879f9', glow: 'rgba(168,85,247,0.92)',  hilt: '#312e81' },
    { level: 12, shape: 'icicle',     reach: 46, name: '寒冰晶锥枪', blade: '#67e8f9', edge: '#ffffff', rim: '#22d3ee', glow: 'rgba(34,211,238,0.92)',  hilt: '#0e7490' },
    { level: 13, shape: 'twinblade',  reach: 44, name: '烈阳双刃叉', blade: '#f59e0b', edge: '#ffffff', rim: '#fde047', glow: 'rgba(250,204,21,0.92)',  hilt: '#9a3412' },
    { level: 14, shape: 'warfan',     reach: 38, name: '绯红钢刃扇', blade: '#f43f5e', edge: '#ffffff', rim: '#fda4af', glow: 'rgba(244,63,94,0.92)',   hilt: '#881337' },
    { level: 15, shape: 'odachi',     reach: 50, name: '赤龙斩马刀', blade: '#ef4444', edge: '#ffffff', rim: '#fbbf24', glow: 'rgba(239,68,68,0.94)',   hilt: '#7f1d1d' },
    { level: 16, shape: 'lightsaber', reach: 48, name: '星河光束剑', blade: '#22d3ee', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(34,211,238,0.96)',  hilt: '#334155' },
    { level: 17, shape: 'drill',      reach: 47, name: '裂空螺旋钻', blade: '#2dd4bf', edge: '#ffffff', rim: '#5eead4', glow: 'rgba(45,212,191,0.95)',  hilt: '#115e59' },
    { level: 18, shape: 'whipblade',  reach: 49, name: '天罚雷电刃', blade: '#818cf8', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(129,140,248,0.96)', hilt: '#312e81' },
    { level: 19, shape: 'chakram',    reach: 42, name: '虚空弦月轮', blade: '#e879f9', edge: '#ffffff', rim: '#f0abfc', glow: 'rgba(232,121,249,0.96)', hilt: '#4a044e' },
    { level: 20, shape: 'genesis',    reach: 52, name: '创世神兵·终焉', blade: '#facc15', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(250,204,21,0.98)', hilt: '#b45309' }
  ];

  const AIR_ITEM_TYPES = [
    { type: 'anvil',   icon: '🔨', label: '铁砧+2',   color: '#fbbf24', bg: 'rgba(180,83,9,0.88)' },
    { type: 'aura',    icon: '⚡', label: '剑气猛冲', color: '#38bdf8', bg: 'rgba(3,105,161,0.88)' },
    { type: 'breaker', icon: '💥', label: '破盾波',   color: '#f472b6', bg: 'rgba(157,23,77,0.88)' },
    { type: 'steady',  icon: '⏱️', label: '稳刃+1跳', color: '#4ade80', bg: 'rgba(21,128,61,0.88)' }
  ];

  function getPlateStyle(level) {
    if (level >= 16) return { fill: '#4a044e', accent: '#facc15', border: '#f472b6' };
    if (level >= 12) return { fill: '#0f172a', accent: '#38bdf8', border: '#22d3ee' };
    if (level >= 8)  return { fill: '#581c87', accent: '#e9d5ff', border: '#c084fc' };
    if (level >= 5)  return { fill: '#991b1b', accent: '#fecaca', border: '#f87171' };
    if (level >= 3)  return { fill: '#92400e', accent: '#fde68a', border: '#fbbf24' };
    return { fill: '#475569', accent: '#e2e8f0', border: '#cbd5e1' };
  }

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
    const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(sharpness || 1)));
    const base = WEAPON_TIERS[lv - 1];
    return {
      ...base,
      level: lv,
      attackLayers: lv,
      scale: Math.min(1.34, 0.92 + (lv - 1) * 0.022),
      gravity: 740 + (lv - 1) * 14
    };
  }

  // 4 Original Heavy Cyberpunk / Darksynth BGM Tracks for Blade String Slicer
  const BLADE_BGM_TRACKS = [
    {
      id: 0,
      name: '夜之城·霓虹刃',
      badge: '1',
      intervalMs: 129, // ~116 BPM 16th-note Dark Synthwave / Outrun (F# Phrygian)
      waveMain: 'sawtooth',
      waveSub: 'square',
      subMult: 0.5,
      detune: 11,
      cutoff: 2400,
      leadQ: 5.5,
      bassCutoff: 780,
      bassQ: 6.0,
      noteLen: 0.24,
      drums: 'cyber-four',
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
      chords: [
        [185.00, 220.00, 277.18],
        [196.00, 246.94, 293.66]
      ],
      bass: [
        92.50, 92.50, 185.00, 92.50, 92.50, 92.50, 185.00, 92.50,
        98.00, 98.00, 196.00, 98.00, 82.41, 82.41, 164.81, 82.41
      ]
    },
    {
      id: 1,
      name: '义体过载·2077',
      badge: '2',
      intervalMs: 119, // ~126 BPM Industrial Midtempo Bass (D Phrygian)
      waveMain: 'sawtooth',
      waveSub: 'sawtooth',
      subMult: 0.5,
      detune: 14,
      cutoff: 2700,
      leadQ: 6.5,
      bassCutoff: 920,
      bassQ: 7.2,
      noteLen: 0.19,
      drums: 'cyber-industrial',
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
      chords: [
        [146.83, 174.61, 220.00],
        [155.56, 196.00, 233.08]
      ],
      bass: [
        73.42, 0, 73.42, 146.83, 73.42, 73.42, 77.78, 0,
        73.42, 0, 73.42, 146.83, 116.54, 0, 110.00, 73.42
      ]
    },
    {
      id: 2,
      name: '零号协议·骇客',
      badge: '3',
      intervalMs: 114, // ~132 BPM Dark Electro / Hacker Synth (E Minor)
      waveMain: 'square',
      waveSub: 'sawtooth',
      subMult: 2,
      detune: 9,
      cutoff: 2900,
      leadQ: 5.0,
      bassCutoff: 840,
      bassQ: 5.8,
      noteLen: 0.17,
      drums: 'cyber-four',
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
      chords: [
        [164.81, 196.00, 246.94],
        [130.81, 164.81, 196.00]
      ],
      bass: [
        82.41, 82.41, 164.81, 82.41, 82.41, 82.41, 164.81, 82.41,
        65.41, 65.41, 130.81, 65.41, 73.42, 73.42, 146.83, 73.42
      ]
    },
    {
      id: 3,
      name: '赛博武士·终焉',
      badge: '4',
      intervalMs: 108, // ~138 BPM High-Octane Darksynth Boss (C Minor)
      waveMain: 'sawtooth',
      waveSub: 'square',
      subMult: 2,
      detune: 12,
      cutoff: 3200,
      leadQ: 6.2,
      bassCutoff: 960,
      bassQ: 6.5,
      noteLen: 0.16,
      drums: 'cyber-double',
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
      chords: [
        [130.81, 155.56, 196.00],
        [103.83, 130.81, 155.56]
      ],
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
      osc.frequency.setValueAtTime(300, now);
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
      bg.gain.setValueAtTime(0.15, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      boing.connect(bg); bg.connect(ctx.destination);
      boing.start(now); boing.stop(now + 0.15);

      const baseF = 400 * Math.pow(1.06, Math.min(19, newLevel - 1));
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
    playItemPickup() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 783.99, 1174.66].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.045);
        g.gain.setValueAtTime(0.13, now + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.2);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.045); osc.stop(now + i * 0.045 + 0.22);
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

  const BLADE_STAGE_ADJS = [
    '初刃', '斜弦', '破风', '重盾', '淬锋', '千钧', '疾电', '裂空',
    '星陨', '无双', '赤龙', '紫极', '玄冰', '雷霆', '虚空', '终焉'
  ];
  const BLADE_STAGE_NOUNS = [
    '试炼', '斩阵', '剑狱', '断弦', '连斩', '锋芒', '破局', '绝壁',
    '刃舞', '神锋', '千弦', '极境'
  ];
  const BLADE_CHAPTER_REALMS = [
    '初锋试弦', '斜刃破风', '重盾博弈', '淬火成锋', '疾影连斩',
    '雷霆断弦', '星陨刀阵', '紫极神兵', '裂空剑狱', '创世终焉'
  ];

  function getBladeChapterName(ch) {
    if (!ch) return '第 1 章 · 初锋试弦';
    const id = Math.max(1, Number(ch.id) || 1);
    const realm = BLADE_CHAPTER_REALMS[(id - 1) % BLADE_CHAPTER_REALMS.length];
    const cycle = Math.floor((id - 1) / BLADE_CHAPTER_REALMS.length);
    const suffix = cycle === 0 ? '' : `·${cycle + 1}阶`;
    return `第 ${id} 章 · ${realm}${suffix}`;
  }

  function getBladeLevelMeta(levelId) {
    const id = Math.max(1, Number(levelId) || 1);
    const totalStrings = Math.min(72, Math.round(18 + Math.min(38, Math.floor(Math.sqrt(id) * 3.4)) + (id % 4)));
    let maxReqSharpness = 3;
    if (id >= 71) maxReqSharpness = 20;
    else if (id >= 45) maxReqSharpness = 16;
    else if (id >= 25) maxReqSharpness = 12;
    else if (id >= 12) maxReqSharpness = 9;
    else if (id >= 5) maxReqSharpness = 6;
    else if (id >= 2) maxReqSharpness = 4;

    const tierSpec = getSharpnessSpec(maxReqSharpness);
    const adj = BLADE_STAGE_ADJS[(id * 3 + maxReqSharpness) % BLADE_STAGE_ADJS.length];
    const noun = BLADE_STAGE_NOUNS[(id * 5 + Math.floor(id / 7)) % BLADE_STAGE_NOUNS.length];
    const title = id === 1 ? '霜影初试' : `${adj}${noun}`;
    const subtitle = `${totalStrings}层 · 绳Lv.${maxReqSharpness} · ${tierSpec.name}`;

    return {
      title,
      subtitle,
      totalStrings,
      maxReqSharpness,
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
        if (locked) {
          bg.addColorStop(0, '#1e2436');
          bg.addColorStop(1, '#141826');
        } else {
          bg.addColorStop(0, '#1c1836');
          bg.addColorStop(1, '#0b0d1a');
        }
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.clip();

        // Neon tilted strings at bottom of thumb
        for (let i = 0; i < 3; i++) {
          const sy = y + h - 6 - i * 5.5;
          const tilt = (id % 2 === 0 ? 1 : -1) * 3.5;
          ctx.beginPath();
          ctx.moveTo(x + 3, sy - tilt);
          ctx.lineTo(x + w - 3, sy + tilt);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = locked ? 'rgba(148,163,184,0.28)' : BAND_PALETTE[(id + i * 2) % BAND_PALETTE.length];
          ctx.stroke();
        }

        // Mini signature weapon silhouette
        ctx.save();
        ctx.translate(x + w * 0.5, y + h * 0.42);
        ctx.rotate(-0.32);
        ctx.scale(0.46, 0.46);
        if (locked) ctx.globalAlpha = 0.35;
        slicer.drawWeaponShape(ctx, tierSpec, 0.4);
        ctx.restore();

        // Tier pill in top-left
        ctx.fillStyle = locked ? 'rgba(71,85,105,0.75)' : 'rgba(15,23,42,0.82)';
        ctx.fillRect(x + 2, y + 2, 26, 12);
        ctx.fillStyle = locked ? '#94a3b8' : tierSpec.rim;
        ctx.font = 'bold 8.5px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Lv${maxReqSharpness}`, x + 4, y + 8.5);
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

  function generateBladeLevel(levelId, baseLvl) {
    const rng = mulberry32(levelId * 2654435761 + 424242);
    const tierProg = Math.min(1, (levelId - 1) / 80);
    const totalStrings = Math.min(72, Math.round(18 + Math.min(38, Math.floor(Math.sqrt(levelId) * 3.4)) + (levelId % 4)));

    let maxReqSharpness = 3;
    if (levelId >= 71) maxReqSharpness = 20;
    else if (levelId >= 45) maxReqSharpness = 16;
    else if (levelId >= 25) maxReqSharpness = 12;
    else if (levelId >= 12) maxReqSharpness = 9;
    else if (levelId >= 5) maxReqSharpness = 6;
    else if (levelId >= 2) maxReqSharpness = 4;

    const paletteOffset = (levelId - 1) % BAND_PALETTE.length;
    const strings = [];

    let currentTilt = (levelId % 2 === 0 ? 1 : -1) * 7;
    let tiltHold = 3 + Math.floor(rng() * 3);

    const plateChance = 0.20 + tierProg * 0.14;
    let lastPlateIdx = -3;
    let plateCount = 0;

    for (let i = 0; i < totalStrings; i++) {
      const progress = i / Math.max(1, totalStrings - 1);
      const reqSharpness = Math.min(MAX_LEVEL, Math.min(maxReqSharpness, 1 + Math.floor(progress * maxReqSharpness)));
      const colorIdx = (paletteOffset + Math.floor(progress * Math.min(BAND_PALETTE.length, 4 + Math.ceil(maxReqSharpness * 0.4)))) % BAND_PALETTE.length;
      const isBandStart = (i === 0) || (reqSharpness > strings[i - 1].reqSharpness);

      if (i > 0) {
        tiltHold--;
        if (tiltHold <= 0) {
          const maxTiltPx = 10 + tierProg * 10;
          const flip = rng() < 0.7 ? -Math.sign(currentTilt || 1) : (rng() < 0.5 ? 1 : -1);
          currentTilt = flip * (6 + rng() * maxTiltPx);
          tiltHold = 3 + Math.floor(rng() * 3);
        }
      }

      const guards = [];
      const minPlateGap = levelId >= 15 ? 2 : 3;
      const canPlacePlate = i >= 2 && i < totalStrings - 2 && (i - lastPlateIdx >= minPlateGap);
      if (canPlacePlate && (rng() < plateChance || (plateCount < 2 && i === Math.floor(totalStrings * 0.45)))) {
        lastPlateIdx = i;
        plateCount++;
        const extraLv = (i > totalStrings * 0.45 && rng() < 0.42) ? 2 : 1;
        const plateLevel = Math.min(MAX_LEVEL, reqSharpness + extraLv);
        const baseSpeed = 0.20 + rng() * 0.12 + tierProg * 0.10;
        const dualPlate = levelId >= 12 && rng() < 0.22;
        if (dualPlate) {
          const hw = 0.082 + Math.min(0.012, Math.floor(plateLevel / 6) * 0.004);
          guards.push({
            level: plateLevel,
            u: 0.22,
            dir: 1,
            speed: baseSpeed * 0.85,
            halfW: hw,
            broken: false
          });
          guards.push({
            level: plateLevel,
            u: 0.78,
            dir: -1,
            speed: baseSpeed * 0.85,
            halfW: hw,
            broken: false
          });
        } else {
          guards.push({
            level: plateLevel,
            u: 0.22 + rng() * 0.56,
            dir: rng() < 0.5 ? 1 : -1,
            speed: baseSpeed,
            halfW: 0.105 + Math.min(0.02, Math.floor(plateLevel / 5) * 0.005),
            broken: false
          });
        }
      }

      // Assign functional string types progressively across levels
      let specialType = 'normal';
      let hp = 1;
      let strColor = BAND_PALETTE[colorIdx];
      if (i >= 2 && i < totalStrings - 1 && guards.length === 0) {
        const roll = rng();
        if (levelId >= 2 && roll < 0.08) {
          specialType = 'charge';
          strColor = '#22d3ee';
        } else if (levelId >= 4 && roll >= 0.08 && roll < 0.18) {
          specialType = 'lava';
          hp = 2;
          strColor = '#ff4d4d';
        } else if (levelId >= 6 && roll >= 0.18 && roll < 0.23) {
          specialType = 'vortex';
          strColor = '#c084fc';
        }
      }

      // Rope-embedded pickup on ~6% of non-shield normal/charge strings
      let embeddedItem = null;
      if (i >= 3 && i < totalStrings - 2 && guards.length === 0 && specialType !== 'lava' && rng() < 0.06) {
        const itemPool = [AIR_ITEM_TYPES[0], AIR_ITEM_TYPES[1], AIR_ITEM_TYPES[2], AIR_ITEM_TYPES[3]];
        const chosen = itemPool[Math.floor(rng() * itemPool.length)];
        embeddedItem = {
          ...chosen,
          u: 0.24 + rng() * 0.52,
          collected: false
        };
      }

      strings.push({
        idx: i,
        yBase: 292 + i * 23,
        tiltOffset: currentTilt,
        color: strColor,
        specialType,
        hp,
        maxHp: hp,
        embeddedItem,
        reqSharpness,
        thickness: Math.min(9.5, (specialType === 'lava' ? 3.8 : 2.4) + (reqSharpness - 1) * 0.42),
        isBandStart,
        guards,
        cut: false,
        bend: 0,
        bendVel: 0,
        bendU: 0.5,
        cutAnim: 0
      });
    }

    const temperNeeded = Math.max(0, Math.ceil((maxReqSharpness - 1) * 0.72));
    const avgAtk = Math.max(2, Math.round((1 + maxReqSharpness) * 0.58));
    const parBounces = Math.max(10, temperNeeded + Math.ceil(totalStrings / avgAtk) + Math.ceil(plateCount * 0.55) + 4);
    const maxBounces = Math.max(parBounces + 6, Math.ceil(parBounces * 1.65));

    return {
      levelId,
      title: getBladeLevelMeta(levelId).title,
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
          <div class="blade-hud-right">
            <button class="blade-hud-btn bgm-btn" id="blade-btn-bgm" type="button">♪1</button>
            <button class="blade-hud-btn" id="blade-btn-restart" type="button">重来</button>
          </div>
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

      // Isolate Blade overlay & HUD events from underlying Map/Sand canvas and Blade gameplay canvas
      ['touchstart', 'mousedown', 'wheel'].forEach((ev) => {
        el.addEventListener(ev, (e) => e.stopPropagation());
      });
      const hudEl = el.querySelector('.blade-hud');
      if (hudEl) {
        ['touchstart', 'mousedown'].forEach((ev) => {
          hudEl.addEventListener(ev, (e) => e.stopPropagation());
        });
      }
      const resBackdrop = el.querySelector('#blade-result-backdrop');
      if (resBackdrop) {
        ['touchstart', 'mousedown'].forEach((ev) => {
          resBackdrop.addEventListener(ev, (e) => e.stopPropagation());
        });
      }

      el.querySelector('#blade-btn-back').addEventListener('click', (e) => {
        e.stopPropagation();
        this.close(true);
      });
      el.querySelector('#blade-btn-restart').addEventListener('click', (e) => {
        e.stopPropagation();
        this.startLevel(this.levelIndex);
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

      // 1. Downward driving force
      st.vy = Math.max(st.vy + 390, 420);

      // 2. Smart Edge-Down Alignment Torque:
      // Regardless of whether blade is spinning CW or CCW, tapping pulls the cutting edge toward 0 (straight down at ropes)!
      const norm = Math.atan2(Math.sin(st.angle), Math.cos(st.angle)); // [-PI, PI], 0 = edge straight down
      st.angle = norm * 0.68; // crisp partial alignment toward downward edge
      const alignTorque = -Math.sign(norm || 0) * Math.min(3.2, Math.abs(norm) * 2.1);
      st.angVel = clampSpin(st.angVel * 0.35 + alignTorque);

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
        vy: -70,
        angle: -0.9,
        angVel: 2.1,
        sharpness: 1,
        maxSharpness: 1,
        strikePowerLeft: 0,
        inSlicePass: false,
        auraDashActive: false,
        overdrive: 0,
        overdriveTimer: 0,
        shieldSlowTimer: 0,
        bladeTrail: [],
        combo: 0,
        maxCombo: 0,
        bounces: 0,
        bonusBounces: 0,
        cutCount: 0,
        cameraY: 0,
        targetCamY: 0,
        animTime: 0,
        itemSpawnTimer: 1.6,
        airItems: [],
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
      this.spawnAirItem();
      this.syncHud();
    }

    spawnAirItem() {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl || st.airItems.length >= 2) return;
      const firstUncut = lvl.strings.find((s) => !s.cut);
      const refY = firstUncut ? firstUncut.yBase : 285;
      const pool = [AIR_ITEM_TYPES[0], AIR_ITEM_TYPES[0], AIR_ITEM_TYPES[1], AIR_ITEM_TYPES[1], AIR_ITEM_TYPES[2], AIR_ITEM_TYPES[3]];
      const meta = pool[Math.floor(Math.random() * pool.length)];
      st.airItems.push({
        ...meta,
        u: 0.20 + Math.random() * 0.60,
        yOffset: -105 - Math.random() * 75,
        baseY: refY - 110 - Math.random() * 65,
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: 0.11 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        r: 20,
        collected: false
      });
    }

    collectAirItem(item) {
      const st = this.state;
      const lvl = this.levelDef;
      item.collected = true;
      this.audio.playItemPickup();
      st.flash = 0.5;
      st.flashColor = item.color;
      st.shake = 4.5;

      const railL = 18;
      const spanW = Math.max(100, this.W - 36);
      const ix = railL + item.u * spanW;
      const iy = item.baseY - st.cameraY;
      this.spawnSparks(ix, iy, item.color, 18);

      if (item.type === 'anvil') {
        const oldLv = st.sharpness;
        st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 2);
        if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
        const spec = getSharpnessSpec(st.sharpness);
        this.addPopup(`🔨 铁砧神锻！Lv.${oldLv} → Lv.${st.sharpness} ${spec.name}`, '#fde047');
      } else if (item.type === 'aura') {
        st.angle = 0;
        st.angVel = 0;
        st.vy = Math.max(st.vy, 760);
        st.auraDashActive = true;
        st.inSlicePass = true;
        st.strikePowerLeft = getSharpnessSpec(st.sharpness).attackLayers + 2;
        this.addPopup(`⚡ 剑气猛冲！刃口锁定破 ${st.strikePowerLeft} 层！`, '#38bdf8');
      } else if (item.type === 'breaker') {
        let brokenCount = 0;
        for (const s of lvl.strings) {
          if (s.cut) continue;
          for (const g of s.guards) {
            if (!g.broken) {
              g.broken = true;
              brokenCount++;
              this.spawnSparks(railL + g.u * spanW, this.getStringYAtU(s, g.u) - st.cameraY, '#f472b6', 12);
              if (brokenCount >= 2) break;
            }
          }
          if (brokenCount >= 2) break;
        }
        this.addPopup(brokenCount > 0 ? `💥 破盾波！震碎 ${brokenCount} 块阻挡板` : '💥 破盾波！+1 阶锋利', '#f472b6');
        if (brokenCount === 0) st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 1);
      } else if (item.type === 'steady') {
        st.angVel = clampSpin(st.angVel * 0.45);
        st.angle = Math.atan2(Math.sin(st.angle), Math.cos(st.angle)) * 0.35;
        st.bonusBounces += 1;
        this.addPopup('⏱️ 凝时稳刃！减速对准 +1 次弹跳', '#4ade80');
      }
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
      this.state.popups.push({ text, color, y: 132, life: 1 });
    }

    addOverdrive(delta) {
      const st = this.state;
      if (!st || st.ended) return;
      if (st.overdriveTimer > 0) return; // already active
      st.overdrive = Math.max(0, Math.min(100, st.overdrive + delta));
      if (st.overdrive >= 100) {
        st.overdrive = 0;
        st.overdriveTimer = 1.1;
        st.angle = 0;
        st.angVel = 0;
        st.vy = Math.max(st.vy, 500);
        st.flash = 0.72;
        st.flashColor = '#ec4899';
        st.shake = 7.5;
        this.audio.playItemPickup();
        this.addPopup('⚡ 霓虹过载 1.1s！临时 +4 阶 · 锁定连斩！', '#f472b6');
      }
    }

    reboundAlongRope(s, speedBoost) {
      const st = this.state;
      const spec = getSharpnessSpec(st.sharpness);
      const { nx, ny } = this.getStringNormal(s);
      const gravComp = Math.sqrt(spec.gravity / 740);
      const speed = (speedBoost || 595) * gravComp;
      const scatter = (Math.random() - 0.5) * 65;
      let centerAssist = 0;
      if (st.bx < 0.22) centerAssist = 140 * (0.22 - st.bx) / 0.22;
      else if (st.bx > 0.78) centerAssist = -140 * (st.bx - 0.78) / 0.22;
      st.vxPx = st.vxPx * 0.32 + nx * speed * 0.96 + scatter + centerAssist;
      st.vxPx = Math.max(-285, Math.min(285, st.vxPx));
      st.vy = Math.min(-480 * gravComp, ny * speed);
      st.inSlicePass = false;
      st.auraDashActive = false;
      st.strikePowerLeft = 0;

      const slopeSign = nx >= 0 ? 1 : -1;
      const rawSpin = slopeSign * (1.8 + Math.abs(nx) * 2.2) + (Math.random() - 0.5) * 1.0;
      st.angVel = clampSpin(st.angVel * 0.25 + rawSpin);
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
          const speedMult = st.shieldSlowTimer > 0 ? 0.55 : 1.0;
          for (const g of s.guards) {
            if (g.broken) continue;
            g.u += g.dir * g.speed * speedMult * dt;
            if (g.u < 0.08 + g.halfW) { g.u = 0.08 + g.halfW; g.dir = 1; }
            if (g.u > 0.92 - g.halfW) { g.u = 0.92 - g.halfW; g.dir = -1; }
          }
        }
      }

      if (st.ended) return;

      const railL = 18;
      const spanW = Math.max(100, this.W - 36);
      const spec = getSharpnessSpec(st.sharpness);

      const firstUncut = lvl.strings.find((s) => !s.cut);
      const topRopeY = firstUncut ? firstUncut.yBase : 285;
      st.itemSpawnTimer -= dt;
      if (st.itemSpawnTimer <= 0 && st.airItems.length < 2) {
        this.spawnAirItem();
        st.itemSpawnTimer = 5.5 + Math.random() * 2.0;
      }
      if (st.shieldSlowTimer > 0) st.shieldSlowTimer = Math.max(0, st.shieldSlowTimer - dt);
      if (st.overdriveTimer > 0) {
        st.overdriveTimer = Math.max(0, st.overdriveTimer - dt);
        st.bladeTrail.push({
          x: railL + st.bx * spanW,
          y: st.by,
          angle: st.angle,
          scale: spec.scale,
          color: (Math.floor(st.animTime * 20) % 2 === 0) ? '#38bdf8' : '#ec4899',
          life: 1
        });
        if (st.bladeTrail.length > 10) st.bladeTrail.shift();
      }
      for (let i = st.bladeTrail.length - 1; i >= 0; i--) {
        st.bladeTrail[i].life -= dt * 5.2;
        if (st.bladeTrail[i].life <= 0) st.bladeTrail.splice(i, 1);
      }

      const bladeXpx = railL + st.bx * spanW;
      for (let i = st.airItems.length - 1; i >= 0; i--) {
        const it = st.airItems[i];
        it.u += it.dir * it.speed * dt;
        if (it.u < 0.16) { it.u = 0.16; it.dir = 1; }
        if (it.u > 0.84) { it.u = 0.84; it.dir = -1; }
        it.baseY += ((topRopeY + it.yOffset) - it.baseY) * Math.min(1, dt * 3.0);
        let iyWorld = it.baseY + Math.sin(st.animTime * 3.0 + it.phase) * 8;
        let ixWorld = railL + it.u * spanW;
        let dist = Math.hypot(bladeXpx - ixWorld, st.by - iyWorld);

        // Balanced magnetic homing within 72px (still requires aiming near floating items)
        it.magnetizing = false;
        if (dist < 72) {
          it.magnetizing = true;
          const pull = Math.min(1, dt * (4.6 + (72 - dist) * 0.055));
          it.u += (st.bx - it.u) * pull;
          it.baseY += (st.by - it.baseY) * pull;
          ixWorld = railL + it.u * spanW;
          iyWorld = it.baseY;
          dist = Math.hypot(bladeXpx - ixWorld, st.by - iyWorld);
        }

        if (dist <= it.r + 24 * spec.scale) {
          this.collectAirItem(it);
          st.airItems.splice(i, 1);
        }
      }

      st.vy += spec.gravity * dt;
      st.vxPx *= Math.pow(0.90, dt);
      if (st.auraDashActive || st.overdriveTimer > 0) {
        st.angle = 0;
        st.angVel = 0;
        if (st.overdriveTimer > 0) st.vy = Math.max(st.vy, 480);
      } else {
        st.angVel = clampSpin(st.angVel * Math.pow(0.86, dt));
        st.angle += st.angVel * dt;
      }

      const wallPad = Math.min(0.16, 0.095 + (spec.scale - 0.9) * 0.048);
      st.bx += (st.vxPx * dt) / spanW;
      if (st.bx <= wallPad) {
        st.bx = wallPad + 0.004;
        const inward = Math.min(310, Math.max(205, Math.abs(st.vxPx) * 1.08));
        st.vxPx = inward;
        if (st.vy > -120 && st.vy < 180) st.vy -= 55;
        st.angVel = clampSpin(-st.angVel * 0.55 + 1.1);
        this.spawnSparks(railL + 4, st.by - st.cameraY, '#38bdf8', 8);
      } else if (st.bx >= 1 - wallPad) {
        st.bx = 1 - wallPad - 0.004;
        const inward = Math.min(310, Math.max(205, Math.abs(st.vxPx) * 1.08));
        st.vxPx = -inward;
        if (st.vy > -120 && st.vy < 180) st.vy -= 55;
        st.angVel = clampSpin(-st.angVel * 0.55 - 1.1);
        this.spawnSparks(railL + spanW - 4, st.by - st.cameraY, '#38bdf8', 8);
      }

      const prevY = st.by;
      st.by += st.vy * dt;

      if (firstUncut) {
        st.targetCamY = Math.max(0, firstUncut.yBase - this.H * 0.48);
        st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 7.5);
      }

      if (st.vy > 0) {
        const curSpec = getSharpnessSpec(st.sharpness);
        const tipOffset = curSpec.reach * curSpec.scale;
        const bladeHalfU = Math.max(0.035, (14 * curSpec.scale) / spanW);
        const inOverdrive = st.overdriveTimer > 0;
        const effSharpness = inOverdrive ? Math.min(MAX_LEVEL, st.sharpness + 4) : st.sharpness;
        const tipDown = inOverdrive || st.auraDashActive || this.isTipDown(st.angle);

        for (const s of lvl.strings) {
          if (s.cut) continue;
          const sy = this.getStringYAtU(s, st.bx);
          if (prevY + tipOffset <= sy + 16 && st.by + tipOffset >= sy - 4) {
            const hitX = railL + st.bx * spanW;

            const hitPlate = s.guards.find((g) => !g.broken && Math.abs(st.bx - g.u) <= (g.halfW + bladeHalfU));
            if (hitPlate) {
              if (tipDown || st.inSlicePass) {
                const oldLv = st.sharpness;
                if (effSharpness > hitPlate.level) {
                  // Positive Risk-Reward: Higher effective tier shatters shield cleanly without downgrade (+10% Overdrive)
                  hitPlate.broken = true;
                  st.combo += 1;
                  if (st.combo > st.maxCombo) st.maxCombo = st.combo;
                  st.shake = 8;
                  st.flash = 0.5;
                  st.flashColor = '#4ade80';
                  this.audio.playItemPickup();
                  this.spawnSparks(hitX, sy - st.cameraY, '#fde047', 22);
                  this.addOverdrive(10);
                  this.addPopup(`💥 完美破盾 盾${hitPlate.level}！+10%过载`, '#4ade80');
                  this.syncHud();
                } else {
                  const drop = Math.max(1, hitPlate.level - st.sharpness + 1);
                  st.sharpness = Math.max(1, st.sharpness - drop);
                  const actualDrop = oldLv - st.sharpness;
                  st.overdrive = Math.max(0, st.overdrive - 25);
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
                    : `💥 盾${hitPlate.level} 挡住！（升至 Lv.${hitPlate.level + 1} 可完美破盾）`;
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
              const sliceSpec = getSharpnessSpec(st.sharpness);
              if (!st.inSlicePass) {
                st.inSlicePass = true;
                st.strikePowerLeft = sliceSpec.attackLayers;
              }

              if (effSharpness < s.reqSharpness) {
                st.overdrive = Math.max(0, st.overdrive - 15);
                s.bend = 22; s.bendVel = 155; s.bendU = st.bx;
                st.by = sy - tipOffset - 6;
                st.bounces++;
                st.shake = 6;
                this.audio.playBlocked(false);
                this.spawnSparks(hitX, sy - st.cameraY, '#fde047', 12);
                this.addPopup(`绳强度 Lv.${s.reqSharpness}！刀背弹绳或捡铁砧升级`, '#fda4af');
                this.reboundAlongRope(s, 590);
                this.syncHud();
                this.checkEndCondition();
                break;
              }

              // Special String #2: Lava Dual-Toughness String (requires 2 hits unless effSharpness >= req+2)
              if (s.specialType === 'lava' && s.hp > 1 && effSharpness < s.reqSharpness + 2) {
                s.hp = 1;
                s.bend = 24; s.bendVel = 170; s.bendU = st.bx;
                st.by = sy - tipOffset - 6;
                st.bounces++;
                st.shake = 6.5;
                this.audio.playBlocked(false);
                this.spawnSparks(hitX, sy - st.cameraY, '#ff4d4d', 16);
                this.addPopup('🔥 熔岩双韧绳裂开！再斩一次（高2阶可一刀断）', '#fca5a5');
                this.reboundAlongRope(s, 595);
                this.syncHud();
                this.checkEndCondition();
                break;
              }

              // Clean Cut!
              s.cut = true;
              s.cutAnim = 0.01;
              st.cutCount++;
              st.combo++;
              if (st.combo > st.maxCombo) st.maxCombo = st.combo;
              if (!inOverdrive) st.strikePowerLeft--;
              st.shake = Math.min(7, st.shake + 2);
              this.spawnSparks(hitX, sy - st.cameraY, s.color, 10);
              this.audio.playSnap(st.combo);

              // Special String Cut Rewards (balanced charge rates)
              if (s.specialType === 'charge') {
                this.addOverdrive(14);
                this.addPopup('⚡ 斩断充能绳！+14%过载', '#22d3ee');
              } else if (s.specialType === 'lava') {
                this.addOverdrive(9);
                if (s.maxHp > 1 && effSharpness >= s.reqSharpness + 2) {
                  this.addPopup('🔥 碾压斩断熔岩双韧绳！', '#fb923c');
                }
              } else if (s.specialType === 'vortex') {
                st.shieldSlowTimer = 2.5;
                for (const it of st.airItems) {
                  it.u = st.bx;
                }
                this.addOverdrive(9);
                this.addPopup('🧲 磁力绳触发！道具聚拢 · 护盾减速 2.5s', '#e879f9');
              } else {
                this.addOverdrive(6);
              }

              // Guaranteed Rope-Embedded Item Pickup!
              if (s.embeddedItem && !s.embeddedItem.collected) {
                s.embeddedItem.baseY = sy;
                this.collectAirItem(s.embeddedItem);
              }

              this.syncHud();

              if (st.cutCount >= lvl.totalStrings) {
                this.finishGame(true);
                break;
              }

              if (!inOverdrive && st.strikePowerLeft <= 0) {
                st.bounces++;
                this.reboundAlongRope(s, 580);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            } else {
              // Blade-back bounce upgrades weapon (+2 on Charge String, +1 on normal)
              s.bend = 26; s.bendVel = 185; s.bendU = st.bx;
              st.by = sy - tipOffset - 6;
              st.bounces++;
              const gainLv = s.specialType === 'charge' ? 2 : 1;
              if (st.sharpness < MAX_LEVEL) {
                st.sharpness = Math.min(MAX_LEVEL, st.sharpness + gainLv);
                if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
                const nextSpec = getSharpnessSpec(st.sharpness);
                st.flash = 0.55;
                st.flashColor = s.specialType === 'charge' ? '#22d3ee' : nextSpec.blade;
                const tag = gainLv > 1 ? '⚡ 充能双倍进化！' : '🔥 进化！';
                this.addPopup(`${tag}Lv.${st.sharpness} ${nextSpec.name}（破${nextSpec.attackLayers}层）`, nextSpec.edge);
              } else {
                this.addPopup(`✨ 已达满阶 Lv.20 创世神兵！`, '#facc15');
              }
              st.shake = 5;
              this.audio.playTemperBounce(st.sharpness);
              this.spawnSparks(hitX, sy - st.cameraY, getSharpnessSpec(st.sharpness).edge, 15);
              this.reboundAlongRope(s, 605);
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
      } else if (st.bounces >= lvl.maxBounces + st.bonusBounces) {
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
        else if (b <= Math.ceil(lvl.parBounces * 1.35)) stars = 2;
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
      const odTxt = st.overdriveTimer > 0 ? `⚡过载 ${st.overdriveTimer.toFixed(1)}s` : `过载 ${Math.floor(st.overdrive)}%`;
      this.overlay.querySelector('#blade-hud-sub').textContent =
        `余绳 ${rem}/${lvl.totalStrings} · Lv.${st.sharpness} ${spec.name} · ${odTxt}`;
    }

    // Helper: strokes a crisp glowing outer rim around any cutting-edge path
    strokeEdgeRim(ctx, spec, pathFn) {
      ctx.save();
      ctx.shadowColor = spec.rim;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = spec.rim;
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      pathFn();
      ctx.stroke();

      ctx.shadowBlur = 6;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      pathFn();
      ctx.stroke();
      ctx.restore();
    }

    drawWeaponShape(ctx, spec, animTime) {
      ctx.shadowColor = spec.glow;
      ctx.shadowBlur = 12;

      switch (spec.shape) {
        case 'dagger': {
          // Lv.1 ONLY Dagger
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
          // Lv.2 断骨菜刀 (Single-edge cleaver)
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
          // Lv.3 月牙弯刀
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
          // Lv.4 剪铁巨剪 (Twin giant scissor blades pointing down in V-snip!)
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
          // Lv.5 疾风圆锯 (Spinning circular saw disc at +Y with glowing lower teeth!)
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
          // Lv.6 青龙偃月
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
          // Lv.7 星陨死神镰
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
          // Lv.8 疾风十字镖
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
          // Lv.9 雷霆三叉戟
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
          // Lv.10 虎齿锯刀 (Jagged serrated machete)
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
          // Lv.11 紫极电锯刃 (Animated running chain teeth)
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
          // Lv.12 寒冰晶锥枪 (Faceted crystal icicle)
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
          // Lv.13 烈阳双刃叉 (Parallel twin energy fork-blade)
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
          // Lv.14 绯红钢刃扇 (Open razor steel battle-fan at +Y!)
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
          // Lv.15 赤龙斩马刀 (Extra-long slender curved katana)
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
          // Lv.16 星河光束剑 (Twin crossguard plasma beam)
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
          // Lv.17 裂空螺旋钻 (Spinning conical helical energy drill!)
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
          // Lv.18 天罚雷电刃 (Zigzag crackling lightning-bolt blade)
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
          // Lv.19 虚空弦月轮 (Twin-crescent cosmic moon ring)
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
          // Lv.20 创世神兵·终焉 (Winged Celestial Greatsword)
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
      const inOverdrive = st.overdriveTimer > 0;
      const tipReady = inOverdrive || st.auraDashActive || this.isTipDown(st.angle);

      // A. Top 3-Star Bounce Bar (Green -> Amber -> Red) + Next-Threshold Warning
      const maxB = Math.max(1, lvl.maxBounces + st.bonusBounces);
      const barX = railL + 6;
      const barW = spanW - 12;
      const barY = 8;
      const barH = 10;
      const ratio = Math.min(1, st.bounces / maxB);
      const star3X = Math.min(1, lvl.parBounces / maxB);
      const star2X = Math.min(1, Math.ceil(lvl.parBounces * 1.35) / maxB);

      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.fillRect(barX, barY, barW, barH);
      const barCol = st.bounces <= lvl.parBounces ? '#4ade80' : (st.bounces <= Math.ceil(lvl.parBounces * 1.35) ? '#fbbf24' : '#f43f5e');
      ctx.fillStyle = barCol;
      ctx.fillRect(barX, barY, barW * (1 - ratio), barH);
      // Milestone ticks for 3★ & 2★
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(barX + barW * (1 - star3X), barY - 1, 2, barH + 2);
      ctx.fillRect(barX + barW * (1 - star2X), barY - 1, 2, barH + 2);

      // Star & Next-Threshold compact status row
      const curStarStr = st.bounces <= lvl.parBounces ? '★★★' : (st.bounces <= Math.ceil(lvl.parBounces * 1.35) ? '★★☆' : '★☆☆');
      const nextTough = lvl.strings.find((s) => !s.cut && s.reqSharpness > st.sharpness);
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = barCol;
      ctx.fillText(`${curStarStr} 弹跳 ${st.bounces}/${maxB}`, barX, barY + 18);

      ctx.textAlign = 'right';
      if (nextTough) {
        ctx.fillStyle = '#fda4af';
        ctx.fillText(`⚠ 下一门槛 Lv.${nextTough.reqSharpness}`, barX + barW, barY + 18);
      } else {
        ctx.fillStyle = '#4ade80';
        ctx.fillText('✓ 全程绳阶已达标', barX + barW, barY + 18);
      }

      // B. Neon Overdrive Gauge
      const odY = 36;
      const odPct = inOverdrive ? (st.overdriveTimer / 1.1) : (st.overdrive / 100);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(barX, odY, barW, 7);
      const odGrad = ctx.createLinearGradient(barX, odY, barX + barW, odY);
      odGrad.addColorStop(0, '#38bdf8');
      odGrad.addColorStop(1, '#ec4899');
      ctx.fillStyle = odGrad;
      ctx.fillRect(barX, odY, barW * Math.max(0, Math.min(1, odPct)), 7);

      // C. Weapon Banner & Alignment Status
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 20px system-ui, sans-serif';
      ctx.fillStyle = inOverdrive ? '#f472b6' : spec.blade;
      ctx.shadowColor = inOverdrive ? '#ec4899' : spec.glow;
      ctx.shadowBlur = 14;
      const titleBanner = inOverdrive
        ? `⚡ 霓虹过载 ${st.overdriveTimer.toFixed(1)}s · 临时+4阶`
        : `Lv.${st.sharpness} ${spec.name} · 破${spec.attackLayers}层`;
      ctx.fillText(titleBanner, this.W * 0.5, 62, this.W - 44);
      ctx.shadowBlur = 0;

      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillStyle = inOverdrive ? '#38bdf8' : (tipReady ? '#4ade80' : '#fbbf24');
      ctx.fillText(
        inOverdrive
          ? '⚡ 狂热冲刺中 · 临时+4阶破盾连斩！'
          : (tipReady ? '▼ 发光刃口朝下（点击发力破层）' : '▲ 刀背朝下（弹绳进化 / 点击转刃朝下）'),
        this.W * 0.5, 84
      );

      for (const it of st.airItems) {
        const ix = railL + it.u * spanW;
        const iy = (it.baseY + Math.sin(st.animTime * 3.0 + it.phase) * 8) - st.cameraY;
        if (iy < 86 || iy > this.H - 20) continue;
        if (it.magnetizing && !st.won) {
          ctx.save();
          ctx.strokeStyle = it.color;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(ix, iy);
          ctx.lineTo(railL + st.bx * spanW, st.by - st.cameraY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        ctx.save();
        ctx.shadowColor = it.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = it.bg;
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ix, iy, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.icon, ix, iy - 1);
        ctx.font = '800 9.5px system-ui, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(it.label, ix, iy + it.r + 10);
        ctx.restore();
      }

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

          // Special String Visual Badges (Charge / Lava x2 / Vortex)
          if (s.specialType === 'charge') {
            ctx.save();
            ctx.fillStyle = '#22d3ee';
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 8;
            ctx.font = '900 10px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚡充能', railL + 6, yL - 9);
            ctx.restore();
          } else if (s.specialType === 'lava') {
            ctx.save();
            ctx.fillStyle = s.hp > 1 ? '#ff4d4d' : '#fb923c';
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 8;
            ctx.font = '900 10px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(s.hp > 1 ? '🔥双韧×2' : '🔥已裂', railL + 6, yL - 9);
            ctx.restore();
          } else if (s.specialType === 'vortex') {
            ctx.save();
            ctx.fillStyle = '#e879f9';
            ctx.shadowColor = '#c084fc';
            ctx.shadowBlur = 8;
            ctx.font = '900 10px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText('🧲磁力', railL + 6, yL - 9);
            ctx.restore();
          }

          // Rope-Embedded Guaranteed Pickup Orb
          if (s.embeddedItem && !s.embeddedItem.collected) {
            const ex = railL + s.embeddedItem.u * spanW;
            const ey = this.getStringYAtU(s, s.embeddedItem.u) - st.cameraY;
            ctx.save();
            ctx.shadowColor = s.embeddedItem.color;
            ctx.shadowBlur = 10;
            ctx.fillStyle = s.embeddedItem.bg;
            ctx.strokeStyle = s.embeddedItem.color;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(ex, ey, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(s.embeddedItem.icon, ex, ey + 0.5);
            ctx.restore();
          }

          if (s.guards.length > 0) {
            const slopeAng = Math.atan2(yR - yL, spanW);
            for (const g of s.guards) {
              if (g.broken) continue;
              const pStyle = getPlateStyle(g.level);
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
        // Neon Overdrive Afterimage Trail
        for (const tr of st.bladeTrail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, tr.life * 0.34);
          ctx.translate(tr.x, tr.y - st.cameraY);
          ctx.rotate(tr.angle);
          ctx.scale(tr.scale, tr.scale);
          ctx.shadowColor = tr.color;
          ctx.shadowBlur = 18;
          this.drawWeaponShape(ctx, { ...spec, blade: tr.color, rim: tr.color, glow: tr.color }, st.animTime);
          ctx.restore();
        }
        const bx = railL + st.bx * spanW;
        const by = st.by - st.cameraY;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(st.angle);
        ctx.scale(spec.scale, spec.scale);
        if (st.auraDashActive) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(-14, -40); ctx.lineTo(-14, -74);
          ctx.moveTo(0, -48);   ctx.lineTo(0, -86);
          ctx.moveTo(14, -40);  ctx.lineTo(14, -74);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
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
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText('点击让发光刃口朝下对准绳子 · 不点用刀背弹绳进化 20 种兵器', this.W * 0.5, this.H - 18);
        ctx.restore();
      }

      ctx.restore();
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
              <div class="bgc-codex-title">🗡️ 20 阶神兵图鉴</div>
              <div class="bgc-codex-sub">刀背弹绳升级进化 · 每阶唯一发光刃造型 · Lv.N 一斩破 N 层</div>
            </div>
            <button class="bgc-close-btn" id="bgc-codex-close" type="button" aria-label="关闭">✕</button>
          </div>
          <div class="bgc-codex-grid" id="bgc-codex-grid"></div>
        </div>
      `;
      stageWrap.appendChild(wrap);
      wrap.addEventListener('click', (e) => {
        if (e.target === wrap) this.closeWeaponCodex();
      });
      wrap.querySelector('#bgc-codex-close').addEventListener('click', () => this.closeWeaponCodex());

      const grid = wrap.querySelector('#bgc-codex-grid');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (let lv = 1; lv <= MAX_LEVEL; lv++) {
        const spec = getSharpnessSpec(lv);
        const card = document.createElement('div');
        card.className = 'bgc-weapon-item';
        card.style.borderColor = spec.rim;
        card.innerHTML = `
          <div class="bgc-weapon-top">
            <span class="bgc-weapon-lv" style="color:${spec.rim}">Lv.${lv}</span>
            <span class="bgc-weapon-atk">一斩破 ${lv} 层</span>
          </div>
          <canvas class="bgc-weapon-canvas" width="${Math.round(108 * dpr)}" height="${Math.round(92 * dpr)}"></canvas>
          <div class="bgc-weapon-name">${spec.name}</div>
          <div class="bgc-weapon-spec">臂展 ${spec.reach} · 重力 ${spec.gravity}</div>
        `;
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
      return this.codexEl;
    }

    openWeaponCodex() {
      const el = this.ensureCodexDom();
      el.classList.add('open');
    }

    closeWeaponCodex() {
      if (this.codexEl) this.codexEl.classList.remove('open');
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
      tag: '20阶神兵',
      desc: '点击控刃对准、20种唯一发光刃形态与空中道具博弈',
      accent: '#ec4899',
      darkTheme: true,
      bgmTracks: BLADE_BGM_TRACKS,
      getChapterName: (ch) => getBladeChapterName(ch),
      getLevelMeta: (levelId) => getBladeLevelMeta(levelId),
      headerActions: [
        {
          id: 'blade-codex',
          label: '图鉴',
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
