// Neo Pixel Assault — background and purification rendering:
// star layers, themed backgrounds (nebula / AEGIS / grid /
// sunset / crystal / abyss), the purification-tier pixel
// buffer, debris and dust (Phase 3 Step G).
//
// Classic script loaded after boss-support.js and before
// game.js; these declarations share the global lexical scope
// with game.js and the other split modules. This is
// candidate 7 from phase3-move-lists.md (31 items), moved
// verbatim from game.js. Declarations only: AEGIS_HUES is a
// literal array and the caches / tier buffer start as null,
// so there is no load-time dependency and no declaration /
// initialization separation is needed. The tier buffer
// (bgPixCanvas / bgPixCtx) and the layer caches are created
// lazily inside the draw functions. canvas / ctx (let, the
// tier buffer temporarily swaps it) and state are read at
// runtime only; game.js drives drawPurifiedBackground().

function drawStarLayers(alphaMul = 1) {
  const shades = ['rgba(120,160,255,', 'rgba(170,220,255,', 'rgba(255,255,255,'];
  // Round 8: a corrupted sector has fewer, dimmer stars; they come
  // back as purification rises. Stars past the fraction still scroll
  // (positions update) so the field is evenly spread when they fade in.
  const tier = state.started ? purificationTier(renderPurification()) : 4;
  const frac = PURIFY_STAR_FRAC[tier];
  const puriAlpha = PURIFY_STAR_ALPHA[tier];
  // Round 18: performance mode draws half the stars (positions
  // still scroll for all of them, so nothing bunches up).
  // Phase 3: the fraction is the preset's starFrac (LIGHT = 0.5).
  const perfFrac = qualityPreset().starFrac;
  state.starLayers.forEach((layer, li) => {
    const limit = Math.floor(layer.length * frac * perfFrac);
    for (let i = 0; i < layer.length; i += 1) {
      const star = layer[i];
      // Review R03: scroll by elapsed time (frameGf), not per
      // rAF — the field falls at the same px/s at any refresh
      // rate (identical at 60 Hz).
      star.y += star.speed * frameGf;
      if (star.y > canvas.height) { star.y = -3; star.x = drawRandom() * canvas.width; }
      if (i >= limit) continue;
      ctx.fillStyle = `${shades[li]}${(0.35 + li * 0.3) * alphaMul * puriAlpha})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  });
}
// Nebula colour blobs are pre-rendered to an offscreen canvas once
// per stage/theme (radial gradients every frame were the expensive
// part); the layer then scrolls very slowly under the stars.
function getNebulaLayer() {
  const key = `${currentTheme()}:${state.stage}`;
  if (state.nebulaCache && state.nebulaCache.key === key) return state.nebulaCache.canvas;
  const off = document.createElement('canvas');
  off.width = canvas.width;
  off.height = canvas.height;
  const octx = off.getContext('2d');
  for (const blob of state.nebulaBlobs) {
    const rg = octx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.r);
    rg.addColorStop(0, `${blob.hue}55`); rg.addColorStop(1, `${blob.hue}00`);
    octx.fillStyle = rg;
    octx.beginPath(); octx.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2); octx.fill();
  }
  state.nebulaCache = { key, canvas: off };
  return off;
}

// Far-back ringed planet for the nebula sector; drifts almost
// imperceptibly so the scene feels deep rather than flat.
function drawNebulaPlanet() {
  const now = performance.now();
  const px = 508 + Math.sin(now * 0.00011) * 6;
  const py = 150 + Math.sin(now * 0.00007) * 9;
  ctx.save();
  ctx.globalAlpha = 0.85;
  const pg = ctx.createRadialGradient(px - 18, py - 20, 6, px, py, 58);
  pg.addColorStop(0, '#3d2a6e'); pg.addColorStop(0.6, '#241a4d'); pg.addColorStop(1, '#120b2e');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.arc(px, py, 54, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,150,255,0.38)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(px, py, 96, 22, -0.32, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,220,255,0.22)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px, py, 109, 27, -0.32, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// Far nebula layer: bigger, dimmer blobs on a second pre-rendered
// canvas, scrolling at a different speed than the near layer so the
// nebula itself has internal parallax.
function getNebulaLayerFar() {
  const key = `${currentTheme()}:${state.stage}`;
  if (state.nebulaCacheFar && state.nebulaCacheFar.key === key) return state.nebulaCacheFar.canvas;
  const off = document.createElement('canvas');
  off.width = canvas.width;
  off.height = canvas.height;
  const octx = off.getContext('2d');
  state.nebulaBlobs.forEach((blob, i) => {
    const bx = (blob.x + 190 + i * 67) % canvas.width;
    const by = (blob.y + 260 + i * 41) % canvas.height;
    const br = blob.r * 1.55;
    const rg = octx.createRadialGradient(bx, by, 0, bx, by, br);
    rg.addColorStop(0, `${blob.hue}30`); rg.addColorStop(1, `${blob.hue}00`);
    octx.fillStyle = rg;
    octx.beginPath(); octx.arc(bx, by, br, 0, Math.PI * 2); octx.fill();
  });
  state.nebulaCacheFar = { key, canvas: off };
  return off;
}

// A second, farther celestial silhouette: a small dim moon/planet
// drifting much slower than each theme's main body.
function drawFarMoon(x, y, r, tint) {
  const now = performance.now();
  const mx = x + Math.sin(now * 0.00005) * 4;
  const my = y + Math.cos(now * 0.00004) * 3;
  ctx.save();
  ctx.globalAlpha = 0.55;
  const mg = ctx.createRadialGradient(mx - r * 0.3, my - r * 0.3, r * 0.2, mx, my, r);
  mg.addColorStop(0, tint); mg.addColorStop(1, 'rgba(10,12,26,0.9)');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------- Round 14: AEGIS ring far layer ----------
// The sector's anchor, hanging in the upper area of every stage:
// a ringed planet with the AEGIS orbital defense ring around it
// (the sprite-lab composition). Pre-rendered once per stage hue;
// drawn with a slow sinusoidal drift — the far layers' own trick —
// so it lingers instead of flowing away (its effective scroll is
// ~0.05x the near starfield). It is drawn inside the theme
// backgrounds, so the purification pixelation pass transforms it
// with everything else: chunky and grey at 0%, vivid at 100%.
const AEGIS_HUES = [
  { planet: '#34619f', planetHi: '#3f74c9', planetLo: '#1d3163', ring: '#5a3d99', glow: 'rgba(143,168,255,' },
  { planet: '#1f7a72', planetHi: '#2fa398', planetLo: '#0f3d3a', ring: '#2a6e5a', glow: 'rgba(120,255,220,' },
  { planet: '#8a5a20', planetHi: '#b57e2e', planetLo: '#4a2f0e', ring: '#7a4a2b', glow: 'rgba(255,210,140,' },
  { planet: '#7a2a5e', planetHi: '#a03a7e', planetLo: '#40102f', ring: '#5e2a6e', glow: 'rgba(255,150,220,' },
  // Round 15: the crystal field's violet.
  { planet: '#6a3fb5', planetHi: '#8a5cd6', planetLo: '#2e1a5e', ring: '#4a2a7a', glow: 'rgba(190,140,255,' },
];
// Round 15: the AEGIS planet's hue follows the stage's theme
// (the nebula theme keeps the older per-stage rotation).
function aegisHueIndex() {
  switch (currentTheme()) {
    case 'grid': return 0;
    case 'abyss': return 1;
    case 'sunset': return 2;
    case 'crystal': return 4;
    default: return ((state.stage - 1) % 4 + 4) % 4;
  }
}
let aegisCache = null;
function getAegisLayer() {
  const hueIdx = aegisHueIndex();
  const key = `aegis:${hueIdx}`;
  if (aegisCache && aegisCache.key === key) return aegisCache.canvas;
  const hue = AEGIS_HUES[hueIdx];
  const off = document.createElement('canvas');
  off.width = 480; off.height = 360;
  const g = off.getContext('2d');
  const cx = 240, cy = 158, r = 92;
  // halo
  const halo = g.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.3);
  halo.addColorStop(0, `${hue.glow}0.28)`); halo.addColorStop(1, `${hue.glow}0)`);
  g.fillStyle = halo;
  g.fillRect(0, 0, off.width, off.height);
  // back ring (behind the planet)
  g.strokeStyle = hue.ring; g.lineWidth = 9; g.globalAlpha = 0.8;
  g.beginPath(); g.ellipse(cx, cy, r * 1.9, 26, -0.32, 0, Math.PI * 2); g.stroke();
  g.globalAlpha = 1;
  // planet body
  const pg = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.15, cx, cy, r);
  pg.addColorStop(0, hue.planetHi); pg.addColorStop(0.55, hue.planet); pg.addColorStop(1, hue.planetLo);
  g.fillStyle = pg;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  // surface shading bands, clipped to the disc
  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
  g.fillStyle = hue.planetLo; g.globalAlpha = 0.35;
  g.beginPath(); g.ellipse(cx + r * 0.3, cy + r * 0.45, r * 0.62, r * 0.3, 0.3, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.22; g.fillStyle = hue.planetHi;
  g.beginPath(); g.ellipse(cx - r * 0.4, cy - r * 0.5, r * 0.5, r * 0.24, 0.3, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;
  g.restore();
  // front ring (over the planet's lower face)
  g.strokeStyle = 'rgba(190,220,255,0.55)'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(cx, cy, r * 1.9, 26, -0.32, Math.PI * 0.95, Math.PI * 1.95); g.stroke();
  g.strokeStyle = 'rgba(120,220,255,0.25)'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(cx, cy, r * 2.05, 31, -0.32, Math.PI * 0.95, Math.PI * 1.95); g.stroke();
  // the AEGIS defense ring: a wide thin orbit with station nodes
  g.strokeStyle = 'rgba(160,200,255,0.35)'; g.lineWidth = 1.6;
  g.beginPath(); g.ellipse(cx, cy, 218, 54, -0.32, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const ex = Math.cos(a) * 218, ey = Math.sin(a) * 54;
    const nx = cx + ex * Math.cos(-0.32) - ey * Math.sin(-0.32);
    const ny = cy + ex * Math.sin(-0.32) + ey * Math.cos(-0.32);
    g.fillStyle = '#1c2a4a';
    g.fillRect(nx - 5, ny - 3, 10, 6);
    g.fillStyle = '#cfe9ff';
    g.fillRect(nx - 5, ny - 3, 10, 1.6);
    g.fillStyle = i % 2 ? '#ff5b74' : '#6ee7ff';
    g.fillRect(nx - 1, ny + 1, 2, 2);
  }
  // Round 15: the lone station mast that used to sit lower-left
  // read as a little ship and is gone. In its place the
  // composition gets natural clutter only: a small asteroid
  // cluster where the mast stood, rocky debris chunks scattered
  // along the defense ring, and a soft dust cloud low on the
  // right. (The ring's own station nodes stay — they are part of
  // the ring structure, not free-floating hulls.) All positions
  // are seeded, so the layer is identical every frame.
  const rng = mulberry32(seedFromString(`aegis-debris-${hueIdx}`));
  const rockPoly = (gx, gy, size, seedPts) => {
    g.beginPath();
    for (let k = 0; k < seedPts.length; k += 1) {
      const a = (k / seedPts.length) * Math.PI * 2;
      const rr = size * seedPts[k];
      const px = gx + Math.cos(a) * rr;
      const py = gy + Math.sin(a) * rr;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = 'rgba(16,22,40,0.92)';
    g.fill();
    g.strokeStyle = `${hue.glow}0.4)`;
    g.lineWidth = 1.4;
    g.stroke();
  };
  // asteroid cluster, lower-left
  const clusterPts = Array.from({ length: 8 }, () => 0.6 + rng() * 0.45);
  rockPoly(66, 302, 21, clusterPts);
  rockPoly(94, 318, 12, clusterPts.map((p) => 1.1 - p * 0.3));
  rockPoly(44, 322, 9, clusterPts.map((p) => 0.5 + p * 0.4));
  // ring debris: small chunks riding just inside/outside the ring
  for (let i = 0; i < 9; i += 1) {
    const a = rng() * Math.PI * 2;
    const rr = 218 + (rng() - 0.5) * 36;
    const ex = Math.cos(a) * rr, ey = Math.sin(a) * (54 + (rng() - 0.5) * 10);
    const nx = cx + ex * Math.cos(-0.32) - ey * Math.sin(-0.32);
    const ny = cy + ex * Math.sin(-0.32) + ey * Math.cos(-0.32);
    if (ny > cy + 40 && nx > cx - 40) continue; // keep the front-bottom arc clear of clutter
    rockPoly(nx, ny, 3 + rng() * 5, clusterPts);
  }
  // dust cloud, lower-right: a soft hue-tinted nebula wisp
  const dust = g.createRadialGradient(392, 306, 4, 392, 306, 74);
  dust.addColorStop(0, `${hue.glow}0.16)`); dust.addColorStop(1, `${hue.glow}0)`);
  g.fillStyle = dust;
  g.fillRect(300, 220, 180, 140);
  aegisCache = { key, canvas: off };
  return off;
}

function drawAegisLayer(alpha = 0.92) {
  const img = getAegisLayer();
  const now = performance.now();
  const cx = 428 + Math.sin(now * 0.00005) * 6;
  const cy = 148 + Math.sin(now * 0.00007) * 8;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(now * 0.00003) * 0.02);
  ctx.drawImage(img, -240, -180);
  ctx.restore();
}

function drawNebulaBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#1a2a70'); g.addColorStop(1, '#080b1f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Round 14: the AEGIS ring planet anchors every sector's sky
  // (it replaces this theme's old procedural ringed planet).
  drawAegisLayer(0.92);
  drawFarMoon(96, 92, 15, '#cfd8ff');
  const far = getNebulaLayerFar();
  const oyFar = (state.time * 0.05) % canvas.height;
  ctx.drawImage(far, 0, -oyFar);
  ctx.drawImage(far, 0, canvas.height - oyFar);
  const layer = getNebulaLayer();
  const oy = (state.time * 0.12) % canvas.height;
  ctx.drawImage(layer, 0, -oy);
  ctx.drawImage(layer, 0, canvas.height - oy);
  drawStarLayers(1);
}

// Far-back wireframe moon for the grid layer: outline + latitude /
// longitude ellipses, drifting a few pixels over a long period.
function drawGridMoon() {
  const now = performance.now();
  const mx = 118 + Math.sin(now * 0.00007) * 5;
  const my = 106 + Math.cos(now * 0.00009) * 5;
  const r = 62;
  ctx.save();
  ctx.fillStyle = 'rgba(83,220,255,0.05)';
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(83,220,255,0.4)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.stroke();
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(mx, my + f * r, r * Math.sqrt(1 - f * f), Math.max(4, r * 0.32 * Math.sqrt(1 - f * f)), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(mx, my, r * 0.34, r, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawGridBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#02101c'); g.addColorStop(0.45, '#032230'); g.addColorStop(1, '#050a18');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Round 14: AEGIS ring instead of the wireframe moon.
  drawAegisLayer(0.85);
  drawFarMoon(540, 128, 12, '#9adcff');
  drawStarLayers(0.35);
  const horizon = 150; const cx = canvas.width / 2; const t = (performance.now() * 0.05) % 1;
  ctx.strokeStyle = 'rgba(83, 220, 255, 0.28)'; ctx.lineWidth = 1;
  // perspective verticals converging to a vanishing point
  for (let i = -10; i <= 10; i += 1) {
    ctx.beginPath(); ctx.moveTo(cx + i * 14, horizon); ctx.lineTo(cx + i * 92, canvas.height); ctx.stroke();
  }
  // horizontal lines rushing toward the viewer, spacing grows with depth
  for (let i = 0; i < 12; i += 1) {
    const d = ((i + t) / 12);
    const y = horizon + d * d * (canvas.height - horizon);
    ctx.globalAlpha = 0.12 + d * 0.35;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const hg = ctx.createLinearGradient(0, horizon - 30, 0, horizon + 40);
  hg.addColorStop(0, 'rgba(83,220,255,0)'); hg.addColorStop(0.5, 'rgba(83,220,255,0.20)'); hg.addColorStop(1, 'rgba(83,220,255,0)');
  ctx.fillStyle = hg; ctx.fillRect(0, horizon - 30, canvas.width, 70);
}

function drawSunsetBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#4b1f4f'); g.addColorStop(0.55, '#ff6f61'); g.addColorStop(1, '#1d1d3f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Big low sun with retro banding: the disc is clipped, then stripes
  // of the sky gradient are painted back over it, widening downward.
  const sx = canvas.width / 2;
  const sy = 308;
  const sr = 128;
  const halo = ctx.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 2.1);
  halo.addColorStop(0, 'rgba(255,190,110,0.35)'); halo.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - sr * 2.1, sy - sr * 2.1, sr * 4.2, sr * 4.2);
  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,216,130,0.6)';
  ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  ctx.fillStyle = g;
  let by = sy - sr + 30;
  let gap = 2.5;
  while (by < sy + sr) {
    ctx.fillRect(sx - sr, by, sr * 2, gap);
    by += 16 + gap;
    gap += 1.7;
  }
  ctx.restore();
  // Round 14: the AEGIS ring hangs over the sunset too, dimmed by
  // the glare (lower alpha than in the darker themes).
  drawAegisLayer(0.55);
  drawFarMoon(92, 118, 14, '#ffe9c9');
  drawStarLayers(0.55);
}

// ---------- Round 15: crystal field theme ----------
// A violet crystal belt: translucent shards hang in the far
// field, pre-rendered per stage (like the nebula layers) and
// scrolled at two depths. The AEGIS planet wears the crystal
// hue (aegisHueIndex), and the whole stack still passes through
// the purification pixelation like every other theme.
let crystalCache = null;
function getCrystalLayer() {
  const key = `crystal:${state.stage}`;
  if (crystalCache && crystalCache.key === key) return crystalCache.canvas;
  const off = document.createElement('canvas');
  off.width = canvas.width;
  off.height = canvas.height;
  const g = off.getContext('2d');
  const rng = mulberry32(seedFromString(`crystal-${state.stage}`));
  const tints = ['167,139,250', '103,232,249', '240,171,252', '139,92,246'];
  const shard = (x, y, w, h, tint, alpha) => {
    g.save();
    g.translate(x, y);
    g.rotate((rng() - 0.5) * 0.5);
    g.beginPath();
    g.moveTo(0, -h);
    g.lineTo(w, -h * 0.25);
    g.lineTo(w * 0.55, h);
    g.lineTo(-w * 0.55, h);
    g.lineTo(-w, -h * 0.25);
    g.closePath();
    g.fillStyle = `rgba(${tint},${alpha})`;
    g.fill();
    g.strokeStyle = `rgba(${tint},${alpha + 0.25})`;
    g.lineWidth = 1.4;
    g.stroke();
    // facet line down the middle
    g.beginPath(); g.moveTo(0, -h); g.lineTo(0, h); g.stroke();
    g.restore();
  };
  for (let i = 0; i < 9; i += 1) {
    shard(30 + rng() * (canvas.width - 60), rng() * canvas.height, 7 + rng() * 10, 26 + rng() * 44, tints[i % tints.length], 0.10 + rng() * 0.12);
  }
  for (let i = 0; i < 5; i += 1) {
    shard(40 + rng() * (canvas.width - 80), rng() * canvas.height, 13 + rng() * 12, 48 + rng() * 60, tints[(i + 1) % tints.length], 0.16 + rng() * 0.1);
  }
  crystalCache = { key, canvas: off };
  return off;
}

function drawCrystalBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#1c0b38'); g.addColorStop(0.55, '#2a1052'); g.addColorStop(1, '#0a0618');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawAegisLayer(0.9);
  drawFarMoon(96, 96, 13, '#d9c8ff');
  const layer = getCrystalLayer();
  const oy = (state.time * 0.07) % canvas.height;
  ctx.drawImage(layer, 0, -oy);
  ctx.drawImage(layer, 0, canvas.height - oy);
  drawStarLayers(0.9);
}

// ---------- Round 15: abyss theme ----------
// Deep space at its darkest: a near-black sky, the AEGIS planet
// dimmed to a silhouette anchor, and one distant spiral galaxy
// pre-rendered in the far corner. Stars stay sparse and faint —
// the dark-sector gimmick is a different thing (a veil over
// gameplay); this is just a very dark, quiet sector.
let galaxyCache = null;
function getGalaxyLayer() {
  if (galaxyCache) return galaxyCache;
  const off = document.createElement('canvas');
  off.width = 340;
  off.height = 340;
  const g = off.getContext('2d');
  const cx = 170, cy = 170;
  const core = g.createRadialGradient(cx, cy, 2, cx, cy, 60);
  core.addColorStop(0, 'rgba(255,244,214,0.85)');
  core.addColorStop(0.35, 'rgba(214,196,255,0.35)');
  core.addColorStop(1, 'rgba(160,140,255,0)');
  g.fillStyle = core;
  g.fillRect(0, 0, 340, 340);
  // spiral arms: translucent ellipses rotated around the core
  const rng = mulberry32(seedFromString('abyss-galaxy'));
  for (let arm = 0; arm < 3; arm += 1) {
    for (let i = 0; i < 16; i += 1) {
      const t = i / 16;
      const a = arm * (Math.PI * 2 / 3) + t * 2.4;
      const r = 18 + t * 118;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 0.62;
      const s = 12 * (1 - t * 0.55);
      const blob = g.createRadialGradient(x, y, 0, x, y, s);
      const tint = i % 3 === 0 ? '186,164,255' : '140,170,255';
      blob.addColorStop(0, `rgba(${tint},${0.20 - t * 0.1})`);
      blob.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = blob;
      g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
    }
  }
  // a dusting of the galaxy's own stars
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 60; i += 1) {
    const a = rng() * Math.PI * 2;
    const r = Math.pow(rng(), 1.6) * 130;
    g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62, 1.3, 1.3);
  }
  galaxyCache = off;
  return off;
}

function drawAbyssBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#02030c'); g.addColorStop(0.6, '#030309'); g.addColorStop(1, '#000105');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const now = performance.now();
  ctx.save();
  ctx.globalAlpha = 0.85;
  const gx = 128 + Math.sin(now * 0.00004) * 5;
  const gy = 132 + Math.cos(now * 0.00003) * 4;
  ctx.translate(gx, gy);
  ctx.rotate(-0.5);
  ctx.drawImage(getGalaxyLayer(), -170, -170);
  ctx.restore();
  drawAegisLayer(0.5);
  drawStarLayers(0.8);
}

function drawBackground() {
  const theme = currentTheme();
  if (theme === 'grid') drawGridBackground();
  else if (theme === 'sunset') drawSunsetBackground();
  else if (theme === 'crystal') drawCrystalBackground();
  else if (theme === 'abyss') drawAbyssBackground();
  else drawNebulaBackground();
}

// ---------- Round 8: purification background ----------
// Below tier 4 during a run, the background scene (theme + drift
// clusters + debris) is rendered into a small offscreen buffer at
// the tier's resolution and blitted back up with smoothing off, so
// the whole world reads as coarse pixels. A grey wash and a few
// glitch slices sit on top, both weakening as the tier rises. Only
// the background is pixelated: ships, bullets and text are drawn
// afterwards at full resolution.
// Round 26: the scene used to be drawn at full resolution on the
// main canvas and then downscaled into the buffer
// (bctx.drawImage(canvas, ...)). Phase 1 profiling showed that
// readback is ~90% of in-frame CPU: it forces a full-canvas flush
// and scaled copy every frame. The scene is now drawn directly
// into the buffer under a scale transform — the same draw calls in
// the same logical coordinates, rasterised at 1/64..1/4 of the
// pixels — and the main canvas only receives the upscale blit.
// The displayed result is the same coarse-pixel scene (the buffer
// content is what was always shown; the full-res render was only
// ever an intermediate). The Round 18 perf-mode snapshot throttle
// existed to amortise the readback and is gone with it: the scene
// renders into the buffer every frame in both modes, which is
// still strictly less work than the old throttled path (a full-res
// scene render plus a readback every third frame).
let bgPixCanvas = null;
let bgPixCtx = null;

function drawPurificationGlitch(tier) {
  const strength = [1, 0.72, 0.45, 0.2][tier];
  // Horizontal slice offsets sampled from the pixelated buffer.
  const sliceCount = Math.round(4 * strength);
  for (let i = 0; i < sliceCount; i += 1) {
    if (drawRandom() > 0.75) continue;
    const y = Math.floor(drawRandom() * canvas.height);
    const h = 3 + Math.floor(drawRandom() * 16);
    const dx = Math.round((drawRandom() - 0.5) * 44 * strength);
    const sy = Math.floor((y / canvas.height) * bgPixCanvas.height);
    const sh = Math.max(1, Math.floor((h / canvas.height) * bgPixCanvas.height));
    ctx.drawImage(bgPixCanvas, 0, sy, bgPixCanvas.width, sh, dx, y, canvas.width, h);
  }
  // Mosaic noise blocks.
  const blocks = Math.round(7 * strength);
  for (let i = 0; i < blocks; i += 1) {
    if (drawRandom() > 0.6) continue;
    const s = 6 + drawRandom() * 30;
    ctx.fillStyle = drawRandom() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(drawRandom() * canvas.width, drawRandom() * canvas.height, s, s * 0.6);
  }
}

function drawSceneLayers() {
  drawBackground();
  drawDriftClusters();
  // Round 18: performance mode drops the mid debris layer (the
  // AEGIS planet, drift clusters and purification tiers stay).
  // Phase 3: only the LIGHT preset drops it.
  if (qualityPreset().debris) drawDebris();
}

function drawPurifiedBackground() {
  const tier = purificationTier(renderPurification());
  if (!state.started || tier >= 4) {
    // Title screen and fully purified sectors: the scene goes
    // straight onto the main canvas at full resolution, exactly
    // as before (screen shake, when active, applies to it via
    // the transform frame() set).
    drawSceneLayers();
    return;
  }
  const scale = PURIFY_BG_SCALES[tier];
  const w = Math.max(2, Math.round(canvas.width * scale));
  const h = Math.max(2, Math.round(canvas.height * scale));
  if (!bgPixCanvas) bgPixCanvas = document.createElement('canvas');
  if (bgPixCanvas.width !== w || bgPixCanvas.height !== h) {
    bgPixCanvas.width = w;
    bgPixCanvas.height = h;
  }
  if (!bgPixCtx) bgPixCtx = bgPixCanvas.getContext('2d');
  // Render the scene into the buffer. The scene functions draw
  // through the global `ctx` in logical canvas coordinates, so
  // point it at the buffer under a scale transform for the
  // duration; every theme opens with a full-canvas fill, so the
  // buffer needs no clearing. Note the buffer render ignores the
  // main canvas's screen-shake transform — the old snapshot path
  // behaved the same way (its upscale blit reset the transform),
  // so the pixelated background never shook. Unchanged.
  const mainCtx = ctx;
  ctx = bgPixCtx;
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  drawSceneLayers();
  ctx.restore();
  ctx = mainCtx;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bgPixCanvas, 0, 0, canvas.width, canvas.height);
  // Colour wash: a corrupted sector is grey and flat; colour returns
  // with the tier.
  const wash = [0.34, 0.24, 0.14, 0.05][tier];
  if (wash > 0) {
    ctx.fillStyle = `rgba(14,18,32,${wash})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  drawPurificationGlitch(tier);
  ctx.restore();
}

// Mid layer: dark asteroid silhouettes drifting between the far
// background and the gameplay plane.
function drawDebris() {
  ctx.save();
  for (const rock of state.debris) {
    // Review R03: drift by elapsed time (frameGf), not per rAF.
    rock.y += rock.speed * frameGf;
    rock.x += rock.drift * frameGf;
    if (rock.y - rock.size > canvas.height) { rock.y = -rock.size; rock.x = drawRandom() * canvas.width; }
    if (rock.x < -40) rock.x = canvas.width + 30;
    if (rock.x > canvas.width + 40) rock.x = -30;
    ctx.beginPath();
    for (let k = 0; k < rock.pts.length; k += 1) {
      const a = (k / rock.pts.length) * Math.PI * 2;
      const rr = rock.size * rock.pts[k];
      const px = rock.x + Math.cos(a) * rr;
      const py = rock.y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(13,17,30,0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,180,230,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

// Distant asteroid clusters at mid-far depth, pre-rendered once
// and drifting very slowly. (Round 15: these replace the old
// capital-ship "fleet" silhouettes, which read as background
// ships and broke the scene's spell — rocks and rubble only.)
function getDriftClusterLayer() {
  if (state.driftCache) return state.driftCache;
  const off = document.createElement('canvas');
  off.width = 220;
  off.height = 110;
  const octx = off.getContext('2d');
  const rng = mulberry32(seedFromString('drift-cluster'));
  const rock = (gx, gy, size) => {
    const pts = Array.from({ length: 9 }, () => 0.58 + rng() * 0.5);
    octx.beginPath();
    pts.forEach((p, k) => {
      const a = (k / pts.length) * Math.PI * 2;
      const px = gx + Math.cos(a) * size * p;
      const py = gy + Math.sin(a) * size * p * 0.82;
      if (k === 0) octx.moveTo(px, py); else octx.lineTo(px, py);
    });
    octx.closePath();
    octx.fillStyle = 'rgba(10,14,26,1)';
    octx.fill();
    octx.strokeStyle = 'rgba(150,180,230,0.35)';
    octx.lineWidth = 1.5;
    octx.stroke();
    // a lit crater dimple so the rock reads as a rock, not a blob
    octx.fillStyle = 'rgba(150,180,230,0.13)';
    octx.beginPath(); octx.arc(gx - size * 0.25, gy - size * 0.2, size * 0.22, 0, Math.PI * 2); octx.fill();
  };
  rock(70, 52, 34);
  rock(128, 40, 24);
  rock(160, 66, 17);
  rock(38, 74, 14);
  rock(112, 78, 11);
  // pebbles trailing off the cluster
  for (let i = 0; i < 7; i += 1) rock(16 + rng() * 190, 12 + rng() * 88, 2.5 + rng() * 3.5);
  state.driftCache = off;
  return off;
}

function drawDriftClusters() {
  const img = getDriftClusterLayer();
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (const rock of state.driftRocks) {
    // Review R03: drift by elapsed time (frameGf), not per rAF.
    rock.y += rock.speed * frameGf;
    if (rock.y - 60 > canvas.height) { rock.y = -120; rock.x = 40 + drawRandom() * (canvas.width - 260); }
    ctx.drawImage(img, rock.x, rock.y, 220 * rock.s, 110 * rock.s);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Near-camera rocks: two bigger, slightly faster silhouettes that
// stay near the screen edges so the centre of the fight stays clear.
function drawNearDebris() {
  ctx.save();
  for (const rock of state.debrisNear) {
    // Review R03: drift by elapsed time (frameGf), not per rAF.
    rock.y += rock.speed * frameGf;
    rock.x += rock.drift * frameGf;
    if (rock.y - rock.size > canvas.height) {
      rock.y = -rock.size;
      rock.x = drawRandom() < 0.5 ? 16 + drawRandom() * 64 : canvas.width - 80 + drawRandom() * 64;
    }
    ctx.beginPath();
    for (let k = 0; k < rock.pts.length; k += 1) {
      const a = (k / rock.pts.length) * Math.PI * 2;
      const rr = rock.size * rock.pts[k];
      const px = rock.x + Math.cos(a) * rr;
      const py = rock.y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(10,13,24,0.5)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,180,230,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

// Foreground: sparse fast dust streaks close to the camera. Kept
// tiny and translucent so they sell speed without hiding gameplay.
function drawDust() {
  ctx.save();
  ctx.fillStyle = '#cfe9ff';
  // Round 18: performance mode draws every other mote (all of
  // them still fall, so the field stays evenly spread).
  // Phase 3: the stride is the preset's dustStride (LIGHT = 2,
  // the same every-other-mote pattern).
  const stride = qualityPreset().dustStride;
  let idx = 0;
  for (const d of state.dust) {
    // Review R03: fall by elapsed time (frameGf), not per rAF.
    d.y += d.speed * frameGf;
    if (d.y > canvas.height + 4) { d.y = -4; d.x = drawRandom() * canvas.width; }
    idx += 1;
    if (stride > 1 && idx % stride === 0) continue;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(d.x, d.y, d.size, d.size * 3.2);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
