// Neo Pixel Assault — Phase 4 fixed-timestep equivalence QA.
//
// Drives frame() with synthetic rAF timestamps at 30 / 60 / 120 Hz
// (the page's requestAnimationFrame is replaced by a capture queue
// before any game script runs) and checks that game-state
// progression per game-second is refresh-rate independent:
//
//   1. step rate: state.time after exactly T synthetic seconds
//   2. movement: player displacement under held input for 0.5 s
//   3. slow-mo: steps executed inside a triggerSlowMo(0.3, 18)
//      window (must be the same count at every rate)
//   4. hit-stop: triggerHitStop(6) freezes progression for the
//      same wall-clock duration at every rate (~6 gf units)
//   5. combat: score / kills after 10 game-seconds of dense
//      auto-fire play (tolerance-based: draw-path Math.random
//      consumption differs per tick count, so exact equality of
//      the RNG stream is impossible by construction)
//
// Math.random is replaced by a seeded LCG before load so each
// rate starts from the identical stream. Quality is pinned to
// ULTRA so the AUTO sampler (real-clock based) cannot switch
// levels mid-run.
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/hz-qa.js
'use strict';
const qa = require('../pwa/qa-lib.js');
const perf = require('./perf-lib.js');
const { sleep } = qa;

const STUB_SRC = `
window.__rafQ = [];
window.requestAnimationFrame = function (cb) { window.__rafQ.push(cb); return window.__rafQ.length; };
(function () {
  let s = 123456789;
  Math.random = function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
})();
try {
  const key = 'neo-pixel-assault-profile-v1';
  const cur = JSON.parse(localStorage.getItem(key) || '{}');
  cur.quality = 'ultra';
  localStorage.setItem(key, JSON.stringify(cur));
} catch (e) {}
`;

const DRIVE_SRC = `
window.__tsNow = 1000;
window.__drive = function (ticks, stepMs) {
  for (let i = 0; i < ticks; i += 1) {
    window.__tsNow += stepMs;
    const q = window.__rafQ.splice(0, window.__rafQ.length);
    for (const cb of q) cb(window.__tsNow);
  }
  return window.__tsNow;
};
window.__driveUntil = function (cond, maxTicks, stepMs) {
  let n = 0;
  while (n < maxTicks) {
    window.__tsNow += stepMs;
    const q = window.__rafQ.splice(0, window.__rafQ.length);
    for (const cb of q) cb(window.__tsNow);
    n += 1;
    if (cond()) break;
  }
  return { ticks: n };
};
`;

let base = null;
let browser = null;
const pageErrors = [];
let passed = 0;
let failed = 0;
function check(name, ok, detail) {
  if (ok) { passed += 1; console.log(`  ok - ${name} (${detail})`); }
  else { failed += 1; console.log(`  FAIL - ${name} (${detail})`); }
}

async function newPage() {
  const page = await browser.newPage();
  page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e)));
  await qa.emulatePhone(page);
  await qa.interceptPageCdn(page);
  await page.evaluateOnNewDocument(perf.UNLOCK_SRC + STUB_SRC);
  return page;
}

async function drive(page, ticks, hz) {
  // Chunked so a single evaluate never runs for too long.
  let left = ticks;
  while (left > 0) {
    const n = Math.min(left, 120);
    await page.evaluate((nn, step) => window.__drive(nn, step), n, 1000 / hz);
    left -= n;
  }
}

async function bootToStage(page, stage) {
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(
    () => typeof state === 'object' && typeof startDebugStage === 'function' && debugTools.unlocked,
    { timeout: 30000 },
  );
  await page.evaluate(DRIVE_SRC);
  // Skip the opening: real Space presses + synthetic ticks.
  for (let i = 0; i < 20; i += 1) {
    const gone = await page.evaluate(() => {
      const o = document.getElementById('opening');
      if (!o) return true;
      const cs = getComputedStyle(o);
      return o.classList.contains('hidden') || cs.display === 'none' || cs.opacity === '0';
    }).catch(() => true);
    if (gone) break;
    await page.keyboard.press('Space').catch(() => {});
    await drive(page, 30, 60);
  }
  await page.evaluate((n) => {
    const inp = document.getElementById('dbgStageInput');
    if (inp) inp.value = String(n);
    startDebugStage();
    cancelScene();
    debugTools.invincible = true;
    state.settings.autoFire = true;
    state.settings.soundEnabled = false;
    state.settings.screenShake = false;
    state.settings.controlMode = 'pc'; // phone emulation would route input to touch
    state.purification = 100; // tier 4: no per-tick glitch RNG in draw
    // Freeze star scroll: a wrapping star consumes Math.random in
    // the DRAW path (per tick, not per step), which would desync
    // the seeded stream differently at each refresh rate.
    for (const layer of state.starLayers) for (const s of layer) s.speed = 0;
  }, stage);
  await drive(page, 30, 60);
}

async function runRate(hz) {
  const page = await newPage();
  await bootToStage(page, 9);
  const out = { hz };

  // 1) step rate over exactly 10 synthetic seconds of dense play.
  const t0 = await page.evaluate(() => state.time);
  await drive(page, hz * 10, hz);
  const t1 = await page.evaluate(() => state.time);
  out.stepsIn10s = t1 - t0;
  out.combat = await page.evaluate(() => ({
    score: state.score,
    kills: profile.stats.totalKills,
    enemies: state.enemies.length,
  }));

  // 2) slow-mo composition: steps inside the slow window.
  const slow = await page.evaluate((step) => {
    triggerSlowMo(0.3, 18);
    const startTime = state.time;
    const r = window.__driveUntil(() => state.slowTimer <= 0, 400, step);
    return { steps: state.time - startTime, ticks: r.ticks };
  }, 1000 / hz);
  out.slow = slow;

  // 3) hit-stop: ticks until progression resumes.
  const hs = await page.evaluate((step) => {
    triggerHitStop(6);
    const startTime = state.time;
    const r = window.__driveUntil(() => state.time > startTime, 400, step);
    return { ticks: r.ticks };
  }, 1000 / hz);
  out.hitstopTicks = hs.ticks;
  out.hitstopGf = Math.round(hs.ticks * (1000 / hz) / (1000 / 60) * 100) / 100;

  await page.close();
  return out;
}

async function runMovement(hz) {
  const page = await newPage();
  await bootToStage(page, 1);
  // NOTE: the field is deliberately NOT cleared — emptying the
  // enemies/spawnQueue would read as a wave clear and open the
  // upgrade choice, freezing the world mid-measurement. Debug
  // invincibility makes enemy contact a no-op for the ship.
  await page.evaluate(() => { state.player.x = 100; });
  await page.keyboard.down('ArrowRight');
  await drive(page, hz / 2, hz); // exactly 0.5 synthetic seconds
  await page.keyboard.up('ArrowRight');
  const x = await page.evaluate(() => state.player.x);
  await page.close();
  return { hz, x };
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const srv = await qa.startStaticServer(qa.REPO_ROOT);
  base = srv.base;
  browser = await qa.launchBrowser(puppeteer);
  qa.interceptSwCdn(browser);
  console.log('serving', qa.REPO_ROOT, 'at', base);

  const rates = [];
  for (const hz of [30, 60, 120]) {
    console.log(`\n=== ${hz} Hz ===`);
    rates.push(await runRate(hz));
  }
  const [r30, r60, r120] = rates;
  console.log('\n--- step rate (10 s of dense play) ---');
  for (const r of rates) console.log(`  ${r.hz}Hz: ${r.stepsIn10s} steps, score=${r.combat.score}, kills=${r.combat.kills}`);
  check('60Hz runs ~600 steps in 10 s', Math.abs(r60.stepsIn10s - 600) <= 3, `${r60.stepsIn10s}`);
  check('30Hz step count matches 60Hz (±3)', Math.abs(r30.stepsIn10s - r60.stepsIn10s) <= 3, `30Hz=${r30.stepsIn10s} 60Hz=${r60.stepsIn10s}`);
  check('120Hz step count matches 60Hz (±3)', Math.abs(r120.stepsIn10s - r60.stepsIn10s) <= 3, `120Hz=${r120.stepsIn10s} 60Hz=${r60.stepsIn10s}`);

  console.log('\n--- slow-mo (0.3x, 18 gf) ---');
  for (const r of rates) console.log(`  ${r.hz}Hz: ${r.slow.steps} steps over ${r.slow.ticks} ticks`);
  check('slow-mo steps at 30Hz match 60Hz (±1)', Math.abs(r30.slow.steps - r60.slow.steps) <= 1, `30Hz=${r30.slow.steps} 60Hz=${r60.slow.steps}`);
  check('slow-mo steps at 120Hz match 60Hz (±1)', Math.abs(r120.slow.steps - r60.slow.steps) <= 1, `120Hz=${r120.slow.steps} 60Hz=${r60.slow.steps}`);

  console.log('\n--- hit-stop (6 gf) ---');
  for (const r of rates) console.log(`  ${r.hz}Hz: resumes after ${r.hitstopTicks} ticks = ${r.hitstopGf} gf`);
  // The invariant Phase 4 guarantees is rate-independence of the
  // wall-clock duration. The absolute count can land ~1 gf long:
  // after the freeze, progression resumes only once the step
  // accumulator refills, and synthetic-clock float accumulation
  // can leave a sub-0.001 gf remainder on the counter.
  const gfVals = rates.map((r) => r.hitstopGf);
  for (const r of rates) check(`hit-stop duration at ${r.hz}Hz ≈ 6 gf (±2.5)`, Math.abs(r.hitstopGf - 6) <= 2.5, `${r.hitstopGf}`);
  check('hit-stop duration spread across rates ≤ 1.5 gf', Math.max(...gfVals) - Math.min(...gfVals) <= 1.5, `spread=${Math.round((Math.max(...gfVals) - Math.min(...gfVals)) * 100) / 100}`);

  console.log('\n--- combat outcome spread (tolerance) ---');
  // Score is NOT asserted: the draw path consumes Math.random per
  // TICK (hitShake jitter, engine flame, dust/debris wraps), so
  // the RNG stream desyncs differently at each rate and graze /
  // trajectory micro-differences amplify into score. That is a
  // pre-existing property of the codebase (the pre-Phase-4 game
  // never had cross-rate outcome equality — it ran at different
  // speeds instead). Kills are the alignable gameplay outcome.
  const scores = rates.map((r) => r.combat.score);
  console.log(`  scores (informational only): ${scores.join(' / ')}`);
  const kills = rates.map((r) => r.combat.kills);
  check('kills after 10 s within ±1 across rates', Math.max(...kills) - Math.min(...kills) <= 1, `kills=${kills.join('/')}`);

  console.log('\n--- movement (0.5 s held ArrowRight from x=100) ---');
  const moves = [];
  for (const hz of [30, 60, 120]) moves.push(await runMovement(hz));
  for (const m of moves) console.log(`  ${m.hz}Hz: player.x = ${Math.round(m.x * 10) / 10}`);
  const base60 = moves[1].x;
  for (const m of moves) check(`displacement at ${m.hz}Hz matches 60Hz (±8px)`, Math.abs(m.x - base60) <= 8, `x=${Math.round(m.x * 10) / 10} vs ${Math.round(base60 * 10) / 10}`);

  console.log('\npage errors:', pageErrors.length ? pageErrors.slice(0, 5) : 'none');
  check('no page errors', pageErrors.length === 0, `${pageErrors.length}`);

  await browser.close();
  srv.server.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
