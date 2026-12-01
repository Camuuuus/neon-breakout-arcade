// NEON BREAKOUT — input.js: keyboard, mouse, touch and button input.
/* ---------------- Input ---------------- */
      var keys = {};
      window.addEventListener("keydown", function (e) {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].indexOf(e.key) >= 0) e.preventDefault();
        ensureAudio();
        keys[e.key] = true;
        if (shopFrom) {
          if (e.key === "Escape" || e.key === "p" || e.key === "P") closeShop();
          return;
        }
        var itemKeys = { "1": "W", "2": "M", "3": "L", "4": "S", "5": "U" };
        if (itemKeys[e.key]) useItem(itemKeys[e.key]);
        if (e.key === " " || e.key === "Enter") {
          if (state === "playing") fireAction();
          else if (state === "start") startGame();
          else if (state === "over") startGame();
        }
        if (e.key === "p" || e.key === "P" || e.key === "Escape") {
          if (state === "playing") pauseGame();
          else if (state === "paused") resumeGame();
        }
      });
      window.addEventListener("keyup", function (e) { keys[e.key] = false; });

      function pointerToGameX(clientX) {
        var rect = canvas.getBoundingClientRect();
        return (clientX - rect.left) / rect.width * W;
      }
      canvas.addEventListener("pointermove", function (e) {
        paddle.x = clamp(pointerToGameX(e.clientX), paddle.curW / 2, W - paddle.curW / 2);
      });
      canvas.addEventListener("pointerdown", function (e) {
        ensureAudio();
        paddle.x = clamp(pointerToGameX(e.clientX), paddle.curW / 2, W - paddle.curW / 2);
        if (state === "playing") fireAction();
      });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden && state === "playing") pauseGame();
      });

      document.getElementById("btnStart").addEventListener("click", startGame);
      document.getElementById("btnAgain").addEventListener("click", startGame);
      document.getElementById("btnRevive").addEventListener("click", revive);
      document.getElementById("btnShopTop").addEventListener("click", openShop);
      document.getElementById("btnShop2").addEventListener("click", openShop);
      document.getElementById("btnShopPause").addEventListener("click", openShop);
      document.getElementById("btnShopClose").addEventListener("click", closeShop);
      (function wireShopButtons() {
        var buys = document.querySelectorAll("[data-buy]");
        for (var i = 0; i < buys.length; i++) {
          (function (btn) {
            btn.addEventListener("click", function () { buyItem(btn.getAttribute("data-buy")); });
          })(buys[i]);
        }
        var uses = document.querySelectorAll("[data-use]");
        for (var j = 0; j < uses.length; j++) {
          (function (btn) {
            btn.addEventListener("click", function () { useItem(btn.getAttribute("data-use")); });
          })(uses[j]);
        }
      })();
      document.getElementById("btnResume").addEventListener("click", resumeGame);
      document.getElementById("btnRestart").addEventListener("click", startGame);
      document.getElementById("btnRestart2").addEventListener("click", startGame);
      document.getElementById("btnPauseTop").addEventListener("click", function () {
        if (state === "playing") pauseGame();
        else if (state === "paused") resumeGame();
      });
      var btnSound = document.getElementById("btnSound");
      btnSound.addEventListener("click", function () {
        ensureAudio();
        muted = !muted;
        btnSound.textContent = muted ? "声音：关" : "声音：开";
        if (!muted) sfx.power();
      });

      function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
