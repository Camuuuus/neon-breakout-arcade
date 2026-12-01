// NEON BREAKOUT — setup.js: canvas setup and HiDPI fit.
"use strict";
      /* ============================================================
         NEON BREAKOUT — a polished single-file arcade game
         Canvas rendering · WebAudio synth SFX · no external assets
         ============================================================ */
      var W = 900, H = 620;
      var HUD_H = 56;
      var canvas = document.getElementById("game");
      var ctx = canvas.getContext("2d");

      /* Crisp rendering on retina screens */
      (function fitCanvas() {
        var scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * scale;
        canvas.height = H * scale;
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
      })();
