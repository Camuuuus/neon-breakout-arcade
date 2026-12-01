// NEON BREAKOUT — config.js: level layouts, brick geometry and tuning constants.
/* ---------------- Level layouts ----------------
         10 columns. 1/2/3 = hit points, X = steel, B = bomb, . = empty */
      var LEVELS = [
        [
          "1111111111",
          "1111111111",
          "2222222222",
          "1111111111",
          ".11111111.",
          "..111111.."
        ],
        [
          "....11....",
          "...1111...",
          "..112211..",
          ".11122111.",
          "1111111111",
          "2211111122"
        ],
        [
          "3.3.3.3.3.",
          ".2.2.2.2.2",
          "3.3.3.3.3.",
          "1111111111",
          "2.111111.2",
          ".11111111."
        ],
        [
          "X11111111X",
          "1B222222B1",
          "1222222221",
          "1111XX1111",
          ".12222221.",
          "..1B11B1.."
        ],
        [
          "3333333333",
          "3222222223",
          "32B1111B23",
          "321XXXX123",
          "1111111111",
          "X11122111X",
          ".33333333."
        ]
      ];
      var BRICK_COLORS = { 1: "#00e5ff", 2: "#ff2d95", 3: "#ffd319" };
      var STEEL_COLOR = "#8a93a6";
      var BOMB_COLOR = "#ff7a18";

      var BRICK_TOP = HUD_H + 30;
      var BRICK_H = 24, BRICK_GAP = 6;
      var BRICK_X0 = 34;
      var BRICK_W = (W - BRICK_X0 * 2 - BRICK_GAP * 9) / 10;
