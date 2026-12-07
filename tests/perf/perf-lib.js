// Neo Pixel Assault — Performance benchmark shared library (Phase 1).
//
// The sampler is injected into the page with evaluateOnNewDocument,
// so it exists from the very first frame (needed to measure the
// opening). It is deliberately independent of game.js: the baseline
// runs against the UNMODIFIED game, and this external sampler is
// the only measurement code present. It records one entry per
// requestAnimationFrame tick while enabled:
//
//   { t, en, pb, eb, pt, fx, boss, laser }
//     t     performance.now() at the rAF callback
//     en    state.enemies.length        (-1 while state is absent)
//     pb    state.bullets.length        (player bullets)
//     eb    state.enemyBullets.length
//     pt    state.particles.length
//     fx    state.effects.length
//     boss  state.boss.form or ''
//     laser state.boss.laserState or '' (METEOROS beam state)
//
// Reading four array lengths per frame is the sampler's only cost;
// it never touches game state. Statistics are computed here, on the
// Node side, from the raw series — nothing is estimated in-page.
'use strict';

const SAMPLER_SRC = `
window.__neoPerfSampler = {
  on: false,
  frames: [],
  start() { this.frames.length = 0; this.on = true; },
  stop() { this.on = false; },
};
(function __neoPerfLoop() {
  requestAnimationFrame(__neoPerfLoop);
  const s = window.__neoPerfSampler;
  if (!s || !s.on) return;
  const f = { t: performance.now(), en: -1, pb: -1, eb: -1, pt: -1, fx: -1, boss: '', laser: '' };
  try {
    if (typeof state === 'object' && state) {
      f.en = state.enemies.length;
      f.pb = state.bullets.length;
      f.eb = state.enemyBullets.length;
      f.pt = state.particles.length;
      f.fx = state.effects.length;
      if (state.boss) {
        f.boss = state.boss.form || '';
        f.laser = state.boss.laserState || '';
      }
    }
  } catch (e) { /* state in TDZ during game.js init: counts stay -1 */ }
  s.frames.push(f);
})();
`;

// Unlocks the game's own debug tools (localStorage flag the game
// itself reads at load). Used only to reach benchmark states via
// the game's existing debug hooks (stage jump / invincibility).
const UNLOCK_SRC = `
try { localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1'); } catch (e) {}
`;

function percentile(sortedAsc, p) {
  if (!sortedAsc.length) return null;
  const idx = Math.min(sortedAsc.length - 1, Math.max(0, Math.ceil((p / 100) * sortedAsc.length) - 1));
  return sortedAsc[idx];
}

function seriesStats(values) {
  const valid = values.filter((v) => typeof v === 'number' && v >= 0);
  if (!valid.length) return { avg: null, max: null };
  const sum = valid.reduce((a, b) => a + b, 0);
  return {
    avg: Math.round((sum / valid.length) * 100) / 100,
    max: Math.max(...valid),
  };
}

// Summarize one scenario window from raw sampler frames.
function summarize(frames) {
  if (!frames || frames.length < 2) {
    return { frames: frames ? frames.length : 0, error: 'not enough frames' };
  }
  const intervals = [];
  for (let i = 1; i < frames.length; i += 1) {
    const d = frames[i].t - frames[i - 1].t;
    if (d > 0) intervals.push(d);
  }
  if (!intervals.length) return { frames: frames.length, error: 'no positive intervals' };
  const sorted = [...intervals].sort((a, b) => a - b);
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  // 1% low: mean frame time of the worst 1% of frames, expressed as FPS.
  const worstCount = Math.max(1, Math.floor(intervals.length * 0.01));
  const worst = sorted.slice(sorted.length - worstCount);
  const worstMean = worst.reduce((a, b) => a + b, 0) / worst.length;
  const laserFrames = frames.filter((f) => f.laser === 'fire').length;
  const bossForms = [...new Set(frames.map((f) => f.boss).filter(Boolean))];
  return {
    frames: frames.length,
    duration_s: Math.round(((frames[frames.length - 1].t - frames[0].t) / 1000) * 100) / 100,
    fps_avg: Math.round((1000 / mean) * 10) / 10,
    fps_1pct_low: Math.round((1000 / worstMean) * 10) / 10,
    frame_ms_avg: Math.round(mean * 100) / 100,
    frame_ms_max: Math.round(sorted[sorted.length - 1] * 100) / 100,
    frame_ms_p95: Math.round(percentile(sorted, 95) * 100) / 100,
    counts: {
      enemies: seriesStats(frames.map((f) => f.en)),
      player_bullets: seriesStats(frames.map((f) => f.pb)),
      enemy_bullets: seriesStats(frames.map((f) => f.eb)),
      particles: seriesStats(frames.map((f) => f.pt)),
      effects: seriesStats(frames.map((f) => f.fx)),
    },
    boss_forms: bossForms,
    laser_fire_share: frames.length ? Math.round((laserFrames / frames.length) * 1000) / 1000 : 0,
  };
}

// Aggregate perfProbe section timings (only present once the
// Phase 1 instrumentation lands in game.js; null on the baseline).
function summarizeSections(probeFrames) {
  if (!probeFrames || !probeFrames.length) return null;
  const keys = ['total', 'bg', 'logic', 'collision', 'draw', 'fx', 'hud', 'other'];
  const out = { frames: probeFrames.length };
  for (const k of keys) {
    const vals = probeFrames.map((f) => f[k]).filter((v) => typeof v === 'number');
    if (!vals.length) { out[k] = null; continue; }
    const sorted = [...vals].sort((a, b) => a - b);
    out[k] = {
      avg: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 1000) / 1000,
      p95: Math.round(percentile(sorted, 95) * 1000) / 1000,
      max: Math.round(sorted[sorted.length - 1] * 1000) / 1000,
    };
  }
  return out;
}

function toCsv(results) {
  const head = ['scenario', 'label', 'window_s', 'fps_avg', 'fps_1pct_low', 'frame_ms_avg', 'frame_ms_max', 'frame_ms_p95',
    'enemies_avg', 'enemies_max', 'pbullets_avg', 'pbullets_max', 'ebullets_avg', 'ebullets_max',
    'particles_avg', 'particles_max', 'effects_avg', 'effects_max', 'laser_fire_share'];
  const lines = [head.join(',')];
  for (const r of results) {
    const s = r.summary || {};
    const c = s.counts || {};
    const g = (o, k) => (o && o[k] != null ? o[k] : '');
    lines.push([
      r.id, `"${(r.label || '').replace(/"/g, '""')}"`, g(s, 'duration_s'), g(s, 'fps_avg'), g(s, 'fps_1pct_low'),
      g(s, 'frame_ms_avg'), g(s, 'frame_ms_max'), g(s, 'frame_ms_p95'),
      g(c.enemies, 'avg'), g(c.enemies, 'max'), g(c.player_bullets, 'avg'), g(c.player_bullets, 'max'),
      g(c.enemy_bullets, 'avg'), g(c.enemy_bullets, 'max'), g(c.particles, 'avg'), g(c.particles, 'max'),
      g(c.effects, 'avg'), g(c.effects, 'max'), g(s, 'laser_fire_share'),
    ].join(','));
  }
  return lines.join('\n') + '\n';
}

module.exports = { SAMPLER_SRC, UNLOCK_SRC, summarize, summarizeSections, toCsv };
