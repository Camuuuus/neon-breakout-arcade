// NEON BREAKOUT — DOM wiring: buttons, overlays, inventory bar, shop list.
// Called once at boot; every control funnels into the flow functions.

function renderInventory() {
  const bar = document.getElementById('inventory');
  if (!bar) return;
  bar.innerHTML = SHOP.map((item, i) => {
    const def = POWERS[item.key];
    const count = inv[item.key] || 0;
    return `<button type="button" class="inv-slot" data-use="${item.key}" ${count === 0 ? 'disabled' : ''} title="${def.label}：${def.blurb}（按 ${i + 1} 使用）">
      <span class="inv-key" style="border-color:${def.color};color:${def.color}">${def.key}</span>
      <span class="inv-name">${def.label}</span>
      <span class="inv-count">× ${count}</span>
      <span class="inv-hint">${i + 1} 键</span>
    </button>`;
  }).join('') + `<button type="button" class="inv-shop" id="btnShop2">🛒 商店</button>`;
  bar.querySelectorAll('[data-use]').forEach((btn) => {
    btn.addEventListener('click', () => useInventory(btn.getAttribute('data-use')));
  });
  const shopBtn = document.getElementById('btnShop2');
  if (shopBtn) shopBtn.addEventListener('click', () => { sfx('click'); openShop(); });
}

function wireUI() {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };
  on('btnStart', () => startGame());
  on('btnAgain', () => restartRun());
  on('btnResume', () => resumeGame());
  on('btnRestart', () => restartRun());
  on('btnPause', () => {
    if (state === 'playing') pauseGame();
    else if (state === 'paused') resumeGame();
  });
  on('btnSound', () => {
    ensureAudio();
    toggleMute();
    syncSoundButton();
  });
  on('btnShop', () => { sfx('click'); openShop(); });
  on('btnShop3', () => { sfx('click'); openShop(); });
  on('btnShopClose', () => closeShop());
  on('btnRevive', () => doRevive());
  on('btnTitle', () => {
    state = 'title';
    resetRun();
    hideOverlays();
    showOverlay('ovStart');
    syncHud();
    renderInventory();
    drawTimers();
  });
  on('btnClearShop', () => {
    // The clear screen offers a quick shop stop before the next level.
    hideOverlays();
    openShop();
  });
  // Keep the cabinet's best score and banked credits visible on the title card.
  const saved = readSave();
  best = saved.best;
  credits = saved.credits;
  muted = saved.muted;
  buildLevel(level);
  syncHud();
  syncSoundButton();
  renderInventory();
  drawTimers();
  showOverlay('ovStart');
}
