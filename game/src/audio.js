// NEON BREAKOUT — audio.js: synthesized WebAudio sound effects and haptics.
/* ---------------- Audio (synthesized) ---------------- */
      var audioCtx = null, muted = false;
      function ensureAudio() {
        if (!audioCtx) {
          try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
        }
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      }
      function tone(freq, dur, opt) {
        if (!audioCtx || muted) return;
        opt = opt || {};
        var t0 = audioCtx.currentTime + (opt.delay || 0);
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = opt.type || "square";
        osc.frequency.setValueAtTime(freq, t0);
        if (opt.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, opt.slideTo), t0 + dur);
        var vol = opt.vol || 0.05;
        gain.gain.setValueAtTime(vol, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + dur + 0.02);
      }
      /* Haptic feedback: short pulses on impacts (mobile browsers that
         support the Vibration API; silently ignored elsewhere) */
      function vibrate(pattern) {
        try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* unsupported */ }
      }
      var sfx = {
        paddle: function () { tone(210, 0.06, { type: "square", vol: 0.045 }); },
        wall:   function () { tone(170, 0.05, { type: "square", vol: 0.03 }); },
        hit:    function (hp) { tone(280 + hp * 60, 0.05, { type: "square", vol: 0.04 }); },
        steel:  function () { tone(1200, 0.05, { type: "triangle", vol: 0.035 }); tone(840, 0.06, { type: "triangle", vol: 0.025, delay: 0.01 }); },
        smash:  function () { tone(540, 0.13, { type: "sawtooth", vol: 0.05, slideTo: 110 }); },
        bomb:   function () { tone(120, 0.32, { type: "sine", vol: 0.12, slideTo: 38 }); tone(300, 0.18, { type: "sawtooth", vol: 0.05, slideTo: 60 }); },
        power:  function () { tone(660, 0.08, { type: "square", vol: 0.05 }); tone(990, 0.12, { type: "square", vol: 0.05, delay: 0.07 }); },
        laser:  function () { tone(920, 0.06, { type: "square", vol: 0.028, slideTo: 320 }); },
        launch: function () { tone(440, 0.09, { type: "square", vol: 0.045, slideTo: 760 }); },
        lose:   function () { tone(392, 0.16, { type: "triangle", vol: 0.07 }); tone(262, 0.2, { type: "triangle", vol: 0.07, delay: 0.14 }); tone(131, 0.34, { type: "triangle", vol: 0.07, delay: 0.3 }); },
        clear:  function () { var n = [523, 659, 784, 1047]; for (var i = 0; i < n.length; i++) tone(n[i], 0.14, { type: "square", vol: 0.05, delay: i * 0.1 }); },
        over:   function () { var n = [440, 349, 262, 196]; for (var i = 0; i < n.length; i++) tone(n[i], 0.2, { type: "triangle", vol: 0.06, delay: i * 0.16 }); }
      };
