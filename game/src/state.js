// NEON BREAKOUT — the mutable cabinet state.
// Top-level `var` bindings are shared by every classic script and, being
// window properties, are also the hooks the test driver reads (state, score,
// lives, level, balls, paddle, nowMs).

var state = 'title'; // title | playing | paused | clear | over
var score = 0;
var best = 0;
var lives = CFG.startLives;
var level = 1;
var balls = [];
var paddle = { x: CFG.width / 2 - CFG.paddleW / 2, w: CFG.paddleW, targetX: null, keys: 0 };
var bricks = [];
var drops = [];
var bolts = [];
var parts = [];
var floaters = [];
var combo = 0;
var mult = 1;
var credits = 0; // points banked across runs, spent in the shop
var runCredits = 0; // points earned in this run only, the only pool a revive may use
var revivesUsed = 0;
var nowMs = 0;
var muted = false;
var shake = 0;
var laserTimer = 0; // ms until the next laser bolt
var timers = { W: 0, L: 0, S: 0 }; // remaining seconds of timed power-ups
var shieldOn = false;
var inv = { W: 0, M: 0, L: 0, S: 0, H: 0 }; // one-time items bought in the shop
var shopReturn = 'playing'; // state to resume when the shop overlay closes
var clearTimer = 0;
var clearBonus = 0;
var clearEarned = 0;

function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { best: 0, credits: 0, muted: false };
    const data = JSON.parse(raw);
    return {
      best: typeof data.best === 'number' ? data.best : 0,
      credits: typeof data.credits === 'number' ? data.credits : 0,
      muted: data.muted === true,
    };
  } catch {
    return { best: 0, credits: 0, muted: false };
  }
}

function writeSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ best, credits, muted }));
  } catch {
    // Private mode or no storage: the run still plays, nothing is banked.
  }
}

// A fresh ball, glued to the paddle until the player launches it.
function freshBall() {
  return {
    x: paddle.x + paddle.w / 2,
    y: CFG.paddleY - CFG.ballR - 1,
    vx: 0,
    vy: 0,
    stuck: true,
    trail: [],
  };
}

function resetRun() {
  score = 0;
  lives = CFG.startLives;
  level = 1;
  combo = 0;
  mult = 1;
  runCredits = 0;
  revivesUsed = 0;
  drops = [];
  bolts = [];
  parts = [];
  floaters = [];
  timers = { W: 0, L: 0, S: 0 };
  shieldOn = false;
  laserTimer = 0;
  shake = 0;
  inv = { W: 0, M: 0, L: 0, S: 0, H: 0 };
  paddle.x = CFG.width / 2 - CFG.paddleW / 2;
  paddle.w = CFG.paddleW;
  paddle.targetX = null;
  paddle.keys = 0;
  balls = [freshBall()];
  buildLevel(level);
}
