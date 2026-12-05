(function() {
  const { MiniGameEngine, engineShared } = window.__useMod('engine');
  const { GRID_COLS, GRID_ROWS, GRAINS_PER_COL, SAND_W, SAND_H, COLORS, ID_TO_COLOR_KEY, ID_TO_RGB, CHAPTERS, CAMPAIGN_LEVELS, TOOL_RECHARGE_MINUTES, TOOL_META, smoothSandGridIds, getLevelSandTemplate, compileSandGridToGuaranteedPieces, getNominalParMoves, WxSoundEngine, BGM_TRACKS, SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE, GAME_TITLE, MIN_SHARE_DURATION_MS, STAR2_MULT, SUCTION_BASE_HEIGHT, SUCTION_SEEP_EXTRA, SUCTION_EDGE_PAD, SAND_SIM_HZ, SAND_SIM_DT, SAND_GRAVITY_PASSES, SUCTION_RATE_NORMAL, SUCTION_RATE_MAGNET, SUCTION_RATE_SEEP, SUCTION_TRANSFER_RATE, buildPolyominoLoops, nowMs, SAND_RENDER_W, SAND_RENDER_H, buildSandLUT32 } = engineShared;

  class EngineRenderUiMixin {
  // =========================================================================
  // SUNLIT STORYBOOK STUDIO & CANDY-GLAZE 3D UI PRIMITIVES
  // =========================================================================
  roundRect(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  drawTactileButton(ctx, x, y, w, h, r = 12, theme = 'cream') {
    const palettes = {
      cream: { lip: '#cda06d', top: '#ffffff', bot: '#f5e7d3', border: '#dfb685', hi: 'rgba(255,255,255,0.85)' },
      panel: { lip: '#c89862', top: '#fffaf1', bot: '#eedbc2', border: '#dba972', hi: 'rgba(255,255,255,0.75)' },
      amber: { lip: '#c26a1b', top: '#fde68a', bot: '#fbbf24', border: '#f59e0b', hi: 'rgba(255,255,255,0.72)' },
      green: { lip: '#059669', top: '#6ee7b7', bot: '#10b981', border: '#047857', hi: 'rgba(255,255,255,0.55)' },
      red:   { lip: '#be123c', top: '#fda4af', bot: '#f43f5e', border: '#e11d48', hi: 'rgba(255,255,255,0.52)' },
      muted: { lip: '#b9a896', top: '#f1ebe4', bot: '#dfd5c8', border: '#cbbba8', hi: 'rgba(255,255,255,0.45)' }
    };
    const p = palettes[theme] || palettes.cream;

    ctx.fillStyle = 'rgba(110, 62, 18, 0.14)';
    this.roundRect(ctx, x, y + 4.2, w, h, r);
    ctx.fill();

    ctx.fillStyle = p.lip;
    this.roundRect(ctx, x, y + 2.8, w, h, r);
    ctx.fill();

    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, p.top);
    grad.addColorStop(1, p.bot);
    ctx.fillStyle = grad;
    this.roundRect(ctx, x, y, w, h, r);
    ctx.fill();

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = p.border;
    ctx.stroke();

    ctx.save();
    const shH = Math.max(6, h * 0.48);
    const shGrad = ctx.createLinearGradient(x, y + 1, x, y + 1 + shH);
    shGrad.addColorStop(0, p.hi);
    shGrad.addColorStop(1, 'rgba(255,255,255,0)');
    this.roundRect(ctx, x + 1.5, y + 1.5, w - 3, shH, Math.max(2, r - 1.5));
    ctx.fillStyle = shGrad;
    ctx.fill();
    ctx.restore();
  }

  drawStorybookCabinet(ctx, x, y, w, h, r = 20) {
    ctx.save();
    ctx.fillStyle = 'rgba(105, 58, 16, 0.22)';
    this.roundRect(ctx, x + 1, y + 8, w - 2, h, r);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#b47432';
    this.roundRect(ctx, x, y + 4.5, w, h, r);
    ctx.fill();

    const wg = ctx.createLinearGradient(x, y, x, y + h);
    wg.addColorStop(0, '#f9d7a5');
    wg.addColorStop(0.5, '#eab36e');
    wg.addColorStop(1, '#d69246');
    ctx.fillStyle = wg;
    this.roundRect(ctx, x, y, w, h, r);
    ctx.fill();

    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#fff5e4';
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(146, 84, 22, 0.42)';
    this.roundRect(ctx, x + 2.5, y + 2.5, w - 5, h - 5, Math.max(4, r - 2.5));
    ctx.stroke();

    const pins = [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]];
    for (const [px, py] of pins) {
      ctx.beginPath();
      ctx.arc(px, py + 0.8, 3.0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(130, 72, 16, 0.35)';
      ctx.fill();

      const rg = ctx.createRadialGradient(px - 0.8, py - 0.8, 0.3, px, py, 3.0);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.6, '#fde68a');
      rg.addColorStop(1, '#d97706');
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = rg;
      ctx.fill();
    }
  }

  drawStar(ctx, cx, cy, outerR, filled = true) {
    const innerR = outerR * 0.48;
    let rot = -Math.PI * 0.5;
    const step = Math.PI / 5;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    if (filled) {
      const g = ctx.createLinearGradient(cx, cy - outerR, cx, cy + outerR);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#fbbf24');
      g.addColorStop(1, '#ea580c');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#b45309';
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(180, 140, 95, 0.22)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(160, 115, 68, 0.42)';
      ctx.stroke();
    }
  }

  drawStarRow(ctx, cx, cy, count, outerR = 7, gap = 16) {
    for (let i = 0; i < 3; i++) {
      this.drawStar(ctx, cx + (i - 1) * gap, cy, outerR, i < count);
    }
  }

  drawMusicTrackBadge(ctx, btnX, btnY, btnW, btnH) {
    if (this.sfx.muted) return;
    const tr = typeof this.sfx.getCurrentTrack === 'function' ? this.sfx.getCurrentTrack() : null;
    const label = (tr && tr.badge) ? tr.badge : String((this.sfx.trackIdx || 0) + 1);
    const r = 6.6;
    const bx = btnX + btnW - 7.5;
    const by = btnY + btnH - 7.5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = '#fffbeb';
    ctx.stroke();
    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 8.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx, by + 0.5);
    ctx.restore();
  }

  drawLevelColorDots(ctx, lvl, startX, cy) {
    const uniq = [];
    for (const p of (lvl.pieces || [])) {
      if (!uniq.includes(p.color)) uniq.push(p.color);
    }
    let cx = startX;
    for (const ck of uniq) {
      const cInfo = COLORS[ck] || COLORS.blue;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = cInfo.rim;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(63, 35, 16, 0.42)';
      ctx.stroke();
      cx += 10.6;
    }
    return cx;
  }

  drawVectorIcon(ctx, type, cx, cy, s = 8) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (type) {
      case 'back': {
        ctx.strokeStyle = '#5c3010';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(s * 0.35, -s * 0.68);
        ctx.lineTo(-s * 0.38, 0);
        ctx.lineTo(s * 0.35, s * 0.68);
        ctx.stroke();
        break;
      }
      case 'map': {
        ctx.fillStyle = '#34d399';
        ctx.strokeStyle = '#065f46';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-s, -s * 0.65);
        ctx.lineTo(-s * 0.33, -s * 0.9);
        ctx.lineTo(s * 0.33, -s * 0.55);
        ctx.lineTo(s, -s * 0.85);
        ctx.lineTo(s, s * 0.75);
        ctx.lineTo(s * 0.33, s * 0.95);
        ctx.lineTo(-s * 0.33, s * 0.6);
        ctx.lineTo(-s, s * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'save': {
        ctx.fillStyle = '#3b82f6';
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, -s * 0.82, -s * 0.82, s * 1.64, s * 1.64, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-s * 0.48, -s * 0.8, s * 0.96, s * 0.56);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-s * 0.52, s * 0.14, s * 1.04, s * 0.64);
        break;
      }
      case 'art': {
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.25, s * 0.23, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#34d399';
        ctx.beginPath(); ctx.arc(s * 0.32, -s * 0.2, s * 0.23, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, s * 0.34, s * 0.23, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'music-on':
      case 'music-off': {
        ctx.strokeStyle = type === 'music-on' ? '#ea580c' : '#94a3b8';
        ctx.fillStyle = type === 'music-on' ? '#ea580c' : '#94a3b8';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-s * 0.25, s * 0.42);
        ctx.lineTo(-s * 0.25, -s * 0.62);
        ctx.lineTo(s * 0.65, -s * 0.82);
        ctx.lineTo(s * 0.65, s * 0.24);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-s * 0.48, s * 0.46, s * 0.32, s * 0.24, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(s * 0.42, s * 0.28, s * 0.32, s * 0.24, -0.3, 0, Math.PI * 2);
        ctx.fill();
        if (type === 'music-off') {
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-s * 0.8, -s * 0.72);
          ctx.lineTo(s * 0.82, s * 0.78);
          ctx.stroke();
        }
        break;
      }
      case 'undo': {
        ctx.strokeStyle = '#6d3b18';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.arc(s * 0.12, s * 0.12, s * 0.62, -Math.PI * 0.85, Math.PI * 0.45);
        ctx.stroke();
        ctx.fillStyle = '#6d3b18';
        ctx.beginPath();
        ctx.moveTo(-s * 0.82, -s * 0.32);
        ctx.lineTo(-s * 0.14, -s * 0.82);
        ctx.lineTo(-s * 0.16, 0.06);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'shake': {
        ctx.rotate(-0.14);
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, -s * 0.65, -s * 0.62, s * 1.3, s * 1.24, 3.2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.moveTo(-s * 0.58, s * 0.08);
        ctx.quadraticCurveTo(0, -s * 0.35, s * 0.58, s * 0.14);
        ctx.lineTo(s * 0.58, s * 0.56);
        ctx.lineTo(-s * 0.58, s * 0.56);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'magnet': {
        ctx.lineWidth = 3.4;
        ctx.strokeStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(0, -s * 0.05, s * 0.58, Math.PI, 0, false);
        ctx.lineTo(s * 0.58, s * 0.62);
        ctx.moveTo(-s * 0.58, -s * 0.05);
        ctx.lineTo(-s * 0.58, s * 0.62);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-s * 0.76, s * 0.38, s * 0.36, s * 0.36);
        ctx.fillRect(s * 0.40, s * 0.38, s * 0.36, s * 0.36);
        break;
      }
      case 'hammer': {
        ctx.rotate(-0.55);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-s * 0.16, -s * 0.1, s * 0.32, s * 1.05);
        ctx.fillStyle = '#8b5cf6';
        ctx.strokeStyle = '#5b21b6';
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, -s * 0.75, -s * 0.78, s * 1.5, s * 0.68, 3);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'hint': {
        const bg = ctx.createRadialGradient(0, -s * 0.2, 1, 0, -s * 0.2, s * 0.75);
        bg.addColorStop(0, '#fffbeb');
        bg.addColorStop(0.55, '#facc15');
        bg.addColorStop(1, '#ea580c');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, -s * 0.2, s * 0.64, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-s * 0.28, s * 0.38, s * 0.56, s * 0.4);
        break;
      }
      case 'restart': {
        ctx.strokeStyle = '#6d3b18';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.64, -Math.PI * 0.3, Math.PI * 1.25);
        ctx.stroke();
        ctx.fillStyle = '#6d3b18';
        ctx.beginPath();
        ctx.moveTo(s * 0.36, -s * 0.84);
        ctx.lineTo(s * 0.84, -s * 0.2);
        ctx.lineTo(s * 0.14, -s * 0.22);
        ctx.closePath();
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }

  renderAmbientBackdrop(ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.H);
    bgGrad.addColorStop(0, '#fff8ee');
    bgGrad.addColorStop(0.52, '#f9e6d0');
    bgGrad.addColorStop(1, '#efd3b8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.W, this.H);

    const blobs = [
      [this.W * 0.12, this.H * 0.14, 95, 'rgba(244, 114, 182, 0.12)'],
      [this.W * 0.88, this.H * 0.20, 110, 'rgba(250, 204, 21, 0.15)'],
      [this.W * 0.15, this.H * 0.82, 105, 'rgba(52, 211, 153, 0.11)'],
      [this.W * 0.86, this.H * 0.78, 95, 'rgba(167, 139, 250, 0.12)']
    ];
    for (const [bx, by, br, col] of blobs) {
      const rg = ctx.createRadialGradient(bx, by, 4, bx, by, br);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  getLevelThumbCanvas(lvl, locked) {
    const key = `${lvl.id}_${locked ? 1 : 0}`;
    if (this.thumbCache.has(key)) return this.thumbCache.get(key);
    if (this.thumbCache.size > 40) {
      const oldestKey = this.thumbCache.keys().next().value;
      this.thumbCache.delete(oldestKey);
    }
    const TW = 168, TH = 135;
    const c = wx.createCanvas();
    c.width = TW;
    c.height = TH;
    const cctx = c.getContext('2d');
    const img = cctx.createImageData(TW, TH);
    const tpl = getLevelSandTemplate(lvl);
    for (let y = 0; y < TH; y++) {
      const sy = Math.min(SAND_H - 1, Math.floor(((y + 0.5) / TH) * SAND_H));
      const rOff = sy * SAND_W;
      for (let x = 0; x < TW; x++) {
        const sx = Math.min(SAND_W - 1, Math.floor(((x + 0.5) / TW) * SAND_W));
        const rgb = ID_TO_RGB[tpl[rOff + sx]] || COLORS.blue.rgb;
        const grain = (((x * 73 + y * 139) & 7) - 4);
        const p = (y * TW + x) * 4;
        if (locked) {
          const lum = Math.round(rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11);
          img.data[p] = Math.min(238, Math.round(lum * 0.55 + 98) + grain);
          img.data[p + 1] = Math.min(228, Math.round(lum * 0.52 + 86) + grain);
          img.data[p + 2] = Math.min(218, Math.round(lum * 0.48 + 76) + grain);
          img.data[p + 3] = 255;
        } else {
          img.data[p] = Math.max(0, Math.min(255, rgb[0] + grain));
          img.data[p + 1] = Math.max(0, Math.min(255, rgb[1] + grain));
          img.data[p + 2] = Math.max(0, Math.min(255, rgb[2] + grain));
          img.data[p + 3] = 255;
        }
      }
    }
    cctx.putImageData(img, 0, 0);
    this.thumbCache.set(key, c);
    return c;
  }

  renderSplash(ctx) {
    const cx = this.W * 0.5, cy = this.H * 0.42;
    this.drawStorybookCabinet(ctx, cx - 50, cy - 116, 100, 100, 26);

    const lvl1Thumb = this.getLevelThumbCanvas(CAMPAIGN_LEVELS[0], false);
    ctx.save();
    this.roundRect(ctx, cx - 38, cy - 104, 76, 76, 18);
    ctx.clip();
    ctx.drawImage(lvl1Thumb, cx - 38, cy - 104, 76, 76);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(GAME_TITLE, cx, cy + 14);

    ctx.fillStyle = '#9a5219';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('适龄提示 8+', cx, cy + 42);

    const boxY = this.H - this.botSafe - 108;
    ctx.fillStyle = 'rgba(255, 250, 242, 0.85)';
    this.roundRect(ctx, 20, boxY, this.W - 40, 92, 16);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#e2b784';
    ctx.stroke();

    ctx.fillStyle = '#9a5219';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('《健康游戏忠告》', cx, boxY + 20);
    ctx.fillStyle = '#6b4223';
    ctx.font = '11px sans-serif';
    ctx.fillText('抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。', cx, boxY + 45);
    ctx.fillText('适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。', cx, boxY + 66);
  }

  // =========================================================================
  // CLEAN, DE-CLUTTERED SAGA MAP SCREEN
  // =========================================================================
  renderMapScreen(ctx) {
    const slot = this.saves.getActiveSlot();
    const totalStars = this.saves.getTotalStars(slot);
    const maxStars = this.saves.getMaxStars();
    const frontierIdx = this.saves.getFrontierIndex(slot);

    const padX = 12;
    const cardW = this.W - padX * 2;
    let curY = this.topSafe;

    // 1. Sleek Single-Row Header Card (60px height — zero stacked sub-boxes!)
    const headH = 58;
    this.drawStorybookCabinet(ctx, padX, curY, cardW, headH, 16);

    const emblemThumb = this.getLevelThumbCanvas(CAMPAIGN_LEVELS[0], false);
    ctx.save();
    this.roundRect(ctx, padX + 10, curY + 10, 38, 38, 10);
    ctx.clip();
    ctx.drawImage(emblemThumb, padX + 10, curY + 10, 38, 38);
    ctx.restore();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#fffbeb';
    this.roundRect(ctx, padX + 10, curY + 10, 38, 38, 10);
    ctx.stroke();

    const sndW = 34, btnW = 55, btnH = 32;
    const sndX = padX + cardW - sndW - 9;
    const artX = sndX - btnW - 5;
    const saveX = artX - btnW - 5;
    const maxTitleW = Math.max(78, saveX - (padX + 54) - 6);
    const titleFs = maxTitleW < 104 ? 13 : 14.5;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3f2310';
    ctx.font = `bold ${titleFs}px sans-serif`;
    ctx.fillText(GAME_TITLE, padX + 54, curY + 20, maxTitleW);

    this.drawStar(ctx, padX + 60, curY + 39, 6.0, true);
    ctx.fillStyle = '#9a4d18';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText(`${totalStars} / ${maxStars}`, padX + 71, curY + 39.5);

    this.drawTactileButton(ctx, saveX, curY + 13, btnW, btnH, 10, 'cream');
    this.drawTactileButton(ctx, artX, curY + 13, btnW, btnH, 10, 'cream');
    this.drawTactileButton(ctx, sndX, curY + 13, sndW, btnH, 10, 'cream');

    this.drawVectorIcon(ctx, 'save', saveX + 14, curY + 29, 6.2);
    this.drawVectorIcon(ctx, 'art', artX + 14, curY + 29, 6.2);
    this.drawVectorIcon(ctx, this.sfx.muted ? 'music-off' : 'music-on', sndX + sndW * 0.5 - (this.sfx.muted ? 0 : 1.5), curY + 29 - (this.sfx.muted ? 0 : 1.2), 7.2);
    this.drawMusicTrackBadge(ctx, sndX, curY + 13, sndW, btnH);

    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('存档', saveX + 25, curY + 29.5);
    ctx.fillText('传图', artX + 25, curY + 29.5);

    this.addHit('map-saves', saveX, curY + 13, btnW, btnH, 'open-saves', null, 2);
    this.addHit('map-art', artX, curY + 13, btnW, btnH, 'custom-art', null, 2);
    this.addHit('map-snd', sndX, curY + 13, sndW, btnH, 'toggle-sound', null, 2);

    curY += headH + 8;

    // 2. Clean Chapter Selector Pill + Direct Jump Button (O(1) over 10,000 levels!)
    const ddH = 36;
    const jumpW = 54;
    const ddW = cardW - jumpW - 6;
    const curCh = CHAPTERS.find(c => c.id === this.activeDropdownChapterId) || CHAPTERS[0];
    const curChLen = curCh.endLevel - curCh.startLevel + 1;
    let curChStars = 0;
    for (let lid = curCh.startLevel; lid <= curCh.endLevel; lid++) {
      curChStars += (slot.stars[lid] || 0);
    }

    this.drawTactileButton(ctx, padX, curY, ddW, ddH, 12, this.chapterDropdownOpen ? 'amber' : 'cream');
    this.drawVectorIcon(ctx, 'map', padX + 16, curY + ddH * 0.5, 6.0);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(curCh.name, padX + 27, curY + ddH * 0.5 + 0.5, Math.max(80, ddW - 112));

    ctx.textAlign = 'right';
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText(`★${curChStars}/${curChLen * 3} ${this.chapterDropdownOpen ? '▲' : '▼'}`, padX + ddW - 10, curY + ddH * 0.5 + 0.5);
    this.addHit('dd-bar', padX, curY, ddW, ddH, 'toggle-dd', null, 5);

    const jumpX = padX + ddW + 6;
    this.drawTactileButton(ctx, jumpX, curY, jumpW, ddH, 12, 'cream');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3f2310';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('跳关', jumpX + jumpW * 0.5, curY + ddH * 0.5 + 0.5);
    this.addHit('map-jump', jumpX, curY, jumpW, ddH, 'open-jump-box', null, 5);

    const ddBottomY = curY + ddH;
    curY += ddH + 8;

    // 3. O(1) Virtualized Continuous Scroll Viewport (60FPS across all 10,000 levels!)
    const botBarH = 48;
    const streamH = this.H - this.botSafe - botBarH - 8 - curY;
    this.mapViewportBox = { x: padX, y: curY, w: cardW, h: streamH };

    ctx.save();
    this.roundRect(ctx, padX, curY, cardW, streamH, 18);
    const sbg = ctx.createLinearGradient(0, curY, 0, curY + streamH);
    sbg.addColorStop(0, '#eef8f3');
    sbg.addColorStop(0.5, '#fff7ed');
    sbg.addColorStop(1, '#f8eefc');
    ctx.fillStyle = sbg;
    ctx.fill();
    ctx.clip();

    ctx.strokeStyle = 'rgba(234, 168, 86, 0.32)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let sy = -40; sy < streamH + 60; sy += 24) {
      const wy = sy + (this.mapScrollY % 24);
      const wx = padX + cardW * 0.5 + Math.sin((sy + this.mapScrollY) * 0.015) * (cardW * 0.24);
      if (sy === -40) ctx.moveTo(wx, curY + sy);
      else ctx.lineTo(wx, curY + wy);
    }
    ctx.stroke();

    let vy = 12;
    let frontierOffsetY = 0;
    const nodeW = Math.floor((cardW - 24) * 0.85);
    const nodeH = 66;
    const rowStep = nodeH + 10;

    for (let cIdx = 0; cIdx < CHAPTERS.length; cIdx++) {
      const ch = CHAPTERS[cIdx];
      this.chapterAnchorsY[ch.id] = ch.id === 1 ? 0 : Math.max(0, vy - 8);
      const gateOpen = this.saves.isGateOpen(ch, slot);

      const chH = gateOpen ? 28 : 38;
      const chDrawY = curY + vy - this.mapScrollY;
      if (chDrawY + chH >= curY - 10 && chDrawY <= curY + streamH + 10) {
        if (!gateOpen) {
          this.drawTactileButton(ctx, padX + 12, chDrawY, cardW - 24, chH, 11, 'amber');
          ctx.textAlign = 'left';
          ctx.fillStyle = '#3f2310';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText(`🔒 ${ch.name}`, padX + 22, chDrawY + chH * 0.5 + 0.5);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#9a3412';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.fillText(`需 ${ch.reqStars}★ 解锁`, padX + cardW - 22, chDrawY + chH * 0.5 + 0.5);

          if (!this.chapterDropdownOpen && !this.modal) {
            const clipTop = Math.max(curY, chDrawY);
            const clipBot = Math.min(curY + streamH, chDrawY + chH);
            if (clipBot > clipTop) {
              this.addHit(`gate-${ch.id}`, padX + 12, clipTop, cardW - 24, clipBot - clipTop, 'tap-gate', ch.id, 1);
            }
          }
        } else {
          ctx.fillStyle = 'rgba(224, 179, 124, 0.25)';
          this.roundRect(ctx, padX + 14, chDrawY, cardW - 28, chH, 9);
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#6b3812';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.fillText(`${ch.name} (${ch.startLevel}-${ch.endLevel}关)`, padX + cardW * 0.5, chDrawY + chH * 0.5 + 0.5);
        }
      }
      vy += chH + 10;

      const chCount = ch.endLevel - ch.startLevel + 1;
      const chBlockH = chCount * rowStep;

      if (frontierIdx >= ch.startLevel - 1 && frontierIdx <= ch.endLevel - 1) {
        frontierOffsetY = Math.max(0, vy + (frontierIdx - (ch.startLevel - 1)) * rowStep - 90);
      }

      const blockScreenTop = curY + vy - this.mapScrollY;
      const blockScreenBot = blockScreenTop + chBlockH;
      if (blockScreenBot < curY - 16 || blockScreenTop > curY + streamH + 16) {
        vy += chBlockH;
        continue;
      }

      const kStart = Math.max(0, Math.floor((this.mapScrollY - vy - 16) / rowStep));
      const kEnd = Math.min(chCount - 1, Math.ceil((this.mapScrollY + streamH - vy + 16) / rowStep));

      for (let k = kStart; k <= kEnd; k++) {
        const gIdx = (ch.startLevel - 1) + k;
        const lvl = CAMPAIGN_LEVELS[gIdx];
        if (!lvl) continue;
        const mod = gIdx % 4;
        const nx = mod === 0 ? padX + 12 : (mod === 2 ? padX + cardW - 12 - nodeW : padX + Math.floor((cardW - nodeW) * 0.5));
        const drawY = curY + vy + k * rowStep - this.mapScrollY;
        const acc = this.saves.getLevelAccess(lvl.id, slot);
        const isFrontier = acc.unlocked && gIdx === frontierIdx;

        if (drawY + nodeH >= curY - 12 && drawY <= curY + streamH + 12) {
          const stCount = slot.stars[lvl.id] || 0;
          const best = slot.bestMoves[lvl.id];

          this.drawTactileButton(ctx, nx, drawY, nodeW, nodeH, 15, isFrontier ? 'amber' : (acc.unlocked ? 'cream' : 'muted'));

          const thumb = this.getLevelThumbCanvas(lvl, !acc.unlocked);
          ctx.save();
          this.roundRect(ctx, nx + 9, drawY + 9, 60, 48, 9);
          ctx.clip();
          ctx.drawImage(thumb, nx + 9, drawY + 9, 60, 48);
          ctx.restore();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = isFrontier ? '#b45309' : '#d6b084';
          this.roundRect(ctx, nx + 9, drawY + 9, 60, 48, 9);
          ctx.stroke();

          const tx = nx + 77;
          const titleMaxW = Math.max(88, nodeW - 77 - (isFrontier ? 48 : 26));
          ctx.textAlign = 'left';
          ctx.fillStyle = acc.unlocked ? '#3f2310' : '#786655';
          ctx.font = lvl.id >= 1000 ? 'bold 13px sans-serif' : 'bold 14px sans-serif';
          ctx.fillText(`第 ${lvl.id} 关 · ${lvl.title}`, tx, drawY + 23, titleMaxW);

          if (isFrontier) {
            ctx.fillStyle = '#059669';
            this.roundRect(ctx, nx + nodeW - 46, drawY + 13, 36, 18, 9);
            ctx.fill();
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText('当前', nx + nodeW - 28, drawY + 22.5);
          } else if (!acc.unlocked) {
            ctx.textAlign = 'right';
            ctx.fillStyle = '#8c7662';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('🔒', nx + nodeW - 12, drawY + 23);
          }

          this.drawStarRow(ctx, tx + 20, drawY + 46, stCount, 6.0, 14.5);
          this.drawLevelColorDots(ctx, lvl, tx + 54, drawY + 46);

          if (acc.unlocked) {
            ctx.textAlign = 'right';
            ctx.fillStyle = best ? '#047857' : '#9a5822';
            ctx.font = 'bold 10.5px sans-serif';
            ctx.fillText(best ? `${best}步` : `≤${lvl.parMoves}步`, nx + nodeW - 12, drawY + 46.5);
          }

          if (!this.chapterDropdownOpen && !this.modal) {
            const clipTop = Math.max(curY, drawY);
            const clipBot = Math.min(curY + streamH, drawY + nodeH);
            if (clipBot > clipTop) {
              this.addHit(`lv-${lvl.id}`, nx, clipTop, nodeW, clipBot - clipTop, 'tap-level', gIdx, 1);
            }
          }
        }
      }
      vy += chBlockH;
    }

    vy += 12;
    this.mapMaxScrollY = Math.max(0, vy - streamH);

    if (this.scrollMapToFrontierOnNextOpen) {
      this.scrollMapToFrontierOnNextOpen = false;
      this.mapScrollY = Math.min(this.mapMaxScrollY, frontierOffsetY);
    }

    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#dca970';
    this.roundRect(ctx, padX, curY, cardW, streamH, 18);
    ctx.stroke();

    // 4. Clean Bottom Primary CTA Bar
    const botY = curY + streamH + 8;
    const ruleW = 58;
    const playW = cardW - ruleW - 8;

    this.drawTactileButton(ctx, padX, botY, playW, botBarH, 14, 'green');
    ctx.fillStyle = '#052e16';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    const fLvl = CAMPAIGN_LEVELS[frontierIdx];
    const playTxt = slot.midGame
      ? `▶ 继续第 ${slot.midGame.levelId} 关`
      : `▶ 开始第 ${fLvl.id} 关`;
    ctx.fillText(playTxt, padX + playW * 0.5, botY + botBarH * 0.5 + 0.5);
    this.addHit('quick-play', padX, botY, playW, botBarH, 'quick-play', null, 2);

    this.drawTactileButton(ctx, padX + playW + 8, botY, ruleW, botBarH, 14, 'cream');
    ctx.fillStyle = '#5c3010';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('玩法', padX + playW + 8 + ruleW * 0.5, botY + botBarH * 0.5 + 0.5);
    this.addHit('map-help', padX + playW + 8, botY, ruleW, botBarH, 'open-help', null, 2);

    // 5. Floating Chapter Dropdown Menu Overlay
    if (this.chapterDropdownOpen) {
      const menuY = ddBottomY + 5;
      const menuH = Math.min(264, streamH - 12);
      this.ddMenuBox = { x: padX, y: menuY, w: cardW, h: menuH };

      ctx.save();
      ctx.fillStyle = 'rgba(255, 251, 245, 0.98)';
      this.roundRect(ctx, padX, menuY, cardW, menuH, 15);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d99148';
      ctx.stroke();
      ctx.clip();

      const itemH = 38;
      this.ddMaxScrollY = Math.max(0, CHAPTERS.length * (itemH + 4) + 12 - menuH);
      CHAPTERS.forEach((ch, idx) => {
        const iy = menuY + 6 + idx * (itemH + 4) - this.ddScrollY;
        if (iy + itemH < menuY || iy > menuY + menuH) return;
        const open = this.saves.isGateOpen(ch, slot);
        const chLen = ch.endLevel - ch.startLevel + 1;
        let stSum = 0;
        for (let lid = ch.startLevel; lid <= ch.endLevel; lid++) {
          stSum += (slot.stars[lid] || 0);
        }
        const isSel = ch.id === this.activeDropdownChapterId;

        ctx.fillStyle = isSel ? '#fde68a' : 'rgba(226, 185, 138, 0.16)';
        this.roundRect(ctx, padX + 8, iy, cardW - 16, itemH, 9);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#3f2310';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(`${open ? '●' : '🔒'} ${ch.name} (${ch.startLevel}-${ch.endLevel})`, padX + 14, iy + itemH * 0.5, cardW - 108);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#b45309';
        ctx.fillText(`★${stSum}/${chLen * 3}`, padX + cardW - 14, iy + itemH * 0.5);

        const cTop = Math.max(menuY, iy), cBot = Math.min(menuY + menuH, iy + itemH);
        if (cBot > cTop) {
          this.addHit(`dd-ch-${ch.id}`, padX + 8, cTop, cardW - 16, cBot - cTop, 'pick-chapter', ch.id, 8);
        }
      });
      ctx.restore();
    } else {
      this.ddMenuBox = null;
    }
  }

  // =========================================================================
  // CANDY-GLAZE 3D MOLDED POLYOMINO RENDERER
  // =========================================================================
  tracePolyominoContour(ctx, piece, baseX, baseY, inset, cornerR) {
    const cw = this.geom.cellW, ch = this.geom.cellH;
    const loops = piece.loops || (piece.loops = buildPolyominoLoops(piece.relCells));

    for (const corners of loops) {
      const pts = corners.map(c => {
        const n1x = -c.inDy, n1y = c.inDx;
        const n2x = -c.outDy, n2y = c.outDx;
        return {
          x: baseX + c.gx * cw + (n1x + n2x) * inset,
          y: baseY + c.gy * ch + (n1y + n2y) * inset,
          concave: c.concave
        };
      });

      const m = pts.length;
      if (m < 3) continue;

      const startMidX = (pts[m - 1].x + pts[0].x) * 0.5;
      const startMidY = (pts[m - 1].y + pts[0].y) * 0.5;
      ctx.moveTo(startMidX, startMidY);

      for (let i = 0; i < m; i++) {
        const prev = pts[(i - 1 + m) % m];
        const cur = pts[i];
        const next = pts[(i + 1) % m];
        const lenPrev = Math.hypot(cur.x - prev.x, cur.y - prev.y);
        const lenNext = Math.hypot(next.x - cur.x, next.y - cur.y);
        const targetR = cur.concave ? cornerR * 0.72 : cornerR;
        const r = Math.max(0.5, Math.min(targetR, lenPrev * 0.46, lenNext * 0.46));
        const midNextX = (cur.x + next.x) * 0.5;
        const midNextY = (cur.y + next.y) * 0.5;
        ctx.arcTo(cur.x, cur.y, midNextX, midNextY, r);
      }
      ctx.closePath();
    }
  }

  renderPiece(ctx, piece) {
    const st = this.state, g = this.geom, cInfo = COLORS[piece.color];
    const cw = g.cellW, ch = g.cellH;
    const lift = piece.liftAnim || 0;
    const baseX = g.gridX + piece.rx * cw;
    const baseY = g.gridY + piece.ry * ch - lift * 3.2;

    const bboxW = (piece.maxRx + 1) * cw;
    const bboxH = (piece.maxRy + 1) * ch;
    const centerX = baseX + bboxW * 0.5;
    const centerY = baseY + bboxH * 0.5;

    ctx.save();
    if (piece.clearing) {
      const t = piece.clearAnim;
      const sc = t < 0.35 ? 1 + (t / 0.35) * 0.12 : Math.max(0, 1.12 * (1 - (t - 0.35) / 0.65));
      ctx.translate(centerX, centerY); ctx.scale(sc, sc); ctx.translate(-centerX, -centerY);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, (t - 0.45) / 0.55));
    } else if (lift > 0.01) {
      const sc = 1 + lift * 0.025;
      ctx.translate(centerX, centerY); ctx.scale(sc, sc); ctx.translate(-centerX, -centerY);
    }

    const isDrag = st.draggingPieceId === piece.id;
    const isHint = st.hint && st.hint.pieceId === piece.id;

    const outerInset = 1.6;
    const rimW = Math.max(6.4, Math.min(cw, ch) * 0.165);
    const innerInset = outerInset + rimW;
    const extrudeH = 4.6;

    ctx.save();
    ctx.beginPath();
    this.tracePolyominoContour(ctx, piece, baseX + 0.5, baseY + extrudeH + 2.5 + lift * 3.2, outerInset - 0.3, 9.8);
    ctx.fillStyle = isDrag ? 'rgba(95, 55, 20, 0.36)' : 'rgba(95, 55, 20, 0.22)';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    this.tracePolyominoContour(ctx, piece, baseX, baseY + extrudeH, outerInset, 9.4);
    ctx.fillStyle = cInfo.dark;
    ctx.fill();

    ctx.beginPath();
    this.tracePolyominoContour(ctx, piece, baseX, baseY, outerInset, 9.4);
    const rimGrad = ctx.createLinearGradient(baseX, baseY, baseX, baseY + bboxH);
    rimGrad.addColorStop(0, cInfo.top);
    rimGrad.addColorStop(0.28, cInfo.rim);
    rimGrad.addColorStop(1, cInfo.rim);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    ctx.lineWidth = (isDrag || isHint || piece.sucking || st.hammerMode) ? 2.5 : 1.5;
    ctx.strokeStyle = isHint
      ? '#f59e0b'
      : st.hammerMode
      ? '#ef4444'
      : piece.sucking
      ? '#fde047'
      : isDrag
      ? '#ffffff'
      : 'rgba(255, 255, 255, 0.65)';
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    this.tracePolyominoContour(ctx, piece, baseX, baseY, innerInset, 5.4);
    ctx.fillStyle = cInfo.dark;
    ctx.fill();
    ctx.clip();

    ctx.beginPath();
    this.tracePolyominoContour(ctx, piece, baseX, baseY + 4.4, innerInset + 1.0, 4.5);
    ctx.fillStyle = cInfo.cavity;
    ctx.fill();

    if (piece.visualFill > 0.004) {
      const fillH = (bboxH - innerInset * 2) * Math.min(1, piece.visualFill);
      const sandTopY = baseY + bboxH - innerInset - fillH;

      const sg = ctx.createLinearGradient(0, sandTopY, 0, baseY + bboxH);
      sg.addColorStop(0, cInfo.top);
      sg.addColorStop(0.14, `rgb(${cInfo.rgb[0]}, ${cInfo.rgb[1]}, ${cInfo.rgb[2]})`);
      sg.addColorStop(1, cInfo.dark);
      ctx.fillStyle = sg;
      ctx.fillRect(baseX, sandTopY, bboxW, fillH + innerInset);

      const seedBase = piece.id.charCodeAt(0) * 19 + piece.id.length * 31;
      for (let k = 0; k < 24; k++) {
        const sx = baseX + ((seedBase + k * 41) % Math.max(12, Math.floor(bboxW)));
        const sy = sandTopY + 3 + ((seedBase + k * 59) % Math.max(4, Math.floor(fillH)));
        ctx.fillStyle = (k & 1) === 0 ? 'rgba(255,255,255,0.36)' : 'rgba(0,0,0,0.16)';
        ctx.fillRect(sx, sy, 2.1, 2.1);
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(baseX, sandTopY, bboxW, 1.8);
    }

    ctx.beginPath();
    this.tracePolyominoContour(ctx, piece, baseX, baseY, innerInset, 5.4);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.stroke();
    ctx.restore();

    if (piece.gy === 0 && !piece.clearing) {
      for (const [rx, ry] of piece.relCells) {
        if (piece.gy + ry === 0) {
          const nx = baseX + rx * cw + 6;
          const nw = cw - 12;
          const ga = piece.sucking ? (0.75 + Math.sin(nowMs() * 0.018) * 0.22) : 0.32;
          ctx.fillStyle = piece.sucking ? `rgba(250, 204, 21, ${ga})` : `rgba(255, 255, 255, ${ga})`;
          this.roundRect(ctx, nx, g.gridY - 3.5, nw, 4.5, 2);
          ctx.fill();
        }
      }
    }

    let badgeCell = piece.relCells[0];
    for (const c of piece.relCells) {
      if (c[1] > badgeCell[1] || (c[1] === badgeCell[1] && c[0] > badgeCell[0])) badgeCell = c;
    }
    const pct = Math.min(100, Math.floor((piece.filled / piece.capacity) * 100));
    const label = `${pct}%`;
    ctx.font = `bold ${Math.max(10, Math.round(cw * 0.215))}px sans-serif`;
    const tw = ctx.measureText(label).width;
    const pillW = tw + 7, pillH = 14;
    const px = baseX + (badgeCell[0] + 1) * cw - pillW - 4.5;
    const py = baseY + (badgeCell[1] + 1) * ch - pillH - 4.5;

    ctx.fillStyle = pct > 0 ? 'rgba(20, 14, 10, 0.72)' : 'rgba(20, 14, 10, 0.45)';
    this.roundRect(ctx, px, py, pillW, pillH, 5);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pct > 0 ? '#fef08a' : '#ffffff';
    ctx.fillText(label, px + pillW * 0.5, py + pillH * 0.5 + 0.5);

    if (isHint && (st.hint.dx !== 0 || st.hint.dy !== 0)) {
      const pulse = Math.sin(nowMs() * 0.01) * 5;
      ctx.save();
      ctx.translate(centerX + st.hint.dx * (14 + pulse), centerY + st.hint.dy * (14 + pulse));
      ctx.rotate(Math.atan2(st.hint.dy, st.hint.dx));
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, 0); ctx.lineTo(-5, -8.5); ctx.lineTo(-2, 0); ctx.lineTo(-5, 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  }

  for (const key of Object.getOwnPropertyNames(EngineRenderUiMixin.prototype)) {
    if (key !== 'constructor') MiniGameEngine.prototype[key] = EngineRenderUiMixin.prototype[key];
  }
})();
