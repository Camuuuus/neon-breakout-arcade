// NEON BREAKOUT — level loading and brick damage.
// A brick: { col, row, x, y, w, h, hp, maxHp, kind } where kind is
// 'brick' (breakable), 'steel' or 'bomb' (explosive).

function brickRect(col, row) {
  return {
    x: CFG.brickX0 + col * (CFG.brickW + CFG.brickGapX),
    y: CFG.brickY0 + row * (CFG.brickH + CFG.brickGapY),
    w: CFG.brickW,
    h: CFG.brickH,
  };
}

function buildLevel(n) {
  const map = LEVELS[(n - 1) % LEVELS.length];
  bricks = [];
  map.rows.forEach((line, row) => {
    for (let col = 0; col < CFG.cols; col++) {
      const ch = line[col] || '.';
      if (ch === '.' || ch === ' ') continue;
      const r = brickRect(col, row);
      if (ch === 'S') {
        bricks.push({ ...r, col, row, hp: Infinity, maxHp: Infinity, kind: 'steel' });
      } else if (ch === 'E') {
        bricks.push({ ...r, col, row, hp: 1, maxHp: 1, kind: 'bomb' });
      } else {
        const hp = Number(ch);
        if (hp >= 1 && hp <= 3) bricks.push({ ...r, col, row, hp, maxHp: hp, kind: 'brick' });
      }
    }
  });
}

function breakableLeft() {
  let n = 0;
  for (const b of bricks) if (b.kind !== 'steel') n++;
  return n;
}

function brickCenter(b) {
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

function maybeDrop(b) {
  if (b.kind === 'steel') return;
  if (Math.random() >= CFG.dropChance) return;
  const keys = Object.keys(POWERS);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const c = brickCenter(b);
  drops.push({ x: c.x, y: c.y, vy: CFG.dropSpeed, key, w: 32, h: 17 });
}

// Damage one brick by one hit. Returns 'broken' | 'damaged' | 'steel'.
function damageBrick(b, byBlast) {
  if (b.kind === 'steel') {
    spawnSparks(b.x + b.w / 2, b.y + b.h / 2, '#c7d3e8', 5, 160);
    sfx('steel');
    buzz(8);
    return 'steel';
  }
  b.hp -= 1;
  if (b.hp > 0) {
    spawnSparks(b.x + b.w / 2, b.y + b.h / 2, BRICK_FILL[b.hp] || '#ffffff', 6, 200);
    sfx('brick');
    buzz(8);
    return 'damaged';
  }
  return breakBrick(b, byBlast);
}

function breakBrick(b, byBlast) {
  const i = bricks.indexOf(b);
  if (i !== -1) bricks.splice(i, 1);
  const c = brickCenter(b);
  spawnSparks(c.x, c.y, BRICK_FILL[b.maxHp] || '#ffffff', 14, 300);
  addShake(b.kind === 'bomb' ? 7 : 3);
  if (b.kind === 'bomb') {
    spawnRing(c.x, c.y, '#ff4d6d');
    sfx('explode');
    buzz([25, 30, 25]);
    if (!byBlast) igniteAround(b);
  } else {
    sfx('break');
    buzz(20);
  }
  awardBrick(b);
  maybeDrop(b);
  return 'broken';
}

// An explosive brick sets off every breakable neighbour, which can chain.
function igniteAround(origin) {
  const near = bricks.filter(
    (b) =>
      b !== origin &&
      Math.abs(b.col - origin.col) <= 1 &&
      Math.abs(b.row - origin.row) <= 1,
  );
  for (const b of near) {
    if (b.kind === 'steel') continue;
    // Chain with a tiny stagger so the blast reads as a wave, not one pop.
    setTimeout(() => {
      if (!bricks.includes(b)) return;
      b.hp = 0;
      breakBrick(b, true);
    }, 60);
  }
}
