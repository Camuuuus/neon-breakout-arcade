// NEON BREAKOUT — keyboard, mouse and touch input.
// The paddle follows the pointer; the arrow keys (or A/D) drive it directly.
// Space launches a glued ball and, while the laser is live, the laser fires
// on its own timer. P pauses, M toggles sound, 1-5 use stocked items.

let keyLeft = false;
let keyRight = false;

function canvasPoint(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * CFG.width,
    y: ((clientY - r.top) / r.height) * CFG.height,
  };
}

function steerTo(clientX) {
  const p = canvasPoint(clientX, 0);
  paddle.targetX = Math.max(0, Math.min(CFG.width - paddle.w, p.x - paddle.w / 2));
}

function launchBall() {
  const stuck = balls.find((b) => b.stuck);
  if (!stuck || (state !== 'playing' && state !== 'clear')) return;
  const sp = ballSpeed();
  const tilt = (Math.random() - 0.5) * 0.5;
  stuck.vx = Math.sin(tilt) * sp;
  stuck.vy = -Math.cos(tilt) * sp;
  stuck.stuck = false;
  sfx('click');
}

function bindInput() {
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keyLeft = true;
      paddle.keys = -1;
      if (state === 'playing') e.preventDefault();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keyRight = true;
      paddle.keys = 1;
      if (state === 'playing') e.preventDefault();
    } else if (e.code === 'Space') {
      if (state === 'playing' || state === 'clear') {
        launchBall();
        e.preventDefault();
      } else if (state === 'title') {
        startGame();
        e.preventDefault();
      } else if (state === 'over') {
        restartRun();
        e.preventDefault();
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'playing') pauseGame();
      else if (state === 'paused') resumeGame();
    } else if (e.code === 'KeyM') {
      toggleMute();
      syncSoundButton();
    } else if (e.code >= 'Digit1' && e.code <= 'Digit5') {
      const item = SHOP[Number(e.code.slice(5)) - 1];
      if (item) useInventory(item.key);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keyLeft = false;
      paddle.keys = keyRight ? 1 : 0;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keyRight = false;
      paddle.keys = keyLeft ? -1 : 0;
    }
  });
  canvas.addEventListener('mousemove', (e) => {
    if (state === 'playing' || state === 'clear') steerTo(e.clientX);
  });
  canvas.addEventListener('mousedown', (e) => {
    ensureAudio();
    if (state === 'playing' || state === 'clear') steerTo(e.clientX);
  });
  canvas.addEventListener('touchstart', (e) => {
    ensureAudio();
    if (state === 'playing' || state === 'clear') {
      steerTo(e.touches[0].clientX);
      e.preventDefault();
    }
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    if (state === 'playing' || state === 'clear') {
      steerTo(e.touches[0].clientX);
      e.preventDefault();
    }
  }, { passive: false });
}
