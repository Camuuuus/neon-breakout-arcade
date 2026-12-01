// NEON BREAKOUT — canvas painting and the HUD timer bars.
// The cabinet is 900 x 620; the canvas element keeps those exact pixels and
// CSS scales it, so mouse math in input.js always divides by CFG.width.

let canvas;
let ctx;

function drawBackground() {
  ctx.fillStyle = '#0a0e1a';
  ctx.fillRect(0, 0, CFG.width, CFG.height);
  ctx.strokeStyle = 'rgba(56, 224, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= CFG.width; x += 45) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CFG.height);
    ctx.stroke();
  }
  for (let y = 0; y <= CFG.height; y += 45) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CFG.width, y);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(450, 240, 60, 450, 300, 560);
  glow.addColorStop(0, 'rgba(120, 80, 255, 0.10)');
  glow.addColorStop(1, 'rgba(120, 80, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CFG.width, CFG.height);
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBricks() {
  for (const b of bricks) {
    const fill = b.kind === 'steel' ? BRICK_FILL.S : b.kind === 'bomb' ? BRICK_FILL.E : BRICK_FILL[b.hp];
    ctx.save();
    ctx.shadowColor = fill;
    ctx.shadowBlur = 12;
    ctx.fillStyle = fill;
    roundRect(b.x, b.y, b.w, b.h, 5);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    roundRect(b.x + 3, b.y + 3, b.w - 6, 8, 4);
    ctx.fill();
    if (b.kind === 'bomb') {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✹', b.x + b.w / 2, b.y + b.h / 2 + 1);
    } else if (b.kind === 'steel') {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▣', b.x + b.w / 2, b.y + b.h / 2 + 1);
    } else if (b.maxHp > 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(b.hp), b.x + b.w / 2, b.y + b.h / 2 + 1);
    }
    ctx.restore();
  }
}

function drawPaddle() {
  const grad = ctx.createLinearGradient(paddle.x, 0, paddle.x + paddle.w, 0);
  grad.addColorStop(0, '#19c8f5');
  grad.addColorStop(0.5, '#7df3ff');
  grad.addColorStop(1, '#ff5ce1');
  ctx.save();
  ctx.shadowColor = '#37e0ff';
  ctx.shadowBlur = 16;
  ctx.fillStyle = grad;
  roundRect(paddle.x, CFG.paddleY, paddle.w, CFG.paddleH, 7);
  ctx.fill();
  ctx.restore();
  if (timers.L > 0) {
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(paddle.x + 8, CFG.paddleY - 8, 5, 8);
    ctx.fillRect(paddle.x + paddle.w - 13, CFG.paddleY - 8, 5, 8);
  }
}

function drawBalls() {
  for (const b of balls) {
    for (let i = 0; i < b.trail.length; i++) {
      const t = b.trail[i];
      ctx.globalAlpha = (i / b.trail.length) * 0.28;
      ctx.fillStyle = '#aef4ff';
      ctx.beginPath();
      ctx.arc(t.x, t.y, CFG.ballR * (0.4 + (i / b.trail.length) * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.shadowColor = '#e8fbff';
    ctx.shadowBlur = 18;
    const g = ctx.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, CFG.ballR + 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.6, '#aef4ff');
    g.addColorStop(1, '#37e0ff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, CFG.ballR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawDrops() {
  for (const d of drops) {
    const def = POWERS[d.key];
    ctx.save();
    ctx.shadowColor = def.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(10, 14, 26, 0.92)';
    roundRect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h, 8);
    ctx.fill();
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = def.color;
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.key, d.x, d.y + 1);
    ctx.restore();
  }
}

function drawBolts() {
  ctx.save();
  ctx.shadowColor = '#ffe14d';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#ffe14d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const bo of bolts) {
    ctx.beginPath();
    ctx.moveTo(bo.x, bo.y + 12);
    ctx.lineTo(bo.x, bo.y - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawShield() {
  if (!shieldOn) return;
  ctx.save();
  ctx.shadowColor = '#b78cff';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#b78cff';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(0, CFG.height - 6);
  ctx.lineTo(CFG.width, CFG.height - 6);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  drawBackground();
  drawBricks();
  drawDrops();
  drawBolts();
  drawShield();
  drawPaddle();
  drawBalls();
  drawEffects(ctx);
  ctx.restore();
}

// The strip above the cabinet that counts down live power-ups.
function drawTimers() {
  const bar = document.getElementById('timers');
  if (!bar) return;
  const active = ['W', 'L', 'S'].filter((k) => timers[k] > 0);
  if (active.length === 0) {
    bar.innerHTML = '<span class="timer-idle">暂无生效道具</span>';
    return;
  }
  bar.innerHTML = active.map((k) => {
    const def = POWERS[k];
    const left = timers[k];
    const total = def.secs;
    const pct = Math.max(0, Math.min(100, (left / total) * 100));
    const hot = left <= 3 ? ' hot' : '';
    return `<span class="timer-chip${hot}"><i style="background:${def.color}"></i>${def.label} ${left.toFixed(1)}s<em><b style="width:${pct}%;background:${def.color}"></b></em></span>`;
  }).join('');
}
