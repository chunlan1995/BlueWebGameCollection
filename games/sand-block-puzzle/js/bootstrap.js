(function() {
  if (document.readyState === 'complete') {
    window.__bootSandBlockGame();
  } else {
    window.addEventListener('load', window.__bootSandBlockGame, { once: true });
  }
})();
