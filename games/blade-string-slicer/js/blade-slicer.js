/* BlueWebGameCollection — Game #2: 飞刀斩弦 (Blade String Slicer — Direction B Tactical Dial Edition)
 * - Pure 1-Button Mastery, Zero X-Axis RNG: Blade bounces cleanly on center axis; 100% skill & tactical planning.
 * - 360° 4-Zone Tactical Dial around the spinning blade (What-You-See-Is-What-You-Get on tap):
 *     ★ Golden Core (22°, 44° in Flow): 一闪·居合 (PERFECT) — 60ms hitstop, FREE bounce, +1 tier, +3 tier pierce, 2x layers, detonates Fuse ropes!
 *     ▼ Green Arc (70°): 稳妥斩击 (SLASH) — steady multi-layer cut; weakens higher-tier ropes by -1 instead of hard-walling.
 *     🔨 Blue Arc (140° top): 主动锻击 (FORGE SLAM) — +2 tiers (+3 on Spring rope) + grants Armor-Break Charge for next strike!
 *     ✗ Red Sides (75°): 横刃弹刀 (CLANK) — wastes 1 bounce & accelerates spin +35% for 2.2s.
 * - 5 Full-Width Tactical Rope Archetypes (visible 7-row queue below blade):
 *     Normal / ⚡ Spring Forge / 🛡️ Pulse Armor / ❄️ Frost Bullet-Time / 🔥 Fuse Blast
 * - 20 Unique Glowing-Edge Weapon Silhouettes (Lv.1..Lv.20) + 4 Cyberpunk BGM Tracks + Weapon Codex.
 */
(function () {
  const MAX_LEVEL = 20;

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

  // Dial Zone Angular Thresholds (radians from 0 = glowing edge pointing straight down)
  const DIAL_PERFECT_HALF = 0.192; // ±11° = 22° golden core
  const DIAL_FLOW_HALF    = 0.384; // ±22° = 44° widened golden core in Flow State (极意)
  const DIAL_SLASH_HALF   = 0.611; // ±35° = 70° green slash arc
  const DIAL_FORGE_MIN    = 1.920; // >=110° = 140° top blue active-forge arc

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
      attackLayers: Math.min(8, 1 + Math.floor((lv + 1) / 3)), // 1..8 layers per steady slash; Perfect doubles!
      scale: Math.min(1.26, 0.90 + (lv - 1) * 0.019),
      gravity: 820
    };
  }

  // 4 Original Heavy Cyberpunk / Darksynth BGM Tracks for Blade String Slicer
  const BLADE_BGM_TRACKS = [
    {
      id: 0,
      name: '夜之城·霓虹刃',
      badge: '1',
      intervalMs: 129,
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
      intervalMs: 119,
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
      intervalMs: 114,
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
      intervalMs: 108,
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
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.055);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.07);
    }
    playPerfect(streak) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const mult = Math.pow(1.08, Math.min(6, Math.max(0, (streak || 1) - 1)));
      [880 * mult, 1318.5 * mult, 1760 * mult].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.025);
        osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + i * 0.025 + 0.14);
        g.gain.setValueAtTime(i === 0 ? 0.11 : 0.13, now + i * 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.025 + 0.22);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.025); osc.stop(now + i * 0.025 + 0.24);
      });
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
    playForgeSlam(newLevel, isSpring) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const boing = ctx.createOscillator();
      const bg = ctx.createGain();
      boing.type = 'sine';
      boing.frequency.setValueAtTime(isSpring ? 190 : 145, now);
      boing.frequency.exponentialRampToValueAtTime(isSpring ? 520 : 310, now + 0.14);
      bg.gain.setValueAtTime(0.15, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      boing.connect(bg); bg.connect(ctx.destination);
      boing.start(now); boing.stop(now + 0.17);

      const baseF = 440 * Math.pow(1.055, Math.min(19, Math.max(0, newLevel - 1)));
      [baseF, baseF * 1.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + 0.03 + i * 0.045);
        g.gain.setValueAtTime(0.12, now + 0.03 + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24 + i * 0.045);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + 0.03 + i * 0.045); osc.stop(now + 0.26 + i * 0.045);
      });
    }
    playFrost() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [1046.5, 1318.5, 1567.98].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + i * 0.04 + 0.26);
        g.gain.setValueAtTime(0.11, now + i * 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.28);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.04); osc.stop(now + i * 0.04 + 0.30);
      });
    }
    playBlast() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.32);
    }
    playClank() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [420, 295].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f, now + i * 0.03);
        osc.frequency.exponentialRampToValueAtTime(f * 0.52, now + i * 0.03 + 0.11);
        g.gain.setValueAtTime(0.11, now + i * 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.03 + 0.13);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.03); osc.stop(now + i * 0.03 + 0.14);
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

  const BLADE_STAGE_ADJS = [
    '一闪', '居合', '破甲', '淬锋', '冰时', '引信', '疾电', '裂空',
    '星陨', '无双', '赤龙', '紫极', '玄冰', '雷霆', '虚空', '终焉'
  ];
  const BLADE_STAGE_NOUNS = [
    '试炼', '斩阵', '剑狱', '断弦', '连闪', '锋芒', '破局', '绝壁',
    '刃舞', '神锋', '千弦', '极境'
  ];
  const BLADE_CHAPTER_REALMS = [
    '一闪初试', '淬锋锻刃', '脉冲破甲', '冰时连闪', '引信爆裂',
    '雷霆断弦', '星陨刀阵', '紫极神兵', '裂空剑狱', '创世终焉'
  ];

  function getBladeChapterName(ch) {
    if (!ch) return '第 1 章 · 一闪初试';
    const id = Math.max(1, Number(ch.id) || 1);
    const realm = BLADE_CHAPTER_REALMS[(id - 1) % BLADE_CHAPTER_REALMS.length];
    const cycle = Math.floor((id - 1) / BLADE_CHAPTER_REALMS.length);
    const suffix = cycle === 0 ? '' : `·${cycle + 1}阶`;
    return `第 ${id} 章 · ${realm}${suffix}`;
  }

  function getBladeLevelMeta(levelId) {
    const id = Math.max(1, Number(levelId) || 1);
    const totalStrings = Math.min(56, Math.round(16 + Math.min(34, Math.floor(Math.sqrt(id) * 3.1)) + (id % 3)));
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
    const title = id === 1 ? '霜影一闪' : `${adj}${noun}`;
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

        ctx.beginPath();
        ctx.arc(x + w * 0.5, y + h * 0.45, Math.min(w, h) * 0.36, 0, Math.PI * 2);
        ctx.strokeStyle = locked ? 'rgba(148,163,184,0.2)' : 'rgba(250,204,21,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        for (let i = 0; i < 3; i++) {
          const sy = y + h - 5 - i * 5.2;
          ctx.beginPath();
          ctx.moveTo(x + 3, sy);
          ctx.lineTo(x + w - 3, sy);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = locked ? 'rgba(148,163,184,0.28)' : BAND_PALETTE[(id + i * 2) % BAND_PALETTE.length];
          ctx.stroke();
        }

        ctx.save();
        ctx.translate(x + w * 0.5, y + h * 0.42);
        ctx.rotate(-0.32);
        ctx.scale(0.46, 0.46);
        if (locked) ctx.globalAlpha = 0.35;
        slicer.drawWeaponShape(ctx, tierSpec, 0.4);
        ctx.restore();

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
    const totalStrings = Math.min(56, Math.round(16 + Math.min(34, Math.floor(Math.sqrt(levelId) * 3.1)) + (levelId % 3)));

    let maxReqSharpness = 3;
    if (levelId >= 71) maxReqSharpness = 20;
    else if (levelId >= 45) maxReqSharpness = 16;
    else if (levelId >= 25) maxReqSharpness = 12;
    else if (levelId >= 12) maxReqSharpness = 9;
    else if (levelId >= 5) maxReqSharpness = 6;
    else if (levelId >= 2) maxReqSharpness = 4;

    const baseSpinSpeed = 2.45 + tierProg * 0.90;
    const paletteOffset = (levelId - 1) % BAND_PALETTE.length;
    const strings = [];

    // Pre-assign tactical full-width archetypes in deliberate combo patterns
    const types = new Array(totalStrings).fill('normal');
    for (let i = 2; i < totalStrings - 1; i++) {
      if (types[i] !== 'normal') continue;
      const roll = rng();
      // Intentional combo set-piece on Lv.5+: Frost -> Fuse -> Armor (+Armor)
      if (levelId >= 5 && i + 3 < totalStrings && roll < 0.085) {
        types[i] = 'frost';
        types[i + 1] = 'fuse';
        types[i + 2] = 'armor';
        if (levelId >= 10 && i + 3 < totalStrings - 1 && rng() < 0.55) {
          types[i + 3] = 'armor';
        }
        continue;
      }
      if (levelId >= 2 && roll < 0.17) {
        types[i] = 'spring';
      } else if (levelId >= 3 && roll < 0.30) {
        types[i] = 'armor';
      } else if (levelId >= 4 && roll < 0.39) {
        types[i] = 'frost';
      } else if (levelId >= 5 && roll < 0.47) {
        types[i] = 'fuse';
      }
    }
    if (levelId >= 2 && totalStrings >= 6 && !types.includes('spring')) {
      types[2] = 'spring';
    }
    if (levelId >= 3 && totalStrings >= 8 && !types.includes('armor')) {
      types[Math.floor(totalStrings * 0.45)] = 'armor';
    }

    let armorCount = 0;
    for (let i = 0; i < totalStrings; i++) {
      const progress = i / Math.max(1, totalStrings - 1);
      const reqSharpness = Math.min(MAX_LEVEL, Math.min(maxReqSharpness, 1 + Math.floor(progress * maxReqSharpness)));
      const colorIdx = (paletteOffset + Math.floor(progress * Math.min(BAND_PALETTE.length, 4 + Math.ceil(maxReqSharpness * 0.4)))) % BAND_PALETTE.length;
      const isBandStart = (i === 0) || (reqSharpness > strings[i - 1].reqSharpness);
      const specialType = types[i];

      let strColor = BAND_PALETTE[colorIdx];
      let armorPhase = 0;
      let armorFreq = 0;
      if (specialType === 'spring') {
        strColor = '#22d3ee';
      } else if (specialType === 'armor') {
        strColor = '#c084fc';
        armorPhase = rng() * Math.PI * 2;
        armorFreq = 1.65 + tierProg * 0.65;
        armorCount++;
      } else if (specialType === 'frost') {
        strColor = '#38bdf8';
      } else if (specialType === 'fuse') {
        strColor = '#fb923c';
      }

      strings.push({
        idx: i,
        yBase: 310 + i * 28,
        color: strColor,
        specialType,
        reqSharpness,
        armorPhase,
        armorFreq,
        thickness: Math.min(9.0, (specialType === 'armor' ? 5.2 : 3.0) + (reqSharpness - 1) * 0.34),
        isBandStart,
        cut: false,
        blasted: false,
        bend: 0,
        bendVel: 0,
        cutAnim: 0
      });
    }

    const forgeEstimate = Math.max(1, Math.ceil((maxReqSharpness - 1) * 0.48));
    const avgLayers = Math.max(2, Math.round(1 + (1 + maxReqSharpness) * 0.16));
    const parBounces = Math.max(8, forgeEstimate + Math.ceil(totalStrings / avgLayers) + Math.ceil(armorCount * 0.35) + 2);
    const maxBounces = Math.max(parBounces + 7, Math.ceil(parBounces * 1.85));

    return {
      levelId,
      title: getBladeLevelMeta(levelId).title,
      totalStrings,
      maxReqSharpness,
      armorCount,
      baseSpinSpeed,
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
            <div class="blade-hud-sub" id="blade-hud-sub">余绳 0 · Lv.1 · 连闪 0</div>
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

    getDialZone(angle, flowReady) {
      const norm = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
      const perfHalf = flowReady ? DIAL_FLOW_HALF : DIAL_PERFECT_HALF;
      if (norm <= perfHalf) return 'perfect';
      if (norm <= DIAL_SLASH_HALF) return 'slash';
      if (norm >= DIAL_FORGE_MIN) return 'forge';
      return 'clank';
    }

    isArmorOpen(s, animTime) {
      if (s.specialType !== 'armor') return true;
      return Math.sin(animTime * s.armorFreq + s.armorPhase) > 0.05;
    }

    applyTapImpulse() {
      const st = this.state;
      if (!st || st.ended || st.diveLocked) return;
      const spec = getSharpnessSpec(st.sharpness);
      this.audio.ensure();
      this.audio.playTap();

      // What-You-See-Is-What-You-Get: Lock exact current dial angle & slam straight down!
      const zone = this.getDialZone(st.angle, st.flowReady);
      st.diveLocked = true;
      st.diveZone = zone;
      st.angVel = 0;

      if (zone === 'perfect') {
        st.angle = 0;
        st.vy = Math.max(st.vy + 540, 680);
      } else if (zone === 'forge') {
        st.angle = Math.PI;
        st.vy = Math.max(st.vy + 460, 580);
      } else {
        st.vy = Math.max(st.vy + 460, 560);
      }

      st.hintFade = Math.max(0, st.hintFade - 0.34);

      const zoneCol = zone === 'perfect' ? '#facc15' : (zone === 'slash' ? '#4ade80' : (zone === 'forge' ? '#38bdf8' : '#f43f5e'));
      st.tapRings.push({
        x: this.W * 0.5,
        y: st.by - st.cameraY,
        r: 18 * spec.scale,
        color: zoneCol,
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
        by: 148,
        vy: -120,
        angle: -1.15,
        spinDir: 1,
        angVel: this.levelDef.baseSpinSpeed,
        diveLocked: false,
        diveZone: null,
        sharpness: 1,
        maxSharpness: 1,
        strikePowerLeft: 0,
        inSlicePass: false,
        passIsPerfect: false,
        armorBreakCharge: false,
        perfectStreak: 0,
        maxPerfectStreak: 0,
        flowReady: false,
        frostTimer: 0,
        springHangTimer: 0,
        imbalanceTimer: 0,
        hitstopTimer: 0,
        flowBeamTimer: 0,
        bladeTrail: [],
        combo: 0,
        maxCombo: 0,
        bounces: 0,
        cutCount: 0,
        cameraY: 0,
        targetCamY: 0,
        animTime: 0,
        shake: 0,
        flash: 0,
        flashColor: '#facc15',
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

    spawnSparks(x, y, color, count) {
      const st = this.state;
      for (let i = 0; i < count && st.particles.length < 200; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 240;
        st.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 65,
          w: 6 + Math.random() * 7,
          h: 2.5 + Math.random() * 2.2,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 14,
          color,
          life: 1
        });
      }
    }

    addPopup(text, color) {
      this.state.popups.push({ text, color, y: 122, life: 1 });
    }

    launchRebound(vySpeed, flipDir) {
      const st = this.state;
      const lvl = this.levelDef;
      st.vy = -(vySpeed || 565);
      st.diveLocked = false;
      st.diveZone = null;
      st.inSlicePass = false;
      st.passIsPerfect = false;
      st.strikePowerLeft = 0;
      if (flipDir) st.spinDir *= -1;
      st.angVel = st.spinDir * lvl.baseSpinSpeed;
    }

    detonateFuseBlast(fromIdx) {
      const st = this.state;
      const lvl = this.levelDef;
      let blasted = 0;
      for (let j = fromIdx + 1; j < lvl.strings.length && blasted < 3; j++) {
        const target = lvl.strings[j];
        if (target.cut) continue;
        target.cut = true;
        target.blasted = true;
        target.cutAnim = 0.01;
        st.cutCount++;
        st.combo++;
        if (st.combo > st.maxCombo) st.maxCombo = st.combo;
        blasted++;
        this.spawnSparks(this.W * 0.5, target.yBase - st.cameraY, '#fb923c', 16);
      }
      st.shake = 12;
      st.flash = 0.72;
      st.flashColor = '#fb923c';
      st.hitstopTimer = Math.max(st.hitstopTimer, 0.07);
      this.audio.playBlast();
      if (blasted > 0) {
        this.addPopup(`🔥 引信一闪爆裂！连炸下层 ${blasted} 绳（无视铁甲）！`, '#fb923c');
      }
    }

    update(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl) return;
      st.animTime += dt;

      if (st.hitstopTimer > 0) {
        st.hitstopTimer = Math.max(0, st.hitstopTimer - dt);
        if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 16);
        return;
      }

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
        st.popups[i].y -= 36 * dt; st.popups[i].life -= dt * 0.95;
        if (st.popups[i].life <= 0) st.popups.splice(i, 1);
      }
      for (let i = st.tapRings.length - 1; i >= 0; i--) {
        st.tapRings[i].r += 135 * dt; st.tapRings[i].life -= dt * 4.2;
        if (st.tapRings[i].life <= 0) st.tapRings.splice(i, 1);
      }
      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);
      if (st.flash > 0) st.flash = Math.max(0, st.flash - dt * 2.8);
      if (st.flowBeamTimer > 0) st.flowBeamTimer = Math.max(0, st.flowBeamTimer - dt);

      for (const s of lvl.strings) {
        if (s.cut) {
          s.cutAnim = Math.min(1, s.cutAnim + dt * 5.0);
        } else if (Math.abs(s.bend) > 0.05 || Math.abs(s.bendVel) > 0.05) {
          const k = 220, damp = 9.5;
          s.bendVel += (-k * s.bend - damp * s.bendVel) * dt;
          s.bend += s.bendVel * dt;
        } else {
          s.bend = 0; s.bendVel = 0;
        }
      }

      if (st.ended) return;

      const spec = getSharpnessSpec(st.sharpness);
      if (st.frostTimer > 0) st.frostTimer = Math.max(0, st.frostTimer - dt);
      if (st.springHangTimer > 0) st.springHangTimer = Math.max(0, st.springHangTimer - dt);
      if (st.imbalanceTimer > 0) st.imbalanceTimer = Math.max(0, st.imbalanceTimer - dt);

      let spinMult = 1.0;
      if (st.frostTimer > 0) spinMult *= 0.45;
      if (st.springHangTimer > 0) spinMult *= 0.68;
      if (st.imbalanceTimer > 0) spinMult *= 1.35;

      st.vy += spec.gravity * dt;
      if (!st.diveLocked) {
        st.angVel = st.spinDir * lvl.baseSpinSpeed * spinMult;
        st.angle += st.angVel * dt;
      }

      if (st.passIsPerfect || st.flowBeamTimer > 0) {
        st.bladeTrail.push({
          x: this.W * 0.5,
          y: st.by,
          angle: st.angle,
          scale: spec.scale,
          color: st.flowBeamTimer > 0 ? '#facc15' : '#38bdf8',
          life: 1
        });
        if (st.bladeTrail.length > 9) st.bladeTrail.shift();
      }
      for (let i = st.bladeTrail.length - 1; i >= 0; i--) {
        st.bladeTrail[i].life -= dt * 5.5;
        if (st.bladeTrail[i].life <= 0) st.bladeTrail.splice(i, 1);
      }

      const prevY = st.by;
      st.by += st.vy * dt;

      const firstUncut = lvl.strings.find((s) => !s.cut);
      if (firstUncut) {
        st.targetCamY = Math.max(0, firstUncut.yBase - this.H * 0.46);
        st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 8.0);
      }

      if (st.vy > 0) {
        const tipOffset = spec.reach * spec.scale;
        const centerX = this.W * 0.5;

        for (let idx = 0; idx < lvl.strings.length; idx++) {
          const s = lvl.strings[idx];
          if (s.cut) continue;
          const sy = s.yBase;

          if (prevY + tipOffset <= sy + 18 && st.by + tipOffset >= sy - 4) {
            let action = st.diveZone;
            let isPassive = false;
            if (!st.diveLocked && !st.inSlicePass) {
              const rawZone = this.getDialZone(st.angle, false);
              action = rawZone === 'perfect' ? 'slash' : rawZone;
              isPassive = true;
            } else if (st.inSlicePass) {
              action = st.passIsPerfect ? 'perfect' : 'slash';
            }

            // === ACTION 1: RED CLANK (Horizontal Glance) ===
            if (action === 'clank') {
              s.bend = 20; s.bendVel = 150;
              st.by = sy - tipOffset - 6;
              st.bounces++;
              st.perfectStreak = 0;
              st.flowReady = false;
              st.imbalanceTimer = 2.2;
              st.shake = 7.5;
              st.flash = 0.45;
              st.flashColor = '#f43f5e';
              this.audio.playClank();
              this.spawnSparks(centerX, sy - st.cameraY, '#f43f5e', 16);
              this.addPopup('✗ 横刃弹刀！失衡加速（看准金/绿/蓝区按下）', '#fda4af');
              this.launchRebound(535, true);
              this.syncHud();
              this.checkEndCondition();
              break;
            }

            // === ACTION 2: BLUE FORGE SLAM (Blade-Back Upgrade + Armor Break Charge) ===
            if (action === 'forge') {
              s.bend = 26; s.bendVel = 185;
              st.by = sy - tipOffset - 6;
              st.bounces++;
              st.perfectStreak = 0;
              const isSpring = s.specialType === 'spring';
              const gainLv = isPassive ? (isSpring ? 2 : 1) : (isSpring ? 3 : 2);
              const oldLv = st.sharpness;
              st.sharpness = Math.min(MAX_LEVEL, st.sharpness + gainLv);
              if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
              const nextSpec = getSharpnessSpec(st.sharpness);

              if (!isPassive) {
                st.armorBreakCharge = true;
              }
              if (isSpring) {
                st.springHangTimer = 1.6;
              }

              st.shake = isSpring ? 6.5 : 4.5;
              st.flash = 0.48;
              st.flashColor = isSpring ? '#22d3ee' : '#38bdf8';
              this.audio.playForgeSlam(st.sharpness, isSpring);
              this.spawnSparks(centerX, sy - st.cameraY, isSpring ? '#22d3ee' : '#38bdf8', 18);

              if (isSpring && !isPassive) {
                this.addPopup(`⚡ 弹簧完美锻击！+${st.sharpness - oldLv}阶 → Lv.${st.sharpness} · 破甲蓄力 + 滞空慢转！`, '#22d3ee');
              } else if (!isPassive) {
                this.addPopup(`🔨 主动锻击！Lv.${st.sharpness} ${nextSpec.name} · 下刀破甲蓄力！`, '#38bdf8');
              } else {
                this.addPopup(`🔥 刀背淬锋 +${st.sharpness - oldLv}阶 → Lv.${st.sharpness}（蓝区主动点按可+2并蓄破甲）`, '#93c5fd');
              }

              this.launchRebound(isSpring ? 710 : 575, true);
              this.syncHud();
              this.checkEndCondition();
              break;
            }

            // === ACTION 3 & 4: GOLDEN PERFECT (一闪) OR GREEN SLASH (稳斩) ===
            const isPerfect = (action === 'perfect');
            const firstHitOfPass = !st.inSlicePass;

            if (s.specialType === 'armor') {
              const coreOpen = this.isArmorOpen(s, st.animTime);
              if (!isPerfect && !st.armorBreakCharge && !coreOpen) {
                s.bend = 22; s.bendVel = 160;
                st.by = sy - tipOffset - 6;
                st.bounces++;
                st.perfectStreak = 0;
                st.shake = 6.5;
                st.flash = 0.42;
                st.flashColor = '#c084fc';
                this.audio.playClank();
                this.spawnSparks(centerX, sy - st.cameraY, '#c084fc', 16);
                this.addPopup('🛡️ 铁甲锁定！等绿核亮起 / 蓝区锻击蓄破甲 / 一闪强破', '#e9d5ff');
                this.launchRebound(560, true);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
              if (st.armorBreakCharge && !isPerfect && !coreOpen) {
                st.armorBreakCharge = false;
                this.addPopup('💥 破甲蓄力释放！粉碎脉冲铁甲！', '#4ade80');
              }
            }

            const effSharpness = isPerfect ? Math.min(MAX_LEVEL, st.sharpness + 3) : st.sharpness;
            if (effSharpness < s.reqSharpness) {
              s.reqSharpness = Math.max(1, s.reqSharpness - 1);
              s.bend = 22; s.bendVel = 155;
              st.by = sy - tipOffset - 6;
              st.bounces++;
              st.perfectStreak = 0;
              st.shake = 6;
              this.audio.playClank();
              this.spawnSparks(centerX, sy - st.cameraY, '#fde047', 14);
              this.addPopup(`削弱绳韧性 → Lv.${s.reqSharpness}！（蓝区锻刀或一闪越3阶强斩）`, '#fde047');
              this.launchRebound(565, true);
              this.syncHud();
              this.checkEndCondition();
              break;
            }

            if (firstHitOfPass) {
              st.inSlicePass = true;
              st.passIsPerfect = isPerfect;
              const baseLayers = spec.attackLayers;
              if (isPerfect) {
                const usedFlow = st.flowReady;
                st.flowReady = false;
                st.perfectStreak++;
                if (st.perfectStreak > st.maxPerfectStreak) st.maxPerfectStreak = st.perfectStreak;

                if (st.sharpness < MAX_LEVEL) {
                  st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 1);
                  if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
                }
                const streakBonus = st.perfectStreak >= 2 ? 2 : 0;
                st.strikePowerLeft = baseLayers * 2 + streakBonus + (usedFlow ? 3 : 0);
                st.hitstopTimer = 0.06;
                st.flash = 0.65;
                st.flashColor = '#facc15';
                st.shake = usedFlow ? 10 : 7.5;
                if (usedFlow) st.flowBeamTimer = 0.45;
                this.audio.playPerfect(st.perfectStreak);

                if (st.perfectStreak >= 3) {
                  st.flowReady = true;
                  this.addPopup(`⚡ 极意·${st.perfectStreak}连一闪！免弹跳 +1阶 · 下跳金区翻倍！`, '#facc15');
                } else if (usedFlow) {
                  this.addPopup(`✨ 极意拔刀斩！免弹跳 +1阶 · 狂斩 ${st.strikePowerLeft} 层！`, '#fde047');
                } else {
                  this.addPopup(`★ 一闪！免弹跳 +1阶（${st.perfectStreak}连闪 · 破${st.strikePowerLeft}层）`, '#facc15');
                }
              } else {
                st.perfectStreak = 0;
                st.strikePowerLeft = baseLayers;
              }
            }

            // === CLEAN CUT ===
            s.cut = true;
            s.cutAnim = 0.01;
            st.cutCount++;
            st.combo++;
            if (st.combo > st.maxCombo) st.maxCombo = st.combo;
            st.strikePowerLeft--;
            st.shake = Math.min(8, st.shake + 1.8);
            this.spawnSparks(centerX, sy - st.cameraY, isPerfect ? '#facc15' : s.color, isPerfect ? 16 : 10);
            this.audio.playSnap(st.combo);

            if (s.specialType === 'frost') {
              st.frostTimer = 3.0;
              st.imbalanceTimer = 0;
              st.flash = 0.45;
              st.flashColor = '#38bdf8';
              this.audio.playFrost();
              this.addPopup('❄️ 冰晶时缓 3s！旋转降速 45% · 趁机连赌一闪！', '#7dd3fc');
            } else if (s.specialType === 'fuse') {
              if (isPerfect) {
                this.detonateFuseBlast(idx);
              } else {
                st.imbalanceTimer = 2.2;
                st.bounces++;
                st.flash = 0.52;
                st.flashColor = '#ef4444';
                st.shake = 9;
                this.audio.playClank();
                this.addPopup('🔥 引信走火！未用一闪触发，弹飞并失衡加速！', '#fca5a5');
                this.launchRebound(610, true);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            }

            this.syncHud();

            if (st.cutCount >= lvl.totalStrings) {
              this.finishGame(true);
              break;
            }

            if (st.strikePowerLeft <= 0) {
              if (!st.passIsPerfect) {
                st.bounces++;
              }
              this.launchRebound(565, true);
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
        const b = Math.max(0, st.bounces);
        if (b <= lvl.parBounces) stars = 3;
        else if (b <= Math.ceil(lvl.parBounces * 1.4)) stars = 2;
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
        `斩断绳线：${st.cutCount} / ${lvl.totalStrings} · 最终兵器：Lv.${st.sharpness} ${spec.name}`,
        `消耗弹跳：${st.bounces} 次（三星 ≤ ${lvl.parBounces} 次）· 最高连闪：${st.maxPerfectStreak} 连`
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
      const flowTxt = st.flowReady ? '✨极意就绪' : `连闪 ${st.perfectStreak}`;
      this.overlay.querySelector('#blade-hud-sub').textContent =
        `余绳 ${rem}/${lvl.totalStrings} · Lv.${st.sharpness} ${spec.name} · ${flowTxt}`;
    }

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

    drawTacticalDial(ctx, cx, cy, st, spec) {
      const r = 52 * Math.min(1.12, spec.scale);
      const curZone = this.getDialZone(st.angle, st.flowReady);
      const perfHalf = st.flowReady ? DIAL_FLOW_HALF : DIAL_PERFECT_HALF;
      const down = Math.PI * 0.5;
      const up = -Math.PI * 0.5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 10;
      ctx.stroke();

      // 1. Red Clank Side Arcs
      const redAlpha = curZone === 'clank' ? 0.78 : 0.28;
      ctx.strokeStyle = `rgba(244, 63, 94, ${redAlpha})`;
      ctx.lineWidth = curZone === 'clank' ? 8 : 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, down + DIAL_SLASH_HALF, down + DIAL_FORGE_MIN);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, down - DIAL_FORGE_MIN, down - DIAL_SLASH_HALF);
      ctx.stroke();

      // 2. Blue Top Active-Forge Arc
      const forgeHalf = Math.PI - DIAL_FORGE_MIN;
      ctx.strokeStyle = curZone === 'forge' ? '#38bdf8' : 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = curZone === 'forge' ? 9 : 6;
      if (curZone === 'forge') { ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 12; }
      ctx.beginPath();
      ctx.arc(cx, cy, r, up - forgeHalf, up + forgeHalf);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 3. Green Bottom Slash Arc
      ctx.strokeStyle = curZone === 'slash' ? '#4ade80' : 'rgba(74, 222, 128, 0.50)';
      ctx.lineWidth = curZone === 'slash' ? 9.5 : 6.5;
      if (curZone === 'slash') { ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 12; }
      ctx.beginPath();
      ctx.arc(cx, cy, r, down - DIAL_SLASH_HALF, down + DIAL_SLASH_HALF);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 4. Golden Core Perfect Arc
      ctx.strokeStyle = curZone === 'perfect' ? '#ffffff' : '#facc15';
      ctx.lineWidth = curZone === 'perfect' ? 12 : 8.5;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = curZone === 'perfect' ? 20 : 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, down - perfHalf, down + perfHalf);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 5. Rotating Live Pointer Dot
      const ptrAng = down + st.angle;
      const px = cx + Math.cos(ptrAng) * r;
      const py = cy + Math.sin(ptrAng) * r;
      const ptrCol = curZone === 'perfect' ? '#facc15' : (curZone === 'slash' ? '#4ade80' : (curZone === 'forge' ? '#38bdf8' : '#f43f5e'));

      ctx.strokeStyle = ptrCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ptrAng) * (r - 12), cy + Math.sin(ptrAng) * (r - 12));
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = ptrCol;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(px, py, curZone === 'perfect' ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 6. Instant 1-Word Action Pill
      const pillText = curZone === 'perfect'
        ? (st.flowReady ? '✨极意一闪' : '★ 一闪')
        : (curZone === 'slash' ? '▼ 稳斩' : (curZone === 'forge' ? '🔨 锻刀+2' : '✗ 弹刀'));
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ptrCol;
      ctx.fillText(pillText, cx, cy + r + 15);
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      const st = this.state;
      const lvl = this.levelDef;
      if (!ctx || !st || !lvl) return;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      ctx.fillStyle = st.frostTimer > 0 ? '#061322' : '#060710';
      ctx.fillRect(0, 0, this.W, this.H);

      if (st.frostTimer > 0) {
        const fg = ctx.createRadialGradient(this.W * 0.5, this.H * 0.5, this.W * 0.2, this.W * 0.5, this.H * 0.5, this.H * 0.65);
        fg.addColorStop(0, 'rgba(56, 189, 248, 0)');
        fg.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, this.W, this.H);
      }

      if (st.flash > 0) {
        ctx.fillStyle = st.flashColor;
        ctx.globalAlpha = st.flash * 0.25;
        ctx.fillRect(0, 0, this.W, this.H);
        ctx.globalAlpha = 1;
      }

      const sx = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
      const sy = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
      ctx.translate(sx, sy);

      const railL = 18;
      const railR = this.W - 18;
      const spanW = railR - railL;
      const centerX = this.W * 0.5;

      ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(railL, 12); ctx.lineTo(railL, this.H - 12);
      ctx.moveTo(railR, 12); ctx.lineTo(railR, this.H - 12);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(centerX, 66); ctx.lineTo(centerX, this.H - 20);
      ctx.stroke();
      ctx.setLineDash([]);

      if (st.flowBeamTimer > 0) {
        ctx.save();
        ctx.fillStyle = '#facc15';
        ctx.globalAlpha = (st.flowBeamTimer / 0.45) * 0.35;
        ctx.fillRect(centerX - 24, 0, 48, this.H);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = (st.flowBeamTimer / 0.45) * 0.65;
        ctx.fillRect(centerX - 7, 0, 14, this.H);
        ctx.restore();
      }

      const spec = getSharpnessSpec(st.sharpness);

      // A. Top 3-Star Bounce Progress Bar + Next-Threshold Warning
      const maxB = Math.max(1, lvl.maxBounces);
      const barX = railL + 6;
      const barW = spanW - 12;
      const barY = 8;
      const barH = 10;
      const ratio = Math.min(1, st.bounces / maxB);
      const star3X = Math.min(1, lvl.parBounces / maxB);
      const star2X = Math.min(1, Math.ceil(lvl.parBounces * 1.4) / maxB);

      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.fillRect(barX, barY, barW, barH);
      const barCol = st.bounces <= lvl.parBounces ? '#4ade80' : (st.bounces <= Math.ceil(lvl.parBounces * 1.4) ? '#fbbf24' : '#f43f5e');
      ctx.fillStyle = barCol;
      ctx.fillRect(barX, barY, barW * (1 - ratio), barH);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(barX + barW * (1 - star3X), barY - 1, 2, barH + 2);
      ctx.fillRect(barX + barW * (1 - star2X), barY - 1, 2, barH + 2);

      const curStarStr = st.bounces <= lvl.parBounces ? '★★★' : (st.bounces <= Math.ceil(lvl.parBounces * 1.4) ? '★★☆' : '★☆☆');
      const nextTough = lvl.strings.find((s) => !s.cut && s.reqSharpness > st.sharpness);
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = barCol;
      ctx.fillText(`${curStarStr} 弹跳 ${st.bounces}/${maxB}`, barX, barY + 19);

      ctx.textAlign = 'right';
      if (nextTough) {
        ctx.fillStyle = '#fda4af';
        ctx.fillText(`⚠ 下一门槛 Lv.${nextTough.reqSharpness}`, barX + barW, barY + 19);
      } else {
        ctx.fillStyle = '#4ade80';
        ctx.fillText('✓ 阶数已达标', barX + barW, barY + 19);
      }

      // B. Active Tactical Buff Badges Row
      const badges = [];
      if (st.flowReady) badges.push({ txt: '✨ 极意：金区×2', bg: 'rgba(202,138,4,0.88)', col: '#fef08a' });
      if (st.armorBreakCharge) badges.push({ txt: '💥 破甲蓄力就绪', bg: 'rgba(21,128,61,0.88)', col: '#bbf7d0' });
      if (st.frostTimer > 0) badges.push({ txt: `❄️ 时缓 ${st.frostTimer.toFixed(1)}s`, bg: 'rgba(3,105,161,0.88)', col: '#e0f2fe' });
      if (st.imbalanceTimer > 0) badges.push({ txt: `⚠ 失衡加速 ${st.imbalanceTimer.toFixed(1)}s`, bg: 'rgba(190,18,60,0.88)', col: '#ffe4e6' });

      if (badges.length > 0) {
        let bx = barX;
        const by = 40;
        ctx.font = '800 10px system-ui, sans-serif';
        ctx.textAlign = 'left';
        for (const b of badges) {
          const bw = ctx.measureText(b.txt).width + 12;
          ctx.fillStyle = b.bg;
          ctx.fillRect(bx, by, bw, 17);
          ctx.fillStyle = b.col;
          ctx.fillText(b.txt, bx + 6, by + 8.5);
          bx += bw + 6;
        }
      } else {
        ctx.textAlign = 'center';
        ctx.font = '900 15px system-ui, sans-serif';
        ctx.fillStyle = spec.blade;
        ctx.fillText(`Lv.${st.sharpness} ${spec.name} · 稳斩${spec.attackLayers}层 / 一闪${spec.attackLayers * 2}层`, centerX, 49, this.W - 40);
      }

      // C. Render Full-Width Tactical Rope Queue
      for (const s of lvl.strings) {
        const y = s.yBase - st.cameraY;
        if (y < 56 || y > this.H + 36) continue;

        if (!s.cut) {
          const canCut = st.sharpness >= s.reqSharpness;
          const isArmor = s.specialType === 'armor';
          const armorOpen = isArmor ? this.isArmorOpen(s, st.animTime) : true;

          ctx.strokeStyle = isArmor ? (armorOpen ? '#4ade80' : '#c084fc') : s.color;
          ctx.lineWidth = s.thickness;
          ctx.beginPath();
          ctx.moveTo(railL + 2, y);
          if (Math.abs(s.bend) > 0.2) {
            ctx.quadraticCurveTo(centerX, y + s.bend * 1.6, railR - 2, y);
          } else {
            ctx.lineTo(railR - 2, y);
          }
          ctx.stroke();

          if (s.specialType === 'spring') {
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(railL + 6, y - 4); ctx.lineTo(railR - 6, y - 4);
            ctx.moveTo(railL + 6, y + 4); ctx.lineTo(railR - 6, y + 4);
            ctx.stroke();
            ctx.setLineDash([]);
            this.drawRopeTag(ctx, railL + 6, y - 10, '⚡弹簧 刀背+3阶', '#22d3ee');
          } else if (isArmor) {
            const gapHalf = armorOpen ? 36 : 4;
            ctx.fillStyle = armorOpen ? 'rgba(22, 163, 74, 0.35)' : 'rgba(126, 34, 206, 0.88)';
            ctx.strokeStyle = armorOpen ? '#4ade80' : '#e879f9';
            ctx.lineWidth = 1.8;
            const leftW = Math.max(10, (spanW * 0.5) - gapHalf - 4);
            ctx.fillRect(railL + 4, y - 6, leftW, 12);
            ctx.strokeRect(railL + 4, y - 6, leftW, 12);
            ctx.fillRect(centerX + gapHalf, y - 6, leftW, 12);
            ctx.strokeRect(centerX + gapHalf, y - 6, leftW, 12);
            if (armorOpen) {
              ctx.fillStyle = '#4ade80';
              ctx.shadowColor = '#4ade80';
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.arc(centerX, y, 6, 0, Math.PI * 2);
              ctx.fill();
              ctx.shadowBlur = 0;
            }
            this.drawRopeTag(ctx, railL + 6, y - 11, armorOpen ? '🛡️铁甲·露核可斩' : '🛡️铁甲·锁定(一闪/破甲)', armorOpen ? '#4ade80' : '#e879f9');
          } else if (s.specialType === 'frost') {
            this.drawRopeTag(ctx, railL + 6, y - 10, '❄️冰晶 时缓3s', '#7dd3fc');
          } else if (s.specialType === 'fuse') {
            const pulse = 0.65 + 0.35 * Math.sin(st.animTime * 12);
            ctx.fillStyle = `rgba(251, 146, 60, ${pulse})`;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(centerX, y, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            this.drawRopeTag(ctx, railL + 6, y - 10, '🔥引信 一闪炸3层', '#fb923c');
          } else if (s.reqSharpness >= 2) {
            ctx.strokeStyle = canCut ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.72)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([7, 6]);
            ctx.beginPath();
            ctx.moveTo(railL + 4, y); ctx.lineTo(railR - 4, y);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          if (s.isBandStart && s.reqSharpness >= 2) {
            const label = canCut ? `Lv.${s.reqSharpness} 可斩` : `需 Lv.${s.reqSharpness}`;
            ctx.font = '800 10px system-ui, sans-serif';
            const tw = ctx.measureText(label).width + 10;
            const bx = railR - tw - 6;
            const by = y - 9;
            ctx.fillStyle = canCut ? 'rgba(22,163,74,0.88)' : 'rgba(220,38,38,0.88)';
            ctx.fillRect(bx, by, tw, 17);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, bx + tw * 0.5, by + 8.5);
          }
        } else {
          const t = s.cutAnim;
          const coilLen = Math.max(10, (1 - t) * (spanW * 0.34));
          ctx.strokeStyle = s.blasted ? '#fb923c' : s.color;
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
          drawCoil(railL + 2, y, 1);
          drawCoil(railR - 2, y, -1);
        }
      }

      for (const ring of st.tapRings) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.life * 0.78);
        ctx.strokeStyle = ring.color || '#facc15';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // D. Spinning Blade + 360° Tactical Dial Ring
      if (!st.won) {
        const by = st.by - st.cameraY;

        if (!st.diveLocked && !st.ended) {
          this.drawTacticalDial(ctx, centerX, by, st, spec);
        }

        for (const tr of st.bladeTrail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, tr.life * 0.36);
          ctx.translate(tr.x, tr.y - st.cameraY);
          ctx.rotate(tr.angle);
          ctx.scale(tr.scale, tr.scale);
          ctx.shadowColor = tr.color;
          ctx.shadowBlur = 18;
          this.drawWeaponShape(ctx, { ...spec, blade: tr.color, rim: tr.color, glow: tr.color }, st.animTime);
          ctx.restore();
        }

        ctx.save();
        ctx.translate(centerX, by);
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
        ctx.font = '800 13.5px system-ui, sans-serif';
        ctx.fillStyle = pop.color;
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, centerX, pop.y, this.W - 28);
        ctx.restore();
      }

      if (st.hintFade > 0.05 && !st.ended) {
        ctx.save();
        ctx.globalAlpha = st.hintFade * 0.9;
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText('看指针按下：金=一闪免跳 · 绿=稳斩 · 蓝=锻刀+2 · 红=弹刀', centerX, this.H - 18);
        ctx.restore();
      }

      ctx.restore();
    }

    drawRopeTag(ctx, x, y, text, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.font = '900 10px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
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
              <div class="bgc-codex-sub">蓝区主动锻击 +2 阶 · 金区一闪免跳升阶 · 20 种唯一发光刃形态</div>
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
            <span class="bgc-weapon-atk">稳斩${spec.attackLayers} / 一闪${spec.attackLayers * 2}层</span>
          </div>
          <canvas class="bgc-weapon-canvas" width="${Math.round(108 * dpr)}" height="${Math.round(92 * dpr)}"></canvas>
          <div class="bgc-weapon-name">${spec.name}</div>
          <div class="bgc-weapon-spec">臂展 ${spec.reach} · 战术罗盘适配</div>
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
      tag: '一闪罗盘',
      desc: '纯单键360°战术罗盘：金区一闪、蓝区锻刀、四类连锁弦博弈',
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
