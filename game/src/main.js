// NEON BREAKOUT — boot and the animation loop.

function loop(t) {
  requestAnimationFrame(loop);
  const now = t || 0;
  const dt = Math.min(1 / 30, Math.max(0, (now - (loop.last || now)) / 1000));
  loop.last = now;
  if (state === 'playing' || state === 'clear') {
    nowMs += dt * 1000;
    step(dt);
  } else if (state === 'title' || state === 'over') {
    stepEffects(dt);
  }
  draw();
  if (state === 'title') drawTitleIdle(dt);
}

function drawTitleIdle(dt) {
  // A slow ambient shimmer behind the title card: drifting sparks only.
  if (Math.random() < dt * 6) {
    parts.push({
      x: Math.random() * CFG.width,
      y: CFG.height + 6,
      vx: (Math.random() - 0.5) * 30,
      vy: -40 - Math.random() * 60,
      life: 1.6,
      max: 1.6,
      size: 1.5 + Math.random() * 2,
      color: Math.random() < 0.5 ? '#37e0ff' : '#ff5ce1',
      ring: false,
    });
  }
}

function boot() {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  canvas.width = CFG.width;
  canvas.height = CFG.height;
  bindInput();
  wireUI();
  requestAnimationFrame(loop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
