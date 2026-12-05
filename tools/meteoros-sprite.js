// Round 20: METEOROS （隕石要塞メテオロス） sprite source.
//
// Unlike the other sprites — which were hand-drawn in the sprite
// lab — this one is PAINTED programmatically: at 160x120 (the 1x
// draft the lab pipeline doubles to 320x240) a hand-authored map
// would be 120 strings of 160 chars, so a small deterministic
// raster painter lays down the fortress shapes instead (ellipses,
// rects, an auto-outline pass). tools/extract-sprites.js pulls
// this entry into sprites2.js alongside the lab sprites, in the
// exact same { pal, map, glow, facet, mirror, overlays } format;
// game.js then runs it through spr2Build2x like everything else.
//
// On screen the built sprite is drawn at scale 1.0, so the 2x
// grid IS the footprint: 320x240 — half the 640-wide canvas.
// Layout anchors the game relies on (1x coords, centre 80,60):
//   side launcher pods: centres (21,52) and (139,52)
//     -> on-screen offset (+/-118, -16) from the boss centre,
//        pod box ~72x84 (BOSS_FORMS.meteoros podDx/podDy/podBox)
//   core eye: centre (80,47) -> on-screen (0,-26)
//   laser lens: centre (80,106) -> on-screen (0,+92)

const W = 160;
const H = 120;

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

// ---- hull: a colossal armoured dome --------------------------------
ellipse(80, 60, 79, 54, 'M');
// Lower hull falls into shadow.
ellipse(80, 88, 72, 28, 'D', true);

// ---- crown deck + meteor launcher hatches -------------------------
ellipse(80, 17, 42, 11, 'S');
for (const hx of [52, 66, 80, 94, 108]) {
  const dx = Math.abs(hx - 80);
  const hy = 10 + Math.round((dx / 42) * (dx / 42) * 6);
  rect(hx - 5, hy, 11, 7, 'K');
  rect(hx - 4, hy + 1, 9, 5, 'D');
  rect(hx - 2, hy + 3, 5, 1, 'O');
}

// ---- side launcher pods (the destructible parts) --------------------
for (const pcx of [21, 139]) {
  ellipse(pcx, 52, 17, 21, 'S');
  ellipse(pcx, 52, 12, 16, 'M');
  // Three launch tubes riding the pod's shoulder.
  for (const tx of [pcx - 7, pcx, pcx + 7]) {
    rect(tx - 1, 27, 3, 15, 'D');
    rect(tx - 1, 26, 3, 3, 'K');
    set(tx, 27, 'O');
  }
  // Waist band + keel glow.
  rect(pcx - 15, 60, 30, 4, 'D', true);
  ellipse(pcx, 69, 7, 3, 'V', true);
}

// ---- brow plate + the huge core eye ---------------------------------
rect(57, 27, 46, 7, 'D');
for (const rx of [61, 80, 99]) set(rx, 30, 'L');
ellipse(80, 47, 20, 17, 'K');
ellipse(80, 47, 17, 14, 'R');
ellipse(80, 47, 11, 9, 'O');
ellipse(80, 47, 5, 4, 'W');

// Cheek armour between the eye and the pods.
ellipse(50, 54, 9, 15, 'D', true);
ellipse(110, 54, 9, 15, 'D', true);

// ---- armour band + seams + vents ------------------------------------
rect(0, 72, W, 8, 'D', true);
rect(0, 71, W, 1, 'K', true);
rect(0, 80, W, 1, 'K', true);
for (let x = 14; x < W; x += 10) set(x, 75, 'L');
for (const sx of [44, 116]) {
  for (let y = 36; y <= 66; y += 1) {
    const c = get(sx, y);
    if (c !== '.' && c !== 'R' && c !== 'O' && c !== 'W') set(sx, y, 'K');
  }
}
rect(0, 88, W, 1, 'K', true);
for (const vx of [30, 118]) {
  rect(vx, 90, 12, 4, 'K');
  rect(vx + 1, 91, 10, 2, 'D');
}
// Hazard dots under the pods.
for (let x = 10; x <= 36; x += 3) if (get(x, 84) !== '.') set(x, 84, 'O');
for (let x = 124; x <= 150; x += 3) if (get(x, 84) !== '.') set(x, 84, 'O');

// ---- thruster slits + laser lens ------------------------------------
rect(46, 100, 16, 3, 'V');
rect(98, 100, 16, 3, 'V');
set(54, 101, 'W');
set(106, 101, 'W');
rect(64, 95, 32, 6, 'S');
ellipse(80, 106, 9, 9, 'K');
ellipse(80, 106, 7, 7, 'G');
ellipse(80, 106, 4, 4, 'V');
ellipse(80, 106, 2, 2, 'W');

// ---- wear speckle (deterministic) ------------------------------------
for (let y = 0; y < H; y += 1) {
  for (let x = 0; x < W; x += 1) {
    const c = grid[y][x];
    const h = (x * 31 + y * 17) % 29;
    if (h === 0 && c === 'M') grid[y][x] = 'D';
    else if (h === 7 && c === 'S') grid[y][x] = 'M';
  }
}

// ---- auto-outline: any filled cell touching empty becomes K ---------
const snapshot = grid.map((row) => row.slice());
for (let y = 0; y < H; y += 1) {
  for (let x = 0; x < W; x += 1) {
    if (snapshot[y][x] === '.') continue;
    if (get(x - 1, y) === '.' || get(x + 1, y) === '.' || get(x, y - 1) === '.' || get(x, y + 1) === '.') {
      grid[y][x] = 'K';
    }
  }
}

// ---- post-outline beacons --------------------------------------------
set(80, 5, 'R');
set(43, 12, 'R');
set(117, 12, 'R');

const map = grid.map((row) => row.join(''));
if (map.length !== H || map.some((r) => r.length !== W)) {
  throw new Error('meteoros map geometry broken');
}

module.exports = {
  pal: {
    K: '#14101f',
    D: '#332a4d',
    M: '#554a78',
    S: '#77679c',
    L: '#c9a2ff',
    V: '#8b46ff',
    G: '#ff3df0',
    R: '#ff2438',
    O: '#ff8a3c',
    W: '#ffffff',
    U: '#7a4a2b',
  },
  map,
  glow: 'VGOWR',
  facet: 'MS',
  mirror: false,
  overlays: [
    [150, 82, 5, 5, '#fff6e0'],
    [154, 200, 5, 5, '#ffffff'],
  ],
};
