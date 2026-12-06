  window.__defineMod('sound', function(module, exports) {
// 微信小游戏与网页通用多曲目背景音乐切换引擎 (4首原创欢快BGM循环切换 + 静音档)
const BGM_PREF_KEY = 'sand_block_bgm_pref_v1';

const BGM_TRACKS = [
  { id: 0, name: '晴空木琴', badge: '1', src: 'audio/bgm_happy.wav' },
  { id: 1, name: '森林八音盒', badge: '2', src: 'audio/bgm_musicbox.wav' },
  { id: 2, name: '蜜糖轻爵士', badge: '3', src: 'audio/bgm_bossa.wav' },
  { id: 3, name: '星海卡林巴', badge: '4', src: 'audio/bgm_kalimba.wav' }
];

class WxSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.trackIdx = 0;
    this.sandGain = null;
    this.sandFilter = null;
    this.lastClackAt = 0;
    this.comboCount = 0;
    this.lastPopAt = 0;

    this.bgmAudio = null;
    this.bgmAudioTrack = -1;
    this.bgmActive = false;
    this.webBgmTimer = null;
    this.webBgmStep = 0;

    this.loadPref();
    this.initNativeBgm();
  }

  loadPref() {
    try {
      if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
        const p = wx.getStorageSync(BGM_PREF_KEY);
        if (p && typeof p === 'object') {
          if (typeof p.trackIdx === 'number' && p.trackIdx >= 0 && p.trackIdx < BGM_TRACKS.length) {
            this.trackIdx = p.trackIdx;
          }
          if (typeof p.muted === 'boolean') {
            this.muted = p.muted;
          }
        }
      }
    } catch (e) {}
  }

  savePref() {
    try {
      if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
        wx.setStorageSync(BGM_PREF_KEY, { trackIdx: this.trackIdx, muted: this.muted });
      }
    } catch (e) {}
  }

  getCurrentTrack() {
    return BGM_TRACKS[this.trackIdx] || BGM_TRACKS[0];
  }

  initNativeBgm() {
    if (typeof wx === 'undefined') return;
    try {
      if (typeof wx.setInnerAudioOption === 'function') {
        wx.setInnerAudioOption({ obeyMuteSwitch: false, mixWithOther: false });
      }
    } catch (e) {}
    this._mountNativeTrack(this.trackIdx);
  }

  _mountNativeTrack(idx) {
    if (typeof wx === 'undefined' || typeof wx.createInnerAudioContext !== 'function') return;
    try {
      if (this.bgmAudio) {
        try { this.bgmAudio.stop(); } catch (e) {}
        try { if (this.bgmAudio.destroy) this.bgmAudio.destroy(); } catch (e) {}
        this.bgmAudio = null;
      }
      const tr = BGM_TRACKS[idx] || BGM_TRACKS[0];
      const bgm = wx.createInnerAudioContext();
      if (!bgm) {
        this.bgmAudio = null;
        return;
      }
      bgm.src = tr.src;
      bgm.loop = true;
      bgm.volume = 0.38;
      bgm.onError(() => {
        if (this.bgmAudio !== bgm) return;
        this.bgmAudio = null;
        const isDefaultBank = !this.bgmBankId || this.bgmBankId === 'default';
        if (isDefaultBank && this.bgmActive && !this.muted) this.startWebBgmFallback();
      });
      this.bgmAudio = bgm;
      this.bgmAudioTrack = idx;
    } catch (e) {
      this.bgmAudio = null;
    }
  }

  stopWebBgm() {
    if (this.webBgmTimer) {
      clearInterval(this.webBgmTimer);
      this.webBgmTimer = null;
    }
  }

  startBgm() {
    this.bgmActive = true;
    if (this.muted) return;
    if (this.bgmAudioTrack !== this.trackIdx && typeof wx !== 'undefined' && typeof wx.createInnerAudioContext === 'function') {
      this._mountNativeTrack(this.trackIdx);
    }
    if (this.bgmAudio) {
      this.stopWebBgm();
      try { this.bgmAudio.play(); } catch (e) {
        this.startWebBgmFallback();
      }
    } else {
      this.startWebBgmFallback();
    }
  }

  pauseBgm() {
    if (this.bgmAudio) {
      try { this.bgmAudio.pause(); } catch (e) {}
    }
    this.stopWebBgm();
  }

  resumeBgm() {
    if (!this.bgmActive || this.muted) return;
    this.startBgm();
  }

  // Cycles: Track 1 -> Track 2 -> Track 3 -> Track 4 -> Muted -> Track 1
  cycleMusicTrack() {
    this.unlock();
    if (this.muted) {
      this.muted = false;
      this.trackIdx = 0;
    } else if (this.trackIdx + 1 < BGM_TRACKS.length) {
      this.trackIdx++;
    } else {
      this.muted = true;
    }
    this.savePref();
    this.webBgmStep = 0;
    this.stopWebBgm();

    if (this.muted) {
      this.pauseBgm();
      this.setSandFlow(0);
      return { muted: true, label: '音乐音效已关' };
    }

    this._mountNativeTrack(this.trackIdx);
    this.startBgm();
    const tr = this.getCurrentTrack();
    return {
      muted: false,
      track: tr,
      label: `♪ 切换曲目 ${this.trackIdx + 1}/${BGM_TRACKS.length}：${tr.name}`
    };
  }

  toggleMute() {
    return this.cycleMusicTrack();
  }

  // 4 Distinct Polyphonic WebAudio Arrangements for zero-dependency Web / Canvas play!
  startWebBgmFallback() {
    if ((this.bgmBankId && this.bgmBankId !== 'default') || this.webBgmTimer || this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const presets = [
      // 0: 晴空木琴 (C-major marimba + ukulele + walking bass)
      {
        intervalMs: 215,
        waveMain: 'sine',
        waveSub: 'triangle',
        melody: [
          659.25, 783.99, 880.00, 783.99, 0, 659.25, 523.25, 587.33,
          659.25, 0, 880.00, 783.99, 659.25, 0, 523.25, 587.33,
          698.46, 880.00, 783.99, 698.46, 659.25, 587.33, 523.25, 587.33,
          783.99, 0, 880.00, 659.25, 587.33, 0, 392.00, 493.88
        ],
        chords: [[523.25, 659.25, 783.99], [440.00, 523.25, 659.25], [587.33, 698.46, 880.00], [392.00, 493.88, 587.33]],
        bass: [261.63, 329.63, 220.00, 261.63, 293.66, 349.23, 196.00, 246.94]
      },
      // 1: 森林八音盒 (Dreamy F-major 3/4 celesta music-box waltz)
      {
        intervalMs: 270,
        waveMain: 'sine',
        waveSub: 'sine',
        melody: [
          698.46, 0, 880.00, 783.99, 698.46, 587.33, 523.25, 0, 698.46, 587.33, 0, 0,
          880.00, 0, 1046.5, 880.00, 783.99, 698.46, 659.25, 0, 783.99, 698.46, 0, 0
        ],
        chords: [[349.23, 440.00, 523.25], [293.66, 349.23, 440.00], [233.08, 293.66, 349.23], [261.63, 329.63, 392.00]],
        bass: [174.61, 174.61, 146.83, 146.83, 116.54, 130.81]
      },
      // 2: 蜜糖轻爵士 (Sunny G-major café bossa electric piano)
      {
        intervalMs: 235,
        waveMain: 'triangle',
        waveSub: 'sine',
        melody: [
          783.99, 0, 880.00, 987.77, 0, 783.99, 659.25, 0,
          739.99, 659.25, 0, 587.33, 659.25, 0, 493.88, 0,
          659.25, 0, 783.99, 880.00, 0, 987.77, 880.00, 783.99,
          739.99, 0, 880.00, 659.25, 587.33, 0, 0, 0
        ],
        chords: [[392.00, 493.88, 587.33], [329.63, 392.00, 493.88], [440.00, 523.25, 659.25], [293.66, 369.99, 440.00]],
        bass: [196.00, 293.66, 164.81, 246.94, 220.00, 329.63, 146.83, 220.00]
      },
      // 3: 星海卡林巴 (Sparkling D-major pentatonic kalimba & chime)
      {
        intervalMs: 255,
        waveMain: 'sine',
        waveSub: 'triangle',
        melody: [
          880.00, 0, 739.99, 587.33, 0, 659.25, 739.99, 0,
          880.00, 1174.7, 0, 987.77, 880.00, 0, 739.99, 0,
          659.25, 0, 739.99, 880.00, 0, 659.25, 587.33, 0,
          659.25, 739.99, 659.25, 0, 587.33, 0, 0, 0
        ],
        chords: [[293.66, 440.00, 587.33], [246.94, 369.99, 493.88], [196.00, 293.66, 440.00], [220.00, 329.63, 440.00]],
        bass: [146.83, 220.00, 123.47, 185.00, 196.00, 146.83, 110.00, 164.81]
      }
    ];

    const p = presets[this.trackIdx % presets.length];
    this.webBgmTimer = setInterval(() => {
      if ((this.bgmBankId && this.bgmBankId !== 'default') || this.muted || !this.ctx) {
        this.stopWebBgm();
        return;
      }
      try {
        if (this.ctx.state === 'suspended') {
          if (this.ctx.resume) this.ctx.resume();
          return;
        }
        const t = this.ctx.currentTime;
        const idx = this.webBgmStep % p.melody.length;
        const f = p.melody[idx];
        if (f > 0) {
          const o = this.ctx.createOscillator();
          const o2 = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const g2 = this.ctx.createGain();
          o.type = p.waveMain;
          o2.type = p.waveSub;
          o.frequency.setValueAtTime(f, t);
          o2.frequency.setValueAtTime(f * (this.trackIdx === 1 ? 3 : 2), t);
          g.gain.setValueAtTime(0.056, t);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 0.25);
          g2.gain.setValueAtTime(0.016, t);
          g2.gain.exponentialRampToValueAtTime(0.0006, t + 0.11);
          o.connect(g); g.connect(this.ctx.destination);
          o2.connect(g2); g2.connect(this.ctx.destination);
          o.start(t); o.stop(t + 0.27);
          o2.start(t); o2.stop(t + 0.12);
        }
        if (idx % 4 === 2) {
          const ch = p.chords[Math.floor(idx / 8) % p.chords.length];
          ch.forEach((cf, ci) => {
            const uo = this.ctx.createOscillator();
            const ug = this.ctx.createGain();
            uo.type = 'triangle';
            uo.frequency.setValueAtTime(cf, t + ci * 0.015);
            ug.gain.setValueAtTime(0.020, t + ci * 0.015);
            ug.gain.exponentialRampToValueAtTime(0.0007, t + ci * 0.015 + 0.16);
            uo.connect(ug); ug.connect(this.ctx.destination);
            uo.start(t + ci * 0.015); uo.stop(t + ci * 0.015 + 0.18);
          });
        }
        if (idx % 4 === 0) {
          const bf = p.bass[Math.floor(idx / 4) % p.bass.length];
          const bo = this.ctx.createOscillator();
          const bg = this.ctx.createGain();
          bo.type = 'triangle';
          bo.frequency.setValueAtTime(bf, t);
          bg.gain.setValueAtTime(0.048, t);
          bg.gain.exponentialRampToValueAtTime(0.0008, t + 0.26);
          bo.connect(bg); bg.connect(this.ctx.destination);
          bo.start(t); bo.stop(t + 0.28);
        }
        this.webBgmStep++;
      } catch (e) {}
    }, p.intervalMs);
  }

  unlock() {
    const isDefaultBank = !this.bgmBankId || this.bgmBankId === 'default';
    if (isDefaultBank && this.bgmActive && !this.muted && this.bgmAudio) {
      try { this.bgmAudio.play(); } catch (e) {}
    }
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && this.ctx.resume) {
        try { this.ctx.resume(); } catch (e) {}
      }
      return;
    }
    const AC = (typeof wx !== 'undefined' && typeof wx.createWebAudioContext === 'function')
      ? () => wx.createWebAudioContext()
      : (typeof AudioContext !== 'undefined' ? () => new AudioContext() : null);
    if (!AC) return;
    try {
      this.ctx = AC();
      const sr = this.ctx.sampleRate || 44100;
      const bufSize = Math.floor(sr * 1.2);
      const noiseBuf = this.ctx.createBuffer(1, bufSize, sr);
      const out = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        out[i] = (Math.random() * 2 - 1) * 0.5;
      }
      const white = this.ctx.createBufferSource();
      white.buffer = noiseBuf;
      white.loop = true;

      this.sandFilter = this.ctx.createBiquadFilter();
      this.sandFilter.type = 'bandpass';
      this.sandFilter.frequency.value = 2400;
      this.sandFilter.Q.value = 1.6;

      this.sandGain = this.ctx.createGain();
      this.sandGain.gain.value = 0.0;

      white.connect(this.sandFilter);
      this.sandFilter.connect(this.sandGain);
      this.sandGain.connect(this.ctx.destination);
      white.start(0);
    } catch (e) {
      this.ctx = null;
    }
  }

  vibrate(type = 'light') {
    if (this.muted || typeof wx === 'undefined' || !wx.vibrateShort) return;
    try { wx.vibrateShort({ type }); } catch (e) {}
  }

  setSandFlow(intensity) {
    if (!this.ctx || !this.sandGain) return;
    try {
      const target = this.muted ? 0 : Math.min(0.11, intensity * 0.008);
      const now = this.ctx.currentTime;
      if (this.sandGain.gain.setTargetAtTime) {
        this.sandGain.gain.setTargetAtTime(target, now, 0.04);
      } else {
        this.sandGain.gain.value = target;
      }
    } catch (e) {}
  }

  playSlide() {
    const nowMs = Date.now();
    if (nowMs - this.lastClackAt < 45) return;
    this.lastClackAt = nowMs;
    this.vibrate('light');

    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240 + Math.random() * 35, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.045);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {}
  }

  playPop() {
    this.vibrate('medium');
    if (this.muted || !this.ctx) return;
    try {
      const nowMs = Date.now();
      this.comboCount = (nowMs - this.lastPopAt < 4500) ? Math.min(7, this.comboCount + 1) : 0;
      this.lastPopAt = nowMs;

      const baseNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
      const root = baseNotes[this.comboCount];
      const freqs = [root, root * 1.25, root * 1.5];
      const t = this.ctx.currentTime;

      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + idx * 0.042);
        g.gain.setValueAtTime(0.001, t + idx * 0.042);
        g.gain.linearRampToValueAtTime(0.16, t + idx * 0.042 + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.042 + 0.28);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t + idx * 0.042);
        osc.stop(t + idx * 0.042 + 0.30);
      });
    } catch (e) {}
  }

  playShake() {
    this.vibrate('heavy');
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [140, 115, 155].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.055);
        osc.frequency.exponentialRampToValueAtTime(60, t + i * 0.055 + 0.08);
        g.gain.setValueAtTime(0.11, t + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.09);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t + i * 0.055);
        osc.stop(t + i * 0.055 + 0.1);
      });
    } catch (e) {}
  }

  playWin() {
    this.vibrate('heavy');
    if (this.muted || !this.ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      const t = this.ctx.currentTime;
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.085);
        g.gain.setValueAtTime(0.18, t + i * 0.085);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.085 + 0.5);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t + i * 0.085);
        osc.stop(t + i * 0.085 + 0.52);
      });
    } catch (e) {}
  }

  playGrandFanfare() {
    this.vibrate('heavy');
    if (this.muted || !this.ctx) return;
    try {
      const chordSeq = [
        [523.25, 659.25, 783.99, 0.00],
        [587.33, 739.99, 880.00, 0.16],
        [659.25, 783.99, 1046.5, 0.32],
        [783.99, 987.77, 1318.5, 0.50],
        [1046.5, 1318.5, 1567.98, 0.72]
      ];
      const t = this.ctx.currentTime;
      chordSeq.forEach(([f1, f2, f3, dt]) => {
        [f1, f2, f3].forEach((f) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, t + dt);
          g.gain.setValueAtTime(0.11, t + dt);
          g.gain.exponentialRampToValueAtTime(0.001, t + dt + 0.65);
          osc.connect(g);
          g.connect(this.ctx.destination);
          osc.start(t + dt);
          osc.stop(t + dt + 0.68);
        });
      });
    } catch (e) {}
  }
}

module.exports = { WxSoundEngine, BGM_TRACKS };

  });
