// NEON BREAKOUT — effects.js: particles and floating score text.
/* ---------------- Particles & floaters ---------------- */
      function burst(x, y, color, n, power) {
        for (var i = 0; i < n; i++) {
          var a = Math.random() * Math.PI * 2;
          var sp = (Math.random() * 0.7 + 0.3) * (power || 190);
          particles.push({
            x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
            life: 0.55 + Math.random() * 0.35, age: 0, color: color,
            size: 2 + Math.random() * 3
          });
        }
        if (particles.length > 420) particles.splice(0, particles.length - 420);
      }
      function floatText(x, y, text, color) {
        floaters.push({ x: x, y: y, text: text, color: color || "#fff", age: 0, life: 0.9 });
      }
