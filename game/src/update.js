// NEON BREAKOUT — per-frame simulation: paddle, balls, bricks, drops,
// laser bolts, timers and the level-clear / life-lost transitions.

function step(dt) {
  stepPaddle(dt);
  stepBalls(dt);
  stepDrops(dt);
  stepBolts(dt);
  stepTimers(dt);
  stepEffects(dt);
  if (state === 'clear') {
    clearTimer -= dt * 1000;
    if (clearTimer <= 0) nextLevel();
  }
}

function stepPaddle(dt) {
  if (paddle.keys !== 0) {
    paddle.x += paddle.keys * CFG.paddleSpeed * dt;
    paddle.targetX = null;
  } else if (paddle.targetX !== null && paddle.targetX !== undefined) {
    const diff = paddle.targetX - paddle.x;
    const maxStep = CFG.paddleSpeed * 1.6 * dt;
    paddle.x += Math.max(-maxStep, Math.min(maxStep, diff));
  }
  paddle.x = Math.max(0, Math.min(CFG.width - paddle.w, paddle.x));
  for (const b of balls) {
    if (b.stuck) {
      b.x = paddle.x + paddle.w / 2;
      b.y = CFG.paddleY - CFG.ballR - 1;
    }
  }
}

function stepBalls(dt) {
  for (const b of balls) {
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 9) b.trail.shift();
    if (b.stuck) continue;
    const sp = Math.hypot(b.vx, b.vy);
    const want = ballSpeed();
    if (sp > 0.01) {
      b.vx = (b.vx / sp) * want;
      b.vy = (b.vy / sp) * want;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x - CFG.ballR < 0) {
      b.x = CFG.ballR;
      b.vx = Math.abs(b.vx);
      sfx('wall');
      buzz(6);
    } else if (b.x + CFG.ballR > CFG.width) {
      b.x = CFG.width - CFG.ballR;
      b.vx = -Math.abs(b.vx);
      sfx('wall');
      buzz(6);
    }
    if (b.y - CFG.ballR < 0) {
      b.y = CFG.ballR;
      b.vy = Math.abs(b.vy);
      sfx('wall');
      buzz(6);
    }
    hitPaddle(b);
    hitBricks(b);
    if (b.y - CFG.ballR > CFG.height) dropBall(b);
    else if (shieldOn && b.vy > 0 && b.y + CFG.ballR >= CFG.height - 6) {
      // The shield line sits just above the floor: catch the ball here,
      // before it can fall out of the cabinet.
      shieldOn = false;
      b.y = CFG.height - 6 - CFG.ballR;
      b.vy = -Math.abs(b.vy);
      spawnRing(b.x, CFG.height - 8, '#b78cff');
      addFloater(b.x, CFG.height - 30, '护盾救球！', '#b78cff');
      sfx('catch');
      buzz(30);
      syncHud();
    }
  }
  balls = balls.filter((b) => b.alive !== false);
  if (state === 'playing' && balls.length === 0) loseLife();
}

function hitPaddle(b) {
  if (b.vy <= 0) return;
  if (b.y + CFG.ballR < CFG.paddleY || b.y - CFG.ballR > CFG.paddleY + CFG.paddleH) return;
  if (b.x < paddle.x - CFG.ballR || b.x > paddle.x + paddle.w + CFG.ballR) return;
  const off = Math.max(-1, Math.min(1, (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2)));
  const sp = Math.hypot(b.vx, b.vy);
  const ang = off * 1.05; // up to ~60 degrees off vertical
  b.vx = Math.sin(ang) * sp;
  b.vy = -Math.abs(Math.cos(ang) * sp);
  b.y = CFG.paddleY - CFG.ballR - 0.5;
  combo = 0;
  mult = 1;
  spawnSparks(b.x, CFG.paddleY, '#37e0ff', 4, 180);
  sfx('paddle');
  buzz(12);
}

function hitBricks(b) {
  for (const br of [...bricks]) {
    if (b.x + CFG.ballR < br.x || b.x - CFG.ballR > br.x + br.w) continue;
    if (b.y + CFG.ballR < br.y || b.y - CFG.ballR > br.y + br.h) continue;
    // Bounce off the shallowest side, using the previous position.
    const prevX = b.x - b.vx * 0.016;
    const prevY = b.y - b.vy * 0.016;
    const fromTop = prevY + CFG.ballR <= br.y;
    const fromBottom = prevY - CFG.ballR >= br.y + br.h;
    const fromLeft = prevX + CFG.ballR <= br.x;
    const fromRight = prevX - CFG.ballR >= br.x + br.w;
    if (fromTop || fromBottom) b.vy = -b.vy;
    else if (fromLeft || fromRight) b.vx = -b.vx;
    else b.vy = -b.vy;
    if (fromTop) b.y = br.y - CFG.ballR - 0.5;
    if (fromBottom) b.y = br.y + br.h + CFG.ballR + 0.5;
    damageBrick(br, false);
    if (state === 'playing' && breakableLeft() === 0) levelCleared();
    return; // one brick per ball per frame
  }
}

function dropBall(b) {
  // The shield is checked in stepBalls before the ball can fall out; by the
  // time a ball reaches here it is gone for good.
  b.alive = false;
}

function stepDrops(dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.y += d.vy * dt;
    const caught =
      d.y + d.h / 2 >= CFG.paddleY &&
      d.y - d.h / 2 <= CFG.paddleY + CFG.paddleH &&
      d.x >= paddle.x - d.w / 2 &&
      d.x <= paddle.x + paddle.w + d.w / 2;
    if (caught) {
      drops.splice(i, 1);
      applyPower(d.key);
      spawnSparks(d.x, CFG.paddleY, POWERS[d.key].color, 10, 220);
      sfx('drop');
      buzz(18);
      continue;
    }
    if (d.y - d.h / 2 > CFG.height) drops.splice(i, 1);
  }
}

function stepBolts(dt) {
  if (timers.L > 0) {
    laserTimer -= dt * 1000;
    if (laserTimer <= 0) {
      laserTimer = CFG.laserIntervalMs;
      bolts.push({ x: paddle.x + paddle.w / 2, y: CFG.paddleY - 6, vy: -CFG.boltSpeed });
      sfx('laser');
    }
  }
  for (let i = bolts.length - 1; i >= 0; i--) {
    const bo = bolts[i];
    bo.y += bo.vy * dt;
    let spent = false;
    for (const br of [...bricks]) {
      if (bo.x < br.x || bo.x > br.x + br.w) continue;
      if (bo.y < br.y || bo.y > br.y + br.h) continue;
      spent = true;
      if (br.kind === 'steel') {
        spawnSparks(bo.x, br.y + br.h, '#c7d3e8', 4, 140);
        sfx('steel');
      } else {
        damageBrick(br, false);
        if (state === 'playing' && breakableLeft() === 0) levelCleared();
      }
      break;
    }
    if (spent || bo.y < 0) bolts.splice(i, 1);
  }
}

function stepTimers(dt) {
  let changed = false;
  for (const k of ['W', 'L', 'S']) {
    if (timers[k] > 0) {
      timers[k] = Math.max(0, timers[k] - dt);
      changed = true;
      if (timers[k] === 0) {
        if (k === 'W') paddle.w = CFG.paddleW;
        announce(POWERS[k].label + '效果结束');
      }
    }
  }
  if (changed) drawTimers();
}
