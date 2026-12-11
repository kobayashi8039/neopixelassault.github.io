// Neo Pixel Assault — sprite pipeline (Phase 3 Step B-2).
// Classic script loaded after game-defs.js and before game.js;
// these declarations share the global lexical scope with game.js,
// noise-v4.js and the developer portal. This is candidate 3 from
// phase3-move-lists.md (17 items), moved verbatim from game.js.
// SPR2 / SHIP_SPR2 are declarations only here; they are built by
// initSpritePipeline(), still called from game.js initialization.
// ---------- Round 14: pre-rendered sprite pipeline ----------
// Every sprite is rendered to an offscreen canvas ONCE at load;
// the frame loop only ever drawImages those canvases (no per-pixel
// fillRect passes for sprites). Two families share the registry
// shape { cv, flash, w, h } (flash = white-silhouette variant for
// hit feedback):
//  - legacy char-map sprites (bosses, minis, mother parts, arms of
//    the old guardian — anything still drawn from `sprites`), keyed
//    by array identity in a WeakMap;
//  - the new 2x art from sprites2.js (extracted from the sprite
//    lab): 1x maps are rebuilt into shaded 2x pixel grids by
//    spr2Build2x (the lab's own builder, ported verbatim) and then
//    rasterised. The 2x grids are drawn at SPR2_SCALE = 1.5, so a
//    44x40 ship occupies the same 66x60 screen footprint the old
//    22x20 map had at scale 3 — double the detail, same size.
const SPR2_SCALE = 1.5;

function spr2Shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lift = f > 1 ? (f - 1) * 30 : 0;
  r = Math.max(0, Math.min(255, Math.round(r * f + lift)));
  g = Math.max(0, Math.min(255, Math.round(g * f + lift)));
  b = Math.max(0, Math.min(255, Math.round(b * f + lift)));
  return `rgb(${r},${g},${b})`;
}

// The sprite-lab's 2x builder: each 1x pixel becomes a 2x2 block
// with top-lit bevel shading, edge light/shadow from neighbour
// transparency, a vertical gradient, wear dither and crystal facet
// variation; literal detail overlays are stamped last, then ships
// are mirrored for perfect symmetry. palOverride swaps base palette
// colours first (that is how ship paints are made — see below).
function spr2Build2x(src, palOverride) {
  const pal = palOverride ? Object.assign({}, src.pal, palOverride) : src.pal;
  const spr = { map: src.map, pal, glow: src.glow || '', facet: src.facet || '' };
  const glow = spr.glow, facet = spr.facet;
  const h = spr.map.length, w = spr.map[0].length;
  const W = w * 2, H = h * 2;
  const px = new Array(H);
  for (let y = 0; y < H; y++) px[y] = new Array(W).fill(null);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '.' : spr.map[y][x];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = spr.map[y][x];
      if (c === '.' || !spr.pal[c]) continue;
      const base = spr.pal[c];
      const isGlow = glow.indexOf(c) >= 0, isFacet = facet.indexOf(c) >= 0;
      const aT = at(x, y - 1) === '.', aB = at(x, y + 1) === '.', aL = at(x - 1, y) === '.', aR = at(x + 1, y) === '.';
      const f = [1.14, 1.04, 0.93, 0.82];
      if (aT) { f[0] *= 1.22; f[1] *= 1.22; }
      if (aB) { f[2] *= 0.70; f[3] *= 0.70; }
      if (aL) { f[0] *= 1.10; f[2] *= 1.10; }
      if (aR) { f[1] *= 0.85; f[3] *= 0.85; }
      const grad = 1 + (0.5 - (h > 1 ? y / (h - 1) : 0.5)) * 0.14;
      const hash = (x * 31 + y * 17 + c.charCodeAt(0) * 7) % 13;
      let wear = 1;
      if (hash === 0) wear = 1.30; else if (hash === 5) wear = 0.74;
      let facetF = 1;
      if (isFacet) { const cl = ((x >> 1) * 3 + (y >> 1) * 7) % 3; facetF = [0.84, 1.0, 1.20][cl]; }
      for (let s = 0; s < 4; s++) {
        let ff = f[s] * grad * facetF;
        if (s === 0 || s === 3) ff *= wear;
        if (isGlow) ff = Math.max(ff, 0.95);
        if (c === 'K') ff = Math.min(ff, 1.06);
        if (c === 'O') { const o = parseInt((spr.pal.O || '#ffffff').slice(1), 16); if (((o >> 16) & 255) + ((o >> 8) & 255) + (o & 255) < 96) ff = Math.min(ff, 0.9); }
        px[y * 2 + (s >> 1)][x * 2 + (s & 1)] = spr2Shade(base, ff);
      }
    }
  }
  const ov = src.overlays || [];
  for (const [ox, oy, ow, oh, col] of ov) {
    for (let yy = oy; yy < oy + oh; yy++) for (let xx = ox; xx < ox + ow; xx++) {
      if (px[yy] && xx >= 0 && xx < W) px[yy][xx] = col;
    }
  }
  if (src.mirror) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W / 2; x++) px[y][W - 1 - x] = px[y][x];
  }
  return { w: W, h: H, px };
}

function spr2FlashOf(cv, w, h) {
  const flash = document.createElement('canvas');
  flash.width = w; flash.height = h;
  const f2 = flash.getContext('2d');
  f2.drawImage(cv, 0, 0);
  f2.globalCompositeOperation = 'source-in';
  f2.fillStyle = '#ffffff';
  f2.fillRect(0, 0, w, h);
  return flash;
}

function spr2RenderEntry(built) {
  const { w, h, px } = built;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c2 = cv.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = px[y][x];
      if (!col) continue;
      c2.fillStyle = col;
      c2.fillRect(x, y, 1, 1);
    }
  }
  return { cv, flash: spr2FlashOf(cv, w, h), w, h };
}

function spr2Crop(entry, x, y, w, h) {
  const crop = (srcCv) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(srcCv, x, y, w, h, 0, 0, w, h);
    return c;
  };
  return { cv: crop(entry.cv), flash: crop(entry.flash), w, h };
}

// Darkened variant used for wrecked machine-god arms.
function spr2DarkOf(entry) {
  const c = document.createElement('canvas');
  c.width = entry.w; c.height = entry.h;
  const c2 = c.getContext('2d');
  c2.drawImage(entry.cv, 0, 0);
  c2.globalCompositeOperation = 'source-atop';
  c2.fillStyle = 'rgba(14,10,22,0.52)';
  c2.fillRect(0, 0, entry.w, entry.h);
  return c;
}

const SPR2 = {};
// Player paints by palette ROLE: each lab palette char is one role
// (outline / hull shades / accent / canopy / glow), and a paint is a
// per-char base-colour swap applied BEFORE the 2x shading build, so
// every paint keeps the full bevel/gradient shading. The literal
// detail overlays (seams, rivets, highlights) are paint-neutral and
// shared by all variants.
const SHIP_SPR2_KEYS = { falcon: 'dart', raptor: 'speed', nova: 'heavy' };
const SHIP_PAINT_REMAPS = {
  dart: {
    gold: { K: '#241a05', D: '#8a6d1f', M: '#c9962e', E: '#ffd700', L: '#fff3b0', C: '#fff7cc' },
    sakura: { K: '#2b1220', D: '#a05a80', M: '#e88bb0', E: '#ff6ea9', L: '#fff0f6', C: '#ffd7e6' },
    mono: { K: '#101010', D: '#565656', M: '#9a9a9a', E: '#cfcfcf', L: '#ffffff', C: '#e8e8e8' },
    // Round 17: amethyst — the black hull goes deep violet, the
    // blue edge light turns gem purple, highlights go lavender.
    amethyst: { K: '#160a2e', D: '#3a1c66', M: '#6a3fb5', E: '#b678ff', L: '#ecd9ff', C: '#e291ff' },
  },
  speed: {
    gold: { K: '#241a05', W: '#fff7cc', H: '#ffe066', M: '#c9962e', S: '#8a6d1f', T: '#ffd700', E: '#c9962e', U: '#8a6d1f', C: '#fff3b0', B: '#ffd700', N: '#8a6d1f', G: '#fff3b0', O: '#241a05' },
    sakura: { K: '#2b1220', W: '#fff0f6', H: '#ffd7e6', M: '#e88bb0', S: '#a05a80', T: '#ff6ea9', E: '#e0528f', U: '#a05a80', C: '#fff0f6', B: '#ff8fb8', N: '#a05a80', G: '#ffd7e6', O: '#2b1220' },
    mono: { K: '#101010', W: '#ffffff', H: '#e8e8e8', M: '#9a9a9a', S: '#565656', T: '#cfcfcf', E: '#9a9a9a', U: '#565656', C: '#e8e8e8', B: '#9a9a9a', N: '#3a3a3a', G: '#ffffff', O: '#101010' },
    // Round 17: amethyst — the white hull crystallises into
    // lavender/violet tones, the teal accents into gem purple.
    amethyst: { K: '#160a2e', W: '#f8f1ff', H: '#e6d4fc', M: '#b894e6', S: '#7c53b3', T: '#c77dff', E: '#9d4edd', U: '#5a189a', C: '#e0aaff', B: '#9d4edd', N: '#3c096c', G: '#e291ff', O: '#22103d' },
  },
  heavy: {
    gold: { K: '#241a05', W: '#fff7cc', H: '#ffe066', M: '#c9962e', S: '#8a6d1f', D: '#6e5410', R: '#fff3b0', O: '#ffd700', U: '#c9962e', L: '#fff7cc', B: '#241a05', F: '#8a6d1f' },
    sakura: { K: '#2b1220', W: '#fff0f6', H: '#ffd7e6', M: '#e88bb0', S: '#a05a80', D: '#7a4462', R: '#ffd7e6', O: '#ff6ea9', U: '#c24d84', L: '#fff0f6', B: '#2b1220', F: '#a05a80' },
    mono: { K: '#101010', W: '#ffffff', H: '#e8e8e8', M: '#9a9a9a', S: '#565656', D: '#3a3a3a', R: '#e8e8e8', O: '#cfcfcf', U: '#7a7a7a', L: '#ffffff', B: '#101010', F: '#565656' },
    // Round 17: amethyst — white/grey armour becomes lavender
    // crystal, the orange accents become gem purple / orchid.
    amethyst: { K: '#160a2e', W: '#f8f1ff', H: '#e6d4fc', M: '#b894e6', S: '#7c53b3', D: '#4a2a7d', R: '#e291ff', O: '#b04dff', U: '#6d28b8', L: '#f3d9ff', B: '#1d0b33', F: '#5b3a8c' },
  },
};
const SHIP_SPR2 = {}; // skin -> { paintId -> entry }

function spr2Draw(entry, cx, cy, scale = SPR2_SCALE, opts = {}) {
  if (!entry) return;
  const w = entry.w * scale, h = entry.h * scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.rot) {
    ctx.translate(cx, cy);
    ctx.rotate(opts.rot);
    ctx.drawImage(entry.cv, -w / 2, -h / 2, w, h);
  } else {
    ctx.drawImage(entry.cv, cx - w / 2, cy - h / 2, w, h);
  }
  ctx.restore();
}

function spr2Flash(entry, cx, cy, scale = SPR2_SCALE) {
  if (!entry) return;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(entry.flash, cx - (entry.w * scale) / 2, cy - (entry.h * scale) / 2, entry.w * scale, entry.h * scale);
  ctx.restore();
}

function shipSprEntry(skin) {
  const per = SHIP_SPR2[skin || state.settings.playerSkin];
  if (!per) return null;
  return per[state.settings.shipPaint] || per.standard;
}

// Legacy char-map sprites get the same treatment: rasterised once
// (base palette), then only drawImage. Keyed by array identity.
const legacySprCache = new WeakMap();
function legacySprEntry(sprite) {
  let e = legacySprCache.get(sprite);
  if (e) return e;
  const w = sprite[0].length, h = sprite.length;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c2 = cv.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = palette[sprite[y][x]];
      if (!col) continue;
      c2.fillStyle = col;
      c2.fillRect(x, y, 1, 1);
    }
  }
  e = { cv, flash: spr2FlashOf(cv, w, h), w, h };
  legacySprCache.set(sprite, e);
  return e;
}

function initSpritePipeline() {
  for (const key of Object.keys(SPRITES2_SRC)) {
    SPR2[key] = spr2RenderEntry(spr2Build2x(SPRITES2_SRC[key]));
  }
  // Insect flap frame B: the same canvas drawn squashed toward the
  // body centre — the wings read as raised mid-flap.
  {
    const ins = SPR2.insect;
    const c = document.createElement('canvas');
    c.width = ins.w; c.height = ins.h;
    const c2 = c.getContext('2d');
    c2.drawImage(ins.cv, 0, ins.h * 0.08, ins.w, ins.h * 0.84);
    ins.alt = { cv: c, flash: spr2FlashOf(c, ins.w, ins.h), w: ins.w, h: ins.h };
  }
  // Machine god split: the lab sprite is one 92x60 sheet — the
  // centre 52px are the face/body, the outer 20px columns are the
  // claw arms (parts, see MG_ARM). Crops come from the finished
  // shaded canvas, so the bevel shading stays continuous.
  SPR2.mgBody = spr2Crop(SPR2.machineGod, 20, 0, 52, 60);
  SPR2.mgArmL = spr2Crop(SPR2.machineGod, 0, 0, 20, 60);
  SPR2.mgArmR = spr2Crop(SPR2.machineGod, 72, 0, 20, 60);
  SPR2.mgArmL.dark = spr2DarkOf(SPR2.mgArmL);
  SPR2.mgArmR.dark = spr2DarkOf(SPR2.mgArmR);
  // Round 20/21: METEOROS's launcher pods as crops of the
  // fortress sprite, so a wrecked pod can be drawn dark over the
  // hull. Round 21 (trident art, built grid 420x300): the pods
  // are the cylindrical side units — grid x 0..104 (left) and
  // 316..420 (right), y 80..284 (guard arch to nozzle tip).
  SPR2.meteorosPodL = spr2Crop(SPR2.meteoros, 0, 80, 104, 204);
  SPR2.meteorosPodR = spr2Crop(SPR2.meteoros, 316, 80, 104, 204);
  SPR2.meteorosPodL.dark = spr2DarkOf(SPR2.meteorosPodL);
  SPR2.meteorosPodR.dark = spr2DarkOf(SPR2.meteorosPodR);
  // Player ships x paints.
  for (const [skin, key] of Object.entries(SHIP_SPR2_KEYS)) {
    SHIP_SPR2[skin] = {};
    for (const paint of PAINTS) {
      const remap = (SHIP_PAINT_REMAPS[key] || {})[paint.id] || null;
      SHIP_SPR2[skin][paint.id] = spr2RenderEntry(spr2Build2x(SPRITES2_SRC[key], remap));
    }
  }
  // Round 16: PHANTOM wears the dart's airframe in its own fixed
  // livery — deep violet-black hull, magenta/violet glow. It is a
  // dedicated palette (base colours AND the literal overlay
  // colours are swapped), NOT one of the unlockable paints: every
  // paint slot maps to the same entry, so selecting a paint can
  // never repaint the phantom. The locked title card also gets a
  // flat silhouette of the same canvas.
  {
    const OVERLAY_SWAPS = {
      '#0e3a75': '#2a0a4a', '#46b1ff': '#c44dff', '#dff6ff': '#ffe3fb',
      '#0a1428': '#0d0518', '#bfe6ff': '#e9c6ff', '#141d33': '#150a26',
      '#17e0ff': '#ff4fd8', '#8fa8cc': '#9a7bc0',
    };
    const src = SPRITES2_SRC.dart;
    const phantomSrc = {
      map: src.map,
      pal: { K: '#07030f', D: '#1c0f33', M: '#3b2166', E: '#b04dff', L: '#eec9ff', C: '#ff4fd8' },
      glow: src.glow,
      facet: src.facet,
      mirror: src.mirror,
      overlays: (src.overlays || []).map(([x, y, w, h, col]) => [x, y, w, h, OVERLAY_SWAPS[col] || col]),
    };
    const entry = spr2RenderEntry(spr2Build2x(phantomSrc));
    SHIP_SPR2.phantom = {};
    for (const paint of PAINTS) SHIP_SPR2.phantom[paint.id] = entry;
    const sil = document.createElement('canvas');
    sil.width = entry.w; sil.height = entry.h;
    const s2 = sil.getContext('2d');
    s2.drawImage(entry.cv, 0, 0);
    s2.globalCompositeOperation = 'source-in';
    s2.fillStyle = '#04050d';
    s2.fillRect(0, 0, sil.width, sil.height);
    SHIP_SPR2.phantomSilhouette = { cv: sil, w: entry.w, h: entry.h };
  }
  // Warm the legacy cache so no first-frame rasterisation happens.
  for (const spr of Object.values(sprites)) legacySprEntry(spr);
}
