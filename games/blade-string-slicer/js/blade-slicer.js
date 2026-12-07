/* BlueWebGameCollection — Game #2: 飞刀斩弦 (Blade String Slicer — Reborn Original Trampoline Edition)
 * Built on the pure, organic 2D elastic tilted-string trampoline foundation:
 * - Natural 2D Elastic Physics: Tilted spring-damped ropes + elastic side-rail rebounds + smooth continuous spin (zero angle teleportation, zero auto-align cheat).
 * - Tactile 1-Thumb Directional Strike: Tap Left / Center / Right to drive the blade along a real diagonal vector (snag aerial 🔨Anvils / ⚡Auras, dodge or stomp sliding 🛡️Shields) while locking in your timed blade pose.
 * - True Momentum × Resistance Slicing: High-apex dives build higher impact velocity for up to +50% deeper multi-layer cuts, with physical V-bend string tension drag on every severed cord.
 * - Shield Whetstone Risk/Reward & Anti-AFK Rope Fatigue:
 *     • Blade-Edge into higher 🛡️Shield -> Chips edge (-2 Lv) & recoils!
 *     • Blade-Back stomp onto 🛡️Shield -> Whetstone Super-Forge (+2 Lv) & shatters shield into a high jump!
 *     • Blade-Back on fresh string -> +1 Lv once per string (rope dims after tempering; must slice deeper to progress).
 * - 20 Distinctive Weapons with Unique Attack Surfaces (cutArcs matching actual glowing rims, from 54° surgical spears & 3-way shurikens to 158° chakrams) and Unique Penetration / Weight / Shield-Break traits!
 */
(function () {
  const MAX_LEVEL = 20;
  const SHAPE_LOCK_KEY = 'bgc_blade_shapelock_v2';

  const BAND_PALETTE = [
    '#f8fafc', '#4ade80', '#38bdf8', '#22d3ee', '#f472b6',
    '#facc15', '#fb923c', '#f87171', '#a855f7', '#34d399'
  ];

  // 20 Unique Weapons — Each with authentic Attack Surface Arcs (cutArcs: [centerRad, halfRad] where 0 = tip straight down,
  // +rad = right/front curved belly), Penetration Multiplier (penMult), Hit Width, Weight/Gravity, Spin Speed & Special Traits!
  const WEAPON_TIERS = [
    {
      level: 1, shape: 'dagger', reach: 32, name: '霜影短匕', styleTag: '均衡短刃',
      cutArcs: [[0, 0.72]], arcLabel: '82°双刃尖', penMult: 1.00, hitWidth: 1.00, gravMult: 0.95, spinMult: 1.05,
      ropePierce: 0, shieldBreak: 0, trait: '轻灵均衡 · 标准双刃刺击',
      blade: '#cbd5e1', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(56,189,248,0.65)', hilt: '#64748b'
    },
    {
      level: 2, shape: 'cleaver', reach: 34, name: '断骨菜刀', styleTag: '偏锋重斩',
      cutArcs: [[0.26, 0.82]], arcLabel: '94°侧腹宽刃', penMult: 1.18, hitWidth: 1.15, gravMult: 1.08, spinMult: 0.92,
      ropePierce: 0, shieldBreak: 1, trait: '厚背沉腹 · 破盾门槛-1',
      blade: '#94a3b8', edge: '#fef08a', rim: '#facc15', glow: 'rgba(250,204,21,0.75)', hilt: '#92400e'
    },
    {
      level: 3, shape: 'scimitar', reach: 38, name: '月牙弯刀', styleTag: '弧腹快刃',
      cutArcs: [[0.28, 0.88]], arcLabel: '101°弯月弧刃', penMult: 1.08, hitWidth: 1.10, gravMult: 0.98, spinMult: 1.04,
      ropePierce: 0, shieldBreak: 0, trait: '百弧顺劈 · 切入丝滑',
      blade: '#fde68a', edge: '#ffffff', rim: '#f59e0b', glow: 'rgba(245,158,11,0.78)', hilt: '#b45309'
    },
    {
      level: 4, shape: 'shears', reach: 36, name: '剪铁巨剪', styleTag: '双叉破盾',
      cutArcs: [[0, 0.94]], arcLabel: '108°张口双剪', penMult: 1.05, hitWidth: 1.30, gravMult: 1.02, spinMult: 0.96,
      ropePierce: 0, shieldBreak: 2, trait: '宽幅剪刃 · 破盾门槛-2',
      blade: '#cbd5e1', edge: '#ffffff', rim: '#f97316', glow: 'rgba(249,115,22,0.78)', hilt: '#c2410c'
    },
    {
      level: 5, shape: 'buzzsaw', reach: 35, name: '疾风圆锯', styleTag: '宽弧环锯',
      cutArcs: [[0, 1.33]], arcLabel: '152°半圆环锯', penMult: 0.88, hitWidth: 1.24, gravMult: 1.00, spinMult: 0.98,
      ropePierce: 0, shieldBreak: 0, trait: '超大攻击面 · 极易切入',
      blade: '#94a3b8', edge: '#fef08a', rim: '#fb923c', glow: 'rgba(251,146,60,0.82)', hilt: '#7c2d12'
    },
    {
      level: 6, shape: 'guandao', reach: 42, name: '青龙偃月', styleTag: '重装关刀',
      cutArcs: [[0.24, 0.86]], arcLabel: '98°青龙大刀', penMult: 1.34, hitWidth: 1.26, gravMult: 1.16, spinMult: 0.82,
      ropePierce: 0, shieldBreak: 1, trait: '沉稳慢旋 · 高空重劈高势能',
      blade: '#34d399', edge: '#ecfdf5', rim: '#10b981', glow: 'rgba(16,185,129,0.84)', hilt: '#065f46'
    },
    {
      level: 7, shape: 'scythe', reach: 40, name: '星陨死神镰', styleTag: '横扫巨镰',
      cutArcs: [[0.14, 1.18]], arcLabel: '135°横扫镰刃', penMult: 1.02, hitWidth: 1.38, gravMult: 1.03, spinMult: 0.92,
      ropePierce: 0, shieldBreak: 0, trait: '超宽横扫 · 拾取道具范围+35%',
      blade: '#ec4899', edge: '#ffffff', rim: '#f472b6', glow: 'rgba(236,72,153,0.86)', hilt: '#581c87'
    },
    {
      level: 8, shape: 'shuriken', reach: 35, name: '疾风十字镖', styleTag: '三向奇刃',
      cutArcs: [[0, 0.46], [1.57, 0.42], [-1.57, 0.42]], arcLabel: '3×50°三向镖刃', penMult: 0.94, hitWidth: 1.18, gravMult: 0.88, spinMult: 1.15,
      ropePierce: 0, shieldBreak: 0, trait: '左/右/下三向皆刃 · 顶环淬锋',
      blade: '#38bdf8', edge: '#ffffff', rim: '#0ea5e9', glow: 'rgba(56,189,248,0.86)', hilt: '#0369a1'
    },
    {
      level: 9, shape: 'trident', reach: 43, name: '雷霆三叉戟', styleTag: '三叉穿刺',
      cutArcs: [[0, 0.58]], arcLabel: '66°三叉戟尖', penMult: 1.48, hitWidth: 1.28, gravMult: 1.08, spinMult: 0.90,
      ropePierce: 1, shieldBreak: 1, trait: '1.48×高穿刺 · 越1阶破绳',
      blade: '#60a5fa', edge: '#ffffff', rim: '#3b82f6', glow: 'rgba(96,165,250,0.88)', hilt: '#1e40af'
    },
    {
      level: 10, shape: 'sawblade', reach: 42, name: '虎齿锯刀', styleTag: '撕裂锯刃',
      cutArcs: [[0.22, 0.84]], arcLabel: '96°虎齿侧锋', penMult: 1.26, hitWidth: 1.12, gravMult: 1.05, spinMult: 0.94,
      ropePierce: 0, shieldBreak: 1, trait: '锯齿咬合 · 1.26×穿透破盾-1',
      blade: '#fb923c', edge: '#fef08a', rim: '#ef4444', glow: 'rgba(239,68,68,0.88)', hilt: '#7f1d1d'
    },
    {
      level: 11, shape: 'chainsaw', reach: 46, name: '紫极电锯刃', styleTag: '重装链锯',
      cutArcs: [[0, 1.02]], arcLabel: '116°双侧链锯', penMult: 1.38, hitWidth: 1.22, gravMult: 1.15, spinMult: 0.84,
      ropePierce: 0, shieldBreak: 2, trait: '双侧链锯 · 1.38×穿透强力碎盾',
      blade: '#a855f7', edge: '#ffffff', rim: '#e879f9', glow: 'rgba(168,85,247,0.92)', hilt: '#312e81'
    },
    {
      level: 12, shape: 'icicle', reach: 46, name: '寒冰晶锥枪', styleTag: '极窄超穿',
      cutArcs: [[0, 0.47]], arcLabel: '54°极窄冰枪尖', penMult: 1.72, hitWidth: 0.98, gravMult: 1.06, spinMult: 0.91,
      ropePierce: 2, shieldBreak: 0, trait: '54°窄枪尖 · 1.72×极深贯穿+越2阶',
      blade: '#67e8f9', edge: '#ffffff', rim: '#22d3ee', glow: 'rgba(34,211,238,0.92)', hilt: '#0e7490'
    },
    {
      level: 13, shape: 'twinblade', reach: 44, name: '烈阳双刃叉', styleTag: '双锋破甲',
      cutArcs: [[0, 0.78]], arcLabel: '90°烈阳双叉', penMult: 1.30, hitWidth: 1.28, gravMult: 1.04, spinMult: 0.96,
      ropePierce: 1, shieldBreak: 1, trait: '双叉炎刃 · 越1阶破绳+破盾-1',
      blade: '#f59e0b', edge: '#ffffff', rim: '#fde047', glow: 'rgba(250,204,21,0.92)', hilt: '#9a3412'
    },
    {
      level: 14, shape: 'warfan', reach: 38, name: '绯红钢刃扇', styleTag: '极宽扇刃',
      cutArcs: [[0, 1.36]], arcLabel: '156°铁扇宽弧', penMult: 0.90, hitWidth: 1.42, gravMult: 0.90, spinMult: 1.04,
      ropePierce: 0, shieldBreak: 0, trait: '156°极宽扇面 · 掠夺空中道具极强',
      blade: '#f43f5e', edge: '#ffffff', rim: '#fda4af', glow: 'rgba(244,63,94,0.92)', hilt: '#881337'
    },
    {
      level: 15, shape: 'odachi', reach: 50, name: '赤龙斩马刀', styleTag: '窄锋神斩',
      cutArcs: [[0.14, 0.54]], arcLabel: '62°大太刀锋', penMult: 1.66, hitWidth: 1.08, gravMult: 1.14, spinMult: 0.85,
      ropePierce: 1, shieldBreak: 1, trait: '62°窄长太刀 · 1.66×势能一刀到底',
      blade: '#ef4444', edge: '#ffffff', rim: '#fbbf24', glow: 'rgba(239,68,68,0.94)', hilt: '#7f1d1d'
    },
    {
      level: 16, shape: 'lightsaber', reach: 48, name: '星河光束剑', styleTag: '光束全刃',
      cutArcs: [[0, 1.12]], arcLabel: '128°等离子剑', penMult: 1.35, hitWidth: 1.16, gravMult: 0.94, spinMult: 1.02,
      ropePierce: 1, shieldBreak: 1, trait: '128°双面光刃 · 低阻穿透1.35×',
      blade: '#22d3ee', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(34,211,238,0.96)', hilt: '#334155'
    },
    {
      level: 17, shape: 'drill', reach: 47, name: '裂空螺旋钻', styleTag: '钻头贯通',
      cutArcs: [[0, 0.52]], arcLabel: '60°螺旋钻尖', penMult: 1.78, hitWidth: 1.14, gravMult: 1.18, spinMult: 0.84,
      ropePierce: 2, shieldBreak: 2, trait: '60°重钻尖 · 1.78×最高贯穿+强碎盾',
      blade: '#2dd4bf', edge: '#ffffff', rim: '#5eead4', glow: 'rgba(45,212,191,0.95)', hilt: '#115e59'
    },
    {
      level: 18, shape: 'whipblade', reach: 49, name: '天罚雷电刃', styleTag: '折光雷刃',
      cutArcs: [[0.10, 0.96]], arcLabel: '110°闪电曲刃', penMult: 1.40, hitWidth: 1.24, gravMult: 0.98, spinMult: 1.03,
      ropePierce: 1, shieldBreak: 1, trait: '110°雷电曲刃 · 灵动高穿1.40×',
      blade: '#818cf8', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(129,140,248,0.96)', hilt: '#312e81'
    },
    {
      level: 19, shape: 'chakram', reach: 42, name: '虚空弦月轮', styleTag: '满月环刃',
      cutArcs: [[0, 1.38]], arcLabel: '158°满月环刃', penMult: 1.12, hitWidth: 1.36, gravMult: 0.92, spinMult: 1.06,
      ropePierce: 1, shieldBreak: 0, trait: '158°全场最宽环刃 · 零失误连切',
      blade: '#e879f9', edge: '#ffffff', rim: '#f0abfc', glow: 'rgba(232,121,249,0.96)', hilt: '#4a044e'
    },
    {
      level: 20, shape: 'genesis', reach: 52, name: '创世神兵·终焉', styleTag: '终焉双修',
      cutArcs: [[0, 1.15]], arcLabel: '132°创世圣刃', penMult: 1.68, hitWidth: 1.36, gravMult: 1.12, spinMult: 0.88,
      ropePierce: 2, shieldBreak: 2, trait: '132°宽刃+1.68×神穿 · 全能终极神兵',
      blade: '#facc15', edge: '#ffffff', rim: '#38bdf8', glow: 'rgba(250,204,21,0.98)', hilt: '#b45309'
    }
  ];

  const AIR_ITEM_TYPES = [
    { type: 'anvil',  icon: '🔨', label: '铁砧+2阶', color: '#facc15', bg: '#422006' },
    { type: 'aura',   icon: '⚡', label: '满势重劈', color: '#38bdf8', bg: '#082f49' },
    { type: 'steady', icon: '⏱️', label: '稳刃+2跳', color: '#4ade80', bg: '#052e16' }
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

  function normalizeRad(a) {
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  function angleDiff(a, b) {
    return Math.abs(normalizeRad(a - b));
  }

  // Check if current rotation `angle` places ANY of the weapon's glowing cutting arcs facing downward toward the rope!
  function isWeaponCuttingAngle(angle, spec) {
    const norm = normalizeRad(angle);
    for (let i = 0; i < spec.cutArcs.length; i++) {
      const [center, half] = spec.cutArcs[i];
      if (angleDiff(norm, center) <= half) return true;
    }
    return false;
  }

  // Combines current Sharpness Tier (1..20 progression) with either Auto-Morph weapon or Player-Locked Weapon Archetype!
  function getWeaponSpec(sharpness, lockedShapeLv) {
    const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(sharpness || 1)));
    const shapeIdx = (lockedShapeLv >= 1 && lockedShapeLv <= MAX_LEVEL) ? (lockedShapeLv - 1) : (lv - 1);
    const base = WEAPON_TIERS[shapeIdx];
    const baseLayers = Math.max(1, Math.round((1 + lv * 0.62) * base.penMult));
    return {
      ...base,
      sharpnessLv: lv,
      baseLayers,
      scale: Math.min(1.22, 0.90 + (lv - 1) * 0.017),
      gravity: 760 * base.gravMult
    };
  }

  function clampSpin(w, spec) {
    const maxW = 3.8 * ((spec && spec.spinMult) || 1.0);
    return Math.max(-maxW, Math.min(maxW, w));
  }

  function readStorage(key, fallback) {
    try {
      const v = typeof window !== 'undefined' && window.localStorage && window.localStorage.getItem(key);
      return v || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStorage(key, val) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(key, String(val));
    } catch (e) { /* ignore */ }
  }

  // 4 Heavy Cyberpunk / Darksynth BGM Tracks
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
    playTap(isEdgeReady) {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isEdgeReady ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isEdgeReady ? 420 : 280, now);
      osc.frequency.exponentialRampToValueAtTime(isEdgeReady ? 190 : 150, now + 0.06);
      gain.gain.setValueAtTime(0.09, now);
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
      const freq = scale[Math.min(scale.length - 1, Math.max(0, (step || 0) % scale.length))] * (step >= 12 ? 1.22 : 1);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.14);
    }
    playTemperBounce(newLevel, isShieldStomp) {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const boing = ctx.createOscillator();
      const bg = ctx.createGain();
      boing.type = 'sine';
      boing.frequency.setValueAtTime(isShieldStomp ? 210 : 155, now);
      boing.frequency.exponentialRampToValueAtTime(isShieldStomp ? 520 : 320, now + 0.14);
      bg.gain.setValueAtTime(0.15, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      boing.connect(bg); bg.connect(ctx.destination);
      boing.start(now); boing.stop(now + 0.17);

      const baseF = 440 * Math.pow(1.055, Math.min(19, Math.max(0, (newLevel || 1) - 1)));
      [baseF, baseF * (isShieldStomp ? 1.5 : 1.25)].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + 0.03 + i * 0.04);
        g.gain.setValueAtTime(0.11, now + 0.03 + i * 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22 + i * 0.04);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + 0.03 + i * 0.04); osc.stop(now + 0.24 + i * 0.04);
      });
    }
    playBlocked(metallic) {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = metallic ? 'square' : 'sine';
      osc.frequency.setValueAtTime(metallic ? 460 : 170, now);
      osc.frequency.exponentialRampToValueAtTime(metallic ? 190 : 250, now + 0.12);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.15);
    }
    playDowngrade() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [420, 270].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + i * 0.04 + 0.13);
        g.gain.setValueAtTime(0.13, now + i * 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.15);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.04); osc.stop(now + i * 0.04 + 0.16);
      });
    }
    playItemPickup() {
      if (this.isMuted()) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 880, 1174.66].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.03);
        g.gain.setValueAtTime(0.11, now + i * 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.03 + 0.18);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.03); osc.stop(now + i * 0.03 + 0.2);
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
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.42);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.44);
      });
    }
  }

  const BLADE_STAGE_ADJS = [
    '寒芒', '淬锋', '破盾', '飞星', '重劈', '疾电', '裂空', '踏盾',
    '星陨', '无双', '赤龙', '紫极', '玄冰', '雷霆', '虚空', '终焉'
  ];
  const BLADE_STAGE_NOUNS = [
    '试炼', '琴阵', '剑狱', '断弦', '千钧', '锋芒', '破局', '绝壁',
    '刃舞', '神锋', '千弦', '极境'
  ];
  const BLADE_CHAPTER_REALMS = [
    '初试锋芒', '弹弦淬火', '踏盾神锻', '高空重劈', '百兵演武',
    '雷霆断弦', '星陨刀阵', '紫极神兵', '裂空剑狱', '创世终焉'
  ];

  function getBladeChapterName(ch) {
    if (!ch) return '第 1 章 · 初试锋芒';
    const id = Math.max(1, Number(ch.id) || 1);
    const realm = BLADE_CHAPTER_REALMS[(id - 1) % BLADE_CHAPTER_REALMS.length];
    const cycle = Math.floor((id - 1) / BLADE_CHAPTER_REALMS.length);
    const suffix = cycle === 0 ? '' : `·${cycle + 1}阶`;
    return `第 ${id} 章 · ${realm}${suffix}`;
  }

  function computeMaxReqSharpness(levelId) {
    if (levelId >= 71) return 20;
    if (levelId >= 45) return 16;
    if (levelId >= 25) return 12;
    if (levelId >= 12) return 9;
    if (levelId >= 5) return 6;
    if (levelId >= 2) return 4;
    return 3;
  }

  function getBladeLevelMeta(levelId) {
    const id = Math.max(1, Number(levelId) || 1);
    const totalStrings = Math.min(70, Math.round(20 + Math.min(42, Math.floor(Math.sqrt(id) * 3.6)) + (id % 4)));
    const maxReqSharpness = computeMaxReqSharpness(id);
    const tierSpec = getWeaponSpec(maxReqSharpness, 0);
    const adj = BLADE_STAGE_ADJS[(id * 3 + maxReqSharpness) % BLADE_STAGE_ADJS.length];
    const noun = BLADE_STAGE_NOUNS[(id * 5 + Math.floor(id / 7)) % BLADE_STAGE_NOUNS.length];
    const title = id === 1 ? '霜影弹弦' : `${adj}${noun}`;
    const subtitle = `${totalStrings}层斜弦 · 绳Lv.${maxReqSharpness} · ${tierSpec.name}`;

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
        bg.addColorStop(0, locked ? '#1e2436' : '#1c1836');
        bg.addColorStop(1, locked ? '#141826' : '#0b0d1a');
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.clip();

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

  function generateBladeLevel(levelId) {
    const rng = mulberry32(levelId * 2654435761 + 424242);
    const tierProg = Math.min(1, (levelId - 1) / 80);
    const totalStrings = Math.min(70, Math.round(20 + Math.min(42, Math.floor(Math.sqrt(levelId) * 3.6)) + (levelId % 4)));
    const maxReqSharpness = computeMaxReqSharpness(levelId);

    const paletteOffset = (levelId - 1) % BAND_PALETTE.length;
    const strings = [];

    let currentTilt = (levelId % 2 === 0 ? 1 : -1) * 7;
    let tiltHold = 3 + Math.floor(rng() * 3);

    const plateChance = 0.22 + tierProg * 0.14;
    let lastPlateIdx = -2;
    let plateCount = 0;

    for (let i = 0; i < totalStrings; i++) {
      const progress = i / Math.max(1, totalStrings - 1);
      const reqSharpness = Math.min(MAX_LEVEL, Math.min(maxReqSharpness, 1 + Math.floor(progress * maxReqSharpness)));
      const colorIdx = (paletteOffset + Math.floor(progress * Math.min(BAND_PALETTE.length, 4 + Math.ceil(maxReqSharpness * 0.4)))) % BAND_PALETTE.length;
      const isBandStart = (i === 0) || (reqSharpness > strings[i - 1].reqSharpness);

      if (i > 0) {
        tiltHold--;
        if (tiltHold <= 0) {
          const maxTiltPx = 9 + tierProg * 9;
          const flip = rng() < 0.72 ? -Math.sign(currentTilt || 1) : (rng() < 0.5 ? 1 : -1);
          currentTilt = flip * (5.5 + rng() * maxTiltPx);
          tiltHold = 3 + Math.floor(rng() * 3);
        }
      }

      const guards = [];
      const canPlacePlate = i >= 2 && i < totalStrings - 1 && (i - lastPlateIdx >= 2);
      if (canPlacePlate && (rng() < plateChance || (plateCount < 2 && i === Math.floor(totalStrings * 0.35)))) {
        lastPlateIdx = i;
        plateCount++;
        const extraLv = (i > totalStrings * 0.45 && rng() < 0.45) ? 2 : 1;
        const plateLevel = Math.min(MAX_LEVEL, reqSharpness + extraLv);
        guards.push({
          level: plateLevel,
          u: 0.22 + rng() * 0.56,
          dir: rng() < 0.5 ? 1 : -1,
          speed: 0.18 + rng() * 0.12 + tierProg * 0.10,
          halfW: 0.105 + Math.min(0.025, Math.floor(plateLevel / 5) * 0.006),
          broken: false
        });
      }

      strings.push({
        idx: i,
        yBase: 295 + i * 24,
        tiltOffset: currentTilt,
        color: BAND_PALETTE[colorIdx],
        reqSharpness,
        thickness: Math.min(9.2, 2.5 + (reqSharpness - 1) * 0.38),
        isBandStart,
        guards,
        cut: false,
        forged: false, // Each fresh string grants +1 tier on first blade-back bounce only!
        bend: 0,
        bendVel: 0,
        bendU: 0.5,
        cutAnim: 0
      });
    }

    // Tight, skill-rewarding bounce budget (1.5x fail ceiling so shield-chips & careless bounces carry real danger!)
    const temperSteps = Math.max(1, Math.ceil((maxReqSharpness - 1) * 0.55));
    const avgCutPerStrike = Math.max(2.4, (2 + maxReqSharpness * 0.55));
    const parBounces = Math.max(8, temperSteps + Math.ceil(totalStrings / avgCutPerStrike) + 2);
    const maxBounces = Math.max(parBounces + 5, Math.ceil(parBounces * 1.52));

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
      this.codexEl = null;
      this.rafId = 0;
      this.active = false;
      const savedShape = Number(readStorage(SHAPE_LOCK_KEY, '0')) || 0;
      this.lockedShapeLv = (savedShape >= 1 && savedShape <= MAX_LEVEL) ? savedShape : 0; // 0 = auto-morph Lv.1->20
      this.levelIndex = 0;
      this.levelDef = null;
      this.lastTs = 0;
      this.W = 360;
      this.H = 600;
      this.dpr = 2;
      this.state = null;
    }

    getCurrentSpec() {
      const sharp = (this.state && this.state.sharpness) || 1;
      return getWeaponSpec(sharp, this.lockedShapeLv);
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
            <button class="blade-hud-btn codex-btn" id="blade-btn-codex" type="button">🗡️器型</button>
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

      const onCanvasTap = (clientX, clientY) => {
        if (!this.active || !this.state || this.state.ended) return;
        const rect = this.canvas.getBoundingClientRect();
        const x = ((clientX - rect.left) / Math.max(1, rect.width)) * this.W;
        const y = ((clientY - rect.top) / Math.max(1, rect.height)) * this.H;
        this.applyDirectionalTap(x, y);
      };

      this.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.changedTouches && e.changedTouches[0];
        if (t) onCanvasTap(t.clientX, t.clientY);
      }, { passive: false });

      this.canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) onCanvasTap(e.clientX, e.clientY);
      });

      window.addEventListener('keydown', (e) => {
        if (!this.active || !this.state || e.repeat) return;
        if (this.state.ended) {
          if (!this.state.won && e.code === 'Space') this.startLevel(this.levelIndex);
          return;
        }
        if (e.code === 'ArrowLeft') {
          e.preventDefault();
          this.applyDirectionalTap(this.W * 0.16, this.H * 0.6);
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          this.applyDirectionalTap(this.W * 0.84, this.H * 0.6);
        } else if (e.code === 'Space' || e.code === 'ArrowDown') {
          e.preventDefault();
          const railL = 18;
          const spanW = Math.max(100, this.W - 36);
          this.applyDirectionalTap(railL + this.state.bx * spanW, this.H * 0.6);
        }
      });

      window.addEventListener('resize', () => {
        if (this.active) this.resize();
      });
    }

    setLockedShape(lv) {
      const clean = (lv >= 1 && lv <= MAX_LEVEL) ? Math.floor(lv) : 0;
      this.lockedShapeLv = clean;
      writeStorage(SHAPE_LOCK_KEY, clean);
      this.syncCodexSelection();
      if (this.state) {
        const spec = this.getCurrentSpec();
        this.addPopup(
          clean > 0
            ? `🗡️ 器型流派：${spec.name}（${spec.arcLabel} · 穿透×${spec.penMult.toFixed(2)}）`
            : '🔄 默认进化：随锋利等级 Lv.1→20 自动幻化百兵',
          spec.rim
        );
        this.syncHud();
      }
    }

    // Pure Physical Directional Strike (NO angle teleportation, NO auto-align cheat!)
    applyDirectionalTap(tapX, tapY) {
      const st = this.state;
      if (!st || st.ended) return;
      // Limit to 2 air-strikes per bounce so high velocity genuinely rewards waiting for high apex!
      if (st.tapsThisBounce >= 2) {
        this.addPopup('每跳限发力 2 次（等弹高蓄满势能再劈更深！）', '#94a3b8');
        return;
      }

      const spec = this.getCurrentSpec();
      const railL = 18;
      const spanW = Math.max(100, this.W - 36);
      const bladeX = railL + st.bx * spanW;
      const bladeY = st.by - st.cameraY;
      const edgeReady = isWeaponCuttingAngle(st.angle, spec);

      this.audio.ensure();
      this.audio.playTap(edgeReady);

      st.tapsThisBounce++;
      st.activeDive = true;

      // 1. Directional Horizontal Vector toward finger tap X!
      const dxNorm = Math.max(-1, Math.min(1, (tapX - bladeX) / (spanW * 0.45)));
      st.vxPx = st.vxPx * 0.35 + dxNorm * 260;

      // 2. Crisp Downward Drive (preserves apex altitude advantage instead of flattening velocity!)
      if (st.tapsThisBounce === 1) {
        st.vy = Math.max(290, st.vy + 330);
      } else {
        st.vy = Math.max(st.vy, 340) + 110;
      }

      // 3. Smooth Angular Stabilization (zero angle snap — keeps the exact cutting/forging pose the player timed!)
      st.angVel = clampSpin(st.angVel * 0.28, spec);
      st.hintFade = Math.max(0, st.hintFade - 0.28);

      const ringCol = edgeReady ? '#4ade80' : '#38bdf8';
      st.tapRings.push({
        x: bladeX,
        y: bladeY,
        tx: tapX,
        ty: Math.max(bladeY + 24, Math.min(bladeY + 90, tapY)),
        r: 15 * spec.scale,
        color: ringCol,
        life: 1
      });
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      this.W = Math.max(280, Math.floor(rect.width || 360));
      this.H = Math.max(420, Math.floor(rect.height || 580));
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
      this.levelDef = generateBladeLevel(baseLvl.id);

      if (this.overlay) {
        const rb = this.overlay.querySelector('#blade-result-backdrop');
        if (rb) rb.classList.remove('open');
      }

      const initSpec = getWeaponSpec(1, this.lockedShapeLv);
      this.state = {
        bx: 0.5,
        by: 132,
        vxPx: 0,
        vy: -95,
        angle: -0.85,
        angVel: 2.35 * initSpec.spinMult,
        sharpness: 1,
        maxSharpness: 1,
        kineticEnergy: 0,
        layersCutThisPass: 0,
        inSlicePass: false,
        activeDive: false,
        auraCharged: false,
        tapsThisBounce: 0,
        combo: 0,
        maxCombo: 0,
        bounces: 0,
        bonusBounces: 0,
        cutCount: 0,
        shieldsSmashed: 0,
        shieldsStomped: 0,
        cameraY: 0,
        targetCamY: 0,
        animTime: 0,
        hitstopTimer: 0,
        itemSpawnTimer: 1.4,
        airItems: [],
        bladeTrail: [],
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
      const refY = firstUncut ? firstUncut.yBase : 295;
      const pool = [AIR_ITEM_TYPES[0], AIR_ITEM_TYPES[0], AIR_ITEM_TYPES[1], AIR_ITEM_TYPES[2]];
      const meta = pool[Math.floor(Math.random() * pool.length)];
      st.airItems.push({
        ...meta,
        u: 0.18 + Math.random() * 0.64,
        yOffset: -115 - Math.random() * 65,
        baseY: refY - 120 - Math.random() * 60,
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: 0.12 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        r: 18,
        collected: false
      });
    }

    collectAirItem(item) {
      const st = this.state;
      item.collected = true;
      this.audio.playItemPickup();
      st.flash = 0.45;
      st.flashColor = item.color;
      st.shake = 4.5;

      const railL = 18;
      const spanW = Math.max(100, this.W - 36);
      this.spawnSparks(railL + item.u * spanW, item.baseY - st.cameraY, item.color, 16);

      if (item.type === 'anvil') {
        const oldLv = st.sharpness;
        st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 2);
        if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
        const spec = this.getCurrentSpec();
        this.addPopup(`🔨 空中铁砧！Lv.${oldLv} → Lv.${st.sharpness} ${spec.name}`, '#fde047');
      } else if (item.type === 'aura') {
        st.auraCharged = true;
        this.addPopup('⚡ 剑气蓄满！下次刃口斩击穿透 ×1.6 + 强碎护盾！', '#38bdf8');
      } else if (item.type === 'steady') {
        const spec = this.getCurrentSpec();
        st.angVel = clampSpin(st.angVel * 0.45, spec);
        st.bonusBounces += 2;
        this.addPopup('⏱️ 凝时稳刃！旋转放缓 +2 次弹跳预算', '#4ade80');
      }
      this.syncHud();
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
      for (let i = 0; i < count && st.particles.length < 200; i++) {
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
      if (!this.state) return;
      this.state.popups.push({ text, color, y: 120, life: 1 });
    }

    reboundAlongRope(s, speedBoost, spinBoost) {
      const st = this.state;
      const spec = this.getCurrentSpec();
      const { nx, ny } = this.getStringNormal(s);
      const gravComp = Math.sqrt(spec.gravity / 760);
      const speed = (speedBoost || 555) * gravComp;
      const scatter = (Math.random() - 0.5) * 48;
      let centerAssist = 0;
      if (st.bx < 0.20) centerAssist = 135 * (0.20 - st.bx) / 0.20;
      else if (st.bx > 0.80) centerAssist = -135 * (st.bx - 0.80) / 0.20;

      st.vxPx = st.vxPx * 0.30 + nx * speed * 0.94 + scatter + centerAssist;
      st.vxPx = Math.max(-280, Math.min(280, st.vxPx));
      st.vy = Math.min(-465 * gravComp, ny * speed);
      st.inSlicePass = false;
      st.activeDive = false;
      st.tapsThisBounce = 0;
      st.kineticEnergy = 0;
      st.layersCutThisPass = 0;

      // Ensure crisp, readable continuous rotation on rebound (never stalls at 0!)
      const slopeSign = nx >= 0 ? 1 : -1;
      const baseSpin = (2.25 + Math.abs(nx) * 1.4) * spec.spinMult * (spinBoost || 1.0);
      const dir = Math.random() < 0.72 ? slopeSign : -slopeSign;
      st.angVel = clampSpin(dir * baseSpin, spec);
    }

    update(dt) {
      const st = this.state;
      const lvl = this.levelDef;
      if (!st || !lvl) return;
      st.animTime += dt;

      if (st.hitstopTimer > 0) {
        st.hitstopTimer = Math.max(0, st.hitstopTimer - dt);
        if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 18);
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
        st.popups[i].y -= 36 * dt; st.popups[i].life -= dt * 1.0;
        if (st.popups[i].life <= 0) st.popups.splice(i, 1);
      }
      for (let i = st.tapRings.length - 1; i >= 0; i--) {
        st.tapRings[i].r += 125 * dt; st.tapRings[i].life -= dt * 4.2;
        if (st.tapRings[i].life <= 0) st.tapRings.splice(i, 1);
      }
      for (let i = st.bladeTrail.length - 1; i >= 0; i--) {
        st.bladeTrail[i].life -= dt * 6.0;
        if (st.bladeTrail[i].life <= 0) st.bladeTrail.splice(i, 1);
      }
      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);
      if (st.flash > 0) st.flash = Math.max(0, st.flash - dt * 2.8);

      for (const s of lvl.strings) {
        if (s.cut) {
          s.cutAnim = Math.min(1, s.cutAnim + dt * 4.8);
        } else {
          if (Math.abs(s.bend) > 0.05 || Math.abs(s.bendVel) > 0.05) {
            const k = 225, damp = 9.5;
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
      const spec = this.getCurrentSpec();

      // Aerial Power-Ups (wider weapons like Scythe/WarFan/Chakram have larger pickup reach!)
      const firstUncut = lvl.strings.find((s) => !s.cut);
      const topRopeY = firstUncut ? firstUncut.yBase : 295;
      st.itemSpawnTimer -= dt;
      if (st.itemSpawnTimer <= 0 && st.airItems.length < 2) {
        this.spawnAirItem();
        st.itemSpawnTimer = 4.0 + Math.random() * 1.5;
      }
      const bladeXpx = railL + st.bx * spanW;
      const pickupReach = (22 * spec.scale) * Math.pow(spec.hitWidth, 0.85);
      for (let i = st.airItems.length - 1; i >= 0; i--) {
        const it = st.airItems[i];
        it.u += it.dir * it.speed * dt;
        if (it.u < 0.16) { it.u = 0.16; it.dir = 1; }
        if (it.u > 0.84) { it.u = 0.84; it.dir = -1; }
        it.baseY += ((topRopeY + it.yOffset) - it.baseY) * Math.min(1, dt * 3.0);
        const iyWorld = it.baseY + Math.sin(st.animTime * 3.0 + it.phase) * 8;
        const ixWorld = railL + it.u * spanW;
        if (Math.hypot(bladeXpx - ixWorld, st.by - iyWorld) <= it.r + pickupReach) {
          this.collectAirItem(it);
          st.airItems.splice(i, 1);
        }
      }

      // Gravity, Horizontal Drag & Continuous Spin
      st.vy += spec.gravity * dt;
      st.vxPx *= Math.pow(0.91, dt);
      if (!st.inSlicePass) {
        const minSpin = st.activeDive ? 0.25 : (1.55 * spec.spinMult);
        st.angVel = clampSpin(st.angVel * Math.pow(0.94, dt), spec);
        if (!st.activeDive && Math.abs(st.angVel) < minSpin) {
          st.angVel = (st.angVel >= 0 ? 1 : -1) * minSpin;
        }
        st.angle += st.angVel * dt;
      }

      if (st.activeDive || st.inSlicePass || st.auraCharged) {
        st.bladeTrail.push({
          x: railL + st.bx * spanW,
          y: st.by,
          angle: st.angle,
          scale: spec.scale,
          color: st.auraCharged ? '#38bdf8' : spec.rim,
          life: 1
        });
        if (st.bladeTrail.length > 8) st.bladeTrail.shift();
      }

      // Elastic Side-Rail Bumpers
      const wallPad = Math.min(0.16, 0.095 + (spec.scale - 0.9) * 0.045);
      st.bx += (st.vxPx * dt) / spanW;
      if (st.bx <= wallPad) {
        st.bx = wallPad + 0.004;
        st.vxPx = Math.min(290, Math.max(185, Math.abs(st.vxPx) * 1.05));
        st.angVel = clampSpin(-st.angVel * 0.65 + 1.1, spec);
        this.spawnSparks(railL + 4, st.by - st.cameraY, '#38bdf8', 8);
      } else if (st.bx >= 1 - wallPad) {
        st.bx = 1 - wallPad - 0.004;
        st.vxPx = -Math.min(290, Math.max(185, Math.abs(st.vxPx) * 1.05));
        st.angVel = clampSpin(-st.angVel * 0.65 - 1.1, spec);
        this.spawnSparks(railL + spanW - 4, st.by - st.cameraY, '#38bdf8', 8);
      }

      const prevY = st.by;
      st.by += st.vy * dt;

      if (firstUncut) {
        st.targetCamY = Math.max(0, firstUncut.yBase - this.H * 0.54);
        st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 8.0);
      }
      // Soft top ceiling so blade is ALWAYS visible inside screen for tactical aiming
      const minWorldY = st.cameraY + 66;
      if (st.by < minWorldY) {
        st.by = minWorldY;
        if (st.vy < 0) st.vy = 0;
      }

      // =====================================================================
      // ROPE & SHIELD IMPACT RESOLUTION (Weapon-Specific Arcs & Kinetic Drag!)
      // =====================================================================
      if (st.vy > 0) {
        const curSpec = this.getCurrentSpec();
        const tipOffset = curSpec.reach * curSpec.scale * 0.92;
        const bladeHalfU = Math.max(0.036, (14 * curSpec.scale * curSpec.hitWidth) / spanW);
        const edgeAligned = st.inSlicePass || isWeaponCuttingAngle(st.angle, curSpec);

        for (const s of lvl.strings) {
          if (s.cut) continue;
          const sy = this.getStringYAtU(s, st.bx);
          if (prevY + tipOffset <= sy + 18 && st.by + tipOffset >= sy - 4) {
            const hitX = railL + st.bx * spanW;
            const hitPlate = s.guards.find((g) => !g.broken && Math.abs(st.bx - g.u) <= (g.halfW + bladeHalfU));

            // 1. SLIDING SHIELD PLATE INTERACTION (Edge Smash/Chip vs. Blade-Back Whetstone Stomp!)
            if (hitPlate) {
              if (edgeAligned) {
                const canSmashShield = st.auraCharged ||
                  ((st.sharpness + curSpec.shieldBreak >= hitPlate.level) && st.vy >= 470);
                if (canSmashShield) {
                  hitPlate.broken = true;
                  st.shieldsSmashed++;
                  if (!st.auraCharged && curSpec.shieldBreak < 2) {
                    st.sharpness = Math.max(1, st.sharpness - 1);
                  }
                  st.shake = 8.5;
                  st.hitstopTimer = 0.03;
                  st.flash = 0.45;
                  st.flashColor = '#fbbf24';
                  this.audio.playBlocked(true);
                  this.spawnSparks(hitX, sy - st.cameraY, '#fbbf24', 20);
                  this.addPopup(`💥 重劈碎盾（盾Lv.${hitPlate.level}粉碎）！`, '#fde047');
                  this.syncHud();
                  // Continue straight into cutting the rope beneath the shattered shield!
                } else {
                  // Punishing Edge Chip (-2 Lv)!
                  const oldLv = st.sharpness;
                  st.sharpness = Math.max(1, st.sharpness - 2);
                  s.bend = 22; s.bendVel = 160; s.bendU = st.bx;
                  st.by = sy - tipOffset - 6;
                  st.bounces++;
                  st.combo = 0;
                  st.shake = 9.5;
                  st.flash = 0.55;
                  st.flashColor = '#ef4444';
                  this.audio.playDowngrade();
                  this.spawnSparks(hitX, sy - st.cameraY, '#f87171', 20);
                  this.addPopup(
                    oldLv > st.sharpness
                      ? `💥 刃撞盾Lv.${hitPlate.level}崩刃！Lv.${oldLv} → Lv.${st.sharpness}（用刀背踏盾可+2阶！）`
                      : `💥 被盾Lv.${hitPlate.level}弹开！（点侧边绕开，或翻刀背踏盾磨刀+2阶）`,
                    '#fca5a5'
                  );
                  this.reboundAlongRope(s, 585, 1.25);
                  this.syncHud();
                  this.checkEndCondition();
                  break;
                }
              } else {
                // BLADE-BACK WHETSTONE STOMP ON SHIELD -> +2 Sharpness & High Rebound!
                hitPlate.broken = true;
                st.shieldsStomped++;
                s.bend = 26; s.bendVel = 190; s.bendU = st.bx;
                st.by = sy - tipOffset - 6;
                st.bounces++;
                const oldLv = st.sharpness;
                st.sharpness = Math.min(MAX_LEVEL, st.sharpness + 2);
                if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
                const nextSpec = this.getCurrentSpec();
                st.shake = 6.5;
                st.flash = 0.55;
                st.flashColor = '#22d3ee';
                this.audio.playTemperBounce(st.sharpness, true);
                this.spawnSparks(hitX, sy - st.cameraY, '#22d3ee', 22);
                this.addPopup(`🛡️✨ 刀背踏盾神锻 +2阶！Lv.${oldLv} → Lv.${st.sharpness} ${nextSpec.name}`, '#67e8f9');
                this.reboundAlongRope(s, 625, 0.95);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            }

            // 2. CUTTING EDGE IMPACT (Momentum × Penetration Multiplier vs. String Tension Drag!)
            if (edgeAligned) {
              const sliceSpec = this.getCurrentSpec();
              const effSharpness = st.sharpness + sliceSpec.ropePierce + (st.auraCharged ? 2 : 0);

              if (effSharpness < s.reqSharpness) {
                s.bend = 24; s.bendVel = 165; s.bendU = st.bx;
                st.by = sy - tipOffset - 6;
                st.bounces++;
                st.combo = 0;
                st.shake = 6;
                this.audio.playBlocked(false);
                this.spawnSparks(hitX, sy - st.cameraY, '#fde047', 13);
                this.addPopup(`粗弦 Lv.${s.reqSharpness} 弹回！（用刀背弹新弦 / 踏盾+2 / 捡铁砧升阶）`, '#fde047');
                this.reboundAlongRope(s, 560, 1.0);
                this.syncHud();
                this.checkEndCondition();
                break;
              }

              // First rope of this slice pass: convert impact velocity + weapon penMult into kinetic energy!
              if (!st.inSlicePass) {
                st.inSlicePass = true;
                st.layersCutThisPass = 0;
                const speedFactor = Math.max(0.75, Math.min(1.55, st.vy / 455));
                const auraMult = st.auraCharged ? 1.55 : 1.0;
                const usedAura = st.auraCharged;
                st.auraCharged = false;
                st.kineticEnergy = Math.max(1.0, (1.1 + st.sharpness * 0.64) * sliceSpec.penMult * speedFactor * auraMult);

                if (usedAura) {
                  st.hitstopTimer = 0.035;
                  this.addPopup(`⚡ 剑气重劈释放！势能贯穿开启！`, '#38bdf8');
                } else if (speedFactor >= 1.26) {
                  st.hitstopTimer = 0.024;
                  this.addPopup(`🔥 高空满势重劈（穿透×${(sliceSpec.penMult * speedFactor).toFixed(2)}）！`, '#facc15');
                }
              }

              // Sever rope & apply real physical tension drag!
              s.cut = true;
              s.cutAnim = 0.01;
              s.bend = 16;
              s.bendU = st.bx;
              st.cutCount++;
              st.layersCutThisPass++;
              st.combo++;
              if (st.combo > st.maxCombo) st.maxCombo = st.combo;

              const ropeResistance = 0.78 + (s.reqSharpness / Math.max(1, effSharpness)) * 0.34;
              st.kineticEnergy -= ropeResistance;
              st.vy = Math.max(230, st.vy - (24 / sliceSpec.penMult));

              // Propagate sympathetic V-bend tension onto the next uncut string right below!
              const nextStr = lvl.strings[s.idx + 1];
              if (nextStr && !nextStr.cut) {
                nextStr.bend = Math.max(nextStr.bend, 12);
                nextStr.bendVel = 95;
                nextStr.bendU = st.bx;
              }

              st.shake = Math.min(7.5, st.shake + 1.6);
              this.spawnSparks(hitX, sy - st.cameraY, s.color, 10);
              this.audio.playSnap(st.layersCutThisPass);
              this.syncHud();

              if (st.cutCount >= lvl.totalStrings) {
                this.finishGame(true);
                break;
              }

              if (st.kineticEnergy <= 0) {
                st.bounces++;
                this.reboundAlongRope(nextStr || s, 555, 1.0);
                this.syncHud();
                this.checkEndCondition();
                break;
              }
            } else {
              // 3. BLADE-BACK / HILT TRAMPOLINE BOUNCE (1 Guaranteed Forge per Fresh String!)
              s.bend = 27; s.bendVel = 190; s.bendU = st.bx;
              st.by = sy - tipOffset - 6;
              st.bounces++;

              if (!s.forged) {
                s.forged = true;
                if (st.sharpness < MAX_LEVEL) {
                  st.sharpness++;
                  if (st.sharpness > st.maxSharpness) st.maxSharpness = st.sharpness;
                  const nextSpec = this.getCurrentSpec();
                  st.flash = 0.48;
                  st.flashColor = nextSpec.rim;
                  this.addPopup(
                    `🔥 刀背淬锋 → Lv.${st.sharpness} ${nextSpec.name}（${nextSpec.arcLabel} · 穿透×${nextSpec.penMult.toFixed(2)}）`,
                    nextSpec.edge
                  );
                } else {
                  this.addPopup('✨ 已达满阶 Lv.20 神兵！高空刃口重劈清场吧', '#facc15');
                }
                st.shake = 5;
                this.audio.playTemperBounce(st.sharpness, false);
                this.spawnSparks(hitX, sy - st.cameraY, this.getCurrentSpec().rim, 16);
              } else {
                st.shake = 3.5;
                this.audio.playBlocked(false);
                this.spawnSparks(hitX, sy - st.cameraY, '#94a3b8', 8);
                this.addPopup('此弦已卸力（切开推进新弦，或刀背踏护盾+2阶 / 捡铁砧）', '#cbd5e1');
              }

              this.reboundAlongRope(s, 575, 1.0);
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
      if (!st || st.ended) return;
      st.ended = true;
      st.won = won;

      let stars = 0;
      let progressInfo = null;
      if (won) {
        const b = Math.max(1, st.bounces);
        if (b <= lvl.parBounces) stars = 3;
        else if (b <= Math.ceil(lvl.parBounces * 1.28)) stars = 2;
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

        if (typeof window !== 'undefined' && window.BlueGameCollection) {
          progressInfo = window.BlueGameCollection.recordGameWin('blade', lvl.levelId, stars);
        }
      }

      if (this.overlay) {
        setTimeout(() => {
          if (!this.active) return;
          this.showResultModal(won, stars, progressInfo);
        }, won ? 700 : 260);
      }
    }

    showResultModal(won, stars, progressInfo) {
      const st = this.state;
      const lvl = this.levelDef;
      const spec = this.getCurrentSpec();
      const rb = this.overlay.querySelector('#blade-result-backdrop');
      this.overlay.querySelector('#blade-res-title').textContent = won
        ? `第 ${lvl.levelId} 关 · 斩弦通关！`
        : '弹跳次数耗尽';
      this.overlay.querySelector('#blade-res-stars').textContent = won
        ? ('★'.repeat(stars) + '☆'.repeat(3 - stars))
        : '☆☆☆';

      const statsLines = [
        `斩断斜弦：${st.cutCount} / ${lvl.totalStrings} · 弹跳：${st.bounces} 次（三星 ≤ ${lvl.parBounces} 次）`,
        `终局神兵：Lv.${st.sharpness} ${spec.name}（${spec.arcLabel} · 穿透×${spec.penMult.toFixed(2)}）`
      ];
      if (st.shieldsStomped > 0 || st.shieldsSmashed > 0) {
        statsLines.push(`护盾博弈：踏盾神锻 ${st.shieldsStomped} 次 · 重劈碎盾 ${st.shieldsSmashed} 次`);
      }
      if (progressInfo && window.BlueGameCollection) {
        statsLines.push(`本关星级：流沙 ${window.BlueGameCollection.formatStars(progressInfo.sandStars)} ｜ 飞刀 ${window.BlueGameCollection.formatStars(progressInfo.bladeStars)}`);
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

      const codexBtn = document.createElement('button');
      codexBtn.className = 'blade-res-btn sand';
      codexBtn.textContent = '🗡️ 切换器型流派';
      codexBtn.addEventListener('click', () => this.openWeaponCodex());
      actions.appendChild(codexBtn);

      if (typeof window !== 'undefined' && window.BlueGameCollection) {
        const mapBtn = document.createElement('button');
        mapBtn.className = 'blade-res-btn';
        mapBtn.textContent = '返回万关地图';
        mapBtn.addEventListener('click', () => this.close(true));
        actions.appendChild(mapBtn);
      } else {
        const retryBtn = document.createElement('button');
        retryBtn.className = 'blade-res-btn';
        retryBtn.textContent = '再玩一次';
        retryBtn.addEventListener('click', () => this.startLevel(this.levelIndex));
        actions.appendChild(retryBtn);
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
      const spec = this.getCurrentSpec();
      const rem = Math.max(0, lvl.totalStrings - st.cutCount);
      const maxB = lvl.maxBounces + st.bonusBounces;
      this.overlay.querySelector('#blade-hud-lvl').textContent = `第 ${lvl.levelId} 关 · ${lvl.title}`;
      this.overlay.querySelector('#blade-hud-sub').textContent =
        `余弦 ${rem}/${lvl.totalStrings} · Lv.${st.sharpness} ${spec.name} · 穿×${spec.penMult.toFixed(2)}`;
    }

    // =========================================================================
    // 20 UNIQUE WEAPONS + LIVE WEAPON-SPECIFIC CUTTING-ARC HALO
    // =========================================================================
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

    // Draws the weapon's true angular attack surface arcs in weapon-local coordinates so shape & hitbox are 100% transparent!
    drawWeaponAttackArcs(ctx, spec, radius, isReadyDown) {
      ctx.save();
      // Faint full circle showing blade-back forge zone
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Highlighted exact cutting-edge angular sector(s) for this weapon!
      for (let i = 0; i < spec.cutArcs.length; i++) {
        const [center, half] = spec.cutArcs[i];
        // Local phi=0 is (0, +R) = +PI/2; phi=+PI/2 is (+R, 0) = 0 -> canvasAngle = PI/2 - phi
        const aStart = Math.PI * 0.5 - (center + half);
        const aEnd = Math.PI * 0.5 - (center - half);
        ctx.beginPath();
        ctx.arc(0, 0, radius, aStart, aEnd);
        ctx.strokeStyle = isReadyDown ? '#4ade80' : spec.rim;
        ctx.lineWidth = isReadyDown ? 4.4 : 3.0;
        if (isReadyDown) {
          ctx.shadowColor = '#4ade80';
          ctx.shadowBlur = 12;
        }
        ctx.stroke();
      }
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
          this.strokeEdgeRim(ctx, spec, () => { ctx.arc(0, 16, 19, 0.12, Math.PI - 0.12); });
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
          // 3 Glowing Razor Blades (Bottom, Left, Right) + Top Golden Forge Grip Ring (100% honest 3-way visual!)
          ctx.fillStyle = spec.blade;
          ctx.beginPath();
          ctx.moveTo(0, 34); ctx.lineTo(8, 8); ctx.lineTo(30, 0); ctx.lineTo(7, -7);
          ctx.lineTo(0, -14); ctx.lineTo(-7, -7); ctx.lineTo(-30, 0); ctx.lineTo(-8, 8);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => {
            ctx.moveTo(-8, 8); ctx.lineTo(0, 34); ctx.lineTo(8, 8);
            ctx.moveTo(8, 7); ctx.lineTo(30, 0); ctx.lineTo(7, -7);
            ctx.moveTo(-8, 7); ctx.lineTo(-30, 0); ctx.lineTo(-7, -7);
          });
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(0, -22, 7.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(0, 1, 4.5, 0, Math.PI * 2); ctx.fill();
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
          ctx.arc(0, -4, 40, Math.PI * 0.14, Math.PI * 0.86);
          ctx.closePath(); ctx.fill();
          this.strokeEdgeRim(ctx, spec, () => { ctx.arc(0, -4, 40, Math.PI * 0.14, Math.PI * 0.86); });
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
          this.strokeEdgeRim(ctx, spec, () => { ctx.arc(0, 16, 24, 0.08, Math.PI - 0.08); });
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
    // MAIN ARENA RENDERER
    // =========================================================================
    render() {
      const ctx = this.ctx;
      const st = this.state;
      const lvl = this.levelDef;
      if (!ctx || !st || !lvl) return;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      ctx.fillStyle = '#070812';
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
      const spec = this.getCurrentSpec();

      // Elastic Spring Side Rails
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.86)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(railL, 12); ctx.lineTo(railL, this.H - 12);
      ctx.moveTo(railR, 12); ctx.lineTo(railR, this.H - 12);
      ctx.stroke();

      // Top 3-Star Bounce Budget Bar + Active Weapon Trait Pill
      const maxB = Math.max(1, lvl.maxBounces + st.bonusBounces);
      const barX = railL + 8;
      const barW = spanW - 16;
      const barY = 8;
      const barH = 9;
      const ratio = Math.min(1, st.bounces / maxB);
      const star3Frac = Math.min(1, lvl.parBounces / maxB);
      const star2Frac = Math.min(1, Math.ceil(lvl.parBounces * 1.28) / maxB);

      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.fillRect(barX, barY, barW, barH);
      const barCol = st.bounces <= lvl.parBounces ? '#4ade80' : (st.bounces <= Math.ceil(lvl.parBounces * 1.28) ? '#fbbf24' : '#f43f5e');
      ctx.fillStyle = barCol;
      ctx.fillRect(barX, barY, barW * (1 - ratio), barH);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(barX + barW * (1 - star3Frac), barY - 1, 2, barH + 2);
      ctx.fillRect(barX + barW * (1 - star2Frac), barY - 1, 2, barH + 2);

      const starTxt = st.bounces <= lvl.parBounces ? '★★★' : (st.bounces <= Math.ceil(lvl.parBounces * 1.28) ? '★★☆' : '★☆☆');
      ctx.font = '800 10.5px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = barCol;
      ctx.fillText(`${starTxt} 弹跳 ${st.bounces}/${maxB}`, barX, barY + 19);

      ctx.textAlign = 'right';
      ctx.fillStyle = st.auraCharged ? '#38bdf8' : spec.rim;
      ctx.fillText(
        st.auraCharged ? '⚡ 剑气已就绪（重劈×1.55）' : `${spec.styleTag} · ${spec.arcLabel} · 穿×${spec.penMult.toFixed(2)}`,
        barX + barW,
        barY + 19
      );

      // Aerial Power-Up Orbs
      for (const it of st.airItems) {
        const ix = railL + it.u * spanW;
        const iy = (it.baseY + Math.sin(st.animTime * 3.0 + it.phase) * 8) - st.cameraY;
        if (iy < 34 || iy > this.H - 20) continue;
        ctx.save();
        ctx.fillStyle = it.bg;
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = it.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(ix, iy, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.icon, ix, iy - 1);
        ctx.font = '800 9px system-ui, sans-serif';
        ctx.fillStyle = it.color;
        ctx.fillText(it.label, ix, iy + it.r + 9);
        ctx.restore();
      }

      // Tilted Elastic Strings + Sliding Shield Whetstone Plates
      const effSharpness = st.sharpness + spec.ropePierce;
      for (const s of lvl.strings) {
        const yL = this.getStringYAtU(s, 0) - st.cameraY;
        const yR = this.getStringYAtU(s, 1) - st.cameraY;
        if (Math.max(yL, yR) < 36 || Math.min(yL, yR) > this.H + 36) continue;

        if (!s.cut) {
          ctx.save();
          ctx.strokeStyle = s.forged ? 'rgba(148, 163, 184, 0.45)' : s.color;
          if (!s.forged) {
            ctx.shadowColor = s.color;
            ctx.shadowBlur = 6;
          }
          ctx.lineWidth = s.thickness;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(railL + 2, yL);
          if (Math.abs(s.bend) > 0.2) {
            const bx = railL + s.bendU * spanW;
            const by = this.getStringYAtU(s, s.bendU) - st.cameraY + s.bend * 1.65;
            ctx.quadraticCurveTo(bx, by, railR - 2, yR);
          } else {
            ctx.lineTo(railR - 2, yR);
          }
          ctx.stroke();
          ctx.restore();

          // End spring caps on rails
          ctx.fillStyle = s.forged ? '#64748b' : '#f8fafc';
          ctx.fillRect(railL - 2, yL - 3, 5, 6);
          ctx.fillRect(railR - 3, yR - 3, 5, 6);

          // Sliding Shield Plates (Red if sharp edge will chip, Cyan-Gold rim reminding blade-back stomp = +2 Lv!)
          for (const g of s.guards) {
            if (g.broken) continue;
            const gx = railL + g.u * spanW;
            const gy = this.getStringYAtU(s, g.u) - st.cameraY + (Math.abs(s.bend) > 0.2 ? s.bend * 0.6 : 0);
            const gw = g.halfW * 2 * spanW;
            const canSmash = (st.sharpness + spec.shieldBreak >= g.level);

            ctx.save();
            const slopeAng = Math.atan2(yR - yL, spanW);
            ctx.translate(gx, gy);
            ctx.rotate(slopeAng);
            ctx.fillStyle = canSmash ? 'rgba(30, 58, 138, 0.92)' : 'rgba(127, 29, 29, 0.92)';
            ctx.strokeStyle = canSmash ? '#38bdf8' : '#f87171';
            ctx.lineWidth = 2;
            ctx.fillRect(-gw * 0.5, -8, gw, 16);
            ctx.strokeRect(-gw * 0.5, -8, gw, 16);

            // Top cyan whetstone strip signaling "Blade-Back Stomp = +2 Lv!"
            ctx.fillStyle = '#22d3ee';
            ctx.fillRect(-gw * 0.5 + 2, -8, gw - 4, 3);

            ctx.fillStyle = '#ffffff';
            ctx.font = '900 9.5px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`🛡️Lv.${g.level} 踏+2`, 0, 1.5);
            ctx.restore();
          }

          // Required sharpness badge only when current effective sharpness cannot pierce this band yet
          if (effSharpness < s.reqSharpness && s.isBandStart) {
            const label = `需Lv.${s.reqSharpness}`;
            ctx.font = '900 10px system-ui, sans-serif';
            const tw = ctx.measureText(label).width + 8;
            const bx = railR - tw - 6;
            const by = yR - 9;
            ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
            ctx.fillRect(bx, by, tw, 16);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, bx + tw * 0.5, by + 8);
          }
        } else {
          // Snapped elastic coils recoiling onto left & right spring rails
          const t = s.cutAnim;
          const coilLen = Math.max(8, (1 - t) * (spanW * 0.34));
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(2, s.thickness * 0.72);
          const drawCoil = (startX, anchorY, dir) => {
            ctx.beginPath();
            for (let k = 0; k <= 7; k++) {
              const frac = k / 7;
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

      // Directional Tap Vector Rings
      for (const ring of st.tapRings) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.life * 0.78);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        if (typeof ring.tx === 'number') {
          ctx.beginPath();
          ctx.moveTo(ring.x, ring.y);
          ctx.lineTo(ring.tx, ring.ty);
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }

      // Spinning Blade + Weapon-Specific Attack-Surface Arc Halo
      if (!st.won) {
        const bxPx = railL + st.bx * spanW;
        const byPx = st.by - st.cameraY;
        const edgeReady = isWeaponCuttingAngle(st.angle, spec);

        for (const tr of st.bladeTrail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, tr.life * 0.32);
          ctx.translate(tr.x, tr.y - st.cameraY);
          ctx.rotate(tr.angle);
          ctx.scale(tr.scale, tr.scale);
          this.drawWeaponShape(ctx, { ...spec, blade: tr.color, rim: tr.color }, st.animTime);
          ctx.restore();
        }

        ctx.save();
        ctx.translate(bxPx, byPx);
        ctx.rotate(st.angle);
        ctx.scale(spec.scale, spec.scale);
        if (!st.inSlicePass && !st.ended) {
          this.drawWeaponAttackArcs(ctx, spec, spec.reach + 7, edgeReady);
        }
        this.drawWeaponShape(ctx, spec, st.animTime);
        ctx.restore();

        // Subtle live posture indicator pill right below the blade ("▼ 刃口就绪" vs "▲ 刀背淬锋")
        if (!st.inSlicePass && !st.ended) {
          ctx.font = '800 10px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = edgeReady ? '#4ade80' : '#38bdf8';
          ctx.fillText(edgeReady ? '▼ 刃口可斩' : '▲ 刀背淬锋', bxPx, byPx + (spec.reach + 19) * spec.scale);
        }
      }

      // Particles, confetti, popups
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
        ctx.save();
        ctx.globalAlpha = st.hintFade * 0.92;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(12, this.H - 32, this.W - 24, 22);
        ctx.font = '700 10.5px system-ui, sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('点左/右斜扑抢道具躲盾 · 高空刃口重劈更深 · 刀背踏护盾+2阶', this.W * 0.5, this.H - 21, this.W - 30);
        ctx.restore();
      }

      ctx.restore();
    }

    // =========================================================================
    // 20-WEAPON CODEX WITH VISUAL ATTACK-SURFACE ARCS & ARCHETYPE LOCK
    // =========================================================================
    syncCodexSelection() {
      if (!this.codexEl) return;
      const autoBtn = this.codexEl.querySelector('#bgc-codex-auto');
      if (autoBtn) autoBtn.classList.toggle('selected', this.lockedShapeLv === 0);
      this.codexEl.querySelectorAll('.bgc-weapon-item').forEach((card) => {
        const lv = Number(card.getAttribute('data-lv')) || 0;
        card.classList.toggle('selected', lv === this.lockedShapeLv);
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
              <div class="bgc-codex-title">🗡️ 20 阶异形神兵 · 攻击面与穿透流派</div>
              <div class="bgc-codex-sub">亮弧=真实可切攻击刃面 · 窄刃超高贯穿 vs 宽弧极易命中（点击可锁定器型流派）</div>
            </div>
            <button class="bgc-close-btn" id="bgc-codex-close" type="button" aria-label="关闭">✕</button>
          </div>
          <div class="bgc-codex-toolbar">
            <button class="bgc-codex-auto-btn" id="bgc-codex-auto" type="button">🔄 默认进化模式：随局内 Lv.1→Lv.20 依次体验全部 20 把神兵</button>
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
        this.setLockedShape(0);
        this.closeWeaponCodex();
      });

      const grid = wrap.querySelector('#bgc-codex-grid');
      const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
      for (let lv = 1; lv <= MAX_LEVEL; lv++) {
        const spec = getWeaponSpec(lv, lv);
        const card = document.createElement('div');
        card.className = 'bgc-weapon-item';
        card.setAttribute('data-lv', String(lv));
        card.style.borderColor = spec.rim;
        card.innerHTML = `
          <div class="bgc-weapon-top">
            <span class="bgc-weapon-lv" style="color:${spec.rim}">Lv.${lv} ${spec.styleTag}</span>
            <span class="bgc-weapon-atk">穿透×${spec.penMult.toFixed(2)}</span>
          </div>
          <canvas class="bgc-weapon-canvas" width="${Math.round(112 * dpr)}" height="${Math.round(96 * dpr)}"></canvas>
          <div class="bgc-weapon-name">${spec.name}</div>
          <div class="bgc-weapon-spec">攻击面：${spec.arcLabel}</div>
          <div class="bgc-weapon-trait">${spec.trait}</div>
        `;
        card.addEventListener('click', () => {
          this.setLockedShape(lv);
          this.closeWeaponCodex();
        });
        grid.appendChild(card);

        const c = card.querySelector('canvas');
        const cctx = c && c.getContext && c.getContext('2d');
        if (cctx) {
          cctx.save();
          cctx.scale(dpr, dpr);
          cctx.translate(56, 46);
          cctx.scale(0.74, 0.74);
          this.drawWeaponAttackArcs(cctx, spec, spec.reach + 8, false);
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
      tag: '百兵弹弦',
      desc: '斜弦蹦床物理 · 指哪扑哪踏盾神锻 · 20种异形攻击面与穿透流派',
      accent: '#ec4899',
      darkTheme: true,
      bgmTracks: BLADE_BGM_TRACKS,
      getChapterName: (ch) => getBladeChapterName(ch),
      getLevelMeta: (levelId) => getBladeLevelMeta(levelId),
      headerActions: [
        {
          id: 'blade-codex',
          label: '器型',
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
