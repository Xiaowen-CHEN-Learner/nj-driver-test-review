/* Simple drawings of the standard US road signs the manual shows (chapter 11).
 * Each is an inline SVG on a 100 x 100 grid, drawn from basic shapes. */
(function (root) {
  "use strict";
  var NJ = root.NJ;

  var Y = "#FFCD00"; // warning yellow
  var O = "#F47B20"; // work-zone orange
  var R = "#C8102E"; // stop red
  var G = "#00704A"; // guide green
  var B = "#0B3D91"; // services blue
  var N = "#6B4226"; // recreation brown
  var K = "#000";
  var W = "#fff";

  function poly(points, fill, extra) {
    return '<polygon points="' + points + '" fill="' + fill + '"' + (extra || "") + "/>";
  }
  function line(d, width, color) {
    return '<path d="' + d + '" fill="none" stroke="' + (color || K) + '" stroke-width="' + width + '" stroke-linecap="butt" stroke-linejoin="round"/>';
  }
  /* len, when given, fixes the width of the lettering so it fits the sign in any font */
  function text(str, x, y, size, fill, anchor, len) {
    return (
      '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + (fill || K) + '" text-anchor="' + (anchor || "middle") + '"' +
      (len ? ' textLength="' + len + '" lengthAdjust="spacingAndGlyphs"' : "") + ">" + str + "</text>"
    );
  }
  function box(x, y, w, h, fill, border, rx) {
    rx = rx == null ? 5 : rx;
    return (
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '" stroke="' + (fill === W ? "#000" : "none") + '" stroke-width="0.8"/>' +
      (border
        ? '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="' + Math.max(1, rx - 2) + '" fill="none" stroke="' + border + '" stroke-width="2"/>'
        : "")
    );
  }
  function diamond(fill) {
    return (
      '<g transform="rotate(45 50 50)">' +
      '<rect x="16.5" y="16.5" width="67" height="67" rx="7" fill="' + fill + '"/>' +
      '<rect x="20.5" y="20.5" width="59" height="59" rx="4" fill="none" stroke="#000" stroke-width="2"/>' +
      "</g>"
    );
  }
  function octagon(cx, cy, r, fill, extra) {
    var a = r * 0.4142;
    var p = [
      [cx - a, cy - r], [cx + a, cy - r], [cx + r, cy - a], [cx + r, cy + a],
      [cx + a, cy + r], [cx - a, cy + r], [cx - r, cy + a], [cx - r, cy - a]
    ];
    return poly(p.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "), fill, extra);
  }
  function arrowUp(x, top, bottom, w) {
    var head = w * 1.7;
    return (
      poly(x + "," + top + " " + (x - head) + "," + (top + head * 1.25) + " " + (x + head) + "," + (top + head * 1.25), K) +
      '<rect x="' + (x - w / 2) + '" y="' + (top + head * 1.2) + '" width="' + w + '" height="' + (bottom - top - head * 1.2) + '" fill="#000"/>'
    );
  }
  function ban() {
    return '<circle cx="50" cy="50" r="36" fill="none" stroke="' + R + '" stroke-width="8"/><path d="M24.5 24.5 L75.5 75.5" stroke="' + R + '" stroke-width="8"/>';
  }
  function whiteSquare() {
    return box(6, 6, 88, 88, W, null, 6);
  }
  function swatch(color) {
    return '<rect x="14" y="14" width="72" height="72" rx="12" fill="' + color + '" stroke="#000" stroke-width="' + (color === W ? 2 : 0) + '"/>';
  }

  var S = {
    /* ---- shapes, shown blank: the shape itself is the lesson ---- */
    "shape-oct": function () {
      return octagon(50, 50, 46, R) + octagon(50, 50, 41, "none", ' stroke="#fff" stroke-width="2.5"');
    },
    "shape-tri": function () {
      return poly("6,12 94,12 50,90", R, ' stroke="' + R + '" stroke-width="6" stroke-linejoin="round"') + poly("25,24 75,24 50,68", W);
    },
    "shape-pennant": function () {
      return poly("5,14 95,50 5,86", Y, ' stroke="' + Y + '" stroke-width="5" stroke-linejoin="round"') + poly("8,21 82,50 8,79", "none", ' stroke="#000" stroke-width="2" stroke-linejoin="round"');
    },
    "shape-pentagon": function () {
      return poly("50,5 93,40 93,93 7,93 7,40", Y, ' stroke="' + Y + '" stroke-width="5" stroke-linejoin="round"') + poly("50,10 89,42 89,89 11,89 11,42", "none", ' stroke="#000" stroke-width="2" stroke-linejoin="round"');
    },
    "shape-round": function () {
      return '<circle cx="50" cy="50" r="46" fill="' + Y + '"/><circle cx="50" cy="50" r="42" fill="none" stroke="#000" stroke-width="2"/>';
    },
    "shape-x": function () {
      var bar = '<rect x="4" y="41" width="92" height="18" rx="2" fill="#fff" stroke="#000" stroke-width="2"/>';
      return '<g transform="rotate(38 50 50)">' + bar + '</g><g transform="rotate(-38 50 50)">' + bar + "</g>";
    },
    "shape-diamond": function () {
      return diamond(Y);
    },

    /* ---- colours ---- */
    "sw-orange": function () { return swatch(O); },
    "sw-green": function () { return swatch(G); },
    "sw-blue": function () { return swatch(B); },
    "sw-brown": function () { return swatch(N); },
    "sw-yellow": function () { return swatch(Y); },
    "sw-white": function () { return swatch(W); },
    "sw-red": function () { return swatch(R); },

    /* ---- special markers ---- */
    smv: function () {
      return poly("50,8 93,84 7,84", "#A6192E", ' stroke="#A6192E" stroke-width="7" stroke-linejoin="round"') + poly("50,30 76,75 24,75", "#FF6A13");
    },
    hov: function () {
      return (
        '<rect x="14" y="3" width="72" height="94" fill="#3A3D40"/>' +
        '<path d="M20 3 V97 M80 3 V97" stroke="#fff" stroke-width="3" stroke-dasharray="14 10"/>' +
        poly("50,22 66,50 50,78 34,50", "none", ' stroke="#fff" stroke-width="5" stroke-linejoin="miter"')
      );
    },

    /* ---- warning signs ---- */
    merge: function () {
      return diamond(Y) + arrowUp(45, 20, 80, 9) + line("M67 80 V76 C67 62 54 58 49 50", 8);
    },
    cross: function () {
      return diamond(Y) + '<rect x="44" y="24" width="12" height="52" fill="#000"/><rect x="24" y="44" width="52" height="12" fill="#000"/>';
    },
    side: function () {
      return diamond(Y) + '<rect x="40" y="24" width="12" height="52" fill="#000"/><rect x="52" y="45" width="24" height="11" fill="#000"/>';
    },
    sigahead: function () {
      return (
        diamond(Y) +
        '<rect x="38" y="21" width="24" height="58" rx="4" fill="#000"/>' +
        '<circle cx="50" cy="33" r="7" fill="' + R + '"/><circle cx="50" cy="50" r="7" fill="' + Y + '"/><circle cx="50" cy="67" r="7" fill="#1FA34A"/>'
      );
    },
    stopahead: function () {
      return diamond(Y) + arrowUp(50, 14, 38, 7) + octagon(50, 60, 19, R);
    },
    yieldahead: function () {
      return diamond(Y) + arrowUp(50, 14, 38, 7) + poly("30,44 70,44 50,80", R, ' stroke="' + R + '" stroke-width="3" stroke-linejoin="round"') + poly("39,49 61,49 50,69", W);
    },
    twoway: function () {
      return (
        diamond(Y) +
        arrowUp(39, 22, 78, 8) +
        '<g transform="rotate(180 61 50)">' + arrowUp(61, 22, 78, 8) + "</g>"
      );
    },
    winding: function () {
      return diamond(Y) + poly("50,17 38,34 62,34", K) + line("M50 32 C50 44 36 44 38 55 C40 65 58 62 57 73 C57 77 54 79 54 83", 8);
    },
    laneends: function () {
      return diamond(Y) + line("M40 24 V78", 7) + line("M63 78 V58 L52 40 V24", 7);
    },
    narrows: function () {
      return diamond(Y) + text("ROAD", 50, 46, 14, K, "middle", 36) + text("NARROWS", 50, 61, 12, K, "middle", 52);
    },
    rradv: function () {
      return (
        '<circle cx="50" cy="50" r="46" fill="' + Y + '"/><circle cx="50" cy="50" r="42" fill="none" stroke="#000" stroke-width="2"/>' +
        line("M22 18 L78 82 M78 18 L22 82", 9) +
        text("R", 19, 58, 22) + text("R", 81, 58, 22)
      );
    },
    nopasszone: function () {
      return (
        S["shape-pennant"]() +
        text("NO", 13, 41, 11.5, K, "start", 16) + text("PASSING", 13, 54, 11.5, K, "start", 46) + text("ZONE", 13, 67, 11.5, K, "start", 30)
      );
    },
    ramp45: function () {
      return (
        box(20, 4, 60, 92, Y, K, 6) +
        text("RAMP", 50, 26, 15) + '<path d="M26 32 H74" stroke="#000" stroke-width="2"/>' +
        text("45", 50, 66, 36) + text("M.P.H.", 50, 84, 11)
      );
    },
    detour: function () {
      return diamond(O) + text("DETOUR", 50, 47, 13, K, "middle", 50) + text("AHEAD", 50, 62, 13, K, "middle", 42);
    },

    /* ---- regulatory signs ---- */
    dne: function () {
      return (
        whiteSquare() + '<circle cx="50" cy="50" r="39" fill="' + R + '"/>' +
        '<rect x="20" y="43.5" width="60" height="13" fill="#fff"/>' +
        text("DO NOT", 50, 37, 11.5, W, "middle", 42) + text("ENTER", 50, 73, 11.5, W, "middle", 38)
      );
    },
    wrongway: function () {
      return box(4, 22, 92, 56, R, W, 6) + text("WRONG", 50, 47, 19, W, "middle", 66) + text("WAY", 50, 68, 19, W, "middle", 42);
    },
    oneway: function () {
      return (
        '<rect x="3" y="29" width="94" height="42" rx="4" fill="#000"/>' +
        poly("9,50 28,35 28,42 91,42 91,58 28,58 28,65", W) +
        text("ONE WAY", 59, 54.5, 11.5, K, "middle", 50)
      );
    },
    nouturn: function () {
      return whiteSquare() + line("M63 76 V44 A12.5 12.5 0 0 0 38 44 V56", 8.5) + poly("38,74 27,56 49,56", K) + ban();
    },
    noright: function () {
      return whiteSquare() + line("M38 77 V50 Q38 43 45 43 H60", 8.5) + poly("76,43 59,32 59,54", K) + ban();
    },
    nopark: function () {
      return whiteSquare() + text("P", 50, 70, 56) + ban();
    },
    dnp: function () {
      return box(18, 4, 64, 92, W, K, 5) + text("DO", 50, 32, 21, K, "middle", 28) + text("NOT", 50, 57, 21, K, "middle", 40) + text("PASS", 50, 82, 21, K, "middle", 50);
    },
    noturns: function () {
      return box(8, 14, 84, 72, W, K, 5) + text("NO", 50, 45, 22, K, "middle", 30) + text("TURNS", 50, 72, 22, K, "middle", 68);
    },
    stophere: function () {
      return (
        box(14, 4, 72, 92, W, K, 5) +
        text("STOP", 50, 28, 19) + text("HERE", 50, 44, 12.5) +
        line("M66 52 H44 Q36 52 36 59", 4) + poly("36,68 30,58 42,58", K) +
        text("ON", 64, 68, 12.5) + text("RED", 50, 87, 19)
      );
    },
    leftlane: function () {
      return box(8, 12, 84, 76, W, K, 5) + text("LEFT LANE", 50, 34, 13, K, "middle", 64) + text("MUST", 50, 55, 19, K, "middle", 46) + text("TURN LEFT", 50, 75, 13, K, "middle", 64);
    },
    nostanding: function () {
      return (
        box(18, 4, 64, 92, W, R, 5) +
        text("NO", 50, 27, 19, R) + text("STANDING", 50, 44, 11, R, "middle", 48) + text("ANY", 50, 62, 15, R) + text("TIME", 50, 79, 15, R)
      );
    },
    roadclosed: function () {
      return box(3, 24, 94, 52, W, K, 5) + text("ROAD", 50, 47, 17, K, "middle", 46) + text("CLOSED", 50, 67, 17, K, "middle", 66);
    }
  };

  NJ.signKeys = Object.keys(S);

  /* Returns the SVG markup for a sign, or "" if there is no such drawing.
   * The drawing is decorative to assistive tech: nearby text says what it is
   * (or, in a question, must not give the answer away). */
  NJ.sign = function (key, cls) {
    if (!S[key]) return "";
    return '<svg class="sign ' + (cls || "") + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + S[key]() + "</svg>";
  };
})(typeof window !== "undefined" ? window : globalThis);
