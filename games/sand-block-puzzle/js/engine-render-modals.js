(function() {
  const { MiniGameEngine, engineShared } = window.__useMod('engine');
  const { GRID_COLS, GRID_ROWS, GRAINS_PER_COL, SAND_W, SAND_H, COLORS, ID_TO_COLOR_KEY, ID_TO_RGB, CHAPTERS, CAMPAIGN_LEVELS, TOOL_RECHARGE_MINUTES, TOOL_META, smoothSandGridIds, getLevelSandTemplate, compileSandGridToGuaranteedPieces, getNominalParMoves, WxSoundEngine, BGM_TRACKS, SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE, GAME_TITLE, MIN_SHARE_DURATION_MS, STAR2_MULT, SUCTION_BASE_HEIGHT, SUCTION_SEEP_EXTRA, SUCTION_EDGE_PAD, SAND_SIM_HZ, SAND_SIM_DT, SAND_GRAVITY_PASSES, SUCTION_RATE_NORMAL, SUCTION_RATE_MAGNET, SUCTION_RATE_SEEP, SUCTION_TRANSFER_RATE, buildPolyominoLoops, nowMs, SAND_RENDER_W, SAND_RENDER_H, buildSandLUT32 } = engineShared;

  class EngineRenderModalsMixin {
  // =========================================================================
  // MINIMALIST VISUAL MODALS (ZERO DESCRIPTIVE TEXT STACKING!)
  // =========================================================================
  renderModal(ctx) {
    this.winShareBtnBox = null;
    if (!this.modal) return;
    const m = this.modal;

    ctx.fillStyle = 'rgba(42, 24, 12, 0.52)';
    ctx.fillRect(0, 0, this.W, this.H);
    this.addHit('modal-mask', 0, 0, this.W, this.H, 'close-modal', null, 10);

    const mw = Math.min(324, this.W - 36);
    const mx = (this.W - mw) * 0.5;

    if (m.type === 'code-box') {
      const isExp = m.mode === 'export';
      const isJump = m.mode === 'jump';
      const mh = 216;
      // Place in upper screen (20% from top) so mobile soft keyboard never covers the dialog!
      const my = Math.max(this.topSafe + 12, Math.floor(this.H * 0.19));
      this.drawStorybookCabinet(ctx, mx, my, mw, mh, 22);
      ctx.fillStyle = 'rgba(255, 252, 246, 0.97)';
      this.roundRect(ctx, mx + 8, my + 8, mw - 16, mh - 16, 16);
      ctx.fill();
      this.addHit('m-body', mx, my, mw, mh, 'noop', null, 11);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 15.5px sans-serif';
      ctx.fillText(
        isExp ? `导出加密码 (${m.metaLabel || '当前存档'})` : (isJump ? `快速跳关 (1 - ${CAMPAIGN_LEVELS.length})` : '导入加密存档码'),
        mx + 20,
        my + 30
      );

      // Close X goes back to Saves modal
      this.drawTactileButton(ctx, mx + mw - 38, my + 12, 26, 26, 8, 'red');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✕', mx + mw - 25, my + 25.5);
      this.addHit('m-cb-x', mx + mw - 42, my + 8, 34, 34, 'close-code-box', null, 13);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#8c5220';
      ctx.font = '12px sans-serif';
      ctx.fillText(
        isExp ? '点击输入框唤起键盘，全选复制下方存档码：' : (isJump ? '输入已解锁的关卡号直达该关：' : '点击下方输入框，粘贴或输入存档码：'),
        mx + 20,
        my + 58
      );

      // Crisp White Interactive Input Box
      const ibX = mx + 18, ibY = my + 76, ibW = mw - 36, ibH = 46;
      ctx.fillStyle = '#ffffff';
      this.roundRect(ctx, ibX, ibY, ibW, ibH, 11);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = this.keyboardOpen ? '#f59e0b' : '#d6a26c';
      ctx.stroke();
      this.addHit('m-cb-input', ibX, ibY, ibW, ibH, 'focus-code-input', null, 12);

      const valStr = m.value || '';
      ctx.save();
      this.roundRect(ctx, ibX + 8, ibY + 4, ibW - 16, ibH - 8, 6);
      ctx.clip();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      if (valStr) {
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 15px monospace, sans-serif';
        const disp = valStr.length > 26 ? ('...' + valStr.slice(-24)) : valStr;
        ctx.fillText(disp, ibX + 12, ibY + ibH * 0.5 + 0.5);
        if (!isExp && this.keyboardOpen && (Math.floor(nowMs() / 480) % 2 === 0)) {
          const cw = ctx.measureText(disp).width;
          ctx.fillStyle = '#ea580c';
          ctx.fillRect(ibX + 14 + cw, ibY + 12, 2, ibH - 24);
        }
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '13px sans-serif';
        ctx.fillText('例如：XXXX-XXXX-XXXX-XXXX', ibX + 12, ibY + ibH * 0.5 + 0.5);
        if (this.keyboardOpen && (Math.floor(nowMs() / 480) % 2 === 0)) {
          ctx.fillStyle = '#ea580c';
          ctx.fillRect(ibX + 12, ibY + 12, 2, ibH - 24);
        }
      }
      ctx.restore();

      const btnY = my + 146;
      if (isExp) {
        const hw = (mw - 48) * 0.5;
        this.drawTactileButton(ctx, mx + 18, btnY, hw, 42, 12, 'amber');
        this.drawTactileButton(ctx, mx + 30 + hw, btnY, hw, 42, 12, 'green');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#3f2310';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('换新码', mx + 18 + hw * 0.5, btnY + 21.5);
        ctx.fillStyle = '#052e16';
        ctx.fillText('完成', mx + 30 + hw * 1.5, btnY + 21.5);
        this.addHit('m-cb-refresh', mx + 18, btnY, hw, 42, 'refresh-export-code', null, 12);
        this.addHit('m-cb-done', mx + 30 + hw, btnY, hw, 42, 'close-code-box', null, 12);
      } else {
        const hw = (mw - 48) * 0.5;
        this.drawTactileButton(ctx, mx + 18, btnY, hw, 42, 12, 'cream');
        this.drawTactileButton(ctx, mx + 30 + hw, btnY, hw, 42, 12, 'green');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5c3010';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('取消', mx + 18 + hw * 0.5, btnY + 21.5);
        ctx.fillStyle = '#052e16';
        ctx.fillText(isJump ? '立即前往' : '确认导入', mx + 30 + hw * 1.5, btnY + 21.5);
        this.addHit('m-cb-cancel', mx + 18, btnY, hw, 42, 'close-code-box', null, 12);
        this.addHit('m-cb-ok', mx + 30 + hw, btnY, hw, 42, isJump ? 'confirm-level-jump' : 'confirm-code-import', null, 12);
      }
      return;
    }

    if (m.type === 'gate') {
      const ch = m.chapter;
      const cur = this.saves.getTotalStars();
      const mh = 172, my = (this.H - mh) * 0.5;
      this.drawStorybookCabinet(ctx, mx, my, mw, mh, 22);
      ctx.fillStyle = 'rgba(255, 252, 246, 0.95)';
      this.roundRect(ctx, mx + 8, my + 8, mw - 16, mh - 16, 16);
      ctx.fill();
      this.addHit('m-body', mx, my, mw, mh, 'noop', null, 11);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(ch.name, mx + mw * 0.5, my + 40);

      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`累计 ★${ch.reqStars} 解锁（当前 ★${cur}）`, mx + mw * 0.5, my + 74);

      this.drawTactileButton(ctx, mx + 22, my + 106, mw - 44, 42, 12, 'amber');
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('去前面关卡补星', mx + mw * 0.5, my + 127);
      this.addHit('m-gate-farm', mx + 22, my + 106, mw - 44, 42, 'gate-farm', null, 12);

      this.drawCloseX(ctx, mx + mw - 38, my + 12);
    } else if (m.type === 'saves') {
      const activeSlotObj = this.saves.getActiveSlot();
      const hasCleared10000 = !!(activeSlotObj && (activeSlotObj.stars[CAMPAIGN_LEVELS.length] || 0) > 0);
      const mh = hasCleared10000 ? 386 : 340, my = (this.H - mh) * 0.5;
      this.drawStorybookCabinet(ctx, mx, my, mw, mh, 22);
      ctx.fillStyle = 'rgba(255, 252, 246, 0.95)';
      this.roundRect(ctx, mx + 8, my + 8, mw - 16, mh - 16, 16);
      ctx.fill();
      this.addHit('m-body', mx, my, mw, mh, 'noop', null, 11);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('本地存档 · 万关版', mx + 20, my + 30);
      this.drawCloseX(ctx, mx + mw - 38, my + 12);

      let sy = my + 54;
      this.saves.store.slots.forEach((slot, idx) => {
        const isAct = this.saves.store.activeSlot === idx;
        const ch = 68;
        ctx.fillStyle = isAct ? 'rgba(253, 230, 138, 0.45)' : 'rgba(226, 190, 148, 0.2)';
        this.roundRect(ctx, mx + 16, sy, mw - 32, ch, 12);
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = isAct ? '#f59e0b' : '#dfc09c';
        ctx.stroke();

        const cl = this.saves.getClearedCount(slot), ts = this.saves.getTotalStars(slot);
        const tbSt = this.saves.syncToolBank(slot);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#3f2310';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(`存档 ${idx + 1}`, mx + 26, sy + 20);

        ctx.fillStyle = '#9a5219';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(`${cl}关 · ★${ts}`, mx + 26, sy + 39);
        ctx.fillStyle = '#78350f';
        ctx.font = '10px sans-serif';
        ctx.fillText(`道具 ${tbSt.shake}/${tbSt.magnet}/${tbSt.hammer}${tbSt.remainText ? (' · ' + tbSt.remainText + '+1') : ' · 已满'}`, mx + 26, sy + 55, mw - 182);

        const swX = mx + mw - 146;
        this.drawTactileButton(ctx, swX, sy + 20, 66, 28, 8, isAct ? 'amber' : 'green');
        ctx.fillStyle = isAct ? '#3f2310' : '#052e16';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isAct ? '使用中' : '切换', swX + 33, sy + 34.5);
        this.addHit(`s-sw-${idx}`, swX, sy + 20, 66, 28, 'switch-slot', idx, 12);

        const rstX = mx + mw - 74;
        this.drawTactileButton(ctx, rstX, sy + 20, 50, 28, 8, 'red');
        ctx.fillStyle = '#ffffff';
        ctx.fillText(this.pendingResetSlotIdx === idx ? '确认' : '清空', rstX + 25, sy + 34.5);
        this.addHit(`s-rst-${idx}`, rstX, sy + 20, 50, 28, 'reset-slot', idx, 12);

        sy += ch + 8;
      });

      if (hasCleared10000) {
        const fy = my + mh - 92;
        this.drawTactileButton(ctx, mx + 16, fy, mw - 32, 36, 10, 'amber');
        ctx.fillStyle = '#3f2310';
        ctx.font = 'bold 12.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏆 万关通关证书 & 生成战报截图', mx + mw * 0.5, fy + 18.5);
        this.addHit('s-finale', mx + 16, fy, mw - 32, 36, 'open-finale-modal', null, 12);
      }

      const cy = my + mh - 48;
      const hw = (mw - 40) * 0.5;
      this.drawTactileButton(ctx, mx + 16, cy, hw, 34, 10, 'cream');
      this.drawTactileButton(ctx, mx + 24 + hw, cy, hw, 34, 10, 'cream');
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('导出存档码', mx + 16 + hw * 0.5, cy + 17.5);
      ctx.fillText('导入存档码', mx + 24 + hw * 1.5, cy + 17.5);
      this.addHit('s-exp', mx + 16, cy, hw, 34, 'export-code', null, 12);
      this.addHit('s-imp', mx + 24 + hw, cy, hw, 34, 'import-code', null, 12);
    } else if (m.type === 'help') {
      const mh = 294, my = (this.H - mh) * 0.5;
      this.drawStorybookCabinet(ctx, mx, my, mw, mh, 22);
      ctx.fillStyle = 'rgba(255, 252, 246, 0.96)';
      this.roundRect(ctx, mx + 8, my + 8, mw - 16, mh - 16, 16);
      ctx.fill();
      this.addHit('m-body', mx, my, mw, mh, 'noop', null, 11);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText('玩法说明', mx + mw * 0.5, my + 30);
      this.drawCloseX(ctx, mx + mw - 38, my + 12);

      const items = [
        { ico: 'shake',  title: '拖动滑块', desc: '沿棋盘空格自由滑动拐弯' },
        { ico: 'magnet', title: '顶行吸沙', desc: '移至最上排吸收底边同色沙' },
        { ico: 'hammer', title: '道具恢复', desc: `每 ${TOOL_RECHARGE_MINUTES} 分钟自动+1，离线同享` },
        { ico: 'hint',   title: '步数评星', desc: '移动计 1 步，步数越少星越高' }
      ];
      items.forEach((it, idx) => {
        const iy = my + 54 + idx * 44;
        ctx.fillStyle = 'rgba(234, 179, 110, 0.18)';
        this.roundRect(ctx, mx + 18, iy, mw - 36, 38, 10);
        ctx.fill();
        this.drawVectorIcon(ctx, it.ico, mx + 36, iy + 19, 8.0);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#3f2310';
        ctx.font = 'bold 12.5px sans-serif';
        ctx.fillText(it.title, mx + 52, iy + 19.5);
        ctx.fillStyle = '#7c4318';
        ctx.font = '11.5px sans-serif';
        ctx.fillText(it.desc, mx + 112, iy + 19.5);
      });

      this.drawTactileButton(ctx, mx + 22, my + mh - 52, mw - 44, 38, 12, 'green');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#052e16';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('知道了', mx + mw * 0.5, my + mh - 32.5);
      this.addHit('m-help-ok', mx + 22, my + mh - 52, mw - 44, 38, 'close-modal', null, 12);
    } else if (m.type === 'win') {
      const mh = 358, my = (this.H - mh) * 0.5;
      this.drawStorybookCabinet(ctx, mx, my, mw, mh, 22);
      ctx.fillStyle = 'rgba(255, 252, 246, 0.96)';
      this.roundRect(ctx, mx + 8, my + 8, mw - 16, mh - 16, 16);
      ctx.fill();
      this.addHit('m-body', mx, my, mw, mh, 'noop', null, 11);

      this.drawStarRow(ctx, mx + mw * 0.5, my + 35, m.stars, 15, 38);

      const lvl = m.levelDef || this.getActiveLevelDef();
      const thumb = this.getLevelThumbCanvas(lvl, false);
      const tw = 102, th = 81;
      ctx.save();
      this.roundRect(ctx, mx + (mw - tw) * 0.5, my + 60, tw, th, 12);
      ctx.clip();
      ctx.drawImage(thumb, mx + (mw - tw) * 0.5, my + 60, tw, th);
      ctx.restore();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d99148';
      this.roundRect(ctx, mx + (mw - tw) * 0.5, my + 60, tw, th, 12);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(lvl.title, mx + mw * 0.5, my + 160);

      ctx.fillStyle = '#8c5220';
      ctx.font = 'bold 12.5px sans-serif';
      ctx.fillText(`${m.moves} 步通关  ·  总星 ★${this.saves.getTotalStars()}`, mx + mw * 0.5, my + 185);

      ctx.fillStyle = m.gateHint ? '#b45309' : '#9a5219';
      ctx.font = m.gateHint ? 'bold 11px sans-serif' : '11.5px sans-serif';
      ctx.fillText(m.gateHint || '过关啦！快把这幅彩砂画作分享给朋友一起玩吧～', mx + mw * 0.5, my + 211);

      // Post-Clear Friend Invite Share Button (aligned with 1-tap H5 native share button!)
      const shX = mx + 18, shY = my + 232, shW = mw - 36, shH = 38;
      this.drawTactileButton(ctx, shX, shY, shW, shH, 11, 'amber');
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 13.5px sans-serif';
      ctx.fillText('🎉 分享给朋友一起玩', mx + mw * 0.5, shY + 19.5);
      this.addHit('w-share', shX, shY, shW, shH, 'win-share-friend', null, 12);
      this.winShareBtnBox = { x: shX, y: shY, w: shW, h: shH };

      const by = my + mh - 54;
      this.drawTactileButton(ctx, mx + 18, by, 66, 40, 11, 'cream');
      this.drawTactileButton(ctx, mx + 90, by, 74, 40, 11, 'cream');
      this.drawTactileButton(ctx, mx + 170, by, mw - 188, 40, 11, 'green');

      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('地图', mx + 51, by + 20.5);
      ctx.fillText('重玩', mx + 127, by + 20.5);
      ctx.fillStyle = '#052e16';
      ctx.fillText('下一关 ▶', mx + 170 + (mw - 188) * 0.5, by + 20.5);

      this.addHit('w-map', mx + 18, by, 66, 40, 'back-map', null, 12);
      this.addHit('w-rep', mx + 90, by, 74, 40, 'win-replay', null, 12);
      this.addHit('w-nxt', mx + 170, by, mw - 188, 40, 'win-next', null, 12);
    } else if (m.type === 'finale') {
      const fmw = Math.min(342, this.W - 24);
      const fmx = (this.W - fmw) * 0.5;
      const mh = Math.min(432, this.H - 28);
      const my = Math.max(this.topSafe + 6, (this.H - mh) * 0.5);
      const stData = m.stats || this.computeGrandFinaleStats();

      this.drawStorybookCabinet(ctx, fmx, my, fmw, mh, 24);
      const bgGrad = ctx.createLinearGradient(0, my + 8, 0, my + mh - 8);
      bgGrad.addColorStop(0, '#fffdf7');
      bgGrad.addColorStop(1, '#faebd2');
      ctx.fillStyle = bgGrad;
      this.roundRect(ctx, fmx + 8, my + 8, fmw - 16, mh - 16, 17);
      ctx.fill();
      this.addHit('m-body', fmx, my, fmw, mh, 'noop', null, 11);

      // Crown Stars + Grand Headline
      this.drawStarRow(ctx, fmx + fmw * 0.5, my + 30, 3, 12.5, 32);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 17.5px sans-serif';
      ctx.fillText('🎉 恭喜通关全部 10,000 关！', fmx + fmw * 0.5, my + 60);

      // Rank pill
      const pillW = Math.min(238, fmw - 56);
      ctx.fillStyle = '#fef3c7';
      this.roundRect(ctx, fmx + (fmw - pillW) * 0.5, my + 76, pillW, 24, 12);
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = '#f59e0b';
      this.roundRect(ctx, fmx + (fmw - pillW) * 0.5, my + 76, pillW, 24, 12);
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(`🏆 荣誉头衔：${stData.rankTitle}`, fmx + fmw * 0.5, my + 88.5);

      // Journey Dual Thumbnails (Lv.1 -> Lv.10000)
      const lv1 = CAMPAIGN_LEVELS[0];
      const lvEnd = m.levelDef || CAMPAIGN_LEVELS[CAMPAIGN_LEVELS.length - 1];
      const th1 = this.getLevelThumbCanvas(lv1, false);
      const thEnd = this.getLevelThumbCanvas(lvEnd, false);
      const tw = 78, th = 62, ty = my + 109;
      const t1x = fmx + 26;
      const t2x = fmx + fmw - 26 - tw;

      ctx.save();
      this.roundRect(ctx, t1x, ty, tw, th, 10);
      ctx.clip();
      ctx.drawImage(th1, t1x, ty, tw, th);
      ctx.restore();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#d99148';
      this.roundRect(ctx, t1x, ty, tw, th, 10);
      ctx.stroke();

      ctx.save();
      this.roundRect(ctx, t2x, ty, tw, th, 10);
      ctx.clip();
      ctx.drawImage(thEnd, t2x, ty, tw, th);
      ctx.restore();
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = '#f59e0b';
      this.roundRect(ctx, t2x, ty, tw, th, 10);
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('109 章满贯', fmx + fmw * 0.5, ty + 20);
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('━━ ▶', fmx + fmw * 0.5, ty + 38);
      ctx.fillStyle = '#78350f';
      ctx.font = '10.5px sans-serif';
      ctx.fillText(`Lv.1 ➔ Lv.${stData.totalLevels}`, fmx + fmw * 0.5, ty + 55);

      // 2x2 Summary Stats Grid
      const gx0 = fmx + 18;
      const gy0 = my + 182;
      const cellW = (fmw - 44) * 0.5;
      const cellH = 54;
      const statBoxes = [
        { k: '通关总关卡', v: `${stData.clearedCount.toLocaleString()} / 10,000`, c: '#15803d' },
        { k: '累计总星数', v: `★ ${stData.totalStars.toLocaleString()}`, c: '#b45309' },
        { k: '完美三星关', v: `${stData.threeStarCount.toLocaleString()} 关 (${stData.threeStarRate}%)`, c: '#c2410c' },
        { k: '总过关步数', v: `${stData.totalMoves.toLocaleString()} 步 (均${stData.avgMoves})`, c: '#1d4ed8' }
      ];
      statBoxes.forEach((b, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = gx0 + col * (cellW + 8);
        const by = gy0 + row * (cellH + 7);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.roundRect(ctx, bx, by, cellW, cellH, 10);
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = '#e5c396';
        this.roundRect(ctx, bx, by, cellW, cellH, 10);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#8c5220';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.fillText(b.k, bx + 10, by + 17);
        ctx.fillStyle = b.c;
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(b.v, bx + 10, by + 37, cellW - 18);
      });

      // Primary Share Screenshot CTA + Map / Replay buttons
      const shareY = my + mh - 100;
      this.drawTactileButton(ctx, fmx + 18, shareY, fmw - 36, 42, 12, 'green');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#052e16';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('📸 生成总过关战报截图分享', fmx + fmw * 0.5, shareY + 21.5);
      this.addHit('f-share-img', fmx + 18, shareY, fmw - 36, 42, 'export-finale-poster', null, 12);

      const botY = my + mh - 48;
      const hw = (fmw - 44) * 0.5;
      this.drawTactileButton(ctx, fmx + 18, botY, hw, 34, 10, 'cream');
      this.drawTactileButton(ctx, fmx + 26 + hw, botY, hw, 34, 10, 'amber');
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 12.5px sans-serif';
      ctx.fillText('返回地图', fmx + 18 + hw * 0.5, botY + 17.5);
      ctx.fillText('重玩终关', fmx + 26 + hw * 1.5, botY + 17.5);
      this.addHit('f-map', fmx + 18, botY, hw, 34, 'back-map', null, 12);
      this.addHit('f-rep', fmx + 26 + hw, botY, hw, 34, 'win-replay', null, 12);

      this.drawCloseX(ctx, fmx + fmw - 38, my + 12);
    }
  }

  drawCloseX(ctx, x, y) {
    this.drawTactileButton(ctx, x, y, 26, 26, 8, 'red');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✕', x + 13, y + 13.5);
    this.addHit('m-close-x', x - 4, y - 4, 34, 34, 'close-modal', null, 13);
  }

  }

  for (const key of Object.getOwnPropertyNames(EngineRenderModalsMixin.prototype)) {
    if (key !== 'constructor') MiniGameEngine.prototype[key] = EngineRenderModalsMixin.prototype[key];
  }
})();
