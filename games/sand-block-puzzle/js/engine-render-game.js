(function() {
  const { MiniGameEngine, engineShared } = window.__useMod('engine');
  const { GRID_COLS, GRID_ROWS, GRAINS_PER_COL, SAND_W, SAND_H, COLORS, ID_TO_COLOR_KEY, ID_TO_RGB, CHAPTERS, CAMPAIGN_LEVELS, TOOL_RECHARGE_MINUTES, TOOL_META, smoothSandGridIds, getLevelSandTemplate, compileSandGridToGuaranteedPieces, getNominalParMoves, WxSoundEngine, BGM_TRACKS, SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE, GAME_TITLE, MIN_SHARE_DURATION_MS, STAR2_MULT, SUCTION_BASE_HEIGHT, SUCTION_SEEP_EXTRA, SUCTION_EDGE_PAD, SAND_SIM_HZ, SAND_SIM_DT, SAND_GRAVITY_PASSES, SUCTION_RATE_NORMAL, SUCTION_RATE_MAGNET, SUCTION_RATE_SEEP, SUCTION_TRANSFER_RATE, buildPolyominoLoops, nowMs, SAND_RENDER_W, SAND_RENDER_H, buildSandLUT32 } = engineShared;

  class EngineRenderGameMixin {
  // =========================================================================
  // CLEAN IN-GAME SCREEN WITH PROMINENT STEP PILL & STAR MILESTONE BAR
  // =========================================================================
  renderGameScreen(ctx) {
    const st = this.state, g = this.geom;
    const lvl = this.getActiveLevelDef();
    const padX = 12, fullW = this.W - padX * 2;
    let y0 = this.topSafe;

    // 1. Minimalist Top Row: [<]  |  第1关 · 许愿白猫  |  [🎵] [?]
    const backW = 40;
    this.drawTactileButton(ctx, padX, y0, backW, 33, 11, 'cream');
    this.drawVectorIcon(ctx, 'back', padX + backW * 0.5, y0 + 16.5, 8.0);
    this.addHit('g-map', padX, y0, backW, 33, 'back-map', null, 2);

    const rightW = 82;
    const titleX = padX + backW + 8;
    const titleW = fullW - backW - rightW - 16;
    this.drawTactileButton(ctx, titleX, y0, titleW, 33, 11, 'panel');
    ctx.fillStyle = '#4a250c';
    ctx.font = 'bold 13.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.customLevel ? '自选沙画' : `第 ${lvl.id} 关 · ${lvl.title}`, titleX + titleW * 0.5, y0 + 17);

    const sndX = padX + fullW - rightW;
    const hlpX = sndX + 44;
    this.drawTactileButton(ctx, sndX, y0, 38, 33, 11, 'cream');
    this.drawVectorIcon(ctx, this.sfx.muted ? 'music-off' : 'music-on', sndX + 19 - (this.sfx.muted ? 0 : 1.5), y0 + 16.5 - (this.sfx.muted ? 0 : 1.2), 7.6);
    this.drawMusicTrackBadge(ctx, sndX, y0, 38, 33);
    this.addHit('g-snd', sndX, y0, 38, 33, 'toggle-sound', null, 2);

    this.drawTactileButton(ctx, hlpX, y0, 38, 33, 11, 'cream');
    ctx.fillStyle = '#9a4d18';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', hlpX + 19, y0 + 17.5);
    this.addHit('g-help', hlpX, y0, 38, 33, 'open-help', null, 2);

    // 2. Crystal-Clear Step Capsule + 3-Star Sand Progress Strip
    const stY = y0 + 40;
    const stepW = 104;
    const rightCardX = padX + stepW + 8;
    const rightCardW = fullW - stepW - 8;

    // 2a. Left Prominent Step Counter Pill (Bounces on every committed step!)
    const bump = st.stepBumpAnim || 0;
    this.drawTactileButton(ctx, padX, stY, stepW, 44, 13, bump > 0.2 ? 'amber' : 'cream');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8c5220';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('步数', padX + 13, stY + 22.5);

    ctx.save();
    const numCx = padX + stepW - 26;
    const numCy = stY + 22.5;
    const sc = 1 + Math.sin(bump * Math.PI) * 0.28;
    ctx.translate(numCx, numCy);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(String(st.moves), 0, 0.5);
    ctx.restore();

    // 2b. Right Star Milestone & Sand Clear Bar
    this.drawTactileButton(ctx, rightCardX, stY, rightCardW, 44, 13, 'panel');
    const { s3, s2 } = this.getStarThresholds(lvl);
    const liveStars = st.moves <= s3 ? 3 : (st.moves <= s2 ? 2 : 1);
    this.drawStarRow(ctx, rightCardX + 34, stY + 14.5, liveStars, 6.6, 15);

    let ruleBadge = '';
    let badgeCol = '#7c4318';
    if (st.moves <= s3) {
      const rem = s3 - st.moves;
      ruleBadge = rem <= 6 ? `3★剩 ${rem} 步` : `3★ ≤${s3}步`;
      badgeCol = rem <= 6 ? '#c2410c' : '#047857';
    } else if (st.moves <= s2) {
      ruleBadge = `2★ ≤${s2}步`;
      badgeCol = '#b45309';
    } else {
      ruleBadge = '稳拿 1★';
      badgeCol = '#786655';
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = badgeCol;
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText(ruleBadge, rightCardX + rightCardW - 12, stY + 15);

    const pct = st.totalGrains > 0 ? Math.min(100, Math.floor((st.clearedGrains / st.totalGrains) * 100)) : 0;
    const barX = rightCardX + 12;
    const barW = rightCardW - 54;
    ctx.fillStyle = 'rgba(175, 125, 72, 0.24)';
    this.roundRect(ctx, barX, stY + 28, barW, 8.5, 4.5);
    ctx.fill();
    if (pct > 0) {
      const pg = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      pg.addColorStop(0, '#10b981');
      pg.addColorStop(0.65, '#34d399');
      pg.addColorStop(1, '#f59e0b');
      ctx.fillStyle = pg;
      this.roundRect(ctx, barX, stY + 28, Math.max(7, barW * (pct / 100)), 8.5, 4.5);
      ctx.fill();
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6b3812';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`${pct}%`, rightCardX + rightCardW - 12, stY + 32.5);

    // 3. Honey-Maple Storybook Game Cabinet
    ctx.save();
    if (st.shakeAnim > 0) {
      ctx.translate(Math.sin(st.shakeAnim * 65) * 4, 0);
    }
    this.drawStorybookCabinet(ctx, g.cabX, g.cabY, g.cabW, g.cabH, 20);

    // 3a. Upper Velvet-Backed Crystal Glass Sand Terrarium
    ctx.fillStyle = '#9c6228';
    this.roundRect(ctx, g.sandX - 2.5, g.sandY - 2.5, g.sandW + 5, g.sandH + 5, 11);
    ctx.fill();

    const buf32 = this.sandBuf32;
    const lut32 = this.sandLUT32;
    const bgRows32 = this.sandBgRows32;
    const grid = this.sandGrid;
    const shade = this.sandShade;

    for (let y = 0; y < SAND_H; y++) {
      const rOff = y * SAND_W;
      const uOff = y > 0 ? (y - 1) * SAND_W : rOff;
      const dOff = y < SAND_H - 1 ? (y + 1) * SAND_W : rOff;
      const outRow0 = (y * 2) * SAND_RENDER_W;
      const outRow1 = outRow0 + SAND_RENDER_W;
      const bg0 = bgRows32[y * 2];
      const bg1 = bgRows32[y * 2 + 1];

      for (let x = 0; x < SAND_W; x++) {
        const idx = rOff + x;
        const cid = grid[idx];
        const ox = x * 2;
        if (!cid) {
          buf32[outRow0 + ox] = bg0;
          buf32[outRow0 + ox + 1] = bg0;
          buf32[outRow1 + ox] = bg1;
          buf32[outRow1 + ox + 1] = bg1;
        } else {
          const sh4 = (shade[idx] & 31) << 2;
          const u = grid[uOff + x];
          const d = grid[dOff + x];
          const l = x > 0 ? grid[idx - 1] : cid;
          const r = x < SAND_W - 1 ? grid[idx + 1] : cid;

          const c0 = (u === l && u !== cid && d !== u && r !== u && u !== 0) ? u : cid;
          const c1 = (u === r && u !== cid && d !== u && l !== u && u !== 0) ? u : cid;
          const c2 = (d === l && d !== cid && u !== d && r !== d && d !== 0) ? d : cid;
          const c3 = (d === r && d !== cid && u !== d && l !== d && d !== 0) ? d : cid;

          buf32[outRow0 + ox]     = lut32[(c0 << 7) | sh4];
          buf32[outRow0 + ox + 1] = lut32[(c1 << 7) | sh4 | 1];
          buf32[outRow1 + ox]     = lut32[(c2 << 7) | sh4 | 2];
          buf32[outRow1 + ox + 1] = lut32[(c3 << 7) | sh4 | 3];
        }
      }
    }
    this.sandOffCtx.putImageData(this.sandImgData, 0, 0);

    ctx.save();
    this.roundRect(ctx, g.sandX, g.sandY, g.sandW, g.sandH, 9);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.sandOffCanvas, g.sandX, g.sandY, g.sandW, g.sandH);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.beginPath();
    ctx.moveTo(g.sandX + g.sandW * 0.06, g.sandY);
    ctx.lineTo(g.sandX + g.sandW * 0.25, g.sandY);
    ctx.lineTo(g.sandX + g.sandW * 0.02, g.sandY + g.sandH);
    ctx.lineTo(g.sandX - g.sandW * 0.12, g.sandY + g.sandH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.68)';
    this.roundRect(ctx, g.sandX, g.sandY, g.sandW, g.sandH, 9);
    ctx.stroke();

    // 3b. 7 Funnel Vents
    const sepY = g.sandY + g.sandH + g.sepH * 0.5;
    for (let col = 0; col < GRID_COLS; col++) {
      const vcx = g.gridX + (col + 0.5) * g.cellW;
      const vw = Math.min(26, g.cellW * 0.56);
      const stateCode = st.activeSuctionCols[col];
      ctx.fillStyle = stateCode === 2 ? '#10b981' : stateCode === 1 ? '#f59e0b' : 'rgba(130, 72, 20, 0.42)';
      this.roundRect(ctx, vcx - vw * 0.5, sepY - 2.2, vw, 4.4, 2.2);
      ctx.fill();
    }

    // 3c. Clean Oatmeal-Cream Sandstone 7x6 Recessed Board
    ctx.fillStyle = '#a86e34';
    this.roundRect(ctx, g.gridX - 2.5, g.gridY - 2.5, g.gridW + 5, g.gridH + 5, 11);
    ctx.fill();

    ctx.save();
    this.roundRect(ctx, g.gridX, g.gridY, g.gridW, g.gridH, 9);
    ctx.clip();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const tx = g.gridX + c * g.cellW;
        const ty = g.gridY + r * g.cellH;
        const light = (r + c) % 2 === 0;
        ctx.fillStyle = light ? '#f2e6d6' : '#e6d6c1';
        ctx.fillRect(tx, ty, g.cellW + 0.6, g.cellH + 0.6);
      }
    }
    const topSh = ctx.createLinearGradient(0, g.gridY, 0, g.gridY + 9);
    topSh.addColorStop(0, 'rgba(110, 62, 16, 0.22)');
    topSh.addColorStop(1, 'rgba(110, 62, 16, 0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(g.gridX, g.gridY, g.gridW, 9);
    ctx.restore();

    // 3d. Pieces, Stream & Step Floats
    for (const p of st.pieces) {
      if (p.id !== st.draggingPieceId) this.renderPiece(ctx, p);
    }
    if (st.draggingPieceId) {
      const dp = st.pieces.find(p => p.id === st.draggingPieceId);
      if (dp) this.renderPiece(ctx, dp);
    }

    for (const sp of st.streamParticles) {
      const x = sp.x + (sp.tx - sp.x) * sp.t;
      const y = sp.y + (sp.ty - sp.y) * (sp.t * sp.t);
      ctx.fillStyle = `rgb(${sp.rgb[0]}, ${sp.rgb[1]}, ${sp.rgb[2]})`;
      ctx.fillRect(x - 1.9, y - 1.9, 3.8, 3.8);
    }
    for (const pp of st.popParticles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pp.life);
      if (pp.star) {
        this.drawStar(ctx, pp.x, pp.y, pp.size, true);
      } else {
        ctx.fillStyle = pp.color;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, pp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Crisp Floating "+1步" Step Feedback Pill!
    for (const sf of st.stepFloats) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, sf.life * 1.4);
      const fy = sf.y - (1 - sf.life) * 26;
      ctx.fillStyle = 'rgba(63, 35, 16, 0.85)';
      this.roundRect(ctx, sf.x - 20, fy - 11, 40, 20, 10);
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('步数+1', sf.x, fy - 0.5);
      ctx.restore();
    }
    ctx.restore();

    // 4. Bottom 6-Tool Porcelain-Cream 3D Dock (Global Inventory + Live MM:SS Countdown!)
    const toolStatus = this.saves.syncToolBank();
    const dockY = this.H - this.botSafe - 54;
    const gap = 6;
    const bw = (fullW - gap * 5) / 6;
    const tools = [
      { id: 'undo',    ico: 'undo',    lbl: '撤回', badge: null, max: 0, dim: st.undoStack.length === 0 },
      { id: 'shake',   ico: 'shake',   lbl: '震沙', badge: toolStatus.shake,  max: TOOL_META.shake.maxUses,  active: false },
      { id: 'magnet',  ico: 'magnet',  lbl: '强吸', badge: toolStatus.magnet, max: TOOL_META.magnet.maxUses, active: st.magnetTimer > 0 },
      { id: 'hammer',  ico: 'hammer',  lbl: '碎块', badge: toolStatus.hammer, max: TOOL_META.hammer.maxUses, active: st.hammerMode },
      { id: 'hint',    ico: 'hint',    lbl: '提示', badge: null, max: 0 },
      { id: 'restart', ico: 'restart', lbl: '重开', badge: null, max: 0 }
    ];

    tools.forEach((t, i) => {
      const bx = padX + i * (bw + gap);
      const recharging = t.badge !== null && t.badge < t.max && toolStatus.remainText;
      ctx.save();
      if (t.dim || t.badge === 0) ctx.globalAlpha = t.dim ? 0.5 : 0.86;
      this.drawTactileButton(ctx, bx, dockY, bw, 50, 13, t.active ? 'amber' : 'cream');
      this.drawVectorIcon(ctx, t.ico, bx + bw * 0.5, dockY + (recharging ? 15 : 18), recharging ? 7.8 : 8.5);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3f2310';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText(t.lbl, bx + bw * 0.5, dockY + (recharging ? 31.5 : 38.5));
      if (recharging) {
        ctx.fillStyle = '#b45309';
        ctx.font = 'bold 8.8px monospace, sans-serif';
        ctx.fillText(toolStatus.remainText, bx + bw * 0.5, dockY + 43);
      }
      ctx.restore();

      if (t.badge !== null) {
        const bTheme = t.badge <= 0 ? 'muted' : 'amber';
        this.drawTactileButton(ctx, bx + bw - 19, dockY - 5, 21, 16, 8, bTheme);
        ctx.fillStyle = t.badge <= 0 ? '#78350f' : '#3f2310';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(t.badge), bx + bw - 8.5, dockY + 3.5);
      }
      this.addHit(`dock-${t.id}`, bx, dockY, bw, 52, t.id, null, 2);
    });
  }

  }

  for (const key of Object.getOwnPropertyNames(EngineRenderGameMixin.prototype)) {
    if (key !== 'constructor') MiniGameEngine.prototype[key] = EngineRenderGameMixin.prototype[key];
  }
})();
