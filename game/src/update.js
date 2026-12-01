// NEON BREAKOUT — update.js: per-frame physics and world update.
/* ---------------- Update ---------------- */
      function update(dt) {
        /* paddle keyboard control */
        var kw = paddle.curW;
        if (keys["ArrowLeft"] || keys["a"] || keys["A"]) paddle.x -= paddle.speed * dt;
        if (keys["ArrowRight"] || keys["d"] || keys["D"]) paddle.x += paddle.speed * dt;
        paddle.x = clamp(paddle.x, kw / 2, W - kw / 2);

        if (state === "clear") {
          clearTimer -= dt;
          if (clearTimer <= 0) {
            hideToast();
            startLevel(level + 1);
            state = "playing";
            setStatus("LEVEL " + level + " · 点击发射");
          }
        }
        if (state !== "playing") { updateFx(dt); return; }

        var slowF = nowMs < slowUntil ? 0.62 : 1;

        /* balls */
        for (var bi = balls.length - 1; bi >= 0; bi--) {
          var ball = balls[bi];
          if (ball.stuck) {
            ball.x = paddle.x + ball.off;
            ball.y = paddle.y - ball.r - 2;
            continue;
          }
          var dist = Math.hypot(ball.vx, ball.vy) * slowF * dt;
          var steps = Math.max(1, Math.ceil(dist / (ball.r * 0.9)));
          var sdt = dt / steps;
          for (var s = 0; s < steps; s++) {
            ball.x += ball.vx * slowF * sdt;
            ball.y += ball.vy * slowF * sdt;

            /* walls */
            if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); sfx.wall(); }
            if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); sfx.wall(); }
            if (ball.y < HUD_H + ball.r) { ball.y = HUD_H + ball.r; ball.vy = Math.abs(ball.vy); sfx.wall(); }

            /* shield floor */
            if (shield && ball.vy > 0 && ball.y + ball.r >= H - 8 && ball.y < H) {
              ball.y = H - 8 - ball.r;
              ball.vy = -Math.abs(ball.vy);
              shield = false;
              vibrate(30);
              burst(ball.x, H - 8, "#c4b5fd", 18, 220);
              floatText(ball.x, H - 34, "护盾救球!", "#c4b5fd");
              tone(300, 0.16, { type: "sine", vol: 0.09, slideTo: 620 });
              continue;
            }

            /* paddle */
            if (ball.vy > 0 &&
                ball.y + ball.r >= paddle.y && ball.y + ball.r <= paddle.y + paddle.h + 10 &&
                ball.x >= paddle.x - kw / 2 - ball.r && ball.x <= paddle.x + kw / 2 + ball.r) {
              var rel = clamp((ball.x - paddle.x) / (kw / 2), -1, 1);
              var ang = rel * (Math.PI * 0.38); /* up to ~68 degrees */
              ball.vx = Math.sin(ang) * ball.speed;
              ball.vy = -Math.cos(ang) * ball.speed;
              ball.y = paddle.y - ball.r - 1;
              combo = 0; multiplier = 1;
              sfx.paddle();
              vibrate(10);
              burst(ball.x, paddle.y, "#00e5ff", 4, 90);
              continue;
            }

            /* bricks */
            var hitBrick = false;
            for (var i = 0; i < bricks.length; i++) {
              var b = bricks[i];
              if (!b.alive) continue;
              if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w &&
                  ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
                var prevX = ball.x - ball.vx * slowF * sdt;
                var prevY = ball.y - ball.vy * slowF * sdt;
                var fromSide = prevX + ball.r <= b.x || prevX - ball.r >= b.x + b.w;
                var fromTop = prevY + ball.r <= b.y || prevY - ball.r >= b.y + b.h;
                if (fromSide && !fromTop) ball.vx = -ball.vx;
                else if (fromTop && !fromSide) ball.vy = -ball.vy;
                else { ball.vx = -ball.vx; ball.vy = -ball.vy; }
                damageBrick(b);
                hitBrick = true;
                break;
              }
            }
            if (hitBrick) break;
          }
          /* trail */
          ball.trail.push({ x: ball.x, y: ball.y });
          if (ball.trail.length > 9) ball.trail.shift();

          /* lost ball */
          if (ball.y - ball.r > H + 6) {
            balls.splice(bi, 1);
          }
        }
        if (state === "playing" && balls.length === 0) { loseLife(); return; }

        /* bolts */
        for (var li = bolts.length - 1; li >= 0; li--) {
          var bolt = bolts[li];
          bolt.y -= 760 * dt;
          var dead = bolt.y < HUD_H;
          if (!dead) {
            for (var j = 0; j < bricks.length; j++) {
              var bb = bricks[j];
              if (!bb.alive) continue;
              if (bolt.x >= bb.x && bolt.x <= bb.x + bb.w && bolt.y >= bb.y && bolt.y <= bb.y + bb.h + 6) {
                damageBrick(bb);
                dead = true;
                break;
              }
            }
          }
          if (dead) bolts.splice(li, 1);
        }

        /* drops */
        for (var di = drops.length - 1; di >= 0; di--) {
          var d = drops[di];
          d.y += d.vy * dt;
          var half = d.size / 2;
          if (d.y + half >= paddle.y && d.y - half <= paddle.y + paddle.h &&
              d.x + half >= paddle.x - kw / 2 && d.x - half <= paddle.x + kw / 2) {
            applyDrop(d);
            drops.splice(di, 1);
          } else if (d.y - half > H) {
            drops.splice(di, 1);
          }
        }

        updateFx(dt);
        shake = Math.max(0, shake - dt * 26);
      }

      function updateFx(dt) {
        for (var i = particles.length - 1; i >= 0; i--) {
          var p = particles[i];
          p.age += dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.vy += 300 * dt; p.vx *= 0.98;
          if (p.age >= p.life) particles.splice(i, 1);
        }
        for (var f = floaters.length - 1; f >= 0; f--) {
          var fl = floaters[f];
          fl.age += dt; fl.y -= 44 * dt;
          if (fl.age >= fl.life) floaters.splice(f, 1);
        }
        for (var b = 0; b < bricks.length; b++) {
          if (bricks[b].flash > 0) bricks[b].flash -= dt;
        }
      }
