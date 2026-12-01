// NEON BREAKOUT — render.js: canvas rendering: HUD, bricks, paddle, balls.
/* ---------------- Draw ---------------- */
      function rr(x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      }

      function draw() {
        ctx.save();
        if (shake > 0.2) {
          ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        }
        /* background */
        ctx.fillStyle = "#05050f";
        ctx.fillRect(-12, -12, W + 24, H + 24);
        ctx.strokeStyle = "rgba(70, 80, 180, 0.10)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var gx = 0; gx <= W; gx += 45) { ctx.moveTo(gx, HUD_H); ctx.lineTo(gx, H); }
        for (var gy = HUD_H; gy <= H; gy += 45) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
        ctx.stroke();
        /* stars */
        for (var i = 0; i < stars.length; i++) {
          var st = stars[i];
          var tw = 0.35 + 0.3 * Math.sin(nowMs / 700 + st.p);
          ctx.globalAlpha = Math.max(0.08, tw);
          ctx.fillStyle = "#aebaff";
          ctx.fillRect(st.x, st.y, st.r, st.r);
        }
        ctx.globalAlpha = 1;

        /* HUD */
        ctx.fillStyle = "rgba(13, 13, 34, 0.9)";
        ctx.fillRect(0, 0, W, HUD_H);
        ctx.strokeStyle = "rgba(0, 229, 255, 0.25)";
        ctx.beginPath(); ctx.moveTo(0, HUD_H + 0.5); ctx.lineTo(W, HUD_H + 0.5); ctx.stroke();
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.font = "700 13px Orbitron, sans-serif";
        ctx.fillStyle = "#9aa0c7";
        ctx.fillText("SCORE", 22, 20);
        ctx.font = "900 24px Orbitron, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(score.toLocaleString("en-US"), 22, 42);
        if (multiplier > 1) {
          ctx.font = "900 18px Orbitron, sans-serif";
          ctx.fillStyle = "#3dff8e";
          ctx.fillText("×" + multiplier + " COMBO " + combo, 190, 42);
        }
        ctx.textAlign = "center";
        ctx.font = "700 13px Orbitron, sans-serif";
        ctx.fillStyle = "#9aa0c7";
        ctx.fillText("LEVEL", W / 2, 20);
        ctx.font = "900 24px Orbitron, sans-serif";
        ctx.fillStyle = "#00e5ff";
        ctx.fillText(String(level), W / 2, 42);
        ctx.textAlign = "right";
        ctx.font = "700 13px Orbitron, sans-serif";
        ctx.fillStyle = "#9aa0c7";
        ctx.fillText("HI " + Math.max(best, score).toLocaleString("en-US"), W - 22, 20);
        /* lives as mini paddles */
        for (var li2 = 0; li2 < Math.min(lives, 6); li2++) {
          ctx.fillStyle = "#ff5d5d";
          rr(W - 30 - li2 * 30, 32, 22, 8, 4);
          ctx.fill();
        }
        /* active effect countdowns: name + seconds left + shrinking bar */
        var tags = [];
        if (nowMs < wideUntil) tags.push(["WIDE", "#3dff8e", wideUntil - nowMs, 10000]);
        if (nowMs < laserUntil) tags.push(["LASER", "#ffd319", laserUntil - nowMs, 12000]);
        if (nowMs < slowUntil) tags.push(["SLOW", "#7dd3fc", slowUntil - nowMs, 8000]);
        ctx.textAlign = "left";
        ctx.font = "700 12px Orbitron, sans-serif";
        var tx = 330;
        for (var t = 0; t < tags.length; t++) {
          var remain = tags[t][2];
          var label = tags[t][0] + " " + Math.ceil(remain / 1000) + "s";
          var urgent = remain < 3000 && Math.floor(nowMs / 250) % 2 === 0;
          ctx.fillStyle = urgent ? "#ff5d5d" : tags[t][1];
          ctx.fillText("● " + label, tx, 17);
          var tw = ctx.measureText("● " + label).width;
          ctx.fillStyle = "rgba(255,255,255,0.15)";
          ctx.fillRect(tx, 25, tw, 3);
          ctx.fillStyle = urgent ? "#ff5d5d" : tags[t][1];
          ctx.fillRect(tx, 25, tw * Math.max(0, remain / tags[t][3]), 3);
          tx += tw + 16;
        }

        /* bricks */
        for (var bi = 0; bi < bricks.length; bi++) {
          var b = bricks[bi];
          if (!b.alive) continue;
          var col = brickColor(b);
          ctx.save();
          ctx.shadowColor = col;
          ctx.shadowBlur = b.bomb ? 16 + 6 * Math.sin(nowMs / 160) : 10;
          ctx.fillStyle = b.flash > 0 ? "#ffffff" : col;
          rr(b.x, b.y, b.w, b.h, 5);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          rr(b.x + 3, b.y + 3, b.w - 6, 7, 3);
          ctx.fill();
          if (b.steel) {
            ctx.strokeStyle = "rgba(10,10,20,0.55)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(b.x + 6, b.y + 5); ctx.lineTo(b.x + 12, b.y + 5);
            ctx.moveTo(b.x + b.w - 12, b.y + b.h - 5); ctx.lineTo(b.x + b.w - 6, b.y + b.h - 5);
            ctx.stroke();
          } else if (!b.bomb && b.hp > 1) {
            ctx.fillStyle = "rgba(6,6,15,0.75)";
            for (var pip = 0; pip < b.hp; pip++) {
              ctx.beginPath();
              ctx.arc(b.x + b.w / 2 + (pip - (b.hp - 1) / 2) * 11, b.y + b.h / 2 + 3, 2.6, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (b.bomb) {
            ctx.fillStyle = "#1a0d02";
            ctx.beginPath();
            ctx.arc(b.x + b.w / 2, b.y + b.h / 2 + 2, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffd319";
            ctx.beginPath();
            ctx.arc(b.x + b.w / 2, b.y + b.h / 2 + 2, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        /* shield line */
        if (shield) {
          ctx.save();
          ctx.strokeStyle = "#c4b5fd";
          ctx.shadowColor = "#c4b5fd";
          ctx.shadowBlur = 12;
          ctx.lineWidth = 3;
          ctx.setLineDash([16, 10]);
          ctx.lineDashOffset = -nowMs / 24;
          ctx.beginPath();
          ctx.moveTo(8, H - 8); ctx.lineTo(W - 8, H - 8);
          ctx.stroke();
          ctx.restore();
        }

        /* drops */
        for (var di = 0; di < drops.length; di++) {
          var d = drops[di];
          ctx.save();
          ctx.shadowColor = d.color; ctx.shadowBlur = 14;
          ctx.fillStyle = d.color;
          rr(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size, 7);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#06060f";
          ctx.font = "900 16px Orbitron, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(d.k, d.x, d.y + 1);
          ctx.restore();
        }

        /* bolts */
        ctx.save();
        ctx.fillStyle = "#ffd319";
        ctx.shadowColor = "#ffd319"; ctx.shadowBlur = 10;
        for (var bo = 0; bo < bolts.length; bo++) {
          ctx.fillRect(bolts[bo].x - 2, bolts[bo].y - 9, 4, 12);
        }
        ctx.restore();

        /* paddle */
        var pw = paddle.curW;
        ctx.save();
        ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 16;
        var grad = ctx.createLinearGradient(paddle.x - pw / 2, 0, paddle.x + pw / 2, 0);
        grad.addColorStop(0, "#00b8d9");
        grad.addColorStop(0.5, "#7df3ff");
        grad.addColorStop(1, "#00b8d9");
        ctx.fillStyle = grad;
        rr(paddle.x - pw / 2, paddle.y, pw, paddle.h, 7);
        ctx.fill();
        ctx.shadowBlur = 0;
        if (nowMs < laserUntil) {
          ctx.fillStyle = "#ffd319";
          ctx.fillRect(paddle.x - pw / 2 + 4, paddle.y - 7, 7, 8);
          ctx.fillRect(paddle.x + pw / 2 - 11, paddle.y - 7, 7, 8);
        }
        ctx.restore();

        /* balls */
        for (var ba = 0; ba < balls.length; ba++) {
          var ball = balls[ba];
          for (var tr = 0; tr < ball.trail.length; tr++) {
            var tp = ball.trail[tr];
            ctx.globalAlpha = (tr / ball.trail.length) * 0.22;
            ctx.fillStyle = "#00e5ff";
            ctx.beginPath();
            ctx.arc(tp.x, tp.y, ball.r * (0.4 + 0.5 * tr / ball.trail.length), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          ctx.save();
          ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 18;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          if (ball.stuck && state === "playing") {
            ctx.fillStyle = "rgba(238,240,255,0.85)";
            ctx.font = "600 14px 'PingFang SC', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("点击或按空格发射", ball.x, paddle.y - 34);
          }
        }

        /* particles */
        for (var pi = 0; pi < particles.length; pi++) {
          var p = particles[pi];
          ctx.globalAlpha = 1 - p.age / p.life;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;

        /* floaters */
        ctx.textAlign = "center";
        ctx.font = "700 15px Orbitron, 'PingFang SC', sans-serif";
        for (var fi = 0; fi < floaters.length; fi++) {
          var f = floaters[fi];
          ctx.globalAlpha = 1 - f.age / f.life;
          ctx.fillStyle = f.color;
          ctx.fillText(f.text, f.x, f.y);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }
