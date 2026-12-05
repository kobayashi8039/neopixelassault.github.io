// @ts-check
// NEO PIXEL ASSAULT — Pixelcore opening (STANDALONE DEMO, not integrated into the game).
//
// A 7.0 s one-shot cinematic + a held title end-state, composed from Pixelcore primitives in the
// game's own palette and conventions (measured from the game's game.js / sprites2.js — DECISIONS.md).
// Everything visual is a pure function of r.time (the scene has time() {}), so any seek is exact and
// record.mjs captures deterministically. Sound is a createScore on the same clock (sound.md §9).
//
// Page behaviour (this file, below the app): a tap-to-play gate (the audio gesture) over the t=0
// frame; after start, any click / tap / key seeks to the title end-state (SKIP); if WebGL2 is missing
// or the engine throws, a static fallback (poster.png + a start button) is shown instead.
// URL params honoured by the engine: seed, paused, t, cam, view, nohud, q, nopasses, nofx, noair,
// mute, scale, env. This page's own: ?nowebgl=1 forces the fallback (testing), ?nogate=1 skips the gate.

import {
  createApp, withUrlEnv, mergeEnv, setFrame,
  bakeScene, layerStack, Z,
  rampFrom, buildPalette, registerPalette, hexToLinear, mixRamps,
  valueNoise, hash1, clamp,
  shapeRect, shapePoly, shapeEllipse, shapeOp, shapeEdge, shapeFill, shapeBlob,
  formFlat, formPlane, formRound, formRelief,
  patternOf, paintSurface, bakeOcclusion, keyLight,
  createScore, makeStyle, scaleFont, FONT_BOLD, FONT_TINY, FONT_UI, font,
  createUiTheme, panel,
} from './engine/pixelcore.js';

const FRAME = { width: 320, height: 400 }; // px:size (set by new-project --size 320x400)
const S = setFrame(FRAME.width, FRAME.height), px = S.px;
const W = FRAME.width, H = FRAME.height;
const END = 7.0; // the cinematic's length; past it the title end-state holds

// ---- Palette: the game's ramps (DECISIONS.md), plus the mixed ramps the light needs ---------------
const INK = rampFrom([0x04060d, 0x0d1322, 0x141c30, 0x2e3d55, 0x5b6b82, 0x8b9cb8, 0xaebfd4, 0xe6ebf2], 18);
const BLUE = rampFrom([0x0a0e1e, 0x141c30, 0x1d2a4a, 0x2c4390, 0x4f6cff, 0x66b5ff, 0x8ff5ff], 14);
const SKY = rampFrom([0x1a1440, 0x33256e, 0x4a3fa0, 0x5a8fe8, 0x66b5ff, 0x9fd8ff, 0xd8f4ff], 12);
const VIOL = rampFrom([0x1c0b2e, 0x3a1c66, 0x6a3fb5, 0xa04fd8, 0xcf68ff, 0xff4f8a], 12);
const WARM = rampFrom([0x3d0e04, 0x8a2408, 0xff5a1f, 0xffb400, 0xffe96d, 0xfff6d8], 10);
const CYAN = rampFrom([0x062a33, 0x0e5a66, 0x1da8cc, 0x37e0ff, 0x8ff5ff, 0xe8fdff], 10);
const RED = rampFrom([0x4d0a18, 0xa11230, 0xff2e4d, 0xff8fa8], 6);
const CYAN_LIN = hexToLinear(0x37e0ff), KEY_LIN = hexToLinear(0x9db8ff), WARM_LIN = hexToLinear(0xffa050);
// What the cold cyan dock lamp makes of the hull greys, and the key of the planet's sky ramp:
const HULL_LIT = mixRamps([INK.slice(3, 13)], [0.5, 1.3].map((k) => CYAN_LIN.map((c) => c * k)), { fill: [0.05, 0.09, 0.13], steps: 7 });
const SKY_LIT = mixRamps([SKY.slice(2, 10)], [0.55, 1.25].map((k) => KEY_LIN.map((c) => c * k)), { fill: [0.08, 0.09, 0.2], steps: 7 });
registerPalette('npa', buildPalette({ ramps: [INK, BLUE, SKY, VIOL, WARM, CYAN, RED, ...HULL_LIT, ...SKY_LIT] }));

// ---- Planes ---------------------------------------------------------------------------------------
const STACK = layerStack({
  planes: [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }],
  near: 1,
  haze: { color: [0.03, 0.045, 0.09], near: [0.02, 0.03, 0.06], to: 0.5 },
});

// ---- Deterministic hash + star positions (shared by the bake and the per-frame twinkle) -----------
const h1 = (/** @type {number} */ n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const starPos = (/** @type {number} */ i) => [Math.floor(h1(i * 3 + 1) * W), Math.floor(h1(i * 3 + 2) * H), h1(i * 3 + 3)];

// ---- Small closed-form helpers ---------------------------------------------------------------------
const clamp01 = (/** @type {number} */ v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (/** @type {number} */ t, /** @type {number} */ a, /** @type {number} */ b) => clamp01((t - a) / (b - a));
const lerp = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ p) => a + (b - a) * p;
const easeOut = (/** @type {number} */ p) => 1 - Math.pow(1 - p, 3);
const easeInOut = (/** @type {number} */ p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const smooth = (/** @type {number} */ p) => p * p * (3 - 2 * p);
/** Piecewise-smooth keyframe track: [[t, x, y], ...] -> [x, y] at t. */
function track(/** @type {number[][]} */ keys, /** @type {number} */ t) {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i];
      const s = smooth((t - t0) / (t1 - t0));
      return [lerp(x0, x1, s), lerp(y0, y1, s)];
    }
  }
  const l = keys[keys.length - 1];
  return [l[1], l[2]];
}

// ---- The ship's path (one source: the ship, its engine light, its exhaust births all read it) -------
function shipPos(/** @type {number} */ t) {
  let cx = 160, cy = 208, bank = 0;
  if (t < 1.2) { /* docked */ }
  else if (t < 2.2) { // ignition rumble: whole-px hash jitter, held at 15 Hz steps
    const j = Math.floor(t * 15);
    cx += Math.round((h1(j * 7 + 1) - 0.5) * 2 * seg(t, 1.2, 2.2));
    cy += Math.round((h1(j * 7 + 2) - 0.5) * 2 * seg(t, 1.2, 2.2));
  } else if (t < 3.6) { // launch: ease-in-out rise to the combat berth
    const p = easeInOut((t - 2.2) / 1.4);
    cx = lerp(160, 150, p); cy = lerp(208, 128, p);
  } else if (t < 5.4) { // combat weave (positions rounded at draw; bank from the sway)
    const u = t - 3.6;
    cx = 150 + 11 * Math.sin(u * 2.2);
    cy = 128 + 6 * Math.sin(u * 3.1 + 1);
    bank = clamp(Math.round(Math.cos(u * 2.2) * 3), -3, 3);
  } else if (t < 6.2) { // climb to the hero berth
    const p = easeOut((t - 5.4) / 0.8);
    cx = lerp(150, 160, p); cy = lerp(128, 116, p);
  } else { // title: a gentle held bob
    cx = 160; cy = 116 + Math.round(2 * Math.sin((t - 6.2) * 1.4));
  }
  return [cx, cy, bank];
}
const bootLevel = (/** @type {number} */ t) => (t < 0.3 ? 0 : t < 0.55 ? 1 : t < 0.8 ? 2 : 3);

// ---- Bake: far space, the mid debris/sector field, the fore vignette -------------------------------
function bake(/** @type {number} */ seed) {
  return bakeScene({
    seed, view: [W, H], size: [W, H],
    layers: STACK.layers,
    stages: [
      {
        name: 'far', paint(/** @type {any} */ ctx) {
          const F = ctx.layers.far;
          // deep space: stars only — the planet and the debris field carry the masses
          F.brush({ z: Z.BG3, occ: 0, emis: 0 });
          for (let i = 0; i < 120; i++) {
            const [x, y, r] = starPos(i);
            F.put(x, y, INK[r < 0.72 ? 12 : 14]);
            if (r > 0.9) F.put(x + 1, y, INK[11]);
          }
          F.brush({ emis: 130 });
          for (let i = 120; i < 138; i++) { const [x, y] = starPos(i); F.put(x, y, INK[16]); }
          F.brush({ emis: 0 });
        },
      },
      {
        name: 'mid', paint(/** @type {any} */ ctx) {
          const M = ctx.layers.mid, detail = STACK.planes[0].detail;
          // the sector's debris field: relief rocks, each its own variation, far to near
          const rock = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ sd) => {
            const sh = shapeBlob(x, y, r, r * (0.62 + h1(sd) * 0.3), { seed: sd, amp: 0.36 });
            paintSurface(M, sh, formRelief({ shape: sh, round: Math.max(3, r * 0.7), bumps: [[0.05 / S.k, S.len(5)], [0.13 / S.k, S.len(3)]], seed: sd }),
              { ramp: INK, body: 5 + Math.floor(h1(sd + 9) * 3), pattern: patternOf('clumps', { cell: [px(11), px(6)], seed: sd }), detail, seed: sd });
          };
          for (let i = 0; i < 30; i++) {
            const x = 14 + h1(i * 5 + 1) * (W - 28), y = 272 + h1(i * 5 + 2) * 116, r = 4 + h1(i * 5 + 3) * 11;
            rock(Math.round(x), Math.round(y), Math.round(r), seed + i * 13);
          }
          rock(52, 300, 21, seed + 401); rock(272, 330, 25, seed + 402); rock(168, 366, 17, seed + 403); // three near masses
          // a broken hull wreck, left: bevel plates with a panel pattern, one torn edge
          const wreck = shapeOp(shapeRect(18, 316, 74, 30), shapeRect(74, 306, 18, 12), 'or');
          paintSurface(M, shapeEdge(wreck, { kind: 'chip', sides: 'top', seed: seed + 7 }), formPlane({ origin: [18, 316], pitch: 24 }),
            { ramp: INK, body: 5, pattern: patternOf('streaks', { cell: [px(3), px(18)], seed: seed + 7 }), detail, seed: seed + 7 });
          M.brush({ z: Z.BG1, occ: 0, emis: 90 });
          M.rect(30, 328, 3, 2, CYAN[3]); M.rect(58, 322, 2, 2, CYAN[2]); // the wreck's dying lights
          M.brush({ emis: 0 });
          bakeOcclusion(M);
        },
      },
      {
        name: 'fore', paint(/** @type {any} */ ctx) {
          const N = ctx.layers.fore, w = Math.round(N.w * 0.13), tall = Math.round(N.h * 0.15);
          for (const [x0, x1] of [[-4, w], [N.w + 4, N.w - w]]) {
            const wedge = shapePoly([x0, N.h, x1, N.h, x1, N.h - px(5), (x0 + x1) / 2, N.h - tall * 0.55, x0, N.h - tall]);
            shapeFill(N, shapeEdge(wedge, { kind: 'step', sides: 'top', amp: px(6), cell: px(10), seed }), INK[15]);
          }
        },
      },
    ],
  });
}

// ---- Light env --------------------------------------------------------------------------------------
const KEY = keyLight({ azimuth: 115, elevation: 50 });
const ENV = withUrlEnv(STACK.apply(mergeEnv({
  palette: 'npa',
  sky: { top: [0.004, 0.006, 0.016], bottom: [0.016, 0.024, 0.05] },
  ambient: { near: [0.055, 0.06, 0.085], far: [0.095, 0.105, 0.155] },
  sun: { color: [0.58, 0.70, 1.0], intensity: 1.12, cast: { floor: 0.25, floorFar: 0.55 }, farWell: 1 },
  gi: { sky: [0.05, 0.07, 0.12], skyBelow: 0.1, emissiveGain: 2 },
  rim: { plane: true, width: 2, color: [0.55, 0.7, 1.0], gain: 1.0 },
  areas: [],
  bloom: { threshold: 0.85, intensity: 1.5, radius: S.len(7), halo: 0.08, quant: 0.05, glow: { gain: 1.15, radius: S.len(6), window: S.len(8) } },
  lights: { wobble: 0.15, dither: 0.02 },
  grade: { dither: 0.04, ditherFar: 0 },
  frame: [0.01, 0.012, 0.02], toe: [0.012, 0.014, 0.02, 5], actorLight: [0.1, 0.11, 0.14],
  litClamp: 0.65, emissiveGain: 0.5,
}, KEY)));

// ---- Sound: a score on the scene clock (synth only; muted-safe) --------------------------------------
const score = createScore({
  loop: 0,
  beds: [{ id: 'hum', gain: 0.16 }],
  cues: [
    { at: 0.30, play: 'blip', pitch: 1.0, gain: 0.5 },
    { at: 0.55, play: 'blip', pitch: 1.26, gain: 0.5 },
    { at: 0.80, play: 'blip', pitch: 1.5, gain: 0.55 },
    { at: 1.05, play: 'pickup', gain: 0.5 },
    { at: 1.20, play: 'ignite', gain: 0.9 },
    { at: 1.26, play: 'thunder', gain: 0.5 },
    { at: 2.20, play: 'whoosh', gain: 0.9 },
    { at: 2.90, play: 'whoosh', pitch: 0.7, gain: 0.5 },
    { at: 3.65, play: 'blip', pitch: 0.62, gain: 0.42 },
    { at: 4.15, note: 'lead', n: 'B5', len: 0.07, gain: 0.5 },
    { at: 4.45, note: 'lead', n: 'B5', len: 0.07, gain: 0.5, vary: 0.1 },
    { at: 4.60, play: 'explosion', gain: 1.0 },
    { at: 4.85, play: 'pickup', pitch: 1.2, gain: 0.45 },
    { at: 5.20, play: 'pickup', pitch: 1.6, gain: 0.45 },
    { at: 5.55, note: 'bell', n: 'C5', len: 0.5, gain: 0.5 },
    { at: 5.70, note: 'bell', n: 'E5', len: 0.5, gain: 0.5 },
    { at: 5.85, note: 'bell', n: 'G5', len: 0.6, gain: 0.5 },
    { at: 6.05, note: 'bell', n: 'C6', len: 0.9, gain: 0.55 },
    { at: 6.05, note: 'pad', n: 'C4', len: 1.4, gain: 0.26 },
    { at: 6.05, note: 'pad', n: 'E4', len: 1.4, gain: 0.22 },
    { at: 6.05, note: 'pad', n: 'G4', len: 1.4, gain: 0.22 },
  ],
});

// ---- Batch styles (hoisted: no per-frame allocation) --------------------------------------------------
const ST = {
  hull: makeStyle({ z: 0.40, occ: 0, shade: 'bevel' }),
  hullR: makeStyle({ z: 0.40, occ: 0, shade: 'round' }),
  emis: makeStyle({ z: 0.395, occ: 0, emis: 235, shade: 'flat' }),
  emisHi: makeStyle({ z: 0.395, occ: 0, emis: 255, shade: 'flat' }),
  flat40: makeStyle({ z: 0.40, occ: 0, shade: 'flat' }),
  dock: makeStyle({ z: 0.44, occ: 0, shade: 'bevel' }),
  dockF: makeStyle({ z: 0.44, occ: 0, shade: 'flat' }),
  planet: makeStyle({ z: 0.86, occ: 0, shade: 'flat' }),
  ringB: makeStyle({ z: 0.88, occ: 0, shade: 'flat' }),
  ringF: makeStyle({ z: 0.845, occ: 0, shade: 'flat' }),
  block: makeStyle({ z: 0.75, occ: 0, shade: 'flat' }),
};
const FX_ADD = { blend: /** @type {const} */ ('add') };
const FX_ALPHA = { blend: /** @type {const} */ ('alpha') };

let NOW = 0; // the last rendered scene time (drawUi reads it; render runs first)

// ---- Per-frame drawing: every mover is a closed-form function of t ---------------------------------

/** The AEGIS planet: tone-stepped slices (key from the upper left), a stepped ring behind and in front. */
function drawPlanet(/** @type {any} */ b, /** @type {number} */ cx0, /** @type {number} */ cy0, /** @type {number} */ r) {
  const cx = Math.round(cx0), cy = Math.round(cy0);
  const rx = Math.round(r * 1.55), ry = Math.round(r * 0.34), tilt = -0.14, ct = Math.cos(tilt), st = Math.sin(tilt);
  const ringPt = (/** @type {number} */ a) => {
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    return [Math.round(cx + x * ct - y * st), Math.round(cy + x * st + y * ct)];
  };
  b.style(ST.ringB);
  for (let a = Math.PI * 1.04; a < Math.PI * 1.96; a += 0.06) { const [x, y] = ringPt(a); b.rect(x - 3, y - 1, 6, 2, SKY[3]); }
  b.style(ST.planet);
  const step = 4;
  for (let dy = -r; dy < r; dy += step) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    if (half < 2) continue;
    let base = (Math.floor((dy + r) / (r * 0.42)) % 2) ? 5 : 4;
    if (dy < -r * 0.72) base = 6;
    if (dy > r * 0.55) base -= 1;
    const y = cy + dy, lit = Math.floor(half * 0.28), mid = Math.floor(half * 0.5), deep = Math.floor(half * 0.8);
    b.rect(cx - half, y, lit + half, step, SKY[base + 1]);
    b.rect(cx + lit, y, mid - lit, step, SKY[base]);
    b.rect(cx + mid, y, deep - mid, step, SKY[base - 1]);
    b.rect(cx + deep, y, half - deep, step, SKY[Math.max(0, base - 2)]);
  }
  b.style(ST.ringF);
  let k = 0;
  for (let a = Math.PI * 0.04; a < Math.PI * 0.96; a += 0.06, k++) { const [x, y] = ringPt(a); b.rect(x - 3, y - 1, 6, 2, (k % 9 === 4) ? CYAN[2] : SKY[4]); }
}

/** FALCON, the black×blue stealth dart, nose up. boot 0..3 lights it in stages. */
function drawShip(/** @type {any} */ b, /** @type {number} */ t) {
  const [fx, fy, bank] = shipPos(t);
  const cx = Math.round(fx), cy = Math.round(fy), boot = bootLevel(t), dark = boot === 0;
  const spine = dark ? INK[3] : BLUE[6], wingL = dark ? INK[2] : BLUE[4], wingR = dark ? INK[1] : BLUE[3];
  const P = (/** @type {number[][]} */ pts) => pts.map(([x, y]) => [cx + x, cy + y]);
  b.style(ST.hull);
  b.poly(P([[-5, -8], [-23, 12 + bank], [-20, 20 + bank], [-6, 14]]), wingL);
  b.poly(P([[5, -8], [23, 12 - bank], [20, 20 - bank], [6, 14]]), wingR);
  b.poly(P([[-4, -26], [4, -26], [6, 8], [4, 22], [-4, 22], [-6, 8]]), spine);
  b.style(ST.hullR);
  b.tri(cx - 23, cy + 4 + bank, cx - 23, cy + 12 + bank, cx - 13, cy + 9 + bank, dark ? INK[3] : BLUE[5]);
  b.tri(cx + 23, cy + 4 - bank, cx + 23, cy + 12 - bank, cx + 13, cy + 9 - bank, dark ? INK[2] : BLUE[4]);
  b.style(ST.flat40);
  b.line(cx - 20, cy + 16 + bank, cx - 7, cy + 12, 1, INK[1]);
  b.line(cx + 20, cy + 16 - bank, cx + 7, cy + 12, 1, INK[1]);
  b.rect(cx - 5, cy + 22, 10, 4, INK[1]);
  if (boot >= 1) { b.style(ST.emis); b.ellipse(cx, cy - 13, 3.5, 6, 0, CYAN[4]); }
  else { b.style(ST.hullR); b.ellipse(cx, cy - 13, 3.5, 6, 0, INK[4]); }
  if (boot >= 2) {
    b.style(ST.emis);
    b.line(cx - 5, cy - 20, cx - 6, cy + 6, 1, CYAN[3]);
    b.line(cx + 5, cy - 20, cx + 6, cy + 6, 1, CYAN[3]);
  }
  if (boot >= 3) {
    b.style(ST.emisHi);
    b.rect(cx - 23, cy + 17 + bank, 3, 3, CYAN[4]);
    b.rect(cx + 20, cy + 17 - bank, 3, 3, CYAN[4]);
    b.rect(cx - 1, cy - 27, 2, 3, CYAN[4]);
  }
}

/** An insect drone of the hijacked defence family: violet mass, red core eye. */
function drawDrone(/** @type {any} */ b, /** @type {number} */ cx0, /** @type {number} */ cy0, /** @type {number} */ v) {
  const cx = Math.round(cx0), cy = Math.round(cy0);
  const P = (/** @type {number[][]} */ pts) => pts.map(([x, y]) => [cx + x, cy + y]);
  b.style(ST.hull);
  b.poly(P([[0, -9], [7, -3], [9, 5], [4, 10], [-4, 10], [-9, 5], [-7, -3]]), VIOL[4]);
  b.tri(cx - 7, cy - 3, cx - 16 - v, cy + 5, cx - 8, cy + 6, VIOL[2]);
  b.tri(cx + 7, cy - 3, cx + 16 + v, cy + 5, cx + 8, cy + 6, VIOL[2]);
  b.style(ST.flat40);
  b.line(cx - 4, cy + 10, cx - 6, cy + 14, 1, VIOL[1]);
  b.line(cx + 4, cy + 10, cx + 6, cy + 14, 1, VIOL[1]);
  b.rect(cx - 1, cy - 12, 2, 3, VIOL[3]);
  b.style(ST.emis);
  b.circle(cx, cy + 1, 2.5, RED[2]);
}
const drone1Pos = (/** @type {number} */ t) => {
  const [x, y] = track([[3.7, 306, -18], [4.15, 218, 120]], t);
  return t > 4.15 ? [x + Math.round(2 * Math.sin((t - 4.15) * 5.3)), y + Math.round(3 * Math.sin((t - 4.15) * 7))] : [x, y];
};
const drone2Pos = (/** @type {number} */ t) => {
  const [x, y] = track([[3.8, 14, -18], [4.35, 84, 96], [5.3, 84, 92], [5.75, 60, -26]], t);
  return [x + Math.round(2 * Math.sin(t * 4.1)), y + Math.round(2 * Math.sin(t * 5.7 + 2))];
};
const drone3Pos = (/** @type {number} */ t) => {
  const [x, y] = track([[4.0, 168, -22], [4.5, 164, 62], [5.35, 164, 58], [5.8, 178, -26]], t);
  return [x + Math.round(3 * Math.sin(t * 3.3 + 1)), y + Math.round(2 * Math.sin(t * 4.9))];
};

/** The boot dock: towers, a crossbeam, clamps that retract at ignition, a platform that falls away at launch. */
function dockSink(/** @type {number} */ t) { return t < 2.2 ? 0 : Math.round(200 * Math.pow(seg(t, 2.2, 2.75), 2)); }
function drawDock(/** @type {any} */ b, /** @type {number} */ t) {
  if (t >= 2.75) return;
  const sink = dockSink(t), retract = Math.round(27 * seg(t, 1.2, 1.65));
  b.style(ST.dock);
  b.rect(0, 352 + sink, W, 48, INK[3]);
  b.rect(24, 168 + sink, 22, 184, INK[2]);
  b.rect(278, 208 + sink, 18, 144, INK[2]);
  b.style(ST.dockF);
  b.rect(0, 352 + sink, W, 3, INK[5]);
  for (let x = 8; x < W; x += 24) b.rect(x, 360 + sink, 9, 3, INK[4]);
  b.rect(44, 168 + sink, 2, 184, INK[4]);
  b.rect(278, 208 + sink, 2, 144, INK[4]);
  b.line(46, 246 + sink, 74, 306 + sink, 2, INK[3]); // a brace strut off the left tower
  b.rect(46, 200 + sink, 90 - retract, 7, INK[4]); // clamp arms
  b.rect(188 + retract, 200 + sink, 90 - retract, 7, INK[4]);
  b.rect(132 - retract, 198 + sink, 5, 11, INK[6]);
  b.rect(183 + retract, 198 + sink, 5, 11, INK[6]);
  b.line(40, 168 + sink, 51, 82 + sink, 2, INK[3]); // the lamp mast
  b.style(ST.dock);
  b.rect(45, 72 + sink, 12, 9, INK[4]);
  b.style(ST.emis);
  b.rect(48, 75 + sink, 6, 4, CYAN[3]);
}

// The corruption over the debris field: coarse glitch blocks, each with its own offset and its
// distance from the explosion — the purification wavefront resolves them in order.
const BLOCKS = (() => {
  const out = [];
  for (let gy = 0; gy < 11; gy++) for (let gx = 0; gx < 22; gx++) {
    const x = 8 + gx * 14, y = 264 + gy * 12, i = gy * 22 + gx;
    if (h1(i * 3.7 + 5) < 0.45) continue; // patches of corruption, not a wall: the rocks show through
    const bright = h1(i + 11) > 0.88; // a few cells burn at full saturation; the rest are murk
    out.push({
      x, y, i,
      w: 9 + Math.floor(h1(i + 7) * 8), h: 8 + Math.floor(h1(i + 8) * 6),
      c: bright ? [VIOL[10], CYAN[6], RED[2]][Math.floor(h1(i + 2) * 3)]
        : [VIOL[3], VIOL[5], CYAN[2], INK[7], VIOL[8], INK[5]][Math.floor(h1(i + 2) * 6)],
      dx: Math.round((h1(i + 3) - 0.5) * 9), dy: Math.round((h1(i + 4) - 0.5) * 7),
      d: Math.hypot(x + 7 - 218, y + 6 - 120),
    });
  }
  return out;
})();
function drawBlocks(/** @type {any} */ b, /** @type {number} */ t) {
  const waveR = (t - 4.75) * 430, q = Math.floor(t * 8);
  b.style(ST.block);
  for (const bl of BLOCKS) {
    if (t >= 4.75 && waveR >= bl.d) continue; // purified
    const jx = h1(bl.i * 13 + q * 7) > 0.84 ? 6 : 0; // an occasional slice jump, held at 8 Hz steps
    b.rect(bl.x + bl.dx + jx, bl.y + bl.dy, bl.w, bl.h, bl.c);
  }
}

const EX = [218, 120]; // where drone 1 dies

// ---- The scene ----------------------------------------------------------------------------------------
const theme = createUiTheme({
  ink: 0x0d1322, fill: 0x141c30, fillAlpha: 0.92, inner: 0x0a0e1a, frame: 0x4f6cff, frameLo: 0x2e3d55,
  text: 0xaebfd4, textHi: 0xe6ebf2, textDim: 0x5b6b82, textOff: 0x2e3d55, accent: 0x37e0ff,
});
const TITLE_FONT = scaleFont(FONT_BOLD, 4);

/** @param {any} app */
function openingScene(app) {
  const baked = bake(app.seed);
  return {
    camera: { x: 0, y: 0 },
    score,
    enter() {
      app.renderer?.setEnvironment(ENV);
      app.renderer?.preloadPalette('npa');
      app.setLayers(baked);
    },
    time() {},
    /** @param {any} r */
    render(r) {
      const t = r.time;
      NOW = t;
      const b = r.batch, fx = r.fx;
      // the planet: a fast pass during launch, then it berths behind the title
      if (t >= 2.3 && t < 3.65) { const p = seg(t, 2.3, 3.6); drawPlanet(b, lerp(238, 206, p), lerp(-130, 545, p * p), 96); }
      if (t >= 5.25) { const p = easeOut(seg(t, 5.25, 6.1)); drawPlanet(b, lerp(302, 243, p), lerp(-84, 92, p), 64); }
      // corruption over the sector (arrives with the fight, resolves with the wavefront)
      if (t >= 3.4 && t < 5.7) drawBlocks(b, t);
      drawDock(b, t);
      if (t >= 3.8 && t < 5.75) { const [x, y] = drone2Pos(t); drawDrone(b, x, y, 1); }
      if (t >= 4.0 && t < 5.8) { const [x, y] = drone3Pos(t); drawDrone(b, x, y, 0); }
      if (t >= 3.7 && t < 4.6) { const [x, y] = drone1Pos(t); drawDrone(b, x, y, 2); }
      drawShip(b, t);

      // ---- fx (after lighting): glows, particles, beams
      fx.style(FX_ADD);
      // engine flame + glow, from the ship's own path
      {
        const [sx, sy] = shipPos(t);
        let len = -1, rad = 0, al = 0;
        if (t >= 0.8 && t < 1.2) { len = 3; rad = 4; al = 0.25; }
        else if (t >= 1.2 && t < 2.2) { const p = seg(t, 1.2, 2.2); len = 5 + p * 9; rad = 4 + p * 7; al = 0.35 + p * 0.4; }
        else if (t >= 2.2 && t < 3.6) { len = 30; rad = 15; al = 0.85; }
        else if (t >= 3.6 && t < 5.4) { len = 9; rad = 7; al = 0.5; }
        else if (t >= 5.4) { len = 7; rad = 6; al = 0.42 + 0.08 * Math.sin(t * 2.4); }
        if (len >= 0) {
          const cx = Math.round(sx), cy = Math.round(sy), fl = 1 + (h1(Math.floor(t * 12) * 3 + 1) - 0.5) * 0.35;
          fx.band(cx, cy + 25, cx, cy + 25 + Math.round(len * fl), 5, 1, CYAN[3], al * 0.8);
          fx.glow(cx, cy + 27, Math.round(rad * fl) + 4, CYAN[2], al * 0.55, 2);
          fx.circle(cx, cy + 26, 2.5, CYAN[5], Math.min(1, al + 0.25));
        }
        // exhaust: two closed-form bursts (ignition sputter, launch burn)
        for (let i = 0; i < 34; i++) {
          const birth = 1.25 + (i % 17) * 0.052 + Math.floor(i / 17) * 0.9;
          const age = t - birth;
          if (age < 0 || age > 0.6) continue;
          const [bx, by] = shipPos(birth);
          const x = Math.round(bx + (h1(i * 3 + 1) - 0.5) * 14 * age);
          const y = Math.round(by + 27 + (26 + h1(i * 3 + 2) * 40) * age);
          fx.point(x, y, age < 0.25 ? 2 : 1, i % 3 ? CYAN[3] : CYAN[5], (1 - age / 0.6) * 0.75);
        }
      }
      // launch streaks: three parallax bands, world rushing down
      if (t > 2.15 && t < 3.65) {
        const env = seg(t, 2.2, 2.5) * (1 - seg(t, 3.3, 3.6));
        const bands = [
          { n: 26, sp: 300, len: 24, c: INK[13], a: 0.32, w: 1 },
          { n: 18, sp: 540, len: 42, c: INK[15], a: 0.5, w: 1 },
          { n: 10, sp: 820, len: 64, c: CYAN[3], a: 0.6, w: 2 },
        ];
        for (const bd of bands) for (let i = 0; i < bd.n; i++) {
          const x = Math.floor(h1(i * 3 + bd.sp) * W);
          const y = ((h1(i * 3 + 1 + bd.sp) * 500 + bd.sp * (t - 2.2)) % 470) - 40;
          fx.line(x, Math.round(y), x, Math.round(y + bd.len), bd.w, bd.c, bd.a * env);
        }
      }
      // tracers: two twin-bolt shots at drone 1
      for (const s of [4.15, 4.45]) {
        if (t >= s && t < s + 0.22) {
          const [mx, my] = shipPos(s), [tx, ty] = drone1Pos(Math.min(s + 0.05, 4.59));
          if (t < s + 0.1) fx.band(Math.round(mx), Math.round(my) - 27, Math.round(tx), Math.round(ty), 2.5, 1, CYAN[5], 0.95);
          fx.star(Math.round(tx), Math.round(ty), 5, CYAN[4], 0.9 * (1 - (t - s) / 0.22));
        }
      }
      // the explosion at 4.6
      if (t >= 4.6 && t < 5.5) {
        const age = t - 4.6;
        if (age < 0.3) fx.circle(EX[0], EX[1], 4 + age * 30, WARM[9], 0.9 * (1 - age / 0.3));
        fx.ring(EX[0], EX[1], 5 + age * 95, 3, WARM[6], Math.max(0, 0.8 - age * 0.9));
        for (let i = 0; i < 26; i++) {
          const a = h1(i * 3 + 1) * 6.283, sp = 26 + h1(i * 3 + 2) * 95, lf = 0.45 + h1(i * 3 + 3) * 0.4;
          if (age > lf) continue;
          const d = sp * age * (1 - age * 0.35);
          fx.point(Math.round(EX[0] + Math.cos(a) * d), Math.round(EX[1] + Math.sin(a) * d + 26 * age * age),
            age < 0.2 ? 2 : 1, WARM[Math.min(9, 5 + Math.floor(age * 9))], 1 - age / lf);
        }
        b.style(ST.flat40);
        for (let i = 0; i < 8; i++) {
          const a = h1(i * 7 + 2) * 6.283, sp = 24 + h1(i * 7 + 3) * 52;
          b.rect(Math.round(EX[0] + Math.cos(a) * sp * age), Math.round(EX[1] + Math.sin(a) * sp * age + 44 * age * age), 2, 2, i % 2 ? INK[8] : VIOL[2], age * 2.6);
        }
      }
      // the purification wavefront
      if (t >= 4.75 && t < 5.65) {
        const rr = (t - 4.75) * 430, fade = 1 - (t - 4.75) / 0.9;
        fx.ring(EX[0], EX[1], rr, 3, CYAN[4], 0.55 * fade);
        fx.ring(EX[0], EX[1], rr * 0.8, 2, CYAN[2], 0.3 * fade);
      }
      // star twinkle (stepped) + the title's glow
      for (let i = 120; i < 138; i++) {
        const [x, y] = starPos(i);
        fx.point(x, y, 1, INK[17], 0.15 + (Math.floor(t * 2.5 + i * 1.7) % 3) * 0.2);
      }
      if (t >= 5.45) {
        const tp = seg(t, 5.45, 6.2);
        fx.glow(160, 196, 90, BLUE[4], 0.17 * tp * (1 + 0.06 * Math.sin(t * 2)), 1.2);
        fx.star(52, 150, 7, CYAN[4], 0.5 * tp);
        fx.star(272, 240, 6, CYAN[4], 0.4 * tp);
      }
      // ---- lights with causes, per frame
      if (t < 2.75) {
        const sink = dockSink(t), fl = 0.92 + 0.08 * h1(Math.floor(t * 9) * 3);
        r.addLight({ x: 51, y: 76 + sink, color: CYAN_LIN, intensity: 1.15 * fl * (1 - seg(t, 2.3, 2.75)), radius: 135, kind: 'point' });
      }
      {
        const [sx, sy] = shipPos(t);
        const inten = t < 0.8 ? 0 : t < 1.2 ? 0.25 : t < 2.2 ? lerp(0.5, 1.25, seg(t, 1.2, 2.2)) : t < 3.6 ? 1.6 : t < 5.4 ? 0.85 : 0.65;
        if (inten > 0) r.addLight({ x: Math.round(sx), y: Math.round(sy + 30), color: CYAN_LIN, intensity: inten, radius: 95, kind: 'point' });
      }
      if (t >= 4.6 && t < 5.3) r.addLight({ x: EX[0], y: EX[1], color: WARM_LIN, intensity: 3.0 * (1 - (t - 4.6) / 0.7), radius: 185, kind: 'point' });
      if (t >= 5.5 && t < 6.4) r.addLight({ x: 160, y: 200, color: KEY_LIN, intensity: 2.0 * (1 - seg(t, 5.5, 6.4)), radius: 250, kind: 'point' });
      // ---- veils last: the fade in from black, the title flash
      if (t < 1.7) { fx.style(FX_ALPHA); fx.rect(0, 0, W, H, 0x000000, 0.66 * (1 - seg(t, 0, 1.7))); }
      if (t >= 5.5 && t < 5.8) { fx.style(FX_ALPHA); fx.rect(0, 0, W, H, 0xeaf6ff, 0.5 * (1 - (t - 5.5) / 0.3)); }
    },
    /** @param {any} ui */
    drawUi(ui) {
      const t = NOW;
      if (t < 5.4) {
        const lines = [[0.3, 'AEGIS OS 7.3.1'], [0.55, 'CORE ......... OK'], [0.8, 'MIRA LINK .... OK'], [1.05, 'WEAPONS ...... OK']];
        lines.forEach(([at, s], i) => { if (t >= /** @type {number} */ (at)) font.draw(ui, /** @type {string} */ (s), 10, 10 + i * 8, { font: FONT_TINY, color: 0x37e0ff, alpha: 0.85 }); });
      }
      if (t >= 3.65 && t < 4.6 && Math.floor(t * 3) % 2 === 0)
        font.draw(ui, '!! HOSTILES INBOUND', 160, 12, { font: FONT_TINY, color: 0xff3860, align: 'center' });
      if (t >= 5.45) {
        const p = seg(t, 5.5, 6.1), yOff = -Math.round((1 - easeOut(p)) * 12);
        font.draw(ui, 'NEO PIXEL', 162, 170 + yOff, { font: TITLE_FONT, color: 0x3a1c66, align: 'center' });
        font.draw(ui, 'NEO PIXEL', 160, 168 + yOff, { font: TITLE_FONT, color: 0xe8fdff, align: 'center' });
        font.draw(ui, 'ASSAULT', 162, 216 + yOff, { font: TITLE_FONT, color: 0x3a1c66, align: 'center' });
        font.draw(ui, 'ASSAULT', 160, 214 + yOff, { font: TITLE_FONT, color: 0x8ff5ff, align: 'center' });
        if (t >= 6.15) font.draw(ui, 'PURIFY THE SECTORS', 160, 262, { font: FONT_TINY, color: 0x37e0ff, align: 'center', alpha: Math.min(1, (t - 6.15) * 3) });
      }
      if (t >= END) {
        panel(ui, 85, 292, 150, 24, theme.panels.window);
        if (Math.floor(t * 1.6) % 2 === 0) font.draw(ui, '>', 95, 300, { font: FONT_UI, color: 0x37e0ff });
        font.draw(ui, 'GAME START', 163, 300, { font: FONT_UI, color: 0xe6ebf2, align: 'center' });
        font.draw(ui, 'HI-SCORE 012500', 160, 332, { font: FONT_TINY, color: 0x5b6b82, align: 'center' });
        font.draw(ui, '(C) 2187 AEGIS DYNAMICS', 160, 384, { font: FONT_TINY, color: 0x3d4a61, align: 'center' });
      }
    },
    inspect() { return { t: NOW }; },
  };
}

// ---- The app + the demo page's behaviour ---------------------------------------------------------------
const params = new URLSearchParams(location.search);
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
function showFallback() {
  const f = document.getElementById('fallback');
  if (f) f.hidden = false;
  canvas.style.display = 'none';
  const g = document.getElementById('gate'); if (g) g.hidden = true;
  const sk = document.getElementById('skip'); if (sk) sk.hidden = true;
}
let gl2 = null;
try { gl2 = document.createElement('canvas').getContext('webgl2'); } catch { gl2 = null; }

if (!gl2 || params.get('nowebgl') === '1') {
  showFallback();
} else {
  try {
    const app = await createApp({
      canvas, ...FRAME, seed: 8039,
      scenes: { opening: openingScene },
      initial: 'opening',
      audio: { manifest: {}, storageKey: 'npa-opening.audio' },
      rendererOptions: { depth: STACK.depth },
    });
    app.start();
    canvas.focus();
    const gate = document.getElementById('gate'), skipBtn = document.getElementById('skip');
    let started = params.has('paused') || params.has('t') || params.get('nogate') === '1';
    if (started) { if (gate) gate.hidden = true; }
    else { app.loop.pause(true); if (gate) gate.hidden = false; }
    const start = () => {
      if (started) return;
      started = true;
      if (gate) gate.hidden = true;
      if (skipBtn) skipBtn.hidden = false;
      app.loop.pause(false);
    };
    const skip = async () => {
      if (!started) { start(); return; }
      if (NOW >= END) return;
      try { await app.seek(END); app.releaseTime(); } catch { /* the clock continues regardless */ }
      if (skipBtn) skipBtn.hidden = true;
    };
    addEventListener('pointerdown', (e) => { if (e.target === skipBtn) return; if (!started) start(); else skip(); });
    addEventListener('keydown', () => { if (!started) start(); else skip(); });
    skipBtn?.addEventListener('click', (e) => { e.stopPropagation(); skip(); });
    setInterval(() => { if (skipBtn && NOW >= END) skipBtn.hidden = true; }, 400);
  } catch (err) {
    console.error(err);
    showFallback();
  }
}
