(function() {
  const { MiniGameEngine, engineShared } = window.__useMod('engine');
  const { GRID_COLS, GRID_ROWS, GRAINS_PER_COL, SAND_W, SAND_H, COLORS, ID_TO_COLOR_KEY, ID_TO_RGB, CHAPTERS, CAMPAIGN_LEVELS, TOOL_RECHARGE_MINUTES, TOOL_META, smoothSandGridIds, getLevelSandTemplate, compileSandGridToGuaranteedPieces, getNominalParMoves, WxSoundEngine, BGM_TRACKS, SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE, GAME_TITLE, MIN_SHARE_DURATION_MS, STAR2_MULT, SUCTION_BASE_HEIGHT, SUCTION_SEEP_EXTRA, SUCTION_EDGE_PAD, SAND_SIM_HZ, SAND_SIM_DT, SAND_GRAVITY_PASSES, SUCTION_RATE_NORMAL, SUCTION_RATE_MAGNET, SUCTION_RATE_SEEP, SUCTION_TRANSFER_RATE, buildPolyominoLoops, nowMs, SAND_RENDER_W, SAND_RENDER_H, buildSandLUT32 } = engineShared;

  class EngineInputMixin {
  // =========================================================================
  // TOUCH / GESTURE DISPATCHER
  // =========================================================================
  getTouchXY(e) {
    const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
    if (!t) return null;
    const x = typeof t.clientX === 'number' ? t.clientX : t.pageX;
    const y = typeof t.clientY === 'number' ? t.clientY : t.pageY;
    return { x, y };
  }

  onTouchStart(e) {
    this.sfx.unlock();
    const pt = this.getTouchXY(e);
    if (!pt) return;

    if (this.screen === 'splash') {
      this.enterMapFromSplash();
      return;
    }

    this.pointer.down = true;
    this.pointer.startX = pt.x;
    this.pointer.startY = pt.y;
    this.pointer.lastX = pt.x;
    this.pointer.lastY = pt.y;
    this.pointer.smoothX = pt.x;
    this.pointer.smoothY = pt.y;
    this.pointer.movedDist = 0;
    this.pointer.scrollTarget = null;
    this.mapVelY = 0;

    if (this.screen === 'game' && !this.modal && !this.state.won) {
      const g = this.geom;
      if (pt.x >= g.gridX && pt.x <= g.gridX + g.gridW && pt.y >= g.gridY && pt.y <= g.gridY + g.gridH) {
        const col = Math.floor((pt.x - g.gridX) / g.cellW);
        const row = Math.floor((pt.y - g.gridY) / g.cellH);
        const hit = this.state.pieces.find(p =>
          !p.clearing && p.relCells.some(([rx, ry]) => p.gx + rx === col && p.gy + ry === row)
        );
        if (hit) {
          if (this.state.hammerMode) {
            if (!this.saves.consumeTool('hammer')) {
              this.state.hammerMode = false;
              const ts = this.saves.syncToolBank();
              this.showToast(`「碎块」补充中，${ts.remainText || '05:00'} 后自动 +1`);
              return;
            }
            this.pushUndo(this.createSnapshot());
            this.state.hammerMode = false;
            let need = hit.capacity - hit.filled;
            for (let idx = SAND_W * SAND_H - 1; idx >= 0 && need > 0; idx--) {
              if (this.sandGrid[idx] === hit.colorId) {
                this.sandGrid[idx] = 0; need--; hit.filled++; this.state.clearedGrains++;
              }
            }
            this.triggerPiecePop(hit);
            this.showToast('已直接消除滑块');
            return;
          }
          this.state.draggingPieceId = hit.id;
          this.state.dragAnchorGridX = (pt.x - g.gridX) / g.cellW - hit.gx;
          this.state.dragAnchorGridY = (pt.y - g.gridY) / g.cellH - hit.gy;
          this.state.dragSubX = 0;
          this.state.dragSubY = 0;
          this.state.dragStartPiecePos = [hit.gx, hit.gy];
          this.state.dragPreSnapshot = this.createSnapshot();
          this.state.dragMoveCommitted = false;
          return;
        }
      }
    }

    if (this.screen === 'map' && !this.modal) {
      if (this.chapterDropdownOpen && this.ddMenuBox &&
          pt.x >= this.ddMenuBox.x && pt.x <= this.ddMenuBox.x + this.ddMenuBox.w &&
          pt.y >= this.ddMenuBox.y && pt.y <= this.ddMenuBox.y + this.ddMenuBox.h) {
        this.pointer.scrollTarget = 'dropdown';
      } else if (this.mapViewportBox &&
          pt.x >= this.mapViewportBox.x && pt.x <= this.mapViewportBox.x + this.mapViewportBox.w &&
          pt.y >= this.mapViewportBox.y && pt.y <= this.mapViewportBox.y + this.mapViewportBox.h) {
        this.pointer.scrollTarget = 'map';
      }
    }
  }

  onTouchMove(e) {
    const pt = this.getTouchXY(e);
    if (!pt || !this.pointer.down) return;

    const rawDx = pt.x - this.pointer.lastX;
    const rawDy = pt.y - this.pointer.lastY;
    const segDist = Math.hypot(rawDx, rawDy);
    if (segDist < 0.8) return;

    this.pointer.movedDist += segDist;
    this.pointer.lastX = pt.x;
    this.pointer.lastY = pt.y;
    this.pointer.smoothX = this.pointer.smoothX * 0.22 + pt.x * 0.78;
    this.pointer.smoothY = this.pointer.smoothY * 0.22 + pt.y * 0.78;

    if (this.state.draggingPieceId) {
      const piece = this.state.pieces.find(p => p.id === this.state.draggingPieceId);
      if (!piece || piece.clearing) {
        this.finalizeActiveDrag();
        return;
      }
      const g = this.geom;
      const rawGx = (this.pointer.smoothX - g.gridX) / g.cellW - this.state.dragAnchorGridX;
      const rawGy = (this.pointer.smoothY - g.gridY) / g.cellH - this.state.dragAnchorGridY;
      this.updateDraggedPiecePosition(piece, rawGx, rawGy);
      return;
    }

    if (this.pointer.scrollTarget === 'map') {
      this.mapScrollY = Math.max(0, Math.min(this.mapMaxScrollY, this.mapScrollY - rawDy));
      this.mapVelY = -rawDy * 14;
      this.syncScrollSpyChapter();
    } else if (this.pointer.scrollTarget === 'dropdown') {
      this.ddScrollY = Math.max(0, Math.min(this.ddMaxScrollY, this.ddScrollY - rawDy));
    }
  }

  onTouchEnd(e) {
    const pt = this.getTouchXY(e) || { x: this.pointer.lastX, y: this.pointer.lastY };
    this.pointer.down = false;

    if (this.state.draggingPieceId) {
      this.finalizeActiveDrag();
      return;
    }

    if (this.pointer.movedDist <= 10) {
      this.handleTap(pt.x, pt.y);
    }
  }

  handleTap(px, py) {
    let matched = null;
    for (let i = this.hitRegions.length - 1; i >= 0; i--) {
      const r = this.hitRegions[i];
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        if (!matched || r.priority > matched.priority) matched = r;
      }
    }
    if (!matched) {
      if (this.chapterDropdownOpen) this.chapterDropdownOpen = false;
      return;
    }
    this.executeAction(matched.action, matched.payload);
  }

  executeAction(act, payload) {
    const st = this.state;
    const slot = this.saves.getActiveSlot();

    switch (act) {
      case 'noop':
        break;
      case 'close-modal':
        this.hideNativeKeyboard();
        this.modal = null;
        this.pendingResetSlotIdx = -1;
        break;
      case 'toggle-dd':
        this.chapterDropdownOpen = !this.chapterDropdownOpen;
        if (this.chapterDropdownOpen) {
          const cIdx = Math.max(0, CHAPTERS.findIndex(c => c.id === this.activeDropdownChapterId));
          this.ddScrollY = Math.max(0, cIdx * 42 - 84);
        }
        break;
      case 'open-jump-box':
        this.openJumpLevelBox();
        break;
      case 'confirm-level-jump':
        this.confirmJumpFromBox();
        break;
      case 'pick-chapter': {
        this.chapterDropdownOpen = false;
        this.activeDropdownChapterId = payload;
        const targetY = this.chapterAnchorsY[payload] || 0;
        this.mapScrollY = Math.max(0, Math.min(this.mapMaxScrollY, targetY));
        this.mapVelY = 0;
        break;
      }
      case 'tap-gate': {
        const ch = CHAPTERS.find(c => c.id === payload);
        if (ch && !this.saves.isGateOpen(ch, slot)) {
          this.modal = { type: 'gate', chapter: ch };
        }
        break;
      }
      case 'tap-level': {
        this.chapterDropdownOpen = false;
        const lvl = CAMPAIGN_LEVELS[payload];
        const acc = this.saves.getLevelAccess(lvl.id, slot);
        if (!acc.unlocked) {
          if (acc.reason === 'star_gate') this.modal = { type: 'gate', chapter: acc.chapter };
          else this.showToast(`通关第 ${acc.prevLevelId} 关解锁`);
          return;
        }
        // Direct 1-tap entry — zero redundant briefing popup!
        this.modal = null;
        this.initLevel(payload);
        this.screen = 'game';
        st.paused = false;
        this.sfx.startBgm();
        break;
      }
      case 'quick-play': {
        this.chapterDropdownOpen = false;
        if (slot.midGame) {
          this.screen = 'game';
          st.paused = false;
          this.restoreMidGame(slot.midGame);
          this.sfx.startBgm();
        } else {
          this.initLevel(this.saves.getFrontierIndex(slot));
          this.screen = 'game';
          st.paused = false;
          this.sfx.startBgm();
        }
        break;
      }
      case 'back-map': {
        if (st.draggingPieceId) this.finalizeActiveDrag();
        if (!st.won && !st.customLevel && st.moves > 0) {
          this.captureMidGameToSlot(slot);
        }
        this.modal = null;
        this.screen = 'map';
        st.paused = true;
        this.sfx.setSandFlow(0);
        break;
      }
      case 'open-saves':
        this.chapterDropdownOpen = false;
        this.pendingResetSlotIdx = -1;
        if (this.screen === 'game' && !st.won && !st.customLevel && st.moves > 0) {
          this.captureMidGameToSlot(slot);
        }
        this.modal = { type: 'saves' };
        break;
      case 'open-help':
        this.chapterDropdownOpen = false;
        this.modal = { type: 'help' };
        break;
      case 'custom-art':
        this.chapterDropdownOpen = false;
        this.openCustomImagePicker();
        break;
      case 'toggle-sound': {
        const res = typeof this.sfx.cycleMusicTrack === 'function'
          ? this.sfx.cycleMusicTrack()
          : { muted: this.sfx.toggleMute() };
        this.showToast(res && res.label ? res.label : (this.sfx.muted ? '音乐音效已关' : '音乐音效已开'));
        break;
      }
      case 'open-finale-modal': {
        const finaleLv = CAMPAIGN_LEVELS[CAMPAIGN_LEVELS.length - 1];
        this.modal = {
          type: 'finale',
          levelDef: finaleLv,
          stars: slot.stars[finaleLv.id] || 3,
          delta: 0,
          moves: slot.bestMoves[finaleLv.id] || 60,
          stats: this.computeGrandFinaleStats(slot)
        };
        break;
      }
      case 'export-finale-poster': {
        this.exportFinaleStatsScreenshot();
        break;
      }
      case 'undo': {
        if (!st.undoStack.length || st.won) return;
        const snap = st.undoStack.pop();
        this.sandGrid.set(snap.sandGrid);
        this.sandShade.set(snap.sandShade);
        st.clearedGrains = snap.clearedGrains;
        st.moves = snap.moves;
        st.stepBumpAnim = 0.6;
        st.pieces = snap.pieces.map(p => this.decoratePieceGeometry({
          ...p, rx: p.gx, ry: p.gy, liftAnim: 0, clearing: false, clearAnim: 0
        }));
        st.streamParticles = [];
        this.sfx.playSlide();
        break;
      }
      case 'shake': {
        if (st.won) return;
        if (!this.saves.consumeTool('shake', slot)) {
          const ts = this.saves.syncToolBank(slot);
          this.showToast(`「震沙」补充中，${ts.remainText} 后恢复 +1（离线自动补充）`);
          return;
        }
        st.shakeAnim = 0.36;
        this.sfx.playShake();
        for (let pass = 0; pass < 4; pass++) {
          for (let y = 1; y < SAND_H - 1; y++) {
            for (let x = 1; x < SAND_W - 1; x++) {
              const idx = y * SAND_W + x;
              if (this.sandGrid[idx] && Math.random() < 0.32) {
                const sx = x + (Math.random() < 0.5 ? -1 : 1);
                const sy = Math.min(SAND_H - 1, y + (Math.random() < 0.45 ? 1 : 0));
                const idx2 = sy * SAND_W + sx;
                const tc = this.sandGrid[idx], ts = this.sandShade[idx];
                this.sandGrid[idx] = this.sandGrid[idx2]; this.sandShade[idx] = this.sandShade[idx2];
                this.sandGrid[idx2] = tc; this.sandShade[idx2] = ts;
              }
            }
          }
        }
        this.showToast('彩砂已震松滑落');
        break;
      }
      case 'magnet': {
        if (st.won || st.magnetTimer > 0) return;
        if (!this.saves.consumeTool('magnet', slot)) {
          const ts = this.saves.syncToolBank(slot);
          this.showToast(`「强吸」补充中，${ts.remainText} 后恢复 +1（离线自动补充）`);
          return;
        }
        st.magnetTimer = 5.5;
        this.sfx.playPop();
        this.showToast('跨层强吸 5.5 秒');
        break;
      }
      case 'hammer': {
        if (st.won) return;
        const ts = this.saves.syncToolBank(slot);
        if (ts.hammer <= 0) {
          this.showToast(`「碎块」补充中，${ts.remainText} 后恢复 +1（离线自动补充）`);
          return;
        }
        st.hammerMode = !st.hammerMode;
        if (st.hammerMode) this.showToast('点选滑块直接消除');
        break;
      }
      case 'hint':
        this.computeSmartHint();
        break;
      case 'restart':
        this.initLevel(st.levelIdx, st.customLevel);
        this.showToast('已重新开始');
        break;
      case 'win-share-friend':
        this.shareInviteFriend((this.modal && this.modal.levelDef) || this.getActiveLevelDef());
        break;
      case 'gate-farm': {
        this.modal = null;
        let targetIdx = 0;
        const maxSearch = Math.min(CAMPAIGN_LEVELS.length, this.saves.getFrontierIndex(slot) + 1);
        for (let i = 0; i < maxSearch; i++) {
          const lvId = i + 1;
          if ((slot.stars[lvId] || 0) < 3 && this.saves.getLevelAccess(lvId, slot).unlocked) {
            targetIdx = i; break;
          }
        }
        this.initLevel(targetIdx);
        this.screen = 'game';
        st.paused = false;
        this.sfx.startBgm();
        break;
      }

      case 'switch-slot':
        this.pendingResetSlotIdx = -1;
        this.saves.store.activeSlot = payload;
        this.saves.persist();
        this.initLevel(this.saves.getFrontierIndex());
        this.showToast(`已切换存档 ${payload + 1}`);
        break;
      case 'resume-slot-mid': {
        this.saves.store.activeSlot = payload;
        this.saves.persist();
        const mid = this.saves.store.slots[payload].midGame;
        this.modal = null;
        this.screen = 'game';
        st.paused = false;
        this.restoreMidGame(mid);
        this.sfx.startBgm();
        break;
      }
      case 'reset-slot':
        if (this.pendingResetSlotIdx !== payload) {
          this.pendingResetSlotIdx = payload;
          return;
        }
        this.pendingResetSlotIdx = -1;
        this.saves.resetSlot(payload);
        if (this.saves.store.activeSlot === payload) this.initLevel(0);
        this.showToast(`已清空存档 ${payload + 1}`);
        break;
      case 'export-code':
        this.openExportCodeBox();
        break;
      case 'refresh-export-code':
        this.refreshExportCodeInBox();
        break;
      case 'import-code':
        this.openImportCodeBox();
        break;
      case 'focus-code-input':
        if (this.modal && this.modal.type === 'code-box') {
          this.openNativeKeyboard(this.modal.value || '');
        }
        break;
      case 'close-code-box':
        this.closeCodeBoxToSaves();
        break;
      case 'confirm-code-import':
        this.confirmImportFromBox();
        break;
      case 'win-replay':
        this.modal = null;
        this.initLevel(st.levelIdx, st.customLevel);
        break;
      case 'win-next': {
        this.modal = null;
        if (st.customLevel || st.levelIdx + 1 >= CAMPAIGN_LEVELS.length) {
          this.screen = 'map'; st.paused = true; return;
        }
        const nxtIdx = st.levelIdx + 1;
        const acc = this.saves.getLevelAccess(CAMPAIGN_LEVELS[nxtIdx].id, slot);
        if (!acc.unlocked && acc.reason === 'star_gate') {
          this.screen = 'map'; st.paused = true;
          this.modal = { type: 'gate', chapter: acc.chapter };
          return;
        }
        this.initLevel(nxtIdx);
        break;
      }
    }
  }

  enterMapFromSplash() {
    this.screen = 'map';
    const fIdx = this.saves.getFrontierIndex();
    this.activeDropdownChapterId = CAMPAIGN_LEVELS[fIdx].chapter;
    this.sfx.startBgm();
  }

  syncScrollSpyChapter() {
    let curId = 1;
    const probe = this.mapScrollY + 80;
    for (const ch of CHAPTERS) {
      if ((this.chapterAnchorsY[ch.id] || 0) <= probe) curId = ch.id;
      else break;
    }
    this.activeDropdownChapterId = curId;
  }

  }

  for (const key of Object.getOwnPropertyNames(EngineInputMixin.prototype)) {
    if (key !== 'constructor') MiniGameEngine.prototype[key] = EngineInputMixin.prototype[key];
  }
})();
