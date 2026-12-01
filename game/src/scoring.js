// NEON BREAKOUT — scoring.js: score, combo and multiplier.
/* ---------------- Scoring ---------------- */
      function addScore(base, x, y) {
        var pts = base * multiplier;
        score += pts;
        if (x !== undefined) floatText(x, y, "+" + pts, "#ffd319");
      }
      function bumpCombo(x, y) {
        combo++;
        var m = Math.min(5, 1 + Math.floor(combo / 10));
        if (m > multiplier) {
          multiplier = m;
          floatText(x, y - 18, "COMBO ×" + m, "#3dff8e");
          tone(760 + m * 60, 0.1, { type: "square", vol: 0.05 });
        }
      }
