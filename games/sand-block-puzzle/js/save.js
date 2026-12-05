  window.__defineMod('save', function(module, exports) {
const {
  CHAPTERS,
  CAMPAIGN_LEVELS,
  TOOL_META,
  TOOL_RECHARGE_MS,
  getNominalParMoves
} = window.__useMod('levels');

const MULTI_SAVE_KEY = 'sand_block_v6';
const LEGACY_KEYS = ['sand_block_hd_v5', 'sand_block_storybook_v4'];

// 32-char unambiguous permuted alphabet (2-9 and A-Z excluding 0, 1, O, I)
const CIPHER_ALPHABET = 'K7W9P4X2M8Q5R3N6TVYBHJCDFGLSUZAE';
const CIPHER_DECODE_MAP = (() => {
  const map = Object.create(null);
  for (let i = 0; i < CIPHER_ALPHABET.length; i++) {
    map[CIPHER_ALPHABET[i]] = i;
  }
  return map;
})();

// Embedded 128-bit SIV + ARX cipher keys & format tags (100% compatible with v10, v11, and new 10,000-level v13!)
const KEY_MAC_0 = 0x9E3779B9;
const KEY_MAC_1 = 0x85EBCA6B;
const KEY_ENC_0 = 0xC2B2AE35;
const KEY_ENC_1 = 0x27D4EB2F;
const PAYLOAD_MAGIC_V10 = 0xA;
const DOMAIN_TAG_V11 = 0xB15EA90D;
const DOMAIN_TAG_V13 = 0xD310000A;
const MAGIC_V13_3BIT = 0x5;
const DOMAIN_TAG_V14 = 0xE4200014;
const MAGIC_V14_3BIT = 0x6;
const EPOCH_2026_MS = 1767225600000; // 2026-01-01T00:00:00Z

function rotl32(x, r) {
  return ((x << r) | (x >>> (32 - r))) >>> 0;
}

function mix32(h) {
  h >>>= 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85EBCA6B) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xC2B2AE35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function computeSaveMac32(nonce16, plainBytes, domainXor = 0) {
  let s0 = (KEY_MAC_0 ^ ((nonce16 & 0xFFFF) * 0x9E37) ^ (domainXor >>> 0)) >>> 0;
  let s1 = (KEY_MAC_1 ^ rotl32(nonce16 & 0xFFFF, 11) ^ plainBytes.length) >>> 0;

  for (let i = 0; i < plainBytes.length; i++) {
    const b = plainBytes[i] & 0xFF;
    s0 = Math.imul((s0 + b + i * 0x45D9F3B) >>> 0, 0x27D4EB2D) >>> 0;
    s0 = rotl32(s0, 13);
    s1 = Math.imul((s1 ^ s0 ^ (b * 0x165667B1)) >>> 0, 0x9E3779B1) >>> 0;
    s1 = rotl32(s1, 17);
  }
  return mix32(s0 ^ rotl32(s1, 7) ^ 0xA55AA55A);
}

function maskNonce16(tag32) {
  const m = mix32((tag32 ^ KEY_ENC_0 ^ 0x6C8E9CF5) >>> 0);
  return ((m >>> 16) ^ (m & 0xFFFF)) & 0xFFFF;
}

function keystreamByte(nonce16, tag32, idx) {
  const seed = (
    KEY_ENC_1 ^
    Math.imul(nonce16 & 0xFFFF, 0x85EBCA77) ^
    rotl32(tag32, (idx & 7) * 3 + 5) ^
    Math.imul((idx + 1) >>> 0, 0x9E3779B1)
  ) >>> 0;
  const k = mix32(seed);
  return ((k >>> 24) ^ (k >>> 16) ^ (k >>> 8) ^ k) & 0xFF;
}

function encodeCustomBase32(bytes) {
  let bits = 0;
  let val = 0;
  let raw = '';
  for (let i = 0; i < bytes.length; i++) {
    val = (val << 8) | (bytes[i] & 0xFF);
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      raw += CIPHER_ALPHABET[(val >>> bits) & 31];
    }
  }
  if (bits > 0) {
    raw += CIPHER_ALPHABET[(val << (5 - bits)) & 31];
  }
  const groups = [];
  for (let i = 0; i < raw.length; i += 4) {
    groups.push(raw.slice(i, i + 4));
  }
  return groups.join('-');
}

function decodeCustomBase32(input) {
  if (!input || typeof input !== 'string') return null;
  const clean = input.replace(/[\s\-_—–·]/g, '').toUpperCase();
  if (clean.length < 16 || clean.length > 480) return null;

  const totalBytes = Math.floor((clean.length * 5) / 8);
  if (Math.ceil((totalBytes * 8) / 5) !== clean.length) return null;

  const out = new Uint8Array(totalBytes);
  let bits = 0;
  let val = 0;
  let ptr = 0;
  for (let i = 0; i < clean.length; i++) {
    const v = CIPHER_DECODE_MAP[clean[i]];
    if (v === undefined) return null;
    val = (val << 5) | v;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out[ptr++] = (val >>> bits) & 0xFF;
    }
  }
  if (bits > 0 && (val & ((1 << bits) - 1)) !== 0) {
    return null;
  }
  return out;
}

function formatNowTime() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createDefaultToolBank(now = Date.now()) {
  return {
    shake: TOOL_META.shake.maxUses,
    magnet: TOOL_META.magnet.maxUses,
    hammer: TOOL_META.hammer.maxUses,
    updatedAtMs: now
  };
}

function normalizeToolBank(rawTb, now = Date.now()) {
  if (!rawTb || typeof rawTb !== 'object') {
    return createDefaultToolBank(now);
  }
  const clamp = (v, mx) => Math.max(0, Math.min(mx, Number.isFinite(Number(v)) ? Math.floor(Number(v)) : mx));
  const ts = Number(rawTb.updatedAtMs);
  return {
    shake: clamp(rawTb.shake, TOOL_META.shake.maxUses),
    magnet: clamp(rawTb.magnet, TOOL_META.magnet.maxUses),
    hammer: clamp(rawTb.hammer, TOOL_META.hammer.maxUses),
    updatedAtMs: (Number.isFinite(ts) && ts > 0) ? ts : now
  };
}

function createBlankSlot(idx) {
  return {
    slotId: idx,
    name: `存档 ${idx + 1}`,
    stars: {},
    bestMoves: {},
    forcedGates: {},
    toolBank: createDefaultToolBank(),
    updatedAt: '',
    midGame: null
  };
}

function encodeSandRLE(u8) {
  const out = [];
  let cur = u8[0], count = 1;
  for (let i = 1; i < u8.length; i++) {
    if (u8[i] === cur && count < 65535) count++;
    else { out.push(cur, count); cur = u8[i]; count = 1; }
  }
  out.push(cur, count);
  return out;
}

function decodeSandRLE(rle, targetU8) {
  let ptr = 0;
  for (let i = 0; i < rle.length; i += 2) {
    const val = rle[i], cnt = rle[i + 1];
    for (let k = 0; k < cnt && ptr < targetU8.length; k++) {
      targetU8[ptr++] = val;
    }
  }
}

class SaveManager {
  constructor() {
    this._exportSeq = 0;
    this._rev = 1;
    this.store = this.load();
  }

  load() {
    try {
      const val = wx.getStorageSync(MULTI_SAVE_KEY);
      if (val && Array.isArray(val.slots) && val.slots.length === 3) {
        let dirty = false;
        val.slots.forEach((s) => {
          if (!s.toolBank) {
            s.toolBank = createDefaultToolBank();
            dirty = true;
          } else {
            s.toolBank = normalizeToolBank(s.toolBank);
          }
        });
        if (dirty) {
          try { wx.setStorageSync(MULTI_SAVE_KEY, val); } catch (e) {}
        }
        return val;
      }
      for (const lk of LEGACY_KEYS) {
        const oldVal = wx.getStorageSync(lk);
        if (oldVal && Array.isArray(oldVal.slots) && oldVal.slots.length === 3) {
          const migrated = {
            activeSlot: oldVal.activeSlot || 0,
            slots: oldVal.slots.map((s, idx) => ({
              slotId: idx,
              name: `存档 ${idx + 1}`,
              stars: { ...(s.stars || {}) },
              bestMoves: { ...(s.bestMoves || {}) },
              forcedGates: { ...(s.forcedGates || {}) },
              updatedAt: s.updatedAt || '',
              midGame: null
            }))
          };
          wx.setStorageSync(MULTI_SAVE_KEY, migrated);
          return migrated;
        }
      }
    } catch (e) {}
    return {
      activeSlot: 0,
      slots: [createBlankSlot(0), createBlankSlot(1), createBlankSlot(2)]
    };
  }

  invalidateCache() {
    this._rev = (this._rev + 1) >>> 0;
  }

  persist() {
    this.invalidateCache();
    try {
      wx.setStorageSync(MULTI_SAVE_KEY, this.store);
    } catch (e) {}
  }

  getActiveSlot() {
    return this.store.slots[this.store.activeSlot] || this.store.slots[0];
  }

  getMaxStars() {
    return CAMPAIGN_LEVELS.length * 3;
  }

  // O(1) cached summary computation per slot (never enumerates 10,000 level objects on render frames!)
  _getSlotSummary(slot) {
    if (!slot) return { totalStars: 0, clearedCount: 0, frontierIdx: 0 };
    if (slot._summaryCache && slot._summaryCache.rev === this._rev) {
      return slot._summaryCache;
    }
    const maxLv = CAMPAIGN_LEVELS.length;
    const starsObj = slot.stars || {};
    let totalStars = 0;
    let clearedCount = 0;
    for (const k in starsObj) {
      if (Object.prototype.hasOwnProperty.call(starsObj, k)) {
        const v = Number(starsObj[k]) || 0;
        if (v > 0) {
          const id = Number(k);
          if (id >= 1 && id <= maxLv) {
            totalStars += v;
            clearedCount++;
          }
        }
      }
    }

    // Fast O(frontier) scan using precomputed totalStars (zero level object synthesis!)
    let bestIdx = 0;
    for (let i = 0; i < maxLv; i++) {
      const lvId = i + 1;
      const ch = this.getChapterForLevel(lvId);
      const gateOk = (!ch || ch.reqStars <= 0) || (totalStars >= ch.reqStars);
      if (!gateOk) break;
      if (lvId > 1 && !((Number(starsObj[lvId - 1]) || 0) > 0)) break;
      bestIdx = i;
      if (!((Number(starsObj[lvId]) || 0) > 0)) break;
    }

    const summary = { rev: this._rev, totalStars, clearedCount, frontierIdx: bestIdx };
    Object.defineProperty(slot, '_summaryCache', {
      value: summary,
      writable: true,
      configurable: true,
      enumerable: false
    });
    return summary;
  }

  getTotalStars(slot = this.getActiveSlot()) {
    return this._getSlotSummary(slot).totalStars;
  }

  getClearedCount(slot = this.getActiveSlot()) {
    return this._getSlotSummary(slot).clearedCount;
  }

  getChapterForLevel(levelId) {
    if (levelId <= 100) {
      const idx = Math.max(0, Math.min(9, Math.ceil(levelId / 10) - 1));
      return CHAPTERS[idx] || CHAPTERS[0];
    }
    const expIdx = 10 + Math.floor((levelId - 101) / 100);
    if (expIdx >= 10 && expIdx < CHAPTERS.length) {
      const ch = CHAPTERS[expIdx];
      if (levelId >= ch.startLevel && levelId <= ch.endLevel) return ch;
    }
    return CHAPTERS.find(c => levelId >= c.startLevel && levelId <= c.endLevel) || CHAPTERS[CHAPTERS.length - 1];
  }

  isGateOpen(ch, slot = this.getActiveSlot()) {
    if (!ch || ch.reqStars <= 0) return true;
    return this.getTotalStars(slot) >= ch.reqStars;
  }

  getLevelAccess(levelId, slot = this.getActiveSlot()) {
    const ch = this.getChapterForLevel(levelId);
    const totalStars = this.getTotalStars(slot);
    const gateOpen = (!ch || ch.reqStars <= 0) || (totalStars >= ch.reqStars);

    if (!gateOpen) {
      return { unlocked: false, reason: 'star_gate', chapter: ch, reqStars: ch.reqStars, curStars: totalStars };
    }
    if (levelId === 1) return { unlocked: true, reason: 'ok', chapter: ch };
    if (!((slot.stars[levelId - 1] || 0) > 0)) {
      return { unlocked: false, reason: 'prev_locked', prevLevelId: levelId - 1, chapter: ch };
    }
    return { unlocked: true, reason: 'ok', chapter: ch };
  }

  getFrontierIndex(slot = this.getActiveSlot()) {
    return this._getSlotSummary(slot).frontierIdx;
  }

  resetSlot(idx) {
    this.store.slots[idx] = createBlankSlot(idx);
    this.persist();
  }

  ensureToolBank(slot = this.getActiveSlot(), now = Date.now()) {
    if (!slot) return createDefaultToolBank(now);
    if (!slot.toolBank || typeof slot.toolBank !== 'object') {
      slot.toolBank = createDefaultToolBank(now);
      this.persist();
    }
    return slot.toolBank;
  }

  // Real-time & Offline Global Countdown Replenishment (+1 every TOOL_RECHARGE_MS)
  syncToolBank(slot = this.getActiveSlot(), now = Date.now()) {
    const tb = this.ensureToolBank(slot, now);
    const maxS = TOOL_META.shake.maxUses;
    const maxM = TOOL_META.magnet.maxUses;
    const maxH = TOOL_META.hammer.maxUses;

    const isAllFull = () => (tb.shake >= maxS && tb.magnet >= maxM && tb.hammer >= maxH);
    if (isAllFull()) {
      tb.updatedAtMs = now;
      return {
        shake: tb.shake,
        magnet: tb.magnet,
        hammer: tb.hammer,
        allFull: true,
        remainSec: 0,
        remainText: ''
      };
    }

    if (!Number.isFinite(tb.updatedAtMs) || tb.updatedAtMs <= 0 || tb.updatedAtMs > now) {
      tb.updatedAtMs = now;
      this.persist();
    }

    const elapsed = Math.max(0, now - tb.updatedAtMs);
    const ticks = Math.floor(elapsed / TOOL_RECHARGE_MS);
    if (ticks > 0) {
      tb.shake = Math.min(maxS, tb.shake + ticks);
      tb.magnet = Math.min(maxM, tb.magnet + ticks);
      tb.hammer = Math.min(maxH, tb.hammer + ticks);
      if (isAllFull()) {
        tb.updatedAtMs = now;
      } else {
        tb.updatedAtMs += ticks * TOOL_RECHARGE_MS;
      }
      this.persist();
    }

    const fullNow = isAllFull();
    const remMs = fullNow ? 0 : Math.max(0, TOOL_RECHARGE_MS - Math.max(0, now - tb.updatedAtMs));
    const remainSec = fullNow ? 0 : Math.max(1, Math.ceil(remMs / 1000));
    const mm = String(Math.floor(remainSec / 60)).padStart(2, '0');
    const ss = String(remainSec % 60).padStart(2, '0');
    return {
      shake: tb.shake,
      magnet: tb.magnet,
      hammer: tb.hammer,
      allFull: fullNow,
      remainSec,
      remainText: fullNow ? '' : `${mm}:${ss}`
    };
  }

  consumeTool(toolKey, slot = this.getActiveSlot(), now = Date.now()) {
    if (!TOOL_META[toolKey]) return false;
    const status = this.syncToolBank(slot, now);
    const tb = slot.toolBank;
    if ((tb[toolKey] || 0) <= 0) return false;
    const wasAllFull = status.allFull;
    tb[toolKey] = Math.max(0, tb[toolKey] - 1);
    if (wasAllFull) {
      tb.updatedAtMs = now;
    }
    slot.updatedAt = formatNowTime();
    this.persist();
    return true;
  }

  // v14 10,000-Level + Global Offline ToolBank SIV-Encrypted + 32-bit MAC Save Code
  exportActiveSlotCode(slot = this.getActiveSlot(), explicitNonce = null, activeLevelId = null, now = Date.now()) {
    this.syncToolBank(slot, now);
    this.invalidateCache();
    const stars = slot.stars || {};
    const tb = this.ensureToolBank(slot, now);
    const totalCap = CAMPAIGN_LEVELS.length;

    let maxLv = 0;
    for (const k in stars) {
      if (Object.prototype.hasOwnProperty.call(stars, k)) {
        const id = Number(k);
        if (id > maxLv && id <= totalCap && (Number(stars[k]) || 0) > 0) maxLv = id;
      }
    }

    const frontierId = this.getFrontierIndex(slot) + 1;
    let curLv = Number(activeLevelId) || (slot.midGame && slot.midGame.levelId) || frontierId;
    curLv = Math.max(1, Math.min(totalCap, curLv));
    if (!this.getLevelAccess(curLv, slot).unlocked) {
      curLv = frontierId;
    }

    // 24-bit header: [MAGIC_V14_3BIT (3b)] [reserved (7b = 0)] [curLv (14b: 1..16383)]
    const hdr24 = ((MAGIC_V14_3BIT & 0x7) << 21) | (curLv & 0x3FFF);
    // 40-bit toolBank block: [shake (4b)] [magnet (4b)] [hammer (4b)] [ts5s (28b: 5s ticks since 2026-01-01)]
    const sCnt = Math.max(0, Math.min(15, tb.shake || 0));
    const mCnt = Math.max(0, Math.min(15, tb.magnet || 0));
    const hCnt = Math.max(0, Math.min(15, tb.hammer || 0));
    const ts5s = Math.max(0, Math.min(0xFFFFFFF, Math.floor(((tb.updatedAtMs || now) - EPOCH_2026_MS) / 5000)));

    const plain = [
      (hdr24 >>> 16) & 0xFF,
      (hdr24 >>> 8) & 0xFF,
      hdr24 & 0xFF,
      ((sCnt & 0xF) << 4) | (mCnt & 0xF),
      ((hCnt & 0xF) << 4) | ((ts5s >>> 24) & 0xF),
      (ts5s >>> 16) & 0xFF,
      (ts5s >>> 8) & 0xFF,
      ts5s & 0xFF
    ];

    // Extended RLE: 1-byte short run (1..31) or 2-byte long run (1..8192)
    let i = 1;
    while (i <= maxLv) {
      const sv = Math.max(0, Math.min(3, Number(stars[i]) || 0));
      let run = 1;
      while (
        i + run <= maxLv &&
        Math.max(0, Math.min(3, Number(stars[i + run]) || 0)) === sv &&
        run < 8192
      ) {
        run++;
      }
      if (run <= 31) {
        plain.push(((sv & 3) << 6) | (run & 31));
      } else {
        const rm1 = run - 1;
        plain.push(((sv & 3) << 6) | 0x20 | ((rm1 >>> 8) & 31));
        plain.push(rm1 & 0xFF);
      }
      i += run;
    }

    while (plain.length < 4) {
      plain.push(0x00);
    }

    this._exportSeq = (this._exportSeq + 1) & 0xFFFF;
    const nonce16 = (explicitNonce !== null && explicitNonce !== undefined)
      ? (Number(explicitNonce) & 0xFFFF)
      : (((Math.floor(Math.random() * 65536) ^ (Date.now() & 0xFFFF) ^ Math.imul(this._exportSeq, 0x6C8E)) & 0xFFFF) || 0x5A3C);

    const plainU8 = Uint8Array.from(plain);
    const tag32 = computeSaveMac32(nonce16, plainU8, DOMAIN_TAG_V14);
    const encNonce = (nonce16 ^ maskNonce16(tag32)) & 0xFFFF;

    const packet = new Uint8Array(2 + plainU8.length + 4);
    packet[0] = (encNonce >>> 8) & 0xFF;
    packet[1] = encNonce & 0xFF;

    for (let k = 0; k < plainU8.length; k++) {
      packet[2 + k] = plainU8[k] ^ keystreamByte(nonce16, tag32, k);
    }

    const tagOff = 2 + plainU8.length;
    packet[tagOff] = (tag32 >>> 24) & 0xFF;
    packet[tagOff + 1] = (tag32 >>> 16) & 0xFF;
    packet[tagOff + 2] = (tag32 >>> 8) & 0xFF;
    packet[tagOff + 3] = tag32 & 0xFF;

    return encodeCustomBase32(packet);
  }

  _buildSlotStarsAndMoves(runs) {
    const stars = {};
    const bestMoves = {};
    let lvId = 1;
    const cap = CAMPAIGN_LEVELS.length;
    for (let r = 0; r < runs.length; r++) {
      const sv = runs[r][0], cnt = runs[r][1];
      if (cnt <= 0 || lvId + cnt - 1 > cap) return null;
      for (let k = 0; k < cnt; k++, lvId++) {
        if (sv > 0) {
          stars[lvId] = sv;
          const par = getNominalParMoves(lvId);
          bestMoves[lvId] = sv === 3
            ? Math.max(8, par - 6)
            : (sv === 2 ? Math.round(par * 1.25) : Math.round(par * 1.8));
        }
      }
    }
    return { stars, bestMoves };
  }

  _parseLegacyRle6Bit(plainU8, startPos) {
    const runs = [];
    let seenEof = false;
    for (let pos = startPos; pos < plainU8.length; pos++) {
      const b = plainU8[pos] & 0xFF;
      if (b === 0x00) { seenEof = true; continue; }
      if (seenEof) return null;
      runs.push([(b >>> 6) & 3, b & 63]);
    }
    return this._buildSlotStarsAndMoves(runs);
  }

  _parseExtendedRleV13(plainU8, startPos) {
    const runs = [];
    let seenEof = false;
    let pos = startPos;
    while (pos < plainU8.length) {
      const b = plainU8[pos++] & 0xFF;
      if (b === 0x00) { seenEof = true; continue; }
      if (seenEof) return null;
      const sv = (b >>> 6) & 3;
      const isLong = (b >>> 5) & 1;
      let cnt = 0;
      if (!isLong) {
        cnt = b & 31;
      } else {
        if (pos >= plainU8.length) return null;
        const b2 = plainU8[pos++] & 0xFF;
        cnt = (((b & 31) << 8) | b2) + 1;
      }
      if (cnt <= 0) return null;
      runs.push([sv, cnt]);
    }
    return this._buildSlotStarsAndMoves(runs);
  }

  importCodeIntoActiveSlot(raw) {
    if (!raw || typeof raw !== 'string') return false;

    const packet = decodeCustomBase32(raw.trim());
    if (!packet || packet.length < 10) return false;

    const plainLen = packet.length - 6;
    const tagOff = 2 + plainLen;
    const tag32 = (
      ((packet[tagOff] & 0xFF) << 24) |
      ((packet[tagOff + 1] & 0xFF) << 16) |
      ((packet[tagOff + 2] & 0xFF) << 8) |
      (packet[tagOff + 3] & 0xFF)
    ) >>> 0;

    const encNonce = ((packet[0] & 0xFF) << 8) | (packet[1] & 0xFF);
    const nonce16 = (encNonce ^ maskNonce16(tag32)) & 0xFFFF;

    const plainU8 = new Uint8Array(plainLen);
    for (let k = 0; k < plainLen; k++) {
      plainU8[k] = packet[2 + k] ^ keystreamByte(nonce16, tag32, k);
    }

    // 0. Check v14 10,000-Level + Global ToolBank SIV MAC
    if (plainLen >= 8 && computeSaveMac32(nonce16, plainU8, DOMAIN_TAG_V14) === tag32) {
      const hdr24 = ((plainU8[0] & 0xFF) << 16) | ((plainU8[1] & 0xFF) << 8) | (plainU8[2] & 0xFF);
      const magic3 = (hdr24 >>> 21) & 0x7;
      const curLv = hdr24 & 0x3FFF;
      if (magic3 === MAGIC_V14_3BIT && curLv >= 1 && curLv <= CAMPAIGN_LEVELS.length) {
        const sCnt = (plainU8[3] >>> 4) & 0xF;
        const mCnt = plainU8[3] & 0xF;
        const hCnt = (plainU8[4] >>> 4) & 0xF;
        const ts5s = (
          (((plainU8[4] & 0xF) * 16777216)) +
          (((plainU8[5] & 0xFF) << 16) >>> 0) +
          (((plainU8[6] & 0xFF) << 8) >>> 0) +
          (plainU8[7] & 0xFF)
        );
        const parsed = this._parseExtendedRleV13(plainU8, 8);
        if (parsed) {
          const idx = this.store.activeSlot;
          const restoredSlot = {
            slotId: idx,
            name: `存档 ${idx + 1}`,
            stars: parsed.stars,
            bestMoves: parsed.bestMoves,
            forcedGates: {},
            toolBank: normalizeToolBank({
              shake: sCnt,
              magnet: mCnt,
              hammer: hCnt,
              updatedAtMs: EPOCH_2026_MS + ts5s * 5000
            }),
            updatedAt: formatNowTime(),
            midGame: null
          };
          this.store.slots[idx] = restoredSlot;
          this.syncToolBank(restoredSlot);
          this.persist();
          return { ok: true, targetLevelId: curLv };
        }
      }
    }

    // 1. Backward compatibility: v13 10,000-Level SIV MAC
    if (plainLen >= 4 && computeSaveMac32(nonce16, plainU8, DOMAIN_TAG_V13) === tag32) {
      const hdr24 = ((plainU8[0] & 0xFF) << 16) | ((plainU8[1] & 0xFF) << 8) | (plainU8[2] & 0xFF);
      const magic3 = (hdr24 >>> 21) & 0x7;
      const maxForcedCh = (hdr24 >>> 14) & 0x7F;
      const curLv = hdr24 & 0x3FFF;
      if (magic3 === MAGIC_V13_3BIT && curLv >= 1 && curLv <= CAMPAIGN_LEVELS.length) {
        const parsed = this._parseExtendedRleV13(plainU8, 3);
        if (parsed) {
          const forcedGates = {};
          for (let c = 2; c <= maxForcedCh; c++) forcedGates[c] = true;
          const idx = this.store.activeSlot;
          this.store.slots[idx] = {
            slotId: idx,
            name: `存档 ${idx + 1}`,
            stars: parsed.stars,
            bestMoves: parsed.bestMoves,
            forcedGates,
            forcedGateMaxCh: maxForcedCh,
            toolBank: createDefaultToolBank(),
            updatedAt: formatNowTime(),
            midGame: null
          };
          this.persist();
          return { ok: true, targetLevelId: curLv };
        }
      }
    }

    // 2. Backward compatibility: v11 SIV MAC (1..100 levels)
    if (computeSaveMac32(nonce16, plainU8, DOMAIN_TAG_V11) === tag32) {
      const hdr16 = ((plainU8[0] & 0xFF) << 8) | (plainU8[1] & 0xFF);
      const gates9 = (hdr16 >>> 7) & 0x1FF;
      const curLv = hdr16 & 0x7F;
      if (curLv >= 1 && curLv <= CAMPAIGN_LEVELS.length) {
        const parsed = this._parseLegacyRle6Bit(plainU8, 2);
        if (parsed) {
          const forcedGates = {};
          for (let b = 0; b < 9; b++) {
            if ((gates9 >>> b) & 1) forcedGates[b + 2] = true;
          }
          const idx = this.store.activeSlot;
          this.store.slots[idx] = {
            slotId: idx,
            name: `存档 ${idx + 1}`,
            stars: parsed.stars,
            bestMoves: parsed.bestMoves,
            forcedGates,
            toolBank: createDefaultToolBank(),
            updatedAt: formatNowTime(),
            midGame: null
          };
          this.persist();
          return { ok: true, targetLevelId: curLv };
        }
      }
    }

    // 3. Backward compatibility: v10 SIV MAC (1..100 levels)
    if (computeSaveMac32(nonce16, plainU8, 0) === tag32) {
      const magic = (plainU8[0] >>> 4) & 0x0F;
      if (magic === PAYLOAD_MAGIC_V10) {
        const gatesMask = (((plainU8[0] & 0x0F) << 8) | (plainU8[1] & 0xFF)) & 0xFFF;
        const parsed = this._parseLegacyRle6Bit(plainU8, 2);
        if (parsed) {
          const forcedGates = {};
          for (let b = 0; b < 12; b++) {
            if ((gatesMask >>> b) & 1) forcedGates[b + 1] = true;
          }
          const idx = this.store.activeSlot;
          this.store.slots[idx] = {
            slotId: idx,
            name: `存档 ${idx + 1}`,
            stars: parsed.stars,
            bestMoves: parsed.bestMoves,
            forcedGates,
            toolBank: createDefaultToolBank(),
            updatedAt: formatNowTime(),
            midGame: null
          };
          this.persist();
          return { ok: true, targetLevelId: null };
        }
      }
    }

    return false;
  }
}

module.exports = {
  SaveManager,
  formatNowTime,
  encodeSandRLE,
  decodeSandRLE
};

  });
