// NEON BREAKOUT — main.js: main loop and boot.
/* ---------------- Main loop ---------------- */
      var lastT = 0;
      function loop(t) {
        requestAnimationFrame(loop);
        nowMs = t;
        var dt = Math.min(0.033, (t - lastT) / 1000 || 0);
        lastT = t;
        if (state === "playing" || state === "paused" || state === "clear" || state === "start" || state === "over") {
          if (state !== "paused") update(dt);
          draw();
        }
      }

      /* boot: show level 1 behind the start overlay */
      resetGame();
      refreshWallet();
      requestAnimationFrame(loop);
