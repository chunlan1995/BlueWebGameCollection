(function() {
  const { MiniGameEngine, engineShared } = window.__useMod('engine');
  const { GRID_COLS, GRID_ROWS, GRAINS_PER_COL, SAND_W, SAND_H, COLORS, ID_TO_COLOR_KEY, ID_TO_RGB, CHAPTERS, CAMPAIGN_LEVELS, TOOL_RECHARGE_MINUTES, TOOL_META, smoothSandGridIds, getLevelSandTemplate, compileSandGridToGuaranteedPieces, getNominalParMoves, WxSoundEngine, BGM_TRACKS, SaveManager, formatNowTime, encodeSandRLE, decodeSandRLE, GAME_TITLE, MIN_SHARE_DURATION_MS, STAR2_MULT, SUCTION_BASE_HEIGHT, SUCTION_SEEP_EXTRA, SUCTION_EDGE_PAD, SAND_SIM_HZ, SAND_SIM_DT, SAND_GRAVITY_PASSES, SUCTION_RATE_NORMAL, SUCTION_RATE_MAGNET, SUCTION_RATE_SEEP, SUCTION_TRANSFER_RATE, buildPolyominoLoops, nowMs, SAND_RENDER_W, SAND_RENDER_H, buildSandLUT32 } = engineShared;

  class EngineLoopMixin {
  // =========================================================================
  // MAIN FRAME LOOP
  // =========================================================================
  tick() {
    const now = nowMs();
    let dt = (now - this.lastFrameAt) / 1000;
    if (!Number.isFinite(dt) || dt <= 0) dt = 0.016;
    dt = Math.min(0.04, dt);
    this.lastFrameAt = now;

    if (this.screen === 'splash') {
      this.splashTimer -= dt;
      if (this.splashTimer <= 0) this.enterMapFromSplash();
    } else if (this.screen === 'map') {
      if (!this.pointer.down && Math.abs(this.mapVelY) > 1) {
        this.mapScrollY = Math.max(0, Math.min(this.mapMaxScrollY, this.mapScrollY + this.mapVelY * dt));
        this.mapVelY *= Math.pow(0.06, dt);
        this.syncScrollSpyChapter();
      }
    } else if (this.screen === 'game' && !this.state.paused && !this.modal) {
      const st = this.state;
      st.sandSimAccum = Math.min((st.sandSimAccum || 0) + dt, SAND_SIM_DT * 2.5);
      while (st.sandSimAccum >= SAND_SIM_DT) {
        st.sandSimAccum -= SAND_SIM_DT;
        this.stepSandGravity();
        this.stepSandSuction(SAND_SIM_DT);
      }
      if (st.shakeAnim > 0) st.shakeAnim = Math.max(0, st.shakeAnim - dt);
      if (st.stepBumpAnim > 0) st.stepBumpAnim = Math.max(0, st.stepBumpAnim - dt * 3.8);

      let poppedDone = false;
      for (let i = st.pieces.length - 1; i >= 0; i--) {
        const p = st.pieces[i];
        const isDrag = st.draggingPieceId === p.id;
        const targetX = p.gx + (isDrag ? st.dragSubX : 0);
        const targetY = p.gy + (isDrag ? st.dragSubY : 0);
        const lf = isDrag ? Math.min(1, dt * 42) : Math.min(1, dt * 28);

        if (Math.abs(targetX - p.rx) < 0.0015) p.rx = targetX;
        else p.rx += (targetX - p.rx) * lf;

        if (Math.abs(targetY - p.ry) < 0.0015) p.ry = targetY;
        else p.ry += (targetY - p.ry) * lf;

        const targetLift = isDrag ? 1 : 0;
        p.liftAnim = (p.liftAnim || 0) + (targetLift - (p.liftAnim || 0)) * Math.min(1, dt * 22);

        p.visualFill += ((p.filled / p.capacity) - p.visualFill) * Math.min(1, dt * 14);
        if (p.clearing) {
          p.clearAnim += dt * 3.6;
          if (p.clearAnim >= 1) { st.pieces.splice(i, 1); poppedDone = true; }
        }
      }
      if (poppedDone) this.checkVictory();

      for (let i = st.streamParticles.length - 1; i >= 0; i--) {
        st.streamParticles[i].t += dt * st.streamParticles[i].speed;
        if (st.streamParticles[i].t >= 1) st.streamParticles.splice(i, 1);
      }
      for (let i = st.popParticles.length - 1; i >= 0; i--) {
        const pp = st.popParticles[i];
        pp.x += pp.vx * dt; pp.y += pp.vy * dt; pp.vy += 250 * dt; pp.life -= dt * 2.1;
        if (pp.life <= 0) st.popParticles.splice(i, 1);
      }
      for (let i = st.stepFloats.length - 1; i >= 0; i--) {
        st.stepFloats[i].life -= dt * 1.65;
        if (st.stepFloats[i].life <= 0) st.stepFloats.splice(i, 1);
      }
      if (st.hint) {
        st.hint.timer -= dt;
        if (st.hint.timer <= 0) st.hint = null;
      }
    }

    if (this.toast.timer > 0) {
      this.toast.timer = Math.max(0, this.toast.timer - dt);
    }

    this.hitRegions.length = 0;
    const ctx = this.ctx;
    ctx.save();
    if (typeof ctx.setTransform === 'function') {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    } else {
      ctx.scale(this.dpr, this.dpr);
    }

    this.renderAmbientBackdrop(ctx);

    if (this.screen === 'splash') {
      this.renderSplash(ctx);
    } else if (this.screen === 'map') {
      this.renderMapScreen(ctx);
    } else {
      this.renderGameScreen(ctx);
    }

    this.renderModal(ctx);

    if (this.toast.timer > 0 && this.toast.text) {
      ctx.font = 'bold 12px sans-serif';
      const tw = Math.min(this.W - 36, ctx.measureText(this.toast.text).width + 28);
      const tx = (this.W - tw) * 0.5, ty = this.topSafe + 90;
      ctx.fillStyle = 'rgba(63, 35, 16, 0.90)';
      this.roundRect(ctx, tx, ty, tw, 30, 15);
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = '#fde68a';
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fffbeb';
      ctx.fillText(this.toast.text, this.W * 0.5, ty + 15.5);
    }

    ctx.restore();
  }
  }

  for (const key of Object.getOwnPropertyNames(EngineLoopMixin.prototype)) {
    if (key !== 'constructor') MiniGameEngine.prototype[key] = EngineLoopMixin.prototype[key];
  }
})();
