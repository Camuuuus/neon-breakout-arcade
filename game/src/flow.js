// NEON BREAKOUT — game flow: title, start, pause, level clear, game over,
// revive, restart, and the shop overlay (which pauses the run while open).

function showOverlay(id) {
  for (const el of document.querySelectorAll('.overlay')) el.classList.remove('show');
  if (id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('show');
  }
}

function hideOverlays() {
  for (const el of document.querySelectorAll('.overlay')) el.classList.remove('show');
}

function announce(msg) {
  const el = document.getElementById('statusLine');
  if (el) el.textContent = msg;
}

function syncHud() {
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('scoreVal', String(score));
  set('bestVal', String(best));
  set('livesVal', '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, CFG.startLives - lives)));
  set('levelVal', '第 ' + level + ' 关 · ' + LEVELS[(level - 1) % LEVELS.length].name);
  set('comboVal', mult > 1 ? '连击 ×' + mult : '');
  set('creditsVal', String(credits));
  set('runCreditsVal', String(runCredits));
  const shopCredits = document.getElementById('shopCredits');
  if (shopCredits) shopCredits.textContent = '积分 ' + credits + '（本局 ' + runCredits + '）';
  const rev = document.getElementById('btnRevive');
  if (rev) {
    const ok = canRevive();
    rev.disabled = !ok;
    rev.textContent = ok ? '复活（3 积分）' : '复活（3 积分）· 不可使用';
    const note = document.getElementById('reviveNote');
    if (note) note.textContent = reviveWhy();
  }
}

function syncSoundButton() {
  const b = document.getElementById('btnSound');
  if (b) b.textContent = muted ? '🔇 静音' : '🔊 音效';
}

function startGame() {
  ensureAudio();
  resetRun();
  hideOverlays();
  state = 'playing';
  announce('第 1 关开始，按空格发球');
  syncHud();
  renderInventory();
  drawTimers();
  sfx('click');
}

function restartRun() {
  startGame();
}

function pauseGame() {
  if (state !== 'playing') return;
  state = 'paused';
  showOverlay('ovPause');
  announce('已暂停');
  syncHud();
}

function resumeGame() {
  if (state !== 'paused') return;
  hideOverlays();
  state = 'playing';
  announce('继续游戏');
}

function levelCleared() {
  if (state !== 'playing') return;
  const bonus = levelClearBonus();
  score += bonus;
  clearBonus = bonus;
  const earned = grantLevelCredits();
  state = 'clear';
  clearTimer = CFG.clearDelayMs;
  const el = document.getElementById('clearBonus');
  if (el) el.textContent = `过关奖励 +${bonus} 分 · 积分 +${earned}`;
  showOverlay('ovClear');
  sfx('clear');
  buzz([40, 40, 40]);
  announce(`第 ${level} 关通过，奖励 ${bonus} 分，积分 +${earned}`);
  syncHud();
}

function nextLevel() {
  level += 1;
  combo = 0;
  mult = 1;
  drops = [];
  bolts = [];
  timers = { W: 0, L: 0, S: 0 };
  shieldOn = false;
  paddle.w = CFG.paddleW;
  balls = [freshBall()];
  buildLevel(level);
  hideOverlays();
  state = 'playing';
  announce(`第 ${level} 关：` + LEVELS[(level - 1) % LEVELS.length].name);
  syncHud();
  drawTimers();
}

function loseLife() {
  lives -= 1;
  combo = 0;
  mult = 1;
  timers = { W: 0, L: 0, S: 0 };
  shieldOn = false;
  paddle.w = CFG.paddleW;
  sfx('life');
  buzz(80);
  addShake(6);
  syncHud();
  drawTimers();
  if (lives <= 0) {
    gameOver();
    return;
  }
  balls = [freshBall()];
  announce(`还剩 ${lives} 条命，按空格发球`);
}

function gameOver() {
  state = 'over';
  if (score > best) best = score;
  writeSave();
  const finalScore = document.getElementById('finalScore');
  if (finalScore) finalScore.textContent = String(score);
  const finalLevel = document.getElementById('finalLevel');
  if (finalLevel) finalLevel.textContent = '到达第 ' + level + ' 关 · 最佳 ' + best;
  showOverlay('ovOver');
  sfx('over');
  buzz(90);
  announce('游戏结束，最终分数 ' + score);
  syncHud();
}

function openShop() {
  if (state !== 'playing' && state !== 'paused') return;
  shopReturn = state;
  state = 'paused';
  buildShopList();
  showOverlay('ovShop');
  announce('商店已打开，游戏暂停');
}

function closeShop() {
  hideOverlays();
  if (shopReturn === 'playing') {
    state = 'playing';
  } else {
    state = 'paused';
    showOverlay('ovPause');
  }
  announce('商店已关闭');
}

function buildShopList() {
  const list = document.getElementById('shopList');
  if (!list) return;
  list.innerHTML = SHOP.map((item) => {
    const def = POWERS[item.key];
    return `<div class="shop-row">
      <span class="shop-key" style="border-color:${def.color};color:${def.color}">${def.key}</span>
      <span class="shop-name">${def.label}</span>
      <span class="shop-blurb">${def.blurb}</span>
      <span class="shop-stock">已有 ${inv[item.key] || 0}</span>
      <button type="button" data-buy="${item.key}" ${credits < item.price ? 'disabled' : ''}>${item.price} 积分兑换</button>
    </div>`;
  }).join('');
  list.querySelectorAll('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (buyShopItem(btn.getAttribute('data-buy'))) buildShopList();
    });
  });
}
