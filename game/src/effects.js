// NEON BREAKOUT — particles, screen shake, ball trails, floating score text.

function spawnSparks(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (speed || 260) * (0.35 + Math.random() * 0.65);
    parts.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 60,
      life: 0.45 + Math.random() * 0.35,
      max: 0.8,
      size: 2 + Math.random() * 3,
      color,
      ring: false,
    });
  }
}

function spawnRing(x, y, color) {
  parts.push({ x, y, vx: 0, vy: 0, life: 0.5, max: 0.5, size: 6, color, ring: true });
}

function addFloater(x, y, text, color) {
  floaters.push({ x, y, text, color: color || '#ffffff', life: 0.9, max: 0.9 });
}

function addShake(amount) {
  shake = Math.min(14, shake + amount);
}

// Haptic feedback on devices that have it; silent everywhere else.
function buzz(pattern) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
  } catch {
    // Vibration is a bonus; a device without it plays on unaffected.
  }
}

function stepEffects(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!p.ring) p.vy += 420 * dt;
    if (p.ring) p.size += 260 * dt;
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.life -= dt;
    f.y -= 42 * dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
  shake *= CFG.shakeDecay;
  if (shake < 0.15) shake = 0;
}

function drawEffects(ctx) {
  for (const p of parts) {
    const a = Math.max(0, p.life / p.max);
    ctx.globalAlpha = a;
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px "Segoe UI", system-ui, sans-serif';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
