// Sprite Lab 7: METEOROS redesign "TRIDENT" （トライデント要塞型ボス
// 『熾焔の中枢』) — pixel version of the user-supplied ChatGPT design,
// adopted by the user as the base design on 2026-12-05.
//
// Symmetric trident fortress in violet-grey metal with hot orange
// glow: three translucent violet crystal fins on top, a huge
// concentric core in an octagonal housing, a massive segmented
// cannon descending from the core to a glowing muzzle (the game's
// ultra-thick laser barrel), and left/right cylindrical pods whose
// faces carry SIX glowing magma muzzles in a ring (the meteor
// launchers = the boss's parts).
//
// Draft grid is 210x150; the lab build2x pipeline doubles it to
// 420x300, which is also the intended on-screen footprint (the long
// cannon justifies the extra height over the A3's 420x280).
// Bold simplification per the user's standing rule: honeycomb fin
// pattern -> a few large cell lines; panel lines -> big straps and
// seams; the six pod muzzles stay six distinct glowing discs; the
// core keeps its concentric rings; the cannon keeps segment bands
// plus the big muzzle glow. Mirror symmetry is enforced in code.
//
// Layout anchors (draft coords, axis between x=104 and x=105):
//   centre fin: x 96..113, y 2..27; side fins at the top corners
//   core: centre (104.5,62), housing octagon r ~31x29, glow r ~19
//   cannon: x 89..120, y 88..146, muzzle glow centre (104.5,139)
//   pods: face centres (25,98) and (184,98), face r 20, muzzles r 5
//         on a ring of r 10.5; nozzle tips reach y ~137
//   twin-lens turrets: x 58..73 / 136..151, y 36..50
//   single-lens turrets: x 58..73 / 136..151, y 60..77
//
// Exported in the SPRITES2_SRC entry shape { pal, map, glow, facet,
// mirror, overlays } so the game implementation can reuse it as-is.

var METEOROS_TRIDENT_SRC = (function () {
  const W = 210;
  const H = 150;
  const CX = 104.5;

  const grid = Array.from({ length: H }, () => new Array(W).fill('.'));
  const inside = (x, y) => x >= 0 && x < W && y >= 0 && y < H;
  const get = (x, y) => (inside(x, y) ? grid[y][x] : '.');
  function set(x, y, ch) { if (inside(x, y)) grid[y][x] = ch; }

  function ellipse(cx, cy, rx, ry, ch, clip = false) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        if (clip && get(x, y) === '.') continue;
        set(x, y, ch);
      }
    }
  }

  function rect(x0, y0, w, h, ch, clip = false) {
    for (let y = y0; y < y0 + h; y += 1) {
      for (let x = x0; x < x0 + w; x += 1) {
        if (clip && get(x, y) === '.') continue;
        set(x, y, ch);
      }
    }
  }

  function line(x0, y0, x1, y1, ch) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i += 1) {
      set(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), ch);
    }
  }

  function poly(points, ch) {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs)));
    const x1 = Math.min(W - 1, Math.ceil(Math.max(...xs)));
    const y0 = Math.max(0, Math.floor(Math.min(...ys)));
    const y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const px = x;
        const py = y;
        let hit = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
          const xi = points[i][0], yi = points[i][1];
          const xj = points[j][0], yj = points[j][1];
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) set(x, y, ch);
      }
    }
  }

  function polyEdge(points, ch) {
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      line(a[0], a[1], b[0], b[1], ch);
    }
  }

  const mirrorPts = (points) => points.map(([x, y]) => [209 - x, y]);

  // ================= antenna towers (flanking the centre fin) =====
  // Left tower only; the mirror pass creates the right one.
  rect(81, 25, 9, 7, 'D');            // base block on the deck
  rect(82, 29, 7, 2, 'C');            // teal slit on the base
  rect(84, 14, 3, 19, 'D');           // tower shaft, y 14..32
  rect(83, 13, 5, 2, 'S');            // shaft cap
  rect(85, 9, 1, 4, 'M');             // mast

  // ================= crown block + slit lights =====================
  rect(88, 25, 34, 9, 'D');           // crown block above the housing
  rect(95, 25, 20, 5, 'D');           // centre-fin mount
  for (const sx of [92, 99, 106, 113]) rect(sx, 28, 5, 3, 'O');
  for (const sx of [92, 99, 106, 113]) rect(sx, 29, 5, 1, 'Y');

  // ================= main deck bar =================================
  rect(38, 32, 134, 22, 'M');         // x 38..171, y 32..53
  rect(38, 32, 134, 5, 'S');          // top plate
  rect(38, 48, 134, 6, 'D');          // bottom shade
  for (const dx of [44, 51, 58]) set(dx, 51, 'O'); // deck-front dot lights (mirrored)
  // Strut arm mounting the side fin to the deck (fin painted later).
  poly([[28, 32], [44, 30], [47, 38], [32, 42]], 'D');
  set(40, 35, 'C');

  // ================= twin-lens sensor turrets (upper decks) ========
  (function paintTwinTurret() {
    rect(58, 36, 16, 14, 'M');        // x 58..73, y 36..49
    rect(58, 36, 16, 3, 'S');
    rect(58, 47, 16, 3, 'D');
    for (const lx of [62, 69]) {
      ellipse(lx, 43, 3, 3, 'K');
      ellipse(lx, 43, 2, 2, 'O');
      set(lx, 43, 'Y');
    }
    set(59, 38, 'C'); set(72, 38, 'C');
  })();

  // ================= connector arm to the pod ======================
  rect(46, 66, 12, 14, 'D');          // x 46..57, y 66..79
  rect(46, 66, 12, 3, 'M');
  rect(49, 66, 3, 14, 'O');           // glowing ring bands
  rect(54, 66, 3, 14, 'O');

  // ================= single-lens turret + hanging boxes ============
  rect(60, 53, 12, 7, 'D');           // neck under the deck
  rect(58, 60, 16, 18, 'D');          // turret block, y 60..77
  rect(58, 60, 16, 4, 'S');
  ellipse(66, 70, 4, 4, 'K');
  ellipse(66, 70, 3, 3, 'O');
  set(66, 70, 'Y'); set(65, 69, 'W');
  set(60, 66, 'C'); set(71, 66, 'C');
  rect(55, 78, 3, 8, 'D');            // struts
  rect(65, 78, 3, 8, 'D');
  rect(53, 86, 7, 11, 'D');           // hanging sensor boxes
  rect(62, 86, 7, 11, 'D');
  rect(54, 95, 5, 2, 'C');            // teal under-lights
  rect(63, 95, 5, 2, 'C');

  // ================= side pod (meteor launcher) ====================
  (function paintPod() {
    const cx = 25;
    rect(cx - 21, 58, 43, 61, 'M');               // body, x 4..46, y 58..118
    ellipse(cx, 60, 21, 12, 'M');                 // domed top
    rect(cx - 19, 58, 5, 58, 'S', true);          // outer highlight column
    rect(cx + 15, 58, 5, 58, 'D', true);          // inner shade column
    ellipse(cx, 108, 20, 12, 'D', true);          // lower shade
    rect(12, 50, 27, 6, 'S');                     // top cap plate
    rect(17, 51, 17, 2, 'O');                     // cap slit light
    rect(16, 44, 19, 4, 'D');                     // guard arch over the cap
    rect(16, 44, 3, 8, 'D');
    rect(32, 44, 3, 8, 'D');
    rect(15, 64, 21, 3, 'O');                     // top slit light on the dome
    rect(17, 65, 17, 1, 'Y');
    rect(8, 74, 35, 3, 'O', true);                // orange band above the face
    // Face plate.
    ellipse(cx, 98, 20, 20, 'K');
    ellipse(cx, 98, 18, 18, 'D');
    ellipse(cx, 98, 16, 16, 'M');
    // Six magma muzzles in a ring — six distinct glowing discs.
    for (const deg of [30, 90, 150, 210, 270, 330]) {
      const a = (deg * Math.PI) / 180;
      const mx = cx + 10.5 * Math.cos(a);
      const my = 98 + 10.5 * Math.sin(a);
      ellipse(mx, my, 5, 5, 'K');
      ellipse(mx, my, 4, 4, 'R');
      ellipse(mx, my, 3, 3, 'O');
      set(Math.round(mx) - 1, Math.round(my) - 1, 'Y');
      set(Math.round(mx) + 2, Math.round(my) + 1, 'Y');
      set(Math.round(mx) + 1, Math.round(my) - 2, 'R');
    }
    // Centre hub.
    ellipse(cx, 98, 3.5, 3.5, 'S');
    set(cx, 98, 'K'); set(cx - 1, 97, 'L');
    // Tiny teal dots between the muzzles.
    for (const deg of [0, 60, 120, 180, 240, 300]) {
      const a = (deg * Math.PI) / 180;
      set(Math.round(cx + 15 * Math.cos(a)), Math.round(98 + 15 * Math.sin(a)), 'C');
    }
    // Bottom nozzle (glow painted post-outline).
    rect(18, 116, 15, 9, 'D');
    rect(20, 125, 11, 6, 'M');
  })();

  // ================= core housing + core ===========================
  poly([[CX, 33], [125, 39], [133, 62], [125, 85], [CX, 91], [84, 85], [76, 62], [84, 39]], 'D');
  ellipse(CX, 62, 26, 24, 'M');                     // armour ring plate
  rect(80, 54, 2, 14, 'O');                         // vent slit on the housing (mirrored)
  set(80, 59, 'D'); set(81, 59, 'D'); set(80, 65, 'D'); set(81, 65, 'D');
  ellipse(CX, 62, 22, 20, 'K');                     // socket
  ellipse(CX, 62, 19, 17, 'R');                     // red rim
  ellipse(CX, 62, 16, 14, 'O');                     // orange
  ellipse(CX, 62, 12, 10, 'Y');                     // hot ring
  ellipse(CX, 62, 7, 6, 'W');                       // white-hot centre
  for (const deg of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const a = (deg * Math.PI) / 180;
    const bx = Math.round(CX + 24 * Math.cos(a));
    const by = Math.round(62 + 22 * Math.sin(a));
    if (get(bx, by) === 'M') set(bx, by, 'L');      // rim bolts
  }

  // ================= the great cannon ==============================
  rect(95, 88, 20, 10, 'D');                        // neck, y 88..97
  // Violet side blades flanking the barrel (left; mirrored).
  poly([[93, 96], [79, 104], [78, 130], [93, 122]], 'V');
  poly([[91, 101], [83, 107], [82, 124], [91, 118]], 'F');
  rect(93, 96, 24, 22, 'M');                        // upper barrel, y 96..117
  rect(93, 96, 24, 3, 'S');
  for (const wx of [96, 102, 109]) rect(wx, 106, wx === 102 ? 6 : 5, 5, 'O'); // glow windows
  rect(97, 107, 3, 3, 'Y'); rect(104, 107, 2, 3, 'Y'); rect(110, 107, 3, 3, 'Y');
  rect(92, 118, 26, 14, 'M');                       // lower barrel, y 118..131
  rect(92, 118, 26, 3, 'D');                        // segment bands
  rect(92, 128, 26, 3, 'D');
  rect(89, 131, 32, 15, 'D');                       // muzzle housing, y 131..145
  rect(89, 131, 32, 3, 'S');

  // ================= enforce mirror symmetry =====================
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < 105; x += 1) {
      grid[y][209 - x] = grid[y][x];
    }
  }

  // ================= wear speckle (symmetric, deterministic) =======
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const c = grid[y][x];
      const xm = Math.min(x, 209 - x);
      const h = (xm * 31 + y * 17) % 29;
      if (h === 0 && c === 'M') grid[y][x] = 'D';
      else if (h === 7 && c === 'S') grid[y][x] = 'M';
    }
  }

  // ================= auto-outline =================================
  const snapshot = grid.map((row) => row.slice());
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (snapshot[y][x] === '.') continue;
      if (get(x - 1, y) === '.' || get(x + 1, y) === '.' || get(x, y - 1) === '.' || get(x, y + 1) === '.') {
        grid[y][x] = 'K';
      }
    }
  }

  // ================= post-outline details ==========================
  // Crystal fins (bright violet edges must survive the outline pass).
  function paintFin(points, inner, cells) {
    poly(points, 'F');
    poly(inner, 'f');
    for (const [x0, y0, x1, y1] of cells) line(x0, y0, x1, y1, 'd');
    polyEdge(points, 'E');
  }
  // Centre fin (widened in round 2 so it reads as a blade, not a candle).
  paintFin(
    [[CX, 0], [115, 10], [114, 28], [95, 28], [94, 10]],
    [[CX, 6], [110, 12], [109, 24], [100, 24], [99, 12]],
    [[98, 16, 111, 16], [99, 10, 103, 16], [110, 10, 106, 16]],
  );
  // Side fins (left + mirrored right).
  const sideFin = [[30, 3], [45, 11], [41, 29], [25, 39], [15, 19]];
  const sideFinIn = [[30, 8], [40, 13], [37, 26], [27, 33], [20, 19]];
  const sideCells = [[22, 16, 38, 20], [28, 9, 30, 30]];
  paintFin(sideFin, sideFinIn, sideCells);
  paintFin(mirrorPts(sideFin), mirrorPts(sideFinIn), sideCells.map(([a, b, c, d2]) => [209 - a, b, 209 - c, d2]));

  // Cannon muzzle glow (the laser's mouth).
  ellipse(CX, 139, 8, 7, 'R');
  ellipse(CX, 139, 6, 5, 'O');
  ellipse(CX, 139, 4, 3, 'Y');
  ellipse(CX, 139, 2, 2, 'W');
  rect(95, 134, 4, 6, 'O'); rect(111, 134, 4, 6, 'O'); // housing slits

  // Pod nozzle glows (left + mirrored right).
  for (const gx of [22, 181]) {
    rect(gx, 131, 7, 6, 'O');
    rect(gx + 2, 132, 3, 4, 'Y');
  }
  set(25, 137, 'O'); set(184, 137, 'O');

  // Antenna tip lights.
  set(85, 7, 'Y'); set(85, 8, 'O');
  set(124, 7, 'Y'); set(124, 8, 'O');

  // Final mirror pass: the design is symmetric, so the finished
  // grid must be too (absorbs any rounding in the fin line work).
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < 105; x += 1) {
      grid[y][209 - x] = grid[y][x];
    }
  }

  const map = grid.map((row) => row.join(''));
  if (map.length !== H || map.some((r) => r.length !== W)) {
    throw new Error('meteoros trident map geometry broken');
  }

  return {
    pal: {
      K: '#16102a',
      D: '#3a3163',
      M: '#584b94',
      S: '#7c6db9',
      L: '#ab9ae6',
      V: '#5b2fb8',
      F: '#7b4fe8',
      f: '#a678ff',
      E: '#d3b3ff',
      d: '#4a2b96',
      O: '#ff8a2a',
      R: '#ff4517',
      Y: '#ffc93c',
      W: '#fff3d6',
      C: '#2ee6ff',
    },
    map,
    glow: 'ORYWCEf',
    facet: 'MS',
    mirror: false,
    overlays: [
      [198, 114, 18, 8, '#ffffff'], // core glint (built-grid coords)
      [200, 268, 16, 7, '#ffffff'], // muzzle glint
    ],
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = METEOROS_TRIDENT_SRC;
}
