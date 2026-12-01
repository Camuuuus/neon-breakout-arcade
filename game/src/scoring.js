// NEON BREAKOUT — score, combo, credits, shop purchases and revive.
// Credits are the points banked across runs (localStorage). runCredits is the
// slice of them earned in this run; only runCredits may pay for a revive, so
// a death on level 1 — worth 2 run credits — can never afford the 3-credit
// revive, while older banked points stay spendable in the shop.

function brickPoints() {
  return 50 * mult;
}

function awardBrick(b) {
  const pts = brickPoints();
  score += pts;
  combo += 1;
  mult = Math.min(5, 1 + Math.floor(combo / 3));
  const c = brickCenter(b);
  addFloater(c.x, c.y - 8, '+' + pts, mult >= 3 ? '#ffe14d' : '#ffffff');
  if (score > best) best = score;
  syncHud();
}

function grantLevelCredits() {
  const earned = level + 1;
  credits += earned;
  runCredits += earned;
  clearEarned = earned;
  writeSave();
  return earned;
}

function levelClearBonus() {
  return 500 + 100 * level + 25 * lives;
}

// Spend from the bank. Old (pre-run) points are spent first so that a shop
// purchase never quietly eats the run points a revive needs.
function spendFromBank(amount) {
  if (credits < amount) return false;
  const oldPool = credits - runCredits;
  const fromOld = Math.min(oldPool, amount);
  const fromRun = amount - fromOld;
  credits -= amount;
  runCredits -= fromRun;
  writeSave();
  syncHud();
  return true;
}

function buyShopItem(key) {
  const item = SHOP.find((s) => s.key === key);
  if (!item) return false;
  if (!spendFromBank(item.price)) return false;
  inv[key] = (inv[key] || 0) + 1;
  sfx('buy');
  renderInventory();
  syncHud();
  return true;
}

function canRevive() {
  return state === 'over' && revivesUsed < 1 && runCredits >= REVIVE_COST;
}

function reviveWhy() {
  if (revivesUsed >= 1) return '本局已经复活过一次';
  if (runCredits < REVIVE_COST) return `需要 3 本局积分（当前 ${runCredits}，第一关过关只给 2 分）`;
  return `花费 ${REVIVE_COST} 本局积分原地复活（当前 ${runCredits}）`;
}

function doRevive() {
  if (!canRevive()) return false;
  runCredits -= REVIVE_COST;
  credits -= REVIVE_COST;
  revivesUsed += 1;
  writeSave();
  lives = CFG.startLives;
  balls = [freshBall()];
  drops = [];
  bolts = [];
  hideOverlays();
  state = 'playing';
  sfx('revive');
  buzz([40, 40, 40]);
  announce('已复活，继续第 ' + level + ' 关');
  syncHud();
  renderInventory();
  return true;
}

// Use one stocked item from the inventory bar (keys 1-5). A use that would do
// nothing — shield already up, widen already on — is refused for free.
function useInventory(key) {
  if (state !== 'playing' && state !== 'paused') return false;
  if (!inv[key] || inv[key] <= 0) return false;
  if (key === 'H' && shieldOn) return false;
  if (key === 'W' && timers.W > 0) return false;
  if (key === 'S' && timers.S > 0) return false;
  if (key === 'L' && timers.L > 0) return false;
  inv[key] -= 1;
  applyPower(key);
  sfx('catch');
  renderInventory();
  return true;
}

function applyPower(key) {
  const def = POWERS[key];
  if (!def) return;
  if (key === 'W') {
    timers.W = def.secs;
    paddle.w = CFG.paddleW * 1.5;
  } else if (key === 'L') {
    timers.L = def.secs;
    laserTimer = 0;
  } else if (key === 'S') {
    timers.S = def.secs;
  } else if (key === 'M') {
    const src = balls.find((b) => !b.stuck) || balls[0];
    if (src) {
      for (const ang of [-0.55, 0.55]) {
        const sp = ballSpeed();
        balls.push({
          x: src.x,
          y: src.y,
          vx: Math.sin(ang) * sp,
          vy: -Math.cos(ang) * sp,
          stuck: false,
          trail: [],
        });
      }
    }
  } else if (key === 'P') {
    lives = Math.min(CFG.maxLives, lives + 1);
  } else if (key === 'H') {
    shieldOn = true;
  }
  announce(def.label + '：' + def.blurb);
  syncHud();
}

function ballSpeed() {
  let sp = Math.min(CFG.ballMaxSpeed, CFG.ballBaseSpeed + (level - 1) * CFG.ballSpeedPerLevel);
  if (timers.S > 0) sp *= 0.65;
  return sp;
}
