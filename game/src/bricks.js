// NEON BREAKOUT — bricks.js: bricks, bombs and power-up drops.
/* ---------------- Bricks ---------------- */
      function brickColor(b) {
        if (b.steel) return STEEL_COLOR;
        if (b.bomb) return BOMB_COLOR;
        return BRICK_COLORS[Math.min(3, b.hp)] || "#00e5ff";
      }
      function destroyBrick(b, chained) {
        if (!b.alive || b.steel) return;
        b.alive = false;
        remaining--;
        var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        burst(cx, cy, brickColor(b), b.bomb ? 34 : 14, b.bomb ? 300 : 190);
        if (b.bomb) {
          sfx.bomb();
          vibrate([45, 40, 60]);
          shake = Math.max(shake, 9);
          var queue = [b];
          var seen = {};
          seen[bricks.indexOf(b)] = true;
          while (queue.length) {
            var cur = queue.shift();
            for (var i = 0; i < bricks.length; i++) {
              var nb = bricks[i];
              if (!nb.alive || nb.steel || seen[i]) continue;
              var dx = Math.abs((nb.x + nb.w / 2) - (cur.x + cur.w / 2));
              var dy = Math.abs((nb.y + nb.h / 2) - (cur.y + cur.h / 2));
              if (dx <= BRICK_W + BRICK_GAP + 2 && dy <= BRICK_H + BRICK_GAP + 2) {
                seen[i] = true;
                nb.alive = false; remaining--;
                burst(nb.x + nb.w / 2, nb.y + nb.h / 2, brickColor(nb), 12, 200);
                addScore(50, nb.x + nb.w / 2, nb.y);
                bumpCombo(nb.x + nb.w / 2, nb.y);
                if (nb.bomb) queue.push(nb);
              }
            }
          }
        } else {
          sfx.smash();
          vibrate(22);
        }
        addScore(50, cx, cy);
        bumpCombo(cx, cy);
        /* speed ramp: the more you break, the faster it gets */
        for (var j = 0; j < balls.length; j++) {
          balls[j].speed = Math.min(660, balls[j].speed + 2.2);
          var cur2 = Math.hypot(balls[j].vx, balls[j].vy);
          if (cur2 > 0) { balls[j].vx = balls[j].vx / cur2 * balls[j].speed; balls[j].vy = balls[j].vy / cur2 * balls[j].speed; }
        }
        if (!chained && Math.random() < 0.20) spawnDrop(cx, cy);
        if (remaining <= 0 && state === "playing") levelCleared();
      }
      function damageBrick(b) {
        if (b.steel) { sfx.steel(); vibrate(8); b.flash = 0.12; return; }
        b.hp--;
        b.flash = 0.12;
        if (b.hp <= 0) destroyBrick(b, false);
        else { sfx.hit(b.hp); vibrate(12); burst(b.x + b.w / 2, b.y + b.h / 2, brickColor(b), 5, 120); }
      }

      /* ---------------- Power-ups ---------------- */
      var DROP_TYPES = [
        { k: "W", color: "#3dff8e", w: 3 },
        { k: "M", color: "#ff2d95", w: 3 },
        { k: "L", color: "#ffd319", w: 2 },
        { k: "S", color: "#7dd3fc", w: 2 },
        { k: "+", color: "#ff5d5d", w: 1 },
        { k: "U", color: "#c4b5fd", w: 2 }
      ];
      function spawnDrop(x, y) {
        var total = 0, i;
        for (i = 0; i < DROP_TYPES.length; i++) total += DROP_TYPES[i].w;
        var roll = Math.random() * total, type = DROP_TYPES[0];
        for (i = 0; i < DROP_TYPES.length; i++) { roll -= DROP_TYPES[i].w; if (roll <= 0) { type = DROP_TYPES[i]; break; } }
        drops.push({ x: x, y: y, k: type.k, color: type.color, size: 26, vy: 175 });
      }
      /* Applies a power-up effect (shared by falling drops and shop items).
         Returns false when the effect would be a no-op right now. */
      function applyPower(k) {
        if (k === "W") { wideUntil = nowMs + 10000; return "挡板加宽!"; }
        if (k === "M") {
          var anyMoving = false;
          for (var c = 0; c < balls.length; c++) if (!balls[c].stuck) anyMoving = true;
          if (!anyMoving || balls.length >= 7) return false;
          var src = balls.slice();
          for (var i = 0; i < src.length && balls.length < 7; i++) {
            var s = src[i];
            if (s.stuck) continue;
            var nb = { x: s.x, y: s.y, r: s.r, speed: s.speed, stuck: false, off: 0, trail: [] };
            var ang = Math.atan2(s.vy, s.vx) + 0.5;
            nb.vx = Math.cos(ang) * s.speed; nb.vy = Math.sin(ang) * s.speed;
            balls.push(nb);
          }
          return "多球分裂!";
        }
        if (k === "L") { laserUntil = nowMs + 12000; return "激光就绪! 空格/点击开火"; }
        if (k === "S") { slowUntil = nowMs + 8000; return "时间减速!"; }
        if (k === "+") { lives = Math.min(6, lives + 1); return "额外生命!"; }
        if (k === "U") {
          if (shield) return false;
          shield = true;
          return "护盾已部署!";
        }
        return false;
      }
      function applyDrop(d) {
        sfx.power();
        vibrate(15);
        var label = applyPower(d.k);
        if (label === false) label = "道具生效!";
        floatText(paddle.x, paddle.y - 30, label, d.color);
        burst(paddle.x, paddle.y, d.color, 10, 130);
      }
      /* Use one shop-bought item from the inventory bar (keys 1–5 / tap) */
      function useItem(k) {
        if (state !== "playing") return;
        if (!(inv[k] > 0)) return;
        var label = applyPower(k);
        if (label === false) {
          floatText(paddle.x, paddle.y - 30, "现在用不了这个道具", "#9aa0c7");
          return;
        }
        inv[k]--;
        sfx.power();
        vibrate(15);
        floatText(paddle.x, paddle.y - 30, label, POWER_COLORS[k] || "#fff");
        burst(paddle.x, paddle.y, POWER_COLORS[k] || "#fff", 10, 130);
        refreshWallet();
      }
