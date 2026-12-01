// NEON BREAKOUT — state.js: game state, paddle, balls and level construction.
/* ---------------- Game state ---------------- */
      var state = "start"; // start | playing | paused | clear | over
      var score = 0, best = 0, lives = 3, level = 1;
      /* Wallet & inventory: credits are earned by clearing levels and are
         spent in the shop; both persist across runs within this page. */
      var credits = 0;
      var inv = { W: 0, M: 0, L: 0, S: 0, U: 0 };
      var PRICES = { W: 1, S: 1, L: 2, M: 2, U: 2 };
      var REVIVE_COST = 3;
      var revivesUsed = 0; /* per run: the paid revive may be used at most once,
         otherwise clearing the level after a revive refunds its cost
         (level + 1 credits >= 3 from level 2 on) and revives loop forever */
      var runEarned = 0; /* credits earned by clearing levels in the CURRENT run.
         A revive may only be paid out of these: banked credits from earlier
         runs stay spendable in the shop, but they cannot buy a revive.
         Clearing level 1 pays only 2, so dying on level 1 (runEarned = 0)
         can never be revived — progress there is never kept. */
      var POWER_COLORS = { W: "#3dff8e", M: "#ff2d95", L: "#ffd319", S: "#7dd3fc", "+": "#ff5d5d", U: "#c4b5fd" };
      var shopFrom = null; // overlay/state to return to when the shop closes
      var combo = 0, multiplier = 1;
      var bricks = [], remaining = 0;
      var balls = [], particles = [], floaters = [], drops = [], bolts = [];
      var shield = false;
      var wideUntil = 0, laserUntil = 0, slowUntil = 0;
      var lastLaserAt = 0;
      var shake = 0, nowMs = 0, clearTimer = 0;
      var stars = [];

      var paddle = { w: 118, h: 14, x: W / 2, baseW: 118, wideW: 176, speed: 560 };
      Object.defineProperty(paddle, "y", { get: function () { return H - 40; } });
      Object.defineProperty(paddle, "curW", { get: function () { return nowMs < wideUntil ? paddle.wideW : paddle.baseW; } });

      for (var si = 0; si < 110; si++) {
        stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + 0.4, p: Math.random() * Math.PI * 2 });
      }

      function makeBall(stuck) {
        var speed = Math.min(360 + (level - 1) * 26, 560);
        return { x: paddle.x, y: paddle.y - 12, vx: 0, vy: 0, r: 8, speed: speed, stuck: !!stuck, off: 0, trail: [] };
      }
      function resetBalls() {
        balls = [makeBall(true)];
        balls[0].off = 0;
      }
      function buildBricks(lv) {
        var pattern = LEVELS[(lv - 1) % LEVELS.length];
        bricks = []; remaining = 0;
        for (var r = 0; r < pattern.length; r++) {
          for (var c = 0; c < 10; c++) {
            var ch = pattern[r].charAt(c);
            if (ch === ".") continue;
            var b = {
              x: BRICK_X0 + c * (BRICK_W + BRICK_GAP),
              y: BRICK_TOP + r * (BRICK_H + BRICK_GAP),
              w: BRICK_W, h: BRICK_H,
              steel: ch === "X", bomb: ch === "B",
              hp: ch === "X" ? 999 : (ch === "B" ? 1 : parseInt(ch, 10)),
              alive: true, flash: 0
            };
            bricks.push(b);
            if (!b.steel) remaining++;
          }
        }
      }
      function resetGame() {
        score = 0; lives = 3; level = 1; combo = 0; multiplier = 1;
        revivesUsed = 0; runEarned = 0;
        shield = false; wideUntil = laserUntil = slowUntil = 0;
        particles = []; floaters = []; drops = []; bolts = [];
        buildBricks(1);
        paddle.x = W / 2;
        resetBalls();
      }
      function startLevel(lv) {
        level = lv;
        combo = 0; multiplier = 1;
        drops = []; bolts = []; floaters = [];
        wideUntil = laserUntil = slowUntil = 0;
        buildBricks(lv);
        paddle.x = W / 2;
        resetBalls();
      }
