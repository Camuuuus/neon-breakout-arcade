// NEON BREAKOUT — flow.js: game flow, overlays, shop, wallet and revive.
/* ---------------- Flow ---------------- */
      var statusLine = document.getElementById("statusLine");
      function setStatus(t) { statusLine.textContent = t; }

      function launchStuck() {
        var any = false;
        for (var i = 0; i < balls.length; i++) {
          var b = balls[i];
          if (b.stuck) {
            b.stuck = false;
            var ang = -Math.PI / 2 + (Math.random() * 0.5 - 0.25);
            b.vx = Math.cos(ang) * b.speed;
            b.vy = Math.sin(ang) * b.speed;
            any = true;
          }
        }
        if (any) { sfx.launch(); setStatus("PLAYING"); }
        return any;
      }
      function fireAction() {
        if (state !== "playing") return;
        if (launchStuck()) return;
        if (nowMs < laserUntil && nowMs - lastLaserAt > 170) {
          lastLaserAt = nowMs;
          var w = paddle.curW;
          bolts.push({ x: paddle.x - w / 2 + 8, y: paddle.y - 8 });
          bolts.push({ x: paddle.x + w / 2 - 8, y: paddle.y - 8 });
          sfx.laser();
        }
      }
      function levelCleared() {
        var bonus = 500 * level;
        score += bonus;
        var gained = level + 1;
        credits += gained;
        runEarned += gained;
        state = "clear";
        clearTimer = 1.9;
        sfx.clear();
        vibrate([30, 40, 30, 40, 60]);
        showToast("LEVEL " + level + " CLEAR!", "过关奖励 +" + bonus + " 分 · 积分 +" + gained + "（当前 " + credits + " 点）· 进入第 " + (level + 1) + " 关");
        setStatus("LEVEL CLEAR");
        refreshWallet();
      }
      function loseLife() {
        lives--;
        sfx.lose();
        vibrate([70, 50, 90]);
        shake = Math.max(shake, 7);
        combo = 0; multiplier = 1;
        wideUntil = laserUntil = slowUntil = 0;
        drops = []; bolts = [];
        if (lives <= 0) {
          state = "over";
          best = Math.max(best, score);
          document.getElementById("finalScore").textContent = score.toLocaleString("en-US");
          document.getElementById("finalMeta").textContent = "到达第 " + level + " 关 · 最高连击倍率 ×" + "5 以内";
          document.getElementById("bestLine").textContent = "本页最佳成绩：" + best.toLocaleString("en-US") + " 分";
          refreshWallet();
          showOverlay("ovOver");
          sfx.over();
          setStatus("GAME OVER");
        } else {
          resetBalls();
          floatText(W / 2, H - 120, "剩余命数 " + lives, "#ff5d5d");
          setStatus("READY · 点击发射");
        }
      }

      /* ---------------- Overlays ---------------- */
      var overlays = ["ovStart", "ovPause", "ovOver", "ovShop"];
      function showOverlay(id) {
        for (var i = 0; i < overlays.length; i++) {
          document.getElementById(overlays[i]).classList.toggle("show", overlays[i] === id);
        }
      }
      function hideOverlays() { showOverlay("__none__"); }
      var toastEl = document.getElementById("toast");
      function showToast(title, sub) {
        document.getElementById("toastTitle").textContent = title;
        document.getElementById("toastSub").textContent = sub || "";
        toastEl.classList.add("show");
      }
      function hideToast() { toastEl.classList.remove("show"); }

      function startGame() {
        ensureAudio();
        resetGame();
        state = "playing";
        hideOverlays(); hideToast();
        setStatus("READY · 点击发射");
      }
      function pauseGame() {
        if (state !== "playing") return;
        state = "paused";
        showOverlay("ovPause");
        setStatus("PAUSED");
      }
      function resumeGame() {
        if (state !== "paused") return;
        ensureAudio();
        state = "playing";
        hideOverlays();
        setStatus("PLAYING");
      }

      /* ---------------- Wallet, shop & revive ---------------- */
      function refreshWallet() {
        document.getElementById("creditsLine").textContent = "积分 " + credits;
        document.getElementById("shopCredits").textContent = credits;
        document.getElementById("pauseCredits").textContent = credits;
        document.getElementById("overCredits").textContent = revivesUsed >= 1
          ? "本局已经复活过一次了（每局限一次）。当前积分 " + credits + " 点，留着买道具或下一局用。"
          : (runEarned < REVIVE_COST
            ? "复活只能用本局过关攒的积分：本局攒了 " + runEarned + " 点，还差 " + (REVIVE_COST - runEarned) + " 点。第一关过关只给 2 点，所以在第一关阵亡无法复活，只能重新开始。"
            : (credits >= REVIVE_COST
              ? "本局过关攒了 " + runEarned + " 点积分 — 可以花 " + REVIVE_COST + " 点复活，继续这一局（每局限一次）。"
              : "本局攒够了复活积分，但已经在商店花掉一部分，当前只剩 " + credits + " 点，不够 " + REVIVE_COST + " 点复活。"));
        document.getElementById("btnRevive").disabled = revivesUsed >= 1 || credits < REVIVE_COST || runEarned < REVIVE_COST;
        var cnts = document.querySelectorAll("[data-cnt]");
        for (var i = 0; i < cnts.length; i++) {
          cnts[i].textContent = "×" + (inv[cnts[i].getAttribute("data-cnt")] || 0);
        }
        var uses = document.querySelectorAll("[data-use]");
        for (var u = 0; u < uses.length; u++) {
          uses[u].disabled = !(inv[uses[u].getAttribute("data-use")] > 0);
        }
        var buys = document.querySelectorAll("[data-buy]");
        for (var b = 0; b < buys.length; b++) {
          buys[b].disabled = credits < PRICES[buys[b].getAttribute("data-buy")];
        }
      }
      function openShop() {
        ensureAudio();
        if (state === "clear") return; /* don't interrupt the level transition */
        if (state === "playing") { state = "paused"; shopFrom = "game"; }
        else if (state === "paused") shopFrom = "ovPause";
        else if (state === "over") shopFrom = "ovOver";
        else shopFrom = "ovStart";
        refreshWallet();
        showOverlay("ovShop");
        setStatus("SHOP");
      }
      function closeShop() {
        if (shopFrom === "ovPause" || shopFrom === "game") { showOverlay("ovPause"); setStatus("PAUSED"); }
        else if (shopFrom === "ovOver") { showOverlay("ovOver"); setStatus("GAME OVER"); }
        else { showOverlay("ovStart"); setStatus("READY"); }
        shopFrom = null;
      }
      function buyItem(k) {
        if (credits < PRICES[k]) return;
        credits -= PRICES[k];
        inv[k]++;
        sfx.power();
        vibrate(15);
        refreshWallet();
      }
      function revive() {
        if (state !== "over" || revivesUsed >= 1 || credits < REVIVE_COST || runEarned < REVIVE_COST) return;
        credits -= REVIVE_COST;
        runEarned -= REVIVE_COST;
        revivesUsed++;
        lives = 1;
        combo = 0; multiplier = 1;
        wideUntil = laserUntil = slowUntil = 0;
        drops = []; bolts = [];
        resetBalls();
        state = "playing";
        hideOverlays(); hideToast();
        refreshWallet();
        sfx.power();
        vibrate(40);
        floatText(W / 2, H - 120, "复活! 剩下的砖交给你了", "#3dff8e");
        setStatus("REVIVED · 点击发射");
      }
