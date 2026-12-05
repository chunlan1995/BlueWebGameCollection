  (function() {
    const ALLOW_WAV_BGM = true && (location.protocol === 'https:' || location.protocol === 'http:') && !location.ancestorOrigins?.length;
    const stageWrap = document.getElementById('stage-wrap');
    const mainCanvas = document.getElementById('game-canvas');
    const fileInput = document.getElementById('custom-img-input');

    const modalBackdrop = document.getElementById('code-modal-backdrop');
    const modalTitle = document.getElementById('code-modal-title');
    const modalHint = document.getElementById('code-modal-hint');
    const codeInput = document.getElementById('code-text-input');
    const expActions = document.getElementById('code-export-actions');
    const impActions = document.getElementById('code-import-actions');
    const btnClose = document.getElementById('code-modal-close');
    const btnRefresh = document.getElementById('btn-code-refresh');
    const btnCopy = document.getElementById('btn-code-copy');
    const btnDone = document.getElementById('btn-code-done');
    const btnCancel = document.getElementById('btn-code-cancel');
    const btnImport = document.getElementById('btn-code-import');
    const posterBackdrop = document.getElementById('poster-modal-backdrop');
    const posterClose = document.getElementById('poster-modal-close');
    const posterImg = document.getElementById('poster-preview-img');
    const btnPosterDownload = document.getElementById('btn-poster-download');
    const btnPosterShare = document.getElementById('btn-poster-share');
    let latestPosterDataUrl = '';
    let latestPosterCanvas = null;
    let latestPosterStats = null;

    const btnWinShareFriend = document.getElementById('btn-win-share-friend');
    let h5ShareInFlight = false;
    let lastWinBtnKey = '';

    let mainCanvasClaimed = false;
    let pendingFileCb = null;
    const listeners = {
      touchStart: [],
      touchMove: [],
      touchEnd: [],
      touchCancel: [],
      resize: [],
      show: [],
      hide: [],
      kbInput: [],
      kbConfirm: [],
      kbComplete: []
    };

    function copyTextToClipboard(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackExecCopy(text));
      }
      return Promise.resolve(fallbackExecCopy(text));
    }

    function fallbackExecCopy(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return !!ok;
      } catch (e) {
        return false;
      }
    }

    function parseUrlQuery() {
      const q = {};
      try {
        const sp = new URLSearchParams(window.location.search || '');
        sp.forEach((v, k) => { q[k] = v; });
      } catch (e) {}
      return q;
    }

    function syncWinShareOverlayButton(eng) {
      if (!eng || !eng.modal || eng.modal.type !== 'win' || !eng.winShareBtnBox || posterBackdrop.classList.contains('open')) {
        if (lastWinBtnKey !== 'hidden') {
          btnWinShareFriend.style.display = 'none';
          lastWinBtnKey = 'hidden';
        }
        return;
      }
      const b = eng.winShareBtnBox;
      const key = `${Math.round(b.x)}_${Math.round(b.y)}_${Math.round(b.w)}_${Math.round(b.h)}_${eng.W}_${eng.H}`;
      if (key !== lastWinBtnKey) {
        btnWinShareFriend.style.display = 'flex';
        btnWinShareFriend.style.left = ((b.x / eng.W) * 100).toFixed(3) + '%';
        btnWinShareFriend.style.top = ((b.y / eng.H) * 100).toFixed(3) + '%';
        btnWinShareFriend.style.width = ((b.w / eng.W) * 100).toFixed(3) + '%';
        btnWinShareFriend.style.height = ((b.h / eng.H) * 100).toFixed(3) + '%';
        lastWinBtnKey = key;
      }
    }

    function syncHtmlOverlayFromEngine() {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      syncWinShareOverlayButton(eng);
      if (!eng || !eng.modal || eng.modal.type !== 'code-box') {
        modalBackdrop.classList.remove('open');
        return;
      }
      const mode = eng.modal.mode;
      const isExp = mode === 'export';
      const isJump = mode === 'jump';
      const maxLv = (window.SandBlockGame && window.SandBlockGame.CAMPAIGN_LEVELS) ? window.SandBlockGame.CAMPAIGN_LEVELS.length : 10000;
      modalTitle.textContent = isExp
        ? ('导出加密码 (' + (eng.modal.metaLabel || '当前存档') + ')')
        : (isJump ? ('快速跳关 (1 - ' + maxLv + ')') : '导入加密存档码');
      modalHint.textContent = isExp
        ? '点击“一键复制”，或长按全选下方加密存档码保存：'
        : (isJump ? '输入关卡号直达已解锁关卡（未解锁将自动定位到地图对应位置）：' : '在下方粘贴或输入加密存档码（不区分大小写，可省略 -）：');
      codeInput.placeholder = isJump ? '请输入关卡号，例如 108' : '例如：XXXX-XXXX-XXXX-XXXX';
      btnImport.textContent = isJump ? '立即前往' : '确认导入';
      expActions.style.display = isExp ? 'flex' : 'none';
      impActions.style.display = isExp ? 'none' : 'flex';
      codeInput.readOnly = isExp;
      const targetVal = isExp ? (eng.modal.originalCode || '') : (eng.modal.value || '');
      if (codeInput.value !== targetVal) {
        codeInput.value = targetVal;
      }
      modalBackdrop.classList.add('open');
    }

    // Standard Web implementation of the WeChat Mini Game runtime API surface
    window.GameGlobal = window;
    window.wx = {
      createCanvas() {
        if (!mainCanvasClaimed) {
          mainCanvasClaimed = true;
          return mainCanvas;
        }
        return document.createElement('canvas');
      },
      createImage() {
        return new Image();
      },
      getWindowInfo() {
        const r = stageWrap.getBoundingClientRect();
        const w = Math.max(280, Math.round(r.width || window.innerWidth || 390));
        const h = Math.max(460, Math.round(r.height || window.innerHeight || 844));
        return {
          windowWidth: w,
          windowHeight: h,
          screenWidth: w,
          screenHeight: h,
          pixelRatio: Math.min(window.devicePixelRatio || 2, 3),
          statusBarHeight: 0,
          safeArea: { top: 8, bottom: h - 10, left: 0, right: w, width: w, height: h - 18 }
        };
      },
      getSystemInfoSync() {
        return this.getWindowInfo();
      },
      getMenuButtonBoundingClientRect() {
        // No WeChat capsule on Web — give full clean top bar without wasted gap!
        return { top: 8, bottom: 10, left: 0, right: 0, width: 0, height: 0 };
      },
      getStorageSync(key) {
        try {
          const raw = window.localStorage.getItem(key);
          return raw ? JSON.parse(raw) : null;
        } catch (e) {
          return null;
        }
      },
      setStorageSync(key, val) {
        try {
          window.localStorage.setItem(key, JSON.stringify(val));
        } catch (e) {}
      },
      removeStorageSync(key) {
        try { window.localStorage.removeItem(key); } catch (e) {}
      },
      getLaunchOptionsSync() {
        return { query: parseUrlQuery() };
      },
      setInnerAudioOption() {},
      createInnerAudioContext() {
        if (!ALLOW_WAV_BGM) return null;
        const audio = new Audio();
        audio.preload = 'auto';
        let errCb = null;
        audio.addEventListener('error', (e) => { if (errCb) errCb(e); });
        return {
          set src(v) { audio.src = v; },
          get src() { return audio.src; },
          set loop(v) { audio.loop = !!v; },
          set volume(v) { audio.volume = Math.max(0, Math.min(1, Number(v) || 0.4)); },
          play() {
            const p = audio.play();
            if (p && typeof p.catch === 'function') {
              p.catch(() => {});
            }
          },
          pause() { try { audio.pause(); } catch (e) {} },
          stop() { try { audio.pause(); audio.currentTime = 0; } catch (e) {} },
          destroy() { try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) {} },
          onError(cb) { errCb = cb; }
        };
      },
      createWebAudioContext() {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        return Ctx ? new Ctx() : null;
      },
      vibrateShort() {
        try {
          if (navigator.vibrate) navigator.vibrate(12);
        } catch (e) {}
      },
      showShareMenu() {},
      onShareAppMessage() {},
      onShareTimeline() {},
      shareAppMessage() {
        const eng = window.SandBlockGame && window.SandBlockGame.engine;
        const lvl = eng ? ((eng.modal && eng.modal.levelDef) || eng.getActiveLevelDef()) : null;
        invokeH5FriendShare(lvl);
      },
      chooseMedia(opts) {
        pendingFileCb = (dataUrl) => {
          if (opts && typeof opts.success === 'function') {
            opts.success({ tempFiles: [{ tempFilePath: dataUrl }] });
          }
        };
        fileInput.value = '';
        fileInput.click();
      },
      chooseImage(opts) {
        pendingFileCb = (dataUrl) => {
          if (opts && typeof opts.success === 'function') {
            opts.success({ tempFilePaths: [dataUrl] });
          }
        };
        fileInput.value = '';
        fileInput.click();
      },
      showKeyboard(opts) {
        setTimeout(() => {
          syncHtmlOverlayFromEngine();
          if (opts && typeof opts.defaultValue === 'string') {
            codeInput.value = opts.defaultValue;
          }
          try {
            codeInput.focus();
            if (codeInput.readOnly) codeInput.select();
          } catch (e) {}
          if (opts && typeof opts.success === 'function') opts.success();
        }, 0);
      },
      updateKeyboard(opts) {
        if (opts && typeof opts.value === 'string') {
          codeInput.value = opts.value;
        }
        syncHtmlOverlayFromEngine();
      },
      hideKeyboard() {
        modalBackdrop.classList.remove('open');
        listeners.kbComplete.forEach(fn => fn());
      },
      onKeyboardInput(cb) { listeners.kbInput.push(cb); },
      onKeyboardConfirm(cb) { listeners.kbConfirm.push(cb); },
      onKeyboardComplete(cb) { listeners.kbComplete.push(cb); },
      onShow(cb) { listeners.show.push(cb); },
      onHide(cb) { listeners.hide.push(cb); },
      onAudioInterruptionEnd() {},
      onWindowResize(cb) { listeners.resize.push(cb); },
      onTouchStart(cb) { listeners.touchStart.push(cb); },
      onTouchMove(cb) { listeners.touchMove.push(cb); },
      onTouchEnd(cb) { listeners.touchEnd.push(cb); },
      onTouchCancel(cb) { listeners.touchCancel.push(cb); }
    };

    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file || !pendingFileCb) return;
      const reader = new FileReader();
      reader.onload = () => {
        const cb = pendingFileCb;
        pendingFileCb = null;
        if (typeof reader.result === 'string') cb(reader.result);
      };
      reader.readAsDataURL(file);
    });

    // Wire HTML Save-Code Modal Controls
    codeInput.addEventListener('input', () => {
      listeners.kbInput.forEach(fn => fn({ value: codeInput.value }));
    });
    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        listeners.kbConfirm.forEach(fn => fn({ value: codeInput.value }));
        syncHtmlOverlayFromEngine();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        const eng = window.SandBlockGame && window.SandBlockGame.engine;
        if (eng) eng.closeCodeBoxToSaves();
        syncHtmlOverlayFromEngine();
      }
    });
    btnClose.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (eng) eng.closeCodeBoxToSaves();
      syncHtmlOverlayFromEngine();
    });
    btnDone.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (eng) eng.closeCodeBoxToSaves();
      syncHtmlOverlayFromEngine();
    });
    btnCancel.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (eng) eng.closeCodeBoxToSaves();
      syncHtmlOverlayFromEngine();
    });
    btnRefresh.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (eng) {
        eng.refreshExportCodeInBox();
        codeInput.value = eng.modal ? (eng.modal.originalCode || '') : '';
        syncHtmlOverlayFromEngine();
        try { codeInput.focus(); codeInput.select(); } catch (e) {}
      }
    });
    btnCopy.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      const txt = codeInput.value || '';
      try { codeInput.focus(); codeInput.select(); } catch (e) {}
      copyTextToClipboard(txt).then((ok) => {
        if (eng) eng.showToast(ok ? '已复制加密存档码！' : '已选中存档码，请按 Ctrl+C 复制');
      });
    });
    btnImport.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      if (!eng) return;
      if (eng.modal && eng.modal.type === 'code-box') {
        eng.modal.value = codeInput.value;
        if (eng.modal.mode === 'jump') {
          eng.confirmJumpFromBox();
          syncHtmlOverlayFromEngine();
          return;
        }
      }
      eng.confirmImportFromBox();
      syncHtmlOverlayFromEngine();
    });
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        const eng = window.SandBlockGame && window.SandBlockGame.engine;
        if (eng) eng.closeCodeBoxToSaves();
        syncHtmlOverlayFromEngine();
      }
    });

    function triggerPosterDownload() {
      if (!latestPosterDataUrl) return false;
      try {
        const a = document.createElement('a');
        a.href = latestPosterDataUrl;
        a.download = '流沙滑块消消乐_10000关通关战报.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return true;
      } catch (e) {
        return false;
      }
    }

    async function invokeH5FriendShare(lvl) {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      const cleanUrl = window.location.href.split('?')[0].split('#')[0];
      const shareTitle = '流沙滑块消消乐';
      const lvLabel = lvl && lvl.id ? `第 ${lvl.id} 关「${lvl.title}」` : '超解压的彩砂关卡';
      const shareText = `我刚在《流沙滑块消消乐》通关了${lvLabel}！10000关彩砂益智挑战，点开链接一起来玩吧：`;

      if (typeof navigator.share === 'function') {
        h5ShareInFlight = true;
        try {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            url: cleanUrl
          });
          h5ShareInFlight = false;
          if (eng) eng.showToast('感谢分享，快叫朋友一起来闯关吧！');
          return;
        } catch (err) {
          h5ShareInFlight = false;
          if (err && err.name === 'AbortError') {
            return;
          }
        }
      }

      if (/MicroMessenger/i.test(navigator.userAgent || '') && typeof window.WeixinJSBridge !== 'undefined' && typeof window.WeixinJSBridge.invoke === 'function') {
        try {
          window.WeixinJSBridge.invoke('sendAppMessage', {
            title: shareTitle,
            desc: shareText,
            link: cleanUrl
          }, () => {});
          return;
        } catch (e) {}
      }

      const ok = await copyTextToClipboard(shareText + ' ' + cleanUrl);
      if (eng) {
        eng.showToast(ok ? '已复制游戏邀请链接，快发给朋友一起玩吧！' : '可点击浏览器右上角分享给朋友一起玩！');
      }
    }

    btnWinShareFriend.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      const lvl = eng ? ((eng.modal && eng.modal.levelDef) || eng.getActiveLevelDef()) : null;
      invokeH5FriendShare(lvl);
    });

    posterClose.addEventListener('click', () => {
      posterBackdrop.classList.remove('open');
    });
    posterBackdrop.addEventListener('click', (e) => {
      if (e.target === posterBackdrop) posterBackdrop.classList.remove('open');
    });
    btnPosterDownload.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      const ok = triggerPosterDownload();
      if (eng) eng.showToast(ok ? '已保存高清通关战报截图！' : '请长按上方战报图片保存');
    });
    btnPosterShare.addEventListener('click', () => {
      const eng = window.SandBlockGame && window.SandBlockGame.engine;
      const st = latestPosterStats || { totalStars: 30000, totalMoves: 0, rankTitle: '传奇万关星圣' };
      const shareText = `我在《流沙滑块消消乐》成功通关全部 10,000 关！累计 ★${st.totalStars}，荣获「${st.rankTitle}」称号！一起来挑战吧：`;
      const shareUrl = window.location.href.split('?')[0];

      if (latestPosterCanvas && typeof latestPosterCanvas.toBlob === 'function' && navigator.share) {
        latestPosterCanvas.toBlob((blob) => {
          if (blob && typeof File === 'function') {
            const file = new File([blob], 'sand_block_10000_clear.png', { type: 'image/png' });
            if (!navigator.canShare || navigator.canShare({ files: [file] })) {
              navigator.share({
                title: '流沙滑块消消乐 · 万关通关战报',
                text: shareText,
                files: [file]
              }).then(() => {
                if (eng) eng.showToast('战报截图分享成功！');
              }).catch(() => {});
              return;
            }
          }
          navigator.share({ title: '流沙滑块消消乐 · 万关通关战报', text: shareText, url: shareUrl })
            .catch(() => {
              triggerPosterDownload();
              copyTextToClipboard(shareText + ' ' + shareUrl);
              if (eng) eng.showToast('已下载战报截图并复制分享文案！');
            });
        }, 'image/png');
        return;
      }
      triggerPosterDownload();
      copyTextToClipboard(shareText + ' ' + shareUrl).then(() => {
        if (eng) eng.showToast('已保存战报截图并复制分享链接！');
      });
    });

    // Module Registry
    const __registry = Object.create(null);
    const __cache = Object.create(null);
    function __defineMod(name, factory) {
      __registry[name] = factory;
    }
    function __useMod(name) {
      if (__cache[name]) return __cache[name].exports;
      const mod = { exports: {} };
      __cache[name] = mod;
      __registry[name](mod, mod.exports);
      return mod.exports;
    }

    window.__defineMod = __defineMod;
    window.__useMod = __useMod;

    // Boot Game on Window Load
    function startWebGame() {
      const { MiniGameEngine } = __useMod('engine');
      const { registerSandExpansionPack, CHAPTERS, CAMPAIGN_LEVELS } = __useMod('levels');
      const engine = new MiniGameEngine();
      engine.onShowFinalePoster = (canvasEl, statsObj) => {
        latestPosterCanvas = canvasEl;
        latestPosterStats = statsObj;
        try {
          latestPosterDataUrl = canvasEl.toDataURL('image/png');
          posterImg.src = latestPosterDataUrl;
          posterBackdrop.classList.add('open');
        } catch (e) {
          engine.showToast('战报生成完成，请直接截屏保存');
        }
      };

      // Reduce excessive WeChat capsule top padding on Web so the game cabinet fills the viewport nicely
      const origSetupViewport = engine.setupViewport.bind(engine);
      engine.setupViewport = function() {
        origSetupViewport();
        this.topSafe = 12;
        const headerH = 92;
        const footerH = 64;
        const availW = Math.max(268, this.W - 24);
        const availH = Math.max(340, this.H - this.topSafe - this.botSafe - headerH - footerH - 12);
        const aspect = 0.618;
        let cabW = availW;
        let cabH = cabW / aspect;
        if (cabH > availH) {
          cabH = availH;
          cabW = cabH * aspect;
        }
        cabW = Math.floor(cabW);
        cabH = Math.floor(cabH);
        const cabX = Math.floor((this.W - cabW) * 0.5);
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
          cellW: innerW / 7,
          cellH: gridH / 6
        };
      };
      engine.setupViewport();

      engine.onRequestFriendShare = (lvl) => {
        invokeH5FriendShare(lvl);
      };

      listeners.show.push((res) => engine.onShow(res));
      listeners.hide.push(() => engine.onHide());
      listeners.resize.push(() => engine.setupViewport());
      listeners.touchStart.push((e) => engine.onTouchStart(e));
      listeners.touchMove.push((e) => engine.onTouchMove(e));
      listeners.touchEnd.push((e) => engine.onTouchEnd(e));
      listeners.touchCancel.push((e) => engine.onTouchEnd(e));

      // Coordinate helper mapping client coords -> stage canvas coords
      function toLocalTouchEvent(clientX, clientY) {
        const rect = mainCanvas.getBoundingClientRect();
        const pt = {
          clientX: clientX - rect.left,
          clientY: clientY - rect.top,
          pageX: clientX - rect.left,
          pageY: clientY - rect.top
        };
        return { touches: [pt], changedTouches: [pt] };
      }

      // Touch Events (Mobile Phones & Tablets)
      mainCanvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.touches[0] || e.changedTouches[0];
        if (!t) return;
        const ev = toLocalTouchEvent(t.clientX, t.clientY);
        listeners.touchStart.forEach(fn => fn(ev));
        syncHtmlOverlayFromEngine();
      }, { passive: false });

      mainCanvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const t = e.touches[0] || e.changedTouches[0];
        if (!t) return;
        const ev = toLocalTouchEvent(t.clientX, t.clientY);
        listeners.touchMove.forEach(fn => fn(ev));
      }, { passive: false });

      const handleTouchEnd = (e) => {
        e.preventDefault();
        const t = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]);
        if (!t) return;
        const ev = toLocalTouchEvent(t.clientX, t.clientY);
        listeners.touchEnd.forEach(fn => fn(ev));
        syncHtmlOverlayFromEngine();
      };
      mainCanvas.addEventListener('touchend', handleTouchEnd, { passive: false });
      mainCanvas.addEventListener('touchcancel', handleTouchEnd, { passive: false });

      // Mouse Events (Desktop Browser & Trackpad)
      let mouseDown = false;
      mainCanvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        mouseDown = true;
        const ev = toLocalTouchEvent(e.clientX, e.clientY);
        listeners.touchStart.forEach(fn => fn(ev));
        syncHtmlOverlayFromEngine();
      });
      window.addEventListener('mousemove', (e) => {
        if (!mouseDown) return;
        const ev = toLocalTouchEvent(e.clientX, e.clientY);
        listeners.touchMove.forEach(fn => fn(ev));
      });
      window.addEventListener('mouseup', (e) => {
        if (!mouseDown) return;
        mouseDown = false;
        const ev = toLocalTouchEvent(e.clientX, e.clientY);
        listeners.touchEnd.forEach(fn => fn(ev));
        syncHtmlOverlayFromEngine();
      });

      // Desktop Mouse Wheel scrolling for 100-level Saga Map & Chapter Dropdown
      mainCanvas.addEventListener('wheel', (e) => {
        if (engine.screen === 'map' && !engine.modal) {
          e.preventDefault();
          if (engine.chapterDropdownOpen) {
            engine.ddScrollY = Math.max(0, Math.min(engine.ddMaxScrollY || 0, (engine.ddScrollY || 0) + e.deltaY * 0.55));
          } else {
            engine.mapScrollY = Math.max(0, Math.min(engine.mapMaxScrollY || 0, (engine.mapScrollY || 0) + e.deltaY * 0.65));
          }
        }
      }, { passive: false });

      window.addEventListener('resize', () => {
        listeners.resize.forEach(fn => fn());
      });
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(() => {
          listeners.resize.forEach(fn => fn());
        }).observe(stageWrap);
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (!h5ShareInFlight) listeners.hide.forEach(fn => fn());
        } else if (!h5ShareInFlight) {
          listeners.show.forEach(fn => fn({}));
          syncHtmlOverlayFromEngine();
        } else {
          if (engine.screen !== 'splash') engine.sfx.resumeBgm();
          if (engine.screen === 'game' && !engine.modal) engine.state.paused = false;
        }
      });

      let rafId = 0;
      function frame() {
        engine.tick();
        syncWinShareOverlayButton(engine);
        rafId = window.requestAnimationFrame(frame);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(frame);

      window.SandBlockGame = {
        engine,
        registerSandExpansionPack,
        CHAPTERS,
        CAMPAIGN_LEVELS
      };
    }

    window.__bootSandBlockGame = startWebGame;
  })();
