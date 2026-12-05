(function() {
  const { MiniGameEngine, engineShared } = window.__useMod('engine');
  const { GRID_COLS, GRID_ROWS, GRAINS_PER_COL, SAND_W, SAND_H, COLORS, ID_TO_COLOR_KEY, ID_TO_RGB, CHAPTERS, CAMPAIGN_LEVELS, TOOL_RECHARGE_MINUTES, TOOL_META, smoothSandGridIds, getLevelSandTemplate, compileSandGridToGuaranteedPieces, getNominalParMoves, WxSoundEngine, BGM_TRACKS, SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE, GAME_TITLE, MIN_SHARE_DURATION_MS, STAR2_MULT, SUCTION_BASE_HEIGHT, SUCTION_SEEP_EXTRA, SUCTION_EDGE_PAD, SAND_SIM_HZ, SAND_SIM_DT, SAND_GRAVITY_PASSES, SUCTION_RATE_NORMAL, SUCTION_RATE_MAGNET, SUCTION_RATE_SEEP, SUCTION_TRANSFER_RATE, buildPolyominoLoops, nowMs, SAND_RENDER_W, SAND_RENDER_H, buildSandLUT32 } = engineShared;

  class EnginePhysicsMixin {
  // =========================================================================
  // SNAPSHOTS, AIRTIGHT STEP COUNTING, COLLISION & SAND PHYSICS
  // =========================================================================
  createSnapshot() {
    const st = this.state;
    return {
      sandGrid: new Uint8Array(this.sandGrid),
      sandShade: new Int8Array(this.sandShade),
      clearedGrains: st.clearedGrains,
      moves: st.moves,
      pieces: st.pieces.map(p => ({ ...p, relCells: p.relCells.map(c => [c[0], c[1]]) }))
    };
  }

  pushUndo(snap) {
    if (!snap) return;
    this.state.undoStack.push(snap);
    if (this.state.undoStack.length > 15) this.state.undoStack.shift();
  }

  // Commits exactly 1 step per displacement gesture (whether released OR popped mid-drag!)
  commitActiveDragMove(piece = null) {
    const st = this.state;
    if (st.dragMoveCommitted) return false;
    st.dragMoveCommitted = true;
    st.moves++;
    st.stepBumpAnim = 1.0;
    if (st.dragPreSnapshot) {
      this.pushUndo(st.dragPreSnapshot);
      st.dragPreSnapshot = null;
    }
    const g = this.geom;
    const px = piece
      ? g.gridX + (piece.gx + (piece.maxRx + 1) * 0.5) * g.cellW
      : g.cabX + 54;
    const py = piece
      ? Math.max(g.gridY + 8, g.gridY + piece.gy * g.cellH)
      : this.topSafe + 54;
    st.stepFloats.push({ x: px, y: py, life: 1.0 });
    return true;
  }

  finalizeActiveDrag() {
    const st = this.state;
    if (!st.draggingPieceId) return;
    const piece = st.pieces.find(p => p.id === st.draggingPieceId);
    if (piece && !piece.clearing) {
      if (Math.abs(st.dragSubX) >= 0.36) {
        const nx = piece.gx + Math.sign(st.dragSubX);
        if (this.canPlacePiece(piece, nx, piece.gy)) {
          piece.gx = nx;
          this.sfx.playSlide();
        }
      } else if (Math.abs(st.dragSubY) >= 0.36) {
        const ny = piece.gy + Math.sign(st.dragSubY);
        if (this.canPlacePiece(piece, piece.gx, ny)) {
          piece.gy = ny;
          this.sfx.playSlide();
        }
      }
      if (!st.dragMoveCommitted && st.dragStartPiecePos &&
          (piece.gx !== st.dragStartPiecePos[0] || piece.gy !== st.dragStartPiecePos[1])) {
        this.commitActiveDragMove(piece);
      }
    }
    st.draggingPieceId = null;
    st.dragSubX = 0;
    st.dragSubY = 0;
    st.dragStartPiecePos = null;
    st.dragPreSnapshot = null;
    st.dragMoveCommitted = false;
  }

  canPlacePiece(piece, gx, gy) {
    for (const [rx, ry] of piece.relCells) {
      const cx = gx + rx, cy = gy + ry;
      if (cx < 0 || cx >= GRID_COLS || cy < 0 || cy >= GRID_ROWS) return false;
      for (const other of this.state.pieces) {
        if (other.id === piece.id || other.clearing) continue;
        for (const [orx, ory] of other.relCells) {
          if (other.gx + orx === cx && other.gy + ory === cy) return false;
        }
      }
    }
    return true;
  }

  updateDraggedPiecePosition(piece, rawGx, rawGy) {
    const st = this.state;
    const HYST_PRIMARY = 0.57;
    const HYST_CORNER = 0.46;

    let movedCell = false;
    for (let step = 0; step < 4; step++) {
      const errX = rawGx - piece.gx;
      const errY = rawGy - piece.gy;
      const ax = Math.abs(errX);
      const ay = Math.abs(errY);
      if (ax < HYST_PRIMARY && ay < HYST_PRIMARY) break;

      const curDist2 = errX * errX + errY * errY;
      const candidates = [];

      if (ax >= ay) {
        if (ax >= HYST_PRIMARY) candidates.push([Math.sign(errX), 0]);
        if (ay >= HYST_CORNER) candidates.push([0, Math.sign(errY)]);
      } else {
        if (ay >= HYST_PRIMARY) candidates.push([0, Math.sign(errY)]);
        if (ax >= HYST_CORNER) candidates.push([Math.sign(errX), 0]);
      }

      let stepped = false;
      for (const [dx, dy] of candidates) {
        const nx = piece.gx + dx;
        const ny = piece.gy + dy;
        const newDist2 = (rawGx - nx) ** 2 + (rawGy - ny) ** 2;
        if (newDist2 < curDist2 - 0.12 && this.canPlacePiece(piece, nx, ny)) {
          piece.gx = nx;
          piece.gy = ny;
          stepped = true;
          movedCell = true;
          break;
        }
      }
      if (!stepped) break;
    }

    if (movedCell) {
      this.sfx.playSlide();
    }

    const remX = rawGx - piece.gx;
    const remY = rawGy - piece.gy;
    let subX = 0;
    let subY = 0;

    if (remX > 0.015 && this.canPlacePiece(piece, piece.gx + 1, piece.gy)) {
      subX = Math.min(0.46, remX * 0.82);
    } else if (remX < -0.015 && this.canPlacePiece(piece, piece.gx - 1, piece.gy)) {
      subX = Math.max(-0.46, remX * 0.82);
    }

    const testGx = piece.gx + (subX > 0.08 ? 1 : subX < -0.08 ? -1 : 0);
    if (remY > 0.015 && this.canPlacePiece(piece, piece.gx, piece.gy + 1) && this.canPlacePiece(piece, testGx, piece.gy + 1)) {
      subY = Math.min(0.46, remY * 0.82);
    } else if (remY < -0.015 && this.canPlacePiece(piece, piece.gx, piece.gy - 1) && this.canPlacePiece(piece, testGx, piece.gy - 1)) {
      subY = Math.max(-0.46, remY * 0.82);
    }

    st.dragSubX = subX;
    st.dragSubY = subY;
  }

  stepSandGravity() {
    const st = this.state, sand = this.sandGrid, shade = this.sandShade;
    // Phase 1: Balanced vertical gravity cascade (2 rows per 60Hz tick = 120 rows/sec, 2:1 with diagonal slumping)
    for (let s = 0; s < SAND_GRAVITY_PASSES; s++) {
      for (let y = SAND_H - 2; y >= 0; y--) {
        const r0 = y * SAND_W, r1 = (y + 1) * SAND_W;
        for (let x = 0; x < SAND_W; x++) {
          const idx = r0 + x, c = sand[idx];
          if (c && !sand[r1 + x]) {
            sand[r1 + x] = c;
            shade[r1 + x] = shade[idx];
            sand[idx] = 0;
          }
        }
      }
    }

    // Phase 2: Compute contiguous floor-grounded height per column so airborne sheets fall 100% vertically intact,
    //          and ONLY truly grounded sand piles slump organically along steep cliffs!
    if (!this._groundedTopY) this._groundedTopY = new Int16Array(SAND_W);
    const gTop = this._groundedTopY;
    for (let x = 0; x < SAND_W; x++) {
      let gy = SAND_H;
      while (gy > 0 && sand[(gy - 1) * SAND_W + x] !== 0) gy--;
      gTop[x] = gy;
    }

    st.parity ^= 1;
    const lf = st.parity === 0;
    for (let y = SAND_H - 3; y >= 0; y--) {
      const r0 = y * SAND_W;
      const r1 = (y + 1) * SAND_W;
      const r2 = (y + 2) * SAND_W;
      for (let i = 0; i < SAND_W; i++) {
        const x = lf ? i : (SAND_W - 1 - i);
        if (y < gTop[x]) continue; // Airborne above an air pocket -> fall 100% vertically without shedding!
        const idx = r0 + x;
        const c = sand[idx];
        if (!c) continue;
        const belowCid = sand[r1 + x];
        if (!belowCid) continue;

        const da = ((x + y + st.parity) & 1) === 0 ? -1 : 1;
        const dirs = [da, -da];
        for (let dIdx = 0; dIdx < 2; dIdx++) {
          const nx = x + dirs[dIdx];
          if (nx < 0 || nx >= SAND_W) continue;
          if (sand[r0 + nx] || sand[r1 + nx] || sand[r2 + nx]) continue;

          const dropH = gTop[nx] - y;
          const neighborTopCid = gTop[nx] < SAND_H ? sand[gTop[nx] * SAND_W + nx] : c;
          const isSameColorDune = (belowCid === c && neighborTopCid === c);
          if ((isSameColorDune && dropH >= 3) || dropH >= 6) {
            sand[r1 + nx] = c;
            shade[r1 + nx] = shade[idx];
            sand[idx] = 0;
            gTop[nx] = Math.min(gTop[nx], y + 1);
            break;
          }
        }
      }
    }
  }

  stepSandSuction(dt) {
    const st = this.state;
    st.activeSuctionCols.fill(0);
    if (st.won) { this.sfx.setSandFlow(0); return; }
    if (st.magnetTimer > 0) st.magnetTimer = Math.max(0, st.magnetTimer - dt);
    const magnetActive = st.magnetTimer > 0;

    let sucked = 0;
    const suckingIds = new Set();
    const botOff = (SAND_H - 1) * SAND_W;
    const g = this.geom;

    for (const p of st.pieces) {
      p.sucking = false;
      if (p.clearing || p.filled >= p.capacity) continue;
      const topCols = [];
      if (p.gy === 0) {
        const seenCol = new Uint8Array(GRID_COLS);
        for (const [rx, ry] of p.relCells) {
          const col = p.gx + rx;
          if (col < 0 || col >= GRID_COLS || seenCol[col]) continue;
          let skyBlocked = false;
          for (let checkY = 0; checkY < ry && !skyBlocked; checkY++) {
            for (const other of st.pieces) {
              if (other === p || other.clearing) continue;
              if (other.relCells.some(([orx, ory]) => other.gx + orx === col && other.gy + ory === checkY)) {
                skyBlocked = true;
                break;
              }
            }
          }
          if (!skyBlocked) {
            seenCol[col] = 1;
            topCols.push(col);
            st.activeSuctionCols[col] = 1;
          }
        }
      }
      if (!topCols.length) { p.dryFrames = 0; continue; }

      const maxPerFrame = Math.min(p.capacity - p.filled, topCols.length * (magnetActive ? SUCTION_RATE_MAGNET : SUCTION_RATE_NORMAL));
      let absorbed = 0;

      if (!magnetActive) {
        const minBaseY = Math.max(0, SAND_H - SUCTION_BASE_HEIGHT);
        const minSeepY = Math.max(0, SAND_H - (SUCTION_BASE_HEIGHT + SUCTION_SEEP_EXTRA));

        // Pass 1: Full-speed base suction band (9px) + ±4 grain column edge softening
        for (const col of topCols) {
          if (absorbed >= maxPerFrame) break;
          const x0 = Math.max(0, col * GRAINS_PER_COL - SUCTION_EDGE_PAD);
          const x1 = Math.min(SAND_W - 1, (col + 1) * GRAINS_PER_COL - 1 + SUCTION_EDGE_PAD);
          for (let y = SAND_H - 1; y >= minBaseY && absorbed < maxPerFrame; y--) {
            const rOff = y * SAND_W;
            for (let x = x0; x <= x1 && absorbed < maxPerFrame; x++) {
              const idx = rOff + x;
              if (this.sandGrid[idx] === p.colorId) {
                this.sandGrid[idx] = 0;
                absorbed++; p.filled++; st.clearedGrains++;
                st.activeSuctionCols[col] = 2;
                if (st.streamParticles.length < 130 && (absorbed % 8 === 0)) {
                  st.streamParticles.push({
                    x: g.sandX + ((x + 0.5) / SAND_W) * g.sandW,
                    y: g.sandY + ((y + 0.5) / SAND_H) * g.sandH,
                    tx: g.gridX + (col + 0.28 + Math.random() * 0.44) * g.cellW,
                    ty: g.gridY + ((p.relCells.find(([rx]) => p.gx + rx === col)?.[1] || 0) + 0.38 + Math.random() * 0.36) * g.cellH,
                    t: 0, speed: 4.8, rgb: ID_TO_RGB[p.colorId]
                  });
                }
              }
            }
          }
        }

        // Pass 2: Mixed-sand porous seepage (+6px up to 15 rows) when base band is blocked by hetero-color crust
        if (absorbed === 0 && SUCTION_SEEP_EXTRA > 0 && p.filled < p.capacity) {
          const maxSeep = Math.min(p.capacity - p.filled, topCols.length * SUCTION_RATE_SEEP);
          for (const col of topCols) {
            if (absorbed >= maxSeep) break;
            const x0 = Math.max(0, col * GRAINS_PER_COL - SUCTION_EDGE_PAD);
            const x1 = Math.min(SAND_W - 1, (col + 1) * GRAINS_PER_COL - 1 + SUCTION_EDGE_PAD);
            for (let y = minBaseY - 1; y >= minSeepY && absorbed < maxSeep; y--) {
              const rOff = y * SAND_W;
              for (let x = x0; x <= x1 && absorbed < maxSeep; x++) {
                const idx = rOff + x;
                if (this.sandGrid[idx] === p.colorId) {
                  this.sandGrid[idx] = 0;
                  absorbed++; p.filled++; st.clearedGrains++;
                  st.activeSuctionCols[col] = 2;
                  if (st.streamParticles.length < 130 && (absorbed % 5 === 0)) {
                    st.streamParticles.push({
                      x: g.sandX + ((x + 0.5) / SAND_W) * g.sandW,
                      y: g.sandY + ((y + 0.5) / SAND_H) * g.sandH,
                      tx: g.gridX + (col + 0.28 + Math.random() * 0.44) * g.cellW,
                      ty: g.gridY + ((p.relCells.find(([rx]) => p.gx + rx === col)?.[1] || 0) + 0.38 + Math.random() * 0.36) * g.cellH,
                      t: 0, speed: 4.8, rgb: ID_TO_RGB[p.colorId]
                    });
                  }
                }
              }
            }
          }
        }
      } else {
        for (const col of topCols) {
          if (absorbed >= maxPerFrame) break;
          const x0 = Math.max(0, col * GRAINS_PER_COL - 24);
          const x1 = Math.min(SAND_W - 1, (col + 1) * GRAINS_PER_COL + 23);
          for (let y = SAND_H - 1; y >= 0 && absorbed < maxPerFrame; y--) {
            const rOff = y * SAND_W;
            for (let x = x0; x <= x1 && absorbed < maxPerFrame; x++) {
              if (this.sandGrid[rOff + x] === p.colorId) {
                this.sandGrid[rOff + x] = 0;
                absorbed++; p.filled++; st.clearedGrains++;
                st.activeSuctionCols[col] = 2;
              }
            }
          }
        }
      }

      if (absorbed > 0) {
        p.sucking = true;
        p.dryFrames = 0;
        suckingIds.add(p.id);
        sucked += absorbed;
        st.hint = null;
        // Immediately count the move if this actively dragged piece moved from its origin and started sucking sand!
        if (st.draggingPieceId === p.id && !st.dragMoveCommitted && st.dragStartPiecePos &&
            (p.gx !== st.dragStartPiecePos[0] || p.gy !== st.dragStartPiecePos[1])) {
          this.commitActiveDragMove(p);
        }
      } else {
        p.dryFrames = (p.dryFrames || 0) + 1;
      }
    }

    for (const p of st.pieces) {
      if (p.clearing || p.filled >= p.capacity) continue;
      if (!p.relCells.some(([, ry]) => p.gy + ry === 0) || (p.dryFrames || 0) < 12) continue;
      for (const other of st.pieces) {
        if (other === p || other.clearing || other.colorId !== p.colorId || other.filled <= 0) continue;
        if (suckingIds.has(other.id)) continue;
        const otherTop = other.relCells.some(([, ry]) => other.gy + ry === 0);
        const pR = p.filled / p.capacity, oR = other.filled / other.capacity;
        if (!otherTop || pR > oR || (pR === oR && p.id < other.id)) {
          const take = Math.min(p.capacity - p.filled, other.filled, SUCTION_TRANSFER_RATE);
          other.filled -= take; p.filled += take; p.sucking = true; sucked += take;
          if ((st.draggingPieceId === p.id || st.draggingPieceId === other.id) && !st.dragMoveCommitted && st.dragStartPiecePos) {
            const dp = st.pieces.find(x => x.id === st.draggingPieceId);
            if (dp && (dp.gx !== st.dragStartPiecePos[0] || dp.gy !== st.dragStartPiecePos[1])) {
              this.commitActiveDragMove(dp);
            }
          }
          break;
        }
      }
    }

    for (const p of st.pieces) {
      if (!p.clearing && p.filled >= p.capacity) this.triggerPiecePop(p);
    }
    this.sfx.setSandFlow(sucked);
  }

  triggerPiecePop(piece) {
    const st = this.state;
    // CRITICAL FIX: If the piece being dragged fills up and vanishes before finger release, commit its move first!
    if (st.draggingPieceId === piece.id) {
      if (!st.dragMoveCommitted && st.dragStartPiecePos &&
          (piece.gx !== st.dragStartPiecePos[0] || piece.gy !== st.dragStartPiecePos[1])) {
        this.commitActiveDragMove(piece);
      }
      st.draggingPieceId = null;
      st.dragSubX = 0;
      st.dragSubY = 0;
      st.dragStartPiecePos = null;
      st.dragPreSnapshot = null;
      st.dragMoveCommitted = false;
    }

    piece.filled = piece.capacity;
    piece.visualFill = 1;
    piece.clearing = true;
    piece.clearAnim = 0.001;
    this.sfx.playPop();

    const g = this.geom, cInfo = COLORS[piece.color];
    for (const [rx, ry] of piece.relCells) {
      const cx = g.gridX + (piece.gx + rx + 0.5) * g.cellW;
      const cy = g.gridY + (piece.gy + ry + 0.5) * g.cellH;
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        const spd = 70 + Math.random() * 90;
        st.popParticles.push({
          x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35,
          life: 1.0, color: i % 2 === 0 ? '#f59e0b' : cInfo.rim,
          size: i % 2 === 0 ? 6.5 : 4.2,
          star: i % 2 === 0
        });
      }
    }
  }

  checkVictory() {
    const st = this.state;
    if (st.won || st.pieces.some(p => !p.clearing)) return;

    this.sandGrid.fill(0);
    st.clearedGrains = st.totalGrains;
    st.won = true;
    this.sfx.setSandFlow(0);

    const lvl = this.getActiveLevelDef();
    const { s3, s2 } = this.getStarThresholds(lvl);
    const stars = st.moves <= s3 ? 3 : (st.moves <= s2 ? 2 : 1);
    const slot = this.saves.getActiveSlot();
    let delta = 0;

    if (!st.customLevel) {
      const ps = slot.stars[lvl.id] || 0;
      const pb = slot.bestMoves[lvl.id] || 9999;
      if (stars > ps) delta = stars - ps;
      slot.stars[lvl.id] = Math.max(ps, stars);
      slot.bestMoves[lvl.id] = Math.min(pb, st.moves);
      slot.midGame = null;
      slot.updatedAt = formatNowTime();
      this.saves.persist();
    }

    const isGrandFinale = !st.customLevel && lvl.id >= CAMPAIGN_LEVELS.length;
    if (isGrandFinale) {
      if (typeof this.sfx.playGrandFanfare === 'function') this.sfx.playGrandFanfare();
      else this.sfx.playWin();
      const g = this.geom;
      for (let i = 0; i < 36; i++) {
        const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.35;
        const spd = 85 + Math.random() * 145;
        st.popParticles.push({
          x: g.cabX + g.cabW * (0.2 + Math.random() * 0.6),
          y: g.cabY + g.cabH * 0.38,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 65,
          life: 1.35,
          color: ['#f59e0b', '#ef4444', '#22c55e', '#3b82f6', '#a855f7'][i % 5],
          size: i % 2 === 0 ? 7.5 : 5.2,
          star: i % 2 === 0
        });
      }
      this.modal = {
        type: 'finale',
        levelDef: lvl,
        stars,
        delta,
        moves: st.moves,
        stats: this.computeGrandFinaleStats(slot, st.moves, stars)
      };
      return;
    }

    this.sfx.playWin();

    let gateHint = '';
    const nextIdx = st.levelIdx + 1;
    if (!st.customLevel && nextIdx < CAMPAIGN_LEVELS.length) {
      const acc = this.saves.getLevelAccess(CAMPAIGN_LEVELS[nextIdx].id, slot);
      if (!acc.unlocked && acc.reason === 'star_gate') {
        gateHint = `下一章需 ${acc.reqStars}★（当前 ${acc.curStars}★）`;
      }
    }

    this.modal = {
      type: 'win',
      levelDef: lvl,
      stars,
      delta,
      moves: st.moves,
      gateHint
    };
  }

  computeGrandFinaleStats(slot = this.saves.getActiveSlot(), finalMoves = null, finalStars = null) {
    const totalLevels = CAMPAIGN_LEVELS.length;
    const maxStars = totalLevels * 3;
    let clearedCount = 0;
    let totalStars = 0;
    let threeStarCount = 0;
    let totalMoves = 0;

    const starsMap = (slot && slot.stars) || {};
    const movesMap = (slot && slot.bestMoves) || {};

    for (let id = 1; id <= totalLevels; id++) {
      const s = starsMap[id] || 0;
      if (s > 0) {
        clearedCount++;
        totalStars += s;
        if (s >= 3) threeStarCount++;
        const bm = movesMap[id];
        if (typeof bm === 'number' && bm > 0 && bm < 9999) {
          totalMoves += bm;
        } else {
          const par = typeof getNominalParMoves === 'function' ? getNominalParMoves(id) : 48;
          totalMoves += s >= 3 ? Math.max(12, par - 4) : (s === 2 ? par + 8 : par + 22);
        }
      }
    }

    const lastLvStar = finalStars || starsMap[totalLevels] || 3;
    const lastLvMoves = finalMoves || (
      (movesMap[totalLevels] && movesMap[totalLevels] < 9999)
        ? movesMap[totalLevels]
        : (typeof getNominalParMoves === 'function' ? Math.max(18, getNominalParMoves(totalLevels) - 3) : 64)
    );
    const avgMoves = clearedCount > 0 ? (totalMoves / clearedCount).toFixed(1) : '0.0';
    const threeStarRate = totalLevels > 0 ? ((threeStarCount / totalLevels) * 100).toFixed(1) : '0.0';
    const rankTitle = totalStars >= 27000
      ? '传奇万关星圣'
      : (totalStars >= 21000 ? '荣耀流沙宗师' : '万关大满贯达人');

    return {
      clearedCount,
      totalLevels,
      totalChapters: CHAPTERS.length,
      totalStars,
      maxStars,
      threeStarCount,
      threeStarRate,
      totalMoves,
      avgMoves,
      finalMoves: lastLvMoves,
      finalStars: lastLvStar,
      rankTitle,
      slotName: (slot && slot.name) || '存档 1',
      achievedAt: (slot && slot.updatedAt) || formatNowTime()
    };
  }

  generateFinalePosterCanvas(statsInput) {
    const stats = statsInput || this.computeGrandFinaleStats();
    const pw = 720;
    const ph = 1080;
    const c = wx.createCanvas();
    c.width = pw;
    c.height = ph;
    const pctx = c.getContext('2d');

    // 1. Deep Royal Mahogany & Warm Amber Outer Backdrop
    const outerGrad = pctx.createLinearGradient(0, 0, 0, ph);
    outerGrad.addColorStop(0, '#3b1d0b');
    outerGrad.addColorStop(0.5, '#592d12');
    outerGrad.addColorStop(1, '#2a1306');
    pctx.fillStyle = outerGrad;
    pctx.fillRect(0, 0, pw, ph);

    // Decorative golden stardust dots in outer border
    pctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
    for (let i = 0; i < 38; i++) {
      const sx = ((i * 197 + 43) % (pw - 40)) + 20;
      const sy = ((i * 283 + 71) % (ph - 40)) + 20;
      pctx.beginPath();
      pctx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2);
      pctx.fill();
    }

    // 2. Gilded Double-Trim Parchment Certificate Card
    const cx = 28, cy = 28, cw = pw - 56, ch = ph - 56;
    pctx.fillStyle = '#d98a3c';
    this.roundRect(pctx, cx, cy, cw, ch, 34);
    pctx.fill();

    const cardGrad = pctx.createLinearGradient(0, cy + 8, 0, cy + ch - 8);
    cardGrad.addColorStop(0, '#fffdf8');
    cardGrad.addColorStop(0.55, '#fff7e8');
    cardGrad.addColorStop(1, '#f8e6c7');
    pctx.fillStyle = cardGrad;
    this.roundRect(pctx, cx + 10, cy + 10, cw - 20, ch - 20, 26);
    pctx.fill();

    pctx.lineWidth = 2.5;
    pctx.strokeStyle = '#e5a95c';
    this.roundRect(pctx, cx + 20, cy + 20, cw - 40, ch - 40, 20);
    pctx.stroke();

    // Soft celebratory sand waves at bottom of parchment
    pctx.save();
    this.roundRect(pctx, cx + 12, cy + 12, cw - 24, ch - 24, 24);
    pctx.clip();
    pctx.fillStyle = 'rgba(245, 158, 11, 0.10)';
    pctx.beginPath();
    pctx.moveTo(cx, cy + ch - 135);
    pctx.quadraticCurveTo(pw * 0.3, cy + ch - 175, pw * 0.55, cy + ch - 140);
    pctx.quadraticCurveTo(pw * 0.8, cy + ch - 105, cx + cw, cy + ch - 148);
    pctx.lineTo(cx + cw, cy + ch);
    pctx.lineTo(cx, cy + ch);
    pctx.closePath();
    pctx.fill();
    pctx.restore();

    // 3. Top Ribbon Crest
    const ribW = 396, ribH = 46, ribX = (pw - ribW) * 0.5, ribY = cy + 38;
    const ribGrad = pctx.createLinearGradient(ribX, ribY, ribX, ribY + ribH);
    ribGrad.addColorStop(0, '#f59e0b');
    ribGrad.addColorStop(1, '#b45309');
    pctx.fillStyle = ribGrad;
    this.roundRect(pctx, ribX, ribY, ribW, ribH, 23);
    pctx.fill();
    pctx.lineWidth = 2;
    pctx.strokeStyle = '#fef3c7';
    this.roundRect(pctx, ribX + 2, ribY + 2, ribW - 4, ribH - 4, 21);
    pctx.stroke();

    pctx.textAlign = 'center';
    pctx.textBaseline = 'middle';
    pctx.fillStyle = '#fffbeb';
    pctx.font = 'bold 21px sans-serif';
    pctx.fillText(`${GAME_TITLE} · 万关通关荣誉战报`, pw * 0.5, ribY + ribH * 0.5 + 1);

    // 4. Three Big Golden Stars + Grand Headline
    this.drawStar(pctx, pw * 0.5 - 66, cy + 124, 19, true);
    this.drawStar(pctx, pw * 0.5, cy + 114, 25, true);
    this.drawStar(pctx, pw * 0.5 + 66, cy + 124, 19, true);

    pctx.fillStyle = '#3f2310';
    pctx.font = 'bold 40px sans-serif';
    pctx.fillText('恭喜通关全部 10,000 关！', pw * 0.5, cy + 182);

    // Rank badge pill
    const rkW = 350, rkH = 42, rkX = (pw - rkW) * 0.5, rkY = cy + 216;
    pctx.fillStyle = '#fef3c7';
    this.roundRect(pctx, rkX, rkY, rkW, rkH, 21);
    pctx.fill();
    pctx.lineWidth = 2;
    pctx.strokeStyle = '#f59e0b';
    this.roundRect(pctx, rkX, rkY, rkW, rkH, 21);
    pctx.stroke();
    pctx.fillStyle = '#92400e';
    pctx.font = 'bold 20px sans-serif';
    pctx.fillText(`荣誉头衔：${stats.rankTitle}`, pw * 0.5, rkY + rkH * 0.5 + 1);

    // 5. Level 1 -> Level 10,000 Sand Art Journey Showcase
    const boxX = cx + 38, boxY = cy + 280, boxW = cw - 76, boxH = 210;
    pctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    this.roundRect(pctx, boxX, boxY, boxW, boxH, 20);
    pctx.fill();
    pctx.lineWidth = 2;
    pctx.strokeStyle = '#e5be8a';
    this.roundRect(pctx, boxX, boxY, boxW, boxH, 20);
    pctx.stroke();

    const lvFirst = CAMPAIGN_LEVELS[0];
    const lvLast = CAMPAIGN_LEVELS[CAMPAIGN_LEVELS.length - 1];
    const thFirst = this.getLevelThumbCanvas(lvFirst, false);
    const thLast = this.getLevelThumbCanvas(lvLast, false);
    const tw = 168, th = 134;
    const t1X = boxX + 36, tY = boxY + 22;
    const t2X = boxX + boxW - 36 - tw;

    pctx.save();
    this.roundRect(pctx, t1X, tY, tw, th, 14);
    pctx.clip();
    pctx.drawImage(thFirst, t1X, tY, tw, th);
    pctx.restore();
    pctx.lineWidth = 3;
    pctx.strokeStyle = '#d99148';
    this.roundRect(pctx, t1X, tY, tw, th, 14);
    pctx.stroke();

    pctx.save();
    this.roundRect(pctx, t2X, tY, tw, th, 14);
    pctx.clip();
    pctx.drawImage(thLast, t2X, tY, tw, th);
    pctx.restore();
    pctx.lineWidth = 3;
    pctx.strokeStyle = '#f59e0b';
    this.roundRect(pctx, t2X, tY, tw, th, 14);
    pctx.stroke();

    pctx.fillStyle = '#5c3010';
    pctx.font = 'bold 16px sans-serif';
    pctx.fillText(`第 1 关 · ${lvFirst.title}`, t1X + tw * 0.5, tY + th + 26);
    pctx.fillText(`第 ${lvLast.id} 关 · ${lvLast.title}`, t2X + tw * 0.5, tY + th + 26);

    // Center journey bridge
    pctx.fillStyle = '#b45309';
    pctx.font = 'bold 20px sans-serif';
    pctx.fillText('109 章奇旅', pw * 0.5, boxY + 72);
    pctx.fillStyle = '#d97706';
    pctx.font = 'bold 28px sans-serif';
    pctx.fillText('━━━ ▶', pw * 0.5, boxY + 106);
    pctx.fillStyle = '#78350f';
    pctx.font = 'bold 15px sans-serif';
    pctx.fillText('全彩砂绘卷点亮', pw * 0.5, boxY + 140);

    // 6. 6-Cell Total Clear Stats Grid (总过关统计数据)
    const gridTop = cy + 512;
    pctx.fillStyle = '#5c3010';
    pctx.font = 'bold 22px sans-serif';
    pctx.fillText('━━  总过关统计数据  ━━', pw * 0.5, gridTop + 14);

    const cards = [
      { label: '通关总进度', val: `${stats.clearedCount.toLocaleString()} / ${stats.totalLevels.toLocaleString()} 关`, sub: '100% 大满贯制霸', accent: '#15803d' },
      { label: '累计总星数', val: `★ ${stats.totalStars.toLocaleString()}`, sub: `满分 ★${stats.maxStars.toLocaleString()}`, accent: '#b45309' },
      { label: '完美三星关', val: `${stats.threeStarCount.toLocaleString()} 关`, sub: `三星达成率 ${stats.threeStarRate}%`, accent: '#c2410c' },
      { label: '总过关步数', val: `${stats.totalMoves.toLocaleString()} 步`, sub: `场均仅用 ${stats.avgMoves} 步`, accent: '#1d4ed8' },
      { label: '解锁主题章节', val: `${stats.totalChapters} / ${stats.totalChapters} 章`, sub: '百章四字绘卷全集齐', accent: '#7e22ce' },
      { label: '终关收官战绩', val: `${stats.finalMoves} 步 · ★${stats.finalStars}`, sub: `第 ${stats.totalLevels} 关「${lvLast.title}」`, accent: '#be123c' }
    ];

    const colW = (boxW - 18) * 0.5;
    const rowH = 104;
    cards.forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const kx = boxX + col * (colW + 18);
      const ky = gridTop + 40 + row * (rowH + 14);

      pctx.fillStyle = '#ffffff';
      this.roundRect(pctx, kx, ky, colW, rowH, 16);
      pctx.fill();
      pctx.lineWidth = 1.8;
      pctx.strokeStyle = '#ebd0ab';
      this.roundRect(pctx, kx, ky, colW, rowH, 16);
      pctx.stroke();

      pctx.textAlign = 'left';
      pctx.fillStyle = '#8c5220';
      pctx.font = 'bold 15px sans-serif';
      pctx.fillText(it.label, kx + 18, ky + 24);

      pctx.fillStyle = it.accent;
      pctx.font = 'bold 26px sans-serif';
      pctx.fillText(it.val, kx + 18, ky + 56, colW - 32);

      pctx.fillStyle = '#64748b';
      pctx.font = 'bold 13.5px sans-serif';
      pctx.fillText(it.sub, kx + 18, ky + 84, colW - 32);
    });

    // 7. Footer Signature & Official Stamp
    const footY = cy + ch - 78;
    pctx.textAlign = 'left';
    pctx.fillStyle = '#5c3010';
    pctx.font = 'bold 16px sans-serif';
    pctx.fillText(`通关时间：${stats.achievedAt}   ·   记录档位：${stats.slotName}`, boxX + 4, footY);
    pctx.fillStyle = '#8c5220';
    pctx.font = '15px sans-serif';
    pctx.fillText('在线畅玩挑战：chunlan1995.github.io/sand-block-puzzle', boxX + 4, footY + 28);

    // Red-Gold Circular Seal Stamp on Bottom Right
    const sealX = boxX + boxW - 56, sealY = footY + 10;
    pctx.save();
    pctx.translate(sealX, sealY);
    pctx.rotate(-0.18);
    pctx.strokeStyle = 'rgba(220, 38, 38, 0.82)';
    pctx.lineWidth = 3.2;
    pctx.beginPath();
    pctx.arc(0, 0, 42, 0, Math.PI * 2);
    pctx.stroke();
    pctx.lineWidth = 1.4;
    pctx.beginPath();
    pctx.arc(0, 0, 36, 0, Math.PI * 2);
    pctx.stroke();
    pctx.textAlign = 'center';
    pctx.fillStyle = 'rgba(220, 38, 38, 0.86)';
    pctx.font = 'bold 14px sans-serif';
    pctx.fillText('万关制霸', 0, -8);
    pctx.font = 'bold 13px sans-serif';
    pctx.fillText('官方认证', 0, 11);
    pctx.restore();

    return c;
  }

  exportFinaleStatsScreenshot() {
    const stats = (this.modal && this.modal.stats) || this.computeGrandFinaleStats();
    const posterCanvas = this.generateFinalePosterCanvas(stats);
    if (typeof this.onShowFinalePoster === 'function') {
      this.onShowFinalePoster(posterCanvas, stats);
      return;
    }
    if (posterCanvas && typeof posterCanvas.toTempFilePath === 'function') {
      posterCanvas.toTempFilePath({
        success: (res) => {
          if (typeof wx.previewImage === 'function') {
            wx.previewImage({ urls: [res.tempFilePath], current: res.tempFilePath });
          } else {
            this.showToast('已生成万关战报截图！');
          }
        },
        fail: () => this.showToast('战报生成完成，可直接截屏分享')
      });
      return;
    }
    this.showToast('战报已生成，请保存分享！');
  }

  computeSmartHint() {
    const st = this.state;
    if (st.won) return;
    const active = st.pieces.filter(p => !p.clearing);
    if (!active.length) return;

    const avail = {};
    const minBaseY = Math.max(0, SAND_H - SUCTION_BASE_HEIGHT);
    const minHintY = Math.max(0, SAND_H - (SUCTION_BASE_HEIGHT + SUCTION_SEEP_EXTRA));
    for (let y = minHintY; y < SAND_H; y++) {
      const rOff = y * SAND_W;
      const wFactor = y >= minBaseY ? 3 : 1;
      for (let col = 0; col < GRID_COLS; col++) {
        const x0 = Math.max(0, col * GRAINS_PER_COL - SUCTION_EDGE_PAD);
        const x1 = Math.min(SAND_W - 1, (col + 1) * GRAINS_PER_COL - 1 + SUCTION_EDGE_PAD);
        for (let x = x0; x <= x1; x++) {
          const cid = this.sandGrid[rOff + x];
          if (cid) avail[`${cid}_${col}`] = (avail[`${cid}_${col}`] || 0) + wFactor;
        }
      }
    }

    const initPos = active.map(p => (p.gx << 3) | p.gy);
    const seen = new Set([initPos.join(',')]);
    let beam = [{ pos: initPos, firstMove: null, score: 0 }];
    let bestMove = null, bestScore = -1e9;

    for (let d = 1; d <= 4; d++) {
      const nb = [];
      for (const node of beam) {
        const occ = new Int8Array(42).fill(-1);
        for (let i = 0; i < active.length; i++) {
          const gx = node.pos[i] >> 3, gy = node.pos[i] & 7;
          for (const [rx, ry] of active[i].relCells) occ[(gy + ry) * 7 + gx + rx] = i;
        }
        for (let i = 0; i < active.length; i++) {
          const pq = [{ p: node.pos[i], step1: null }], ps = new Uint8Array(64);
          ps[node.pos[i]] = 1;
          for (let ph = 0; ph < pq.length; ph++) {
            const curP = pq[ph].p, px = curP >> 3, py = curP & 7;
            for (const [dx, dy] of [[0,-1],[0,1],[-1,0],[1,0]]) {
              const nx = px + dx, ny = py + dy;
              if (nx < 0 || nx >= 7 || ny < 0 || ny >= 6) continue;
              const np = (nx << 3) | ny;
              if (ps[np]) continue;
              if (!active[i].relCells.every(([rx, ry]) =>
                nx+rx>=0 && nx+rx<7 && ny+ry>=0 && ny+ry<6 && (occ[(ny+ry)*7+nx+rx]===-1 || occ[(ny+ry)*7+nx+rx]===i)
              )) continue;
              const step1 = pq[ph].step1 || { pieceId: active[i].id, dx, dy };
              ps[np] = 1; pq.push({ p: np, step1 });
              const npos = node.pos.slice(); npos[i] = np;
              const k = npos.join(',');
              if (seen.has(k)) continue;
              seen.add(k);

              const rootMove = node.firstMove || step1;
              let sc = -d * 10, movedGain = 0;
              for (let j = 0; j < active.length; j++) {
                const jx = npos[j] >> 3, jy = npos[j] & 7;
                let jg = 0, jt = false;
                const seenHintCol = jy === 0 ? new Uint8Array(7) : null;
                for (const [rx, ry] of active[j].relCells) {
                  sc += (jy + ry) * 16;
                  if (jy === 0) {
                    const hc = jx + rx;
                    if (hc >= 0 && hc < 7 && !seenHintCol[hc]) {
                      seenHintCol[hc] = 1;
                      jt = true;
                      jg += avail[`${active[j].colorId}_${hc}`] || 0;
                    }
                  }
                }
                if (jt && jg > 0) { if (npos[j] !== initPos[j]) movedGain += jg; sc += 4000 + jg * 250; }
                else if (jt) sc -= 350;
              }
              if (movedGain > 0 && sc > bestScore) { bestScore = sc; bestMove = rootMove; }
              nb.push({ pos: npos, firstMove: rootMove, score: sc });
            }
          }
        }
      }
      if (bestMove) break;
      if (!nb.length) break;
      nb.sort((a, b) => b.score - a.score);
      beam = nb.slice(0, 14);
    }

    if (bestMove) {
      st.hint = { ...bestMove, timer: 4.0 };
      const hp = active.find(x => x.id === bestMove.pieceId);
      const dir = bestMove.dy < 0 ? '上移' : bestMove.dy > 0 ? '下移' : bestMove.dx < 0 ? '左移' : '右移';
      this.showToast(`${COLORS[hp.color].name}块 · ${dir}`);
    } else {
      this.showToast('流沙正持续吸收中');
    }
  }

  }

  for (const key of Object.getOwnPropertyNames(EnginePhysicsMixin.prototype)) {
    if (key !== 'constructor') MiniGameEngine.prototype[key] = EnginePhysicsMixin.prototype[key];
  }
})();
