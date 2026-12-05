  window.__defineMod('engine', function(module, exports) {
const {
  GRID_COLS,
  GRID_ROWS,
  GRAINS_PER_COL,
  SAND_W,
  SAND_H,
  COLORS,
  ID_TO_COLOR_KEY,
  ID_TO_RGB,
  CHAPTERS,
  CAMPAIGN_LEVELS,
  TOOL_RECHARGE_MINUTES,
  TOOL_META,
  smoothSandGridIds,
  getLevelSandTemplate,
  compileSandGridToGuaranteedPieces,
  getNominalParMoves
} = window.__useMod('levels');
const { WxSoundEngine, BGM_TRACKS } = window.__useMod('sound');
const { SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE } = window.__useMod('save');

// 游戏显示主标题（如微信后台注册名为《沙画滑块大闯关》，可在此处保持一致）
const GAME_TITLE = '流沙滑块消消乐';
const MIN_SHARE_DURATION_MS = 600;
const STAR2_MULT = 1.65;
const SUCTION_BASE_HEIGHT = 9;   // 基础满速吸附高度：9 像素
const SUCTION_SEEP_EXTRA = 6;    // 混沙微孔渗透额外高度：+6 像素（总深至 15 行）
const SUCTION_EDGE_PAD = 4;      // 列边缘横向放宽：左右各 ±4 粒沙
const SAND_SIM_HZ = 60;          // 固定 60Hz 流沙物理步进（跨 60/90/120/144Hz 屏幕保持一致速率）
const SAND_SIM_DT = 1 / SAND_SIM_HZ;
const SAND_GRAVITY_PASSES = 2;   // 每物理帧垂直下落 2 行（120 行/秒），与斜坡滑落 2:1 均衡衔接
const SUCTION_RATE_NORMAL = 56;  // 常规单列每物理帧吸附粒数（与补沙速率匹配，减少底部空洞）
const SUCTION_RATE_MAGNET = 76;  // 磁铁单列每物理帧吸附粒数
const SUCTION_RATE_SEEP = 16;    // 混沙微孔渗透单列每物理帧吸附粒数
const SUCTION_TRANSFER_RATE = 60;// 同色方块间补沙速率

// ============================================================================
// EXACT SINGLE-LOOP POLYOMINO BOUNDARY TRACER (SUPPORTS CONVEX + CONCAVE L/T)
// ============================================================================
function buildPolyominoLoops(relCells) {
  const edgeMap = new Map();
  const keyPt = (x, y) => `${x},${y}`;
  const addDirEdge = (x1, y1, x2, y2) => {
    const revKey = `${x2},${y2}->${x1},${y1}`;
    if (edgeMap.has(revKey)) {
      edgeMap.delete(revKey);
    } else {
      edgeMap.set(`${x1},${y1}->${x2},${y2}`, { x1, y1, x2, y2 });
    }
  };

  for (const [cx, cy] of relCells) {
    addDirEdge(cx, cy, cx + 1, cy);
    addDirEdge(cx + 1, cy, cx + 1, cy + 1);
    addDirEdge(cx + 1, cy + 1, cx, cy + 1);
    addDirEdge(cx, cy + 1, cx, cy);
  }

  const outgoing = new Map();
  for (const e of edgeMap.values()) {
    const k = keyPt(e.x1, e.y1);
    if (!outgoing.has(k)) outgoing.set(k, []);
    outgoing.get(k).push(e);
  }

  const loops = [];
  while (outgoing.size > 0) {
    const firstKey = outgoing.keys().next().value;
    const list0 = outgoing.get(firstKey);
    let cur = list0.pop();
    if (list0.length === 0) outgoing.delete(firstKey);

    const rawPts = [{ x: cur.x1, y: cur.y1 }];
    let guard = 0;
    while (guard++ < 128) {
      const nextKey = keyPt(cur.x2, cur.y2);
      if (cur.x2 === rawPts[0].x && cur.y2 === rawPts[0].y) break;
      rawPts.push({ x: cur.x2, y: cur.y2 });
      const nextList = outgoing.get(nextKey);
      if (!nextList || nextList.length === 0) break;
      const pdx = cur.x2 - cur.x1, pdy = cur.y2 - cur.y1;
      let pickIdx = 0;
      for (let i = 0; i < nextList.length; i++) {
        const ndx = nextList[i].x2 - nextList[i].x1;
        const ndy = nextList[i].y2 - nextList[i].y1;
        if (pdx * ndy - pdy * ndx > 0) { pickIdx = i; break; }
      }
      cur = nextList.splice(pickIdx, 1)[0];
      if (nextList.length === 0) outgoing.delete(nextKey);
    }

    const corners = [];
    const n = rawPts.length;
    for (let i = 0; i < n; i++) {
      const prev = rawPts[(i - 1 + n) % n];
      const pt = rawPts[i];
      const next = rawPts[(i + 1) % n];
      const dx1 = Math.sign(pt.x - prev.x), dy1 = Math.sign(pt.y - prev.y);
      const dx2 = Math.sign(next.x - pt.x), dy2 = Math.sign(next.y - pt.y);
      if (dx1 !== dx2 || dy1 !== dy2) {
        corners.push({
          gx: pt.x,
          gy: pt.y,
          inDx: dx1,
          inDy: dy1,
          outDx: dx2,
          outDy: dy2,
          concave: (dx1 * dy2 - dy1 * dx2) < 0
        });
      }
    }
    if (corners.length >= 4) loops.push(corners);
  }
  return loops;
}

function nowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

const SAND_RENDER_W = SAND_W * 2; // 560 Ultra-HD fine-grain pixels wide
const SAND_RENDER_H = SAND_H * 2; // 448 Ultra-HD fine-grain pixels tall

function buildSandLUT32() {
  const testBuf = new ArrayBuffer(4);
  const testU8 = new Uint8ClampedArray(testBuf);
  const testU32 = new Uint32Array(testBuf);
  testU8[0] = 1; testU8[1] = 2; testU8[2] = 3; testU8[3] = 4;
  const isLE = testU32[0] === 0x04030201;
  const pack = (r, g, b) => isLE
    ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
    : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;

  const lut = new Uint32Array(12 * 32 * 4);
  const quadSparkle = [5, -4, -3, 4];
  for (let cid = 1; cid <= 10; cid++) {
    const rgb = ID_TO_RGB[cid] || [52, 126, 246];
    for (let s = 0; s < 32; s++) {
      const sh = s - 16;
      for (let q = 0; q < 4; q++) {
        const d = sh + quadSparkle[q];
        const r = Math.max(0, Math.min(255, rgb[0] + d));
        const g = Math.max(0, Math.min(255, rgb[1] + d));
        const b = Math.max(0, Math.min(255, rgb[2] + d));
        lut[(cid << 7) | (s << 2) | q] = pack(r, g, b);
      }
    }
  }

  const bgRows = new Uint32Array(SAND_RENDER_H);
  for (let ry = 0; ry < SAND_RENDER_H; ry++) {
    const k = ry >> 5;
    bgRows[ry] = pack(38 - k, 43 - k, 64 - k);
  }
  return { lut, bgRows };
}

class MiniGameEngine {
  constructor() {
    this.canvas = wx.createCanvas();
    this.ctx = this.canvas.getContext('2d');

    this.sandOffCanvas = wx.createCanvas();
    this.sandOffCanvas.width = SAND_RENDER_W;
    this.sandOffCanvas.height = SAND_RENDER_H;
    this.sandOffCtx = this.sandOffCanvas.getContext('2d');
    this.sandImgData = this.sandOffCtx.createImageData(SAND_RENDER_W, SAND_RENDER_H);
    this.sandBuf32 = new Uint32Array(this.sandImgData.data.buffer);
    const lutInfo = buildSandLUT32();
    this.sandLUT32 = lutInfo.lut;
    this.sandBgRows32 = lutInfo.bgRows;
    this.customImgCanvas = null;

    this.thumbCache = new Map();
    this.sfx = new WxSoundEngine();
    this.saves = new SaveManager();

    this.setupViewport();

    this.sandGrid = new Uint8Array(SAND_W * SAND_H);
    this.sandShade = new Int8Array(SAND_W * SAND_H);

    this.screen = 'splash'; // 'splash' | 'map' | 'game'
    this.splashTimer = 1.5;
    this.modal = null;
    this.toast = { text: '', timer: 0 };
    this.hitRegions = [];

    this.mapScrollY = 0;
    this.mapMaxScrollY = 0;
    this.mapVelY = 0;
    this.chapterAnchorsY = {};
    this.activeDropdownChapterId = 1;
    this.chapterDropdownOpen = false;
    this.ddScrollY = 0;
    this.ddMaxScrollY = 0;
    this.pendingResetSlotIdx = -1;
    this.keyboardOpen = false;
    this.setupKeyboardHooks();

    this.winShareBtnBox = null;

    this.pointer = {
      down: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      smoothX: 0,
      smoothY: 0,
      movedDist: 0,
      scrollTarget: null
    };

    this.state = {
      levelIdx: 0,
      customLevel: null,
      pieces: [],
      totalGrains: 0,
      clearedGrains: 0,
      moves: 0,
      stepBumpAnim: 0,
      stepFloats: [],
      won: false,
      paused: true,
      parity: 0,
      sandSimAccum: 0,
      shakeAnim: 0,
      shakesLeft: 3,
      magnetsLeft: 2,
      hammersLeft: 1,
      magnetTimer: 0,
      hammerMode: false,
      undoStack: [],
      hint: null,
      draggingPieceId: null,
      dragAnchorGridX: 0,
      dragAnchorGridY: 0,
      dragSubX: 0,
      dragSubY: 0,
      dragStartPiecePos: null,
      dragPreSnapshot: null,
      dragMoveCommitted: false,
      activeSuctionCols: new Uint8Array(GRID_COLS),
      streamParticles: [],
      popParticles: []
    };

    const startIdx = this.saves.getFrontierIndex();
    this.initLevel(startIdx);
    this.scrollMapToFrontierOnNextOpen = true;

    this.lastFrameAt = nowMs();
  }

  setupViewport() {
    let sys = { windowWidth: 390, windowHeight: 844, pixelRatio: 2, statusBarHeight: 44 };
    try {
      sys = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    } catch (e) {}

    let menu = null;
    try {
      if (wx.getMenuButtonBoundingClientRect) menu = wx.getMenuButtonBoundingClientRect();
    } catch (e) {}

    const w = sys.windowWidth || sys.screenWidth || 390;
    const h = sys.windowHeight || sys.screenHeight || 844;
    const dpr = Math.min(sys.pixelRatio || 2, 3);

    this.W = w;
    this.H = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    this.topSafe = menu && menu.bottom ? (menu.bottom + 8) : ((sys.statusBarHeight || 24) + 42);
    this.botSafe = sys.safeArea ? Math.max(12, h - sys.safeArea.bottom + 8) : 16;

    const headerH = 92;
    const footerH = 64;
    const availW = Math.max(268, w - 24);
    const availH = Math.max(340, h - this.topSafe - this.botSafe - headerH - footerH - 12);

    const aspect = 0.618;
    let cabW = availW;
    let cabH = cabW / aspect;
    if (cabH > availH) {
      cabH = availH;
      cabW = cabH * aspect;
    }
    cabW = Math.floor(cabW);
    cabH = Math.floor(cabH);

    const cabX = Math.floor((w - cabW) * 0.5);
    const cabY = Math.floor(this.topSafe + headerH + (availH - cabH) * 0.5);
    const pad = Math.max(10, Math.round(cabW * 0.032));
    const sepH = 11;
    const innerW = cabW - pad * 2;
    const sandH = Math.round((cabH - pad * 2 - sepH) * 0.482);
    const gridH = cabH - pad * 2 - sepH - sandH;

    this.geom = {
      cabX, cabY, cabW, cabH, pad, sepH,
      sandX: cabX + pad,
      sandY: cabY + pad,
      sandW: innerW,
      sandH,
      gridX: cabX + pad,
      gridY: cabY + pad + sandH + sepH,
      gridW: innerW,
      gridH,
      cellW: innerW / GRID_COLS,
      cellH: gridH / GRID_ROWS
    };
  }

  showToast(text, sec = 1.7) {
    this.toast = { text, timer: sec };
  }

  addHit(id, x, y, w, h, action, payload = null, priority = 1) {
    this.hitRegions.push({ id, x, y, w, h, action, payload, priority });
  }

  setupKeyboardHooks() {
    if (typeof wx === 'undefined') return;
    try {
      if (typeof wx.onKeyboardInput === 'function') {
        wx.onKeyboardInput((res) => {
          if (!this.modal || this.modal.type !== 'code-box') return;
          const val = (res && typeof res.value === 'string') ? res.value : '';
          if (this.modal.mode === 'export') {
            // Keep exported code intact in input box so user doesn't accidentally delete digits while copying!
            this.modal.value = this.modal.originalCode;
            try {
              if (typeof wx.updateKeyboard === 'function' && val !== this.modal.originalCode) {
                wx.updateKeyboard({ value: this.modal.originalCode });
              }
            } catch (e) {}
          } else {
            this.modal.value = val;
          }
        });
      }
      if (typeof wx.onKeyboardConfirm === 'function') {
        wx.onKeyboardConfirm((res) => {
          this.keyboardOpen = false;
          if (!this.modal || this.modal.type !== 'code-box') return;
          if (this.modal.mode === 'import') {
            if (res && typeof res.value === 'string') {
              this.modal.value = res.value;
            }
            if ((this.modal.value || '').trim()) {
              this.confirmImportFromBox();
            }
          } else if (this.modal.mode === 'jump') {
            if (res && typeof res.value === 'string') {
              this.modal.value = res.value;
            }
            this.confirmJumpFromBox();
          } else {
            this.closeCodeBoxToSaves();
          }
        });
      }
      if (typeof wx.onKeyboardComplete === 'function') {
        wx.onKeyboardComplete(() => {
          this.keyboardOpen = false;
        });
      }
    } catch (e) {}
  }

  hideNativeKeyboard() {
    this.keyboardOpen = false;
    if (typeof wx !== 'undefined' && typeof wx.hideKeyboard === 'function') {
      try { wx.hideKeyboard(); } catch (e) {}
    }
  }

  syncNativeKeyboardValue(textVal) {
    if (typeof wx === 'undefined' || typeof wx.updateKeyboard !== 'function') return;
    const str = String(textVal == null ? '' : textVal);
    try { wx.updateKeyboard({ value: str }); } catch (e) {}
    [25, 90].forEach((delay) => {
      setTimeout(() => {
        if (!this.keyboardOpen || !this.modal || this.modal.type !== 'code-box') return;
        const cur = this.modal.mode === 'export' ? this.modal.originalCode : (this.modal.value || '');
        try { wx.updateKeyboard({ value: String(cur == null ? '' : cur) }); } catch (e) {}
      }, delay);
    });
  }

  openNativeKeyboard(defaultVal = '') {
    const strVal = String(defaultVal == null ? '' : defaultVal);
    if (typeof wx !== 'undefined' && typeof wx.showKeyboard === 'function') {
      this.keyboardOpen = true;
      try {
        wx.showKeyboard({
          defaultValue: strVal,
          maxLength: 1024,
          multiple: false,
          confirmHold: false,
          confirmType: 'done',
          keyboardType: 'text',
          success: () => {
            this.syncNativeKeyboardValue(strVal);
          }
        });
        this.syncNativeKeyboardValue(strVal);
        return;
      } catch (e) {
        this.keyboardOpen = false;
      }
    }
    // Handled by in-page HTML save-code modal overlay on Web
  }

  buildLatestExportCode() {
    const st = this.state;
    const slot = this.saves.getActiveSlot();
    if (this.screen === 'game' && st && !st.won && !st.customLevel && st.moves > 0) {
      this.captureMidGameToSlot(slot);
    }
    const activeLvl = (!st.customLevel && CAMPAIGN_LEVELS[st.levelIdx])
      ? CAMPAIGN_LEVELS[st.levelIdx].id
      : null;
    const codeStr = this.saves.exportActiveSlotCode(slot, null, activeLvl);
    const cl = this.saves.getClearedCount(slot);
    const ts = this.saves.getTotalStars(slot);
    const slotIdx = (this.saves.store.activeSlot || 0) + 1;
    return {
      codeStr,
      metaLabel: `存档${slotIdx} · ${cl}关 ★${ts}`
    };
  }

  openExportCodeBox() {
    const { codeStr, metaLabel } = this.buildLatestExportCode();
    this.modal = {
      type: 'code-box',
      mode: 'export',
      value: codeStr,
      originalCode: codeStr,
      metaLabel
    };
    this.openNativeKeyboard(codeStr);
  }

  refreshExportCodeInBox() {
    const { codeStr, metaLabel } = this.buildLatestExportCode();
    this.modal = {
      type: 'code-box',
      mode: 'export',
      value: codeStr,
      originalCode: codeStr,
      metaLabel
    };
    if (this.keyboardOpen) {
      this.syncNativeKeyboardValue(codeStr);
    } else {
      this.openNativeKeyboard(codeStr);
    }
    this.showToast('已生成全新加密存档码');
  }

  openImportCodeBox() {
    this.modal = {
      type: 'code-box',
      mode: 'import',
      value: '',
      originalCode: ''
    };
    this.openNativeKeyboard('');
  }

  closeCodeBoxToSaves() {
    const wasJump = this.modal && this.modal.mode === 'jump';
    this.hideNativeKeyboard();
    this.modal = wasJump ? null : { type: 'saves' };
  }

  confirmImportFromBox() {
    const raw = (this.modal && this.modal.value ? this.modal.value : '').trim();
    if (!raw) {
      this.openNativeKeyboard('');
      this.showToast('请先在输入框填写存档码');
      return false;
    }
    const res = this.saves.importCodeIntoActiveSlot(raw);
    if (res) {
      this.hideNativeKeyboard();
      const sl = this.saves.getActiveSlot();
      const cl = this.saves.getClearedCount(sl);
      const ts = this.saves.getTotalStars(sl);
      let targetIdx = this.saves.getFrontierIndex(sl);
      if (res && typeof res === 'object' && res.targetLevelId) {
        const tid = Number(res.targetLevelId);
        const foundIdx = (tid >= 1 && tid <= CAMPAIGN_LEVELS.length) ? (tid - 1) : -1;
        if (foundIdx >= 0 && this.saves.getLevelAccess(tid, sl).unlocked) {
          targetIdx = foundIdx;
        }
      }
      this.initLevel(targetIdx);
      this.activeDropdownChapterId = CAMPAIGN_LEVELS[targetIdx].chapter;
      this.scrollMapToFrontierOnNextOpen = true;
      this.modal = { type: 'saves' };
      this.sfx.playWin();
      this.showToast(`已导入：${cl}关 · ★${ts}`);
      return true;
    }
    this.showToast('存档码无效或已被修改');
    return false;
  }

  openJumpLevelBox() {
    this.chapterDropdownOpen = false;
    const curId = this.saves.getFrontierIndex() + 1;
    this.modal = {
      type: 'code-box',
      mode: 'jump',
      value: String(curId),
      originalCode: ''
    };
    this.openNativeKeyboard(String(curId));
  }

  confirmJumpFromBox() {
    const raw = (this.modal && this.modal.value ? this.modal.value : '').trim();
    const lvNum = parseInt(raw, 10);
    if (!Number.isFinite(lvNum) || lvNum < 1 || lvNum > CAMPAIGN_LEVELS.length) {
      this.showToast(`请输入 1 - ${CAMPAIGN_LEVELS.length} 之间的关卡号`);
      return false;
    }
    const slot = this.saves.getActiveSlot();
    const acc = this.saves.getLevelAccess(lvNum, slot);
    this.hideNativeKeyboard();
    if (acc.unlocked) {
      this.modal = null;
      this.initLevel(lvNum - 1);
      this.screen = 'game';
      this.state.paused = false;
      this.sfx.startBgm();
      this.showToast(`已直达第 ${lvNum} 关`);
      return true;
    }
    // Scroll map straight to the target chapter so player can see unlock requirement
    this.modal = null;
    const ch = this.saves.getChapterForLevel(lvNum);
    this.activeDropdownChapterId = ch.id;
    const chAnchor = this.chapterAnchorsY[ch.id] || 0;
    const localOffset = (lvNum - ch.startLevel) * 76;
    this.mapScrollY = Math.max(0, Math.min(this.mapMaxScrollY || 9999999, chAnchor + localOffset - 60));
    if (acc.reason === 'star_gate') {
      this.showToast(`第 ${lvNum} 关需满 ${acc.reqStars}★ 解锁章节`);
    } else {
      this.showToast(`第 ${lvNum} 关尚未解锁（当前至第 ${this.saves.getFrontierIndex(slot) + 1} 关）`);
    }
    return false;
  }

  // =========================================================================
  // LIFECYCLE & WECHAT SHARE REWARD HANDLERS
  // =========================================================================
  onShow() {
    this.lastFrameAt = nowMs();
    this.saves.syncToolBank();
    if (this.screen !== 'splash') {
      this.sfx.resumeBgm();
    }
    if (this.screen === 'game' && !this.modal) {
      this.state.paused = false;
    }
  }

  onHide() {
    if (this.state.draggingPieceId) {
      this.finalizeActiveDrag();
    }
    if (this.screen === 'game' && !this.state.won && !this.state.customLevel && this.state.moves > 0) {
      this.captureMidGameToSlot(this.saves.getActiveSlot());
    }
    this.state.paused = true;
    this.sfx.setSandFlow(0);
    this.hideNativeKeyboard();
    this.sfx.pauseBgm();
  }

  getSharePayload() {
    let imageUrl = '';
    try {
      if (this.canvas && typeof this.canvas.toTempFilePathSync === 'function') {
        imageUrl = this.canvas.toTempFilePathSync({
          x: 0,
          y: Math.max(0, Math.floor(this.topSafe * this.dpr)),
          width: this.canvas.width,
          height: Math.round(this.canvas.width * 0.8),
          destWidth: 500,
          destHeight: 400
        });
      }
    } catch (e) {}
    return {
      title: '我正在玩《流沙滑块消消乐》，解压彩砂益智闯关，点开即玩！',
      query: '',
      imageUrl
    };
  }

  shareInviteFriend(lvl = this.getActiveLevelDef()) {
    if (typeof this.onRequestFriendShare === 'function') {
      this.onRequestFriendShare(lvl);
      return;
    }
    const payload = this.getSharePayload();
    if (typeof wx !== 'undefined' && typeof wx.shareAppMessage === 'function') {
      wx.shareAppMessage(payload);
      return;
    }
    this.showToast('快把游戏链接分享给朋友一起玩吧！');
  }

  // =========================================================================
  // LEVEL INITIALIZATION, MID-GAME SNAPSHOTS & CUSTOM IMAGE COMPILER
  // =========================================================================
  getActiveLevelDef() {
    return this.state.customLevel || CAMPAIGN_LEVELS[this.state.levelIdx] || CAMPAIGN_LEVELS[0];
  }

  getStarThresholds(lvl = this.getActiveLevelDef()) {
    const s3 = lvl.parMoves || 30;
    const s2 = Math.round(s3 * STAR2_MULT);
    return { s3, s2 };
  }

  decoratePieceGeometry(p) {
    let maxRx = 0, maxRy = 0;
    for (const [rx, ry] of p.relCells) {
      if (rx > maxRx) maxRx = rx;
      if (ry > maxRy) maxRy = ry;
    }
    p.maxRx = maxRx;
    p.maxRy = maxRy;
    p.loops = buildPolyominoLoops(p.relCells);
    return p;
  }

  initLevel(levelIdx, customDef = null) {
    const st = this.state;
    if (customDef) {
      st.customLevel = customDef;
    } else {
      st.customLevel = null;
      st.levelIdx = Math.max(0, Math.min(CAMPAIGN_LEVELS.length - 1, levelIdx));
    }
    const lvl = this.getActiveLevelDef();

    st.moves = 0;
    st.stepBumpAnim = 0;
    st.stepFloats = [];
    st.won = false;
    this.saves.syncToolBank();
    st.magnetTimer = 0;
    st.hammerMode = false;
    st.undoStack = [];
    st.hint = null;
    st.draggingPieceId = null;
    st.dragSubX = 0;
    st.dragSubY = 0;
    st.dragStartPiecePos = null;
    st.dragPreSnapshot = null;
    st.dragMoveCommitted = false;
    st.activeSuctionCols.fill(0);
    st.streamParticles = [];
    st.popParticles = [];

    const validColors = new Set(lvl.pieces.map(p => p.color));
    const fallback = lvl.pieces[lvl.pieces.length - 1].color;

    st.pieces = lvl.pieces.map((p, idx) => {
      const minX = Math.min(...p.cells.map(c => c[0]));
      const minY = Math.min(...p.cells.map(c => c[1]));
      const relCells = p.cells.map(([cx, cy]) => [cx - minX, cy - minY]);
      return this.decoratePieceGeometry({
        id: p.id || ('p' + idx),
        color: p.color,
        colorId: COLORS[p.color].id,
        gx: minX,
        gy: minY,
        rx: minX,
        ry: minY,
        liftAnim: 0,
        relCells,
        weight: p.weight || relCells.length,
        capacity: 100,
        filled: 0,
        visualFill: 0,
        dryFrames: 0,
        sucking: false,
        clearing: false,
        clearAnim: 0
      });
    });

    const countsByColor = {};
    validColors.forEach(c => { countsByColor[c] = 0; });
    const tplGrid = getLevelSandTemplate(lvl);

    for (let y = 0; y < SAND_H; y++) {
      for (let x = 0; x < SAND_W; x++) {
        const idx = y * SAND_W + x;
        let cKey = ID_TO_COLOR_KEY[tplGrid[idx]] || fallback;
        if (!validColors.has(cKey)) cKey = fallback;
        this.sandGrid[idx] = COLORS[cKey].id;
        const h = (((x * 374761393 + y * 668265263) ^ ((x + 17) * 1274126177)) >>> 0);
        this.sandShade[idx] = 16 + ((h % 17) - 8);
        countsByColor[cKey] = (countsByColor[cKey] || 0) + 1;
      }
    }

    const byColor = {};
    st.pieces.forEach(p => (byColor[p.color] = byColor[p.color] || []).push(p));

    let totalGrains = 0;
    Object.entries(byColor).forEach(([cKey, list]) => {
      const tot = countsByColor[cKey] || 0;
      totalGrains += tot;
      const tw = list.reduce((acc, p) => acc + (p.weight || p.relCells.length), 0);
      let assigned = 0;
      list.forEach((p, i) => {
        if (i === list.length - 1) p.capacity = Math.max(1, tot - assigned);
        else {
          p.capacity = Math.max(1, Math.round(tot * ((p.weight || p.relCells.length) / tw)));
          assigned += p.capacity;
        }
      });
    });

    st.totalGrains = totalGrains;
    st.clearedGrains = 0;
  }

  captureMidGameToSlot(slot) {
    const st = this.state;
    if (st.won || st.customLevel) return;
    slot.midGame = {
      levelIdx: st.levelIdx,
      levelId: CAMPAIGN_LEVELS[st.levelIdx].id,
      moves: st.moves,
      clearedGrains: st.clearedGrains,
      totalGrains: st.totalGrains,

      sandRLE: encodeSandRLE(this.sandGrid),
      pieces: st.pieces.filter(p => !p.clearing).map(p => ({
        id: p.id, color: p.color, colorId: p.colorId,
        gx: p.gx, gy: p.gy, relCells: p.relCells,
        weight: p.weight, capacity: p.capacity, filled: p.filled
      }))
    };
    slot.updatedAt = formatNowTime();
    this.saves.persist();
  }

  restoreMidGame(mid) {
    if (!mid || typeof mid.levelIdx !== 'number') return;
    this.initLevel(mid.levelIdx);
    decodeSandRLE(mid.sandRLE, this.sandGrid);
    const st = this.state;
    st.moves = mid.moves || 0;
    st.clearedGrains = mid.clearedGrains || 0;
    st.totalGrains = mid.totalGrains || st.totalGrains;
    this.saves.syncToolBank();
    st.pieces = mid.pieces.map(p => this.decoratePieceGeometry({
      ...p, rx: p.gx, ry: p.gy, liftAnim: 0,
      visualFill: p.capacity > 0 ? p.filled / p.capacity : 0,
      dryFrames: 0, sucking: false, clearing: false, clearAnim: 0
    }));
  }

  openCustomImagePicker() {
    const handleTempPath = (tempPath) => {
      if (!tempPath || typeof wx.createImage !== 'function') return;
      const img = wx.createImage();
      img.onload = () => {
        if (!this.customImgCanvas) {
          this.customImgCanvas = wx.createCanvas();
          this.customImgCanvas.width = SAND_W;
          this.customImgCanvas.height = SAND_H;
        }
        const tctx = this.customImgCanvas.getContext('2d');
        const sc = Math.max(SAND_W / img.width, SAND_H / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        tctx.fillStyle = '#3b82f6';
        tctx.fillRect(0, 0, SAND_W, SAND_H);
        tctx.drawImage(img, (SAND_W - dw) * 0.5, (SAND_H - dh) * 0.5, dw, dh);

        const raw = tctx.getImageData(0, 0, SAND_W, SAND_H).data;
        const pKeys = Object.keys(COLORS);
        const rawIds = new Uint8Array(SAND_W * SAND_H);
        const freq = {};
        for (let i = 0; i < SAND_W * SAND_H; i++) {
          const r = raw[i * 4], g = raw[i * 4 + 1], b = raw[i * 4 + 2];
          let bestK = 'blue', bestD = Infinity;
          for (const k of pKeys) {
            const [cr, cg, cb] = COLORS[k].rgb;
            const d = (r - cr) ** 2 * 0.3 + (g - cg) ** 2 * 0.59 + (b - cb) ** 2 * 0.11;
            if (d < bestD) { bestD = d; bestK = k; }
          }
          rawIds[i] = COLORS[bestK].id;
          freq[bestK] = (freq[bestK] || 0) + 1;
        }
        const top5 = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]);
        const topSet = new Set(top5);
        for (let i = 0; i < SAND_W * SAND_H; i++) {
          if (!topSet.has(ID_TO_COLOR_KEY[rawIds[i]])) {
            const r = raw[i * 4], g = raw[i * 4 + 1], b = raw[i * 4 + 2];
            let bestK = top5[0], bestD = Infinity;
            for (const tk of top5) {
              const [cr, cg, cb] = COLORS[tk].rgb;
              const d = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
              if (d < bestD) { bestD = d; bestK = tk; }
            }
            rawIds[i] = COLORS[bestK].id;
          }
        }
        smoothSandGridIds(rawIds);
        const mapped = new Array(SAND_W * SAND_H);
        for (let i = 0; i < SAND_W * SAND_H; i++) mapped[i] = ID_TO_COLOR_KEY[rawIds[i]];
        const compiledPieces = compileSandGridToGuaranteedPieces(rawIds);

        this.initLevel(0, {
          id: 999,
          title: '自选沙画',
          parMoves: 60,
          pixelColors: mapped,
          pieces: compiledPieces
        });
        this.modal = null;
        this.screen = 'game';
        this.state.paused = false;
        this.sfx.startBgm();
        this.showToast('已生成专属沙画');
      };
      img.src = tempPath;
    };

    if (typeof wx.chooseMedia === 'function') {
      wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          if (res.tempFiles && res.tempFiles[0]) handleTempPath(res.tempFiles[0].tempFilePath);
        }
      });
    } else if (typeof wx.chooseImage === 'function') {
      wx.chooseImage({
        count: 1,
        success: (res) => {
          if (res.tempFilePaths && res.tempFilePaths[0]) handleTempPath(res.tempFilePaths[0]);
        }
      });
    }
  }

}

const engineShared = {
  GRID_COLS, GRID_ROWS, GRAINS_PER_COL, SAND_W, SAND_H, COLORS, ID_TO_COLOR_KEY, ID_TO_RGB, CHAPTERS, CAMPAIGN_LEVELS, TOOL_RECHARGE_MINUTES, TOOL_META, smoothSandGridIds, getLevelSandTemplate, compileSandGridToGuaranteedPieces, getNominalParMoves, WxSoundEngine, BGM_TRACKS, SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE, GAME_TITLE, MIN_SHARE_DURATION_MS, STAR2_MULT, SUCTION_BASE_HEIGHT, SUCTION_SEEP_EXTRA, SUCTION_EDGE_PAD, SAND_SIM_HZ, SAND_SIM_DT, SAND_GRAVITY_PASSES, SUCTION_RATE_NORMAL, SUCTION_RATE_MAGNET, SUCTION_RATE_SEEP, SUCTION_TRANSFER_RATE, buildPolyominoLoops, nowMs, SAND_RENDER_W, SAND_RENDER_H, buildSandLUT32
};
module.exports = { MiniGameEngine, buildPolyominoLoops, engineShared };
});
