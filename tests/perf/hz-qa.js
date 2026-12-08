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
//   5. combat: kills produced inside a 10 s window of dense
//      auto-fire play, measured as the DELTA of the cumulative
//      kill counter from a re-seeded RNG stream (see runRate —
//      the counter includes pre-window boot kills, and the boot
//      path leaves the stream at a page-dependent position, so
//      neither the raw counter nor an unseeded window measures
//      cross-rate equivalence). Exact score equality under
//      controlled conditions is rng-qa's job (Review R04).
//   6. (Review R02) irregular frame intervals still accumulate
//      to the same step count; a 5 s background gap is clamped
//      (<= 3 steps, no catch-up burst afterwards); and a state
//      transition inside the first step of a multi-step frame
//      (upgrade choice / game over / hit-stop) stops the queued
//      steps and discards the accumulator remainder.
//   7. (Review R04) with the RNG streams separated, the same
//      checks are re-run by rng-qa.js with EXACT score equality
//      across rates and quality presets.
//   8. (Final confirmation) the hit-stop countdown is traced
//      tick by tick: state.hitStop must reach EXACTLY 0 after
//      exactly 6/gf ticks (3 / 6 / 12) with no float residue
//      left in (0, 1e-6) — the residue was the true cause of
//      the old 30 Hz failures (see review-fixes.md).
//   9. (Final confirmation) tickBgmFade() must consume the
//      CURRENT frame's frameGf: a fade starting right after a
//      clamped 250 ms gap frame must not jump by the stale
//      gf = 15, and fade completion must take ~60 gf of elapsed
//      time at steady and irregular cadences alike.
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
window.__drivePattern = function (intervals) {
  for (const step of intervals) {
    window.__tsNow += step;
    const q = window.__rafQ.splice(0, window.__rafQ.length);
    for (const cb of q) cb(window.__tsNow);
  }
  return window.__tsNow;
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

  // 1) step rate + combat over exactly 10 synthetic seconds of
  // dense play. Final-confirmation measurement fix: the window
  // must start from identical initial conditions at every rate.
  // Two defects made the old reading neither identical nor a
  // window measurement: (a) the gameplay RNG stream position at
  // window start depended on the boot path (the opening-skip
  // loop runs a real-timing-dependent number of ticks), and
  // (b) profile.stats.totalKills is cumulative — it includes
  // kills from the live boot ticks before the window, which
  // differed by a constant offset between pages. Re-seed the
  // stream and read the counter as a delta. The ±1 tolerance
  // on kills is unchanged; with the defects removed the window
  // outcomes are in fact exactly equal (and the score, printed
  // below for information, comes out identical too).
  await page.evaluate(() => {
    let s = 987654321;
    Math.random = function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  });
  const t0 = await page.evaluate(() => state.time);
  const kills0 = await page.evaluate(() => profile.stats.totalKills);
  await drive(page, hz * 10, hz);
  const t1 = await page.evaluate(() => state.time);
  out.stepsIn10s = t1 - t0;
  out.combat = await page.evaluate(() => ({
    score: state.score,
    kills: profile.stats.totalKills,
    enemies: state.enemies.length,
  }));
  out.combat.kills -= kills0;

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

async function runGateCases() {
  const page = await newPage();
  await bootToStage(page, 9);
  const out = {};

  // Irregular intervals: a repeating jitter pattern summing to
  // 195.9 ms per cycle, driven for 51 cycles (~9.99 s). No single
  // interval exceeds the 3-step cap, so the step total must land
  // on the same ~600 as the steady rates.
  const pattern = [8.3, 41.7, 16.7, 50, 4.2, 33.3, 12.5, 29.2];
  const t0 = await page.evaluate(() => state.time);
  for (let c = 0; c < 51; c += 1) {
    await page.evaluate((iv) => window.__drivePattern(iv), pattern);
  }
  const t1 = await page.evaluate(() => state.time);
  out.irregularSteps = t1 - t0;

  // Background gap: one 5000 ms tick. The elapsed clamp (250 ms)
  // plus the step cap must bound the advance to <= 3 steps, and
  // the following second of normal ticks must advance normally
  // (no banked burst).
  const g0 = await page.evaluate(() => state.time);
  await page.evaluate(() => window.__drive(1, 5000));
  const g1 = await page.evaluate(() => state.time);
  out.gapSteps = g1 - g0;
  await drive(page, 60, 60);
  const g2 = await page.evaluate(() => state.time);
  out.afterGapSteps = g2 - g1;

  // Mid-frame state gates at 30 Hz (2 steps queued per tick).
  // updateEntities is wrapped so the FIRST step of the probe tick
  // performs the transition, exactly as the real call sites do
  // (openUpgradeChoice from a wave clear, running=false from a
  // game over, triggerHitStop from a boss defeat).
  out.gates = {};
  for (const [name, action] of [
    ['upgrade', 'state.upgradeChoosing = true;'],
    ['gameover', 'state.running = false;'],
    ['hitstop', 'triggerHitStop(6);'],
  ]) {
    out.gates[name] = await page.evaluate((act) => {
      window.__stepCalls = 0;
      window.__origUE = updateEntities;
      const gateFn = new Function(act);
      updateEntities = function wrappedUE() {
        window.__stepCalls += 1;
        const r = window.__origUE();
        if (window.__stepCalls === 1) gateFn();
        return r;
      };
      state.timeAcc = 0.95; // + 2 gf from the 30 Hz tick = 2 steps queued
      const timeBefore = state.time;
      window.__drive(1, 1000 / 30);
      const res = { calls: window.__stepCalls, acc: state.timeAcc, advanced: state.time - timeBefore };
      updateEntities = window.__origUE;
      window.__origUE = null;
      // Undo the simulated transition so the next case starts live.
      state.upgradeChoosing = false;
      state.running = true;
      state.hitStop = 0;
      state.timeAcc = 0;
      return res;
    }, action);
  }

  // Hit-stop freeze span at 30 Hz: after the trigger, progression
  // must stay frozen for ~6 gf (3 ticks) before resuming.
  const hs = await page.evaluate((step) => {
    triggerHitStop(6);
    const startTime = state.time;
    let frozenTicks = 0;
    for (let i = 0; i < 10; i += 1) {
      window.__drive(1, step);
      if (state.time === startTime) frozenTicks += 1;
      else break;
    }
    return { frozenTicks };
  }, 1000 / 30);
  out.hitstopFrozenTicks30 = hs.frozenTicks;

  await page.close();
  return out;
}

async function bootToTitle(page) {
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(
    () => typeof state === 'object' && typeof frame === 'function',
    { timeout: 30000 },
  );
  await page.evaluate(DRIVE_SRC);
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
}

// Review R03: rAF-driven presentation timers must advance by
// elapsed time, not frame count. Everything below is measured
// over exactly 0.5 synthetic seconds and must agree across rates
// (the 60 Hz behaviour is the reference).
async function runPresentation(hz) {
  const out = { hz };
  // --- in-stage scroll fields (star layer + dust) -------------
  const page = await newPage();
  await bootToStage(page, 1);
  const scroll = await page.evaluate(() => {
    const star = state.starLayers[2][0];
    star.speed = 2; star.y = 100;
    const mote = state.dust[0];
    mote.speed = 3; mote.y = 100;
    return { starY: star.y, dustY: mote.y };
  });
  await drive(page, hz / 2, hz);
  const scrollAfter = await page.evaluate(() => ({
    starY: state.starLayers[2][0].y,
    dustY: state.dust[0].y,
  }));
  out.starDisp = scrollAfter.starY - scroll.starY; // expect ~60
  out.dustDisp = scrollAfter.dustY - scroll.dustY; // expect ~90
  await page.close();

  // --- title-screen timers (shake decay / BGM fade / banner) --
  const page2 = await newPage();
  await bootToTitle(page2);
  await page2.evaluate(() => {
    state.settings.screenShake = true;
    state.shake = 10;
    audioState.bgmPool.__qa = { el: { volume: 0, pause() {} }, level: 0, target: 1, playing: true };
    state.purifiedBanner = { life: 30 };
    window.__bannerTicks = 0;
  });
  // Drive until the banner dies (or 2 s), counting ticks.
  const banner = await page2.evaluate((step) => {
    let ticks = 0;
    while (state.purifiedBanner && ticks < 240) {
      window.__drive(1, step);
      ticks += 1;
    }
    return { ticks, shake: state.shake, fadeLevel: audioState.bgmPool.__qa.level };
  }, 1000 / hz);
  out.bannerGf = banner.ticks * (1000 / hz) / (1000 / 60); // expect ~30
  out.shakeAfter = banner.shake;
  out.fadeAfterBanner = banner.fadeLevel;
  await page2.close();
  return out;
}

// Final confirmation, item 1: deterministic hit-stop trace.
// With the accumulator zeroed, drive one tick at a time after
// triggerHitStop(6) and record state.hitStop after every tick.
// The countdown must reach EXACTLY 0 after exactly 6/gf ticks
// (3 at 30 Hz, 6 at 60 Hz, 12 at 120 Hz) and no tick may leave
// a float residue in (0, 1e-6): before the frame() snap fix, a
// residue of ~2e-13 (whose sign depends on the accumulated
// synthetic timestamp, hence on how many boot ticks ran) kept
// hitStop > 0 for one extra tick whenever it landed positive.
async function runHitStopTrace(hz) {
  const page = await newPage();
  await bootToStage(page, 9);
  const trace = await page.evaluate((step) => {
    state.timeAcc = 0;
    state.hitStop = 0;
    triggerHitStop(6);
    const startTime = state.time;
    const rows = [];
    for (let i = 0; i < 20; i += 1) {
      window.__drive(1, step);
      rows.push({ hitStop: state.hitStop, advanced: state.time - startTime });
      if (state.hitStop === 0) break;
    }
    return rows;
  }, 1000 / hz);
  await page.close();
  const zeroTick = trace.findIndex((r) => r.hitStop === 0) + 1; // 1-based
  const residue = trace.some((r) => r.hitStop > 0 && r.hitStop < 1e-6);
  const frozenThroughout = trace.every((r) => r.advanced === 0);
  return { hz, zeroTick, residue, frozenThroughout, ticks: trace.length };
}

// Final confirmation, item 2: tickBgmFade() must use the current
// frame's frameGf. Runs on the title screen with the same pool
// stub as runPresentation. Cases:
//  - gap-then-start: one clamped 250 ms tick (gf = 15), THEN the
//    fade starts; after ONE ordinary 60 Hz tick the level must
//    be ~1/60, not the ~15/60 the stale-gf order produced.
//  - steady 30/60/120 Hz and alternating 8/33 ms: the fade must
//    complete after ~60 gf of elapsed synthetic time (the
//    crossing frame may overshoot by its own gf, hence the
//    upper bound of 60 + max frame gf + 1).
//  - mid-fade 100 ms gap: the gap tick itself must advance the
//    level by ~6/60 (its own gf), not by a stale 1/60.
async function runFadeChecks() {
  const page = await newPage();
  await bootToTitle(page);
  const out = {};
  out.gapStart = await page.evaluate(() => {
    window.__drive(1, 250); // gap frame: frameGf becomes 15
    audioState.bgmPool.__qa = { el: { volume: 0, pause() {} }, level: 0, target: 1, playing: true };
    window.__drive(1, 1000 / 60);
    return { level: audioState.bgmPool.__qa.level };
  });
  const runToDone = async (pattern) => page.evaluate((pat) => {
    const e = audioState.bgmPool.__qa;
    e.level = 0; e.target = 1; e.playing = true;
    let elapsedMs = 0; let ticks = 0;
    while (e.level < 1 && ticks < 600) {
      const ms = pat[ticks % pat.length];
      window.__drive(1, ms);
      elapsedMs += ms; ticks += 1;
    }
    return { ticks, elapsedGf: elapsedMs / (1000 / 60), level: e.level };
  }, pattern);
  out.steady = {};
  for (const hz of [30, 60, 120]) out.steady[hz] = await runToDone([1000 / hz]);
  out.alternating = await runToDone([8, 33]);
  out.midGap = await page.evaluate(() => {
    const e = audioState.bgmPool.__qa;
    e.level = 0; e.target = 1; e.playing = true;
    let elapsedMs = 0;
    for (let i = 0; i < 30; i += 1) { window.__drive(1, 1000 / 60); elapsedMs += 1000 / 60; }
    const before = e.level;
    window.__drive(1, 100); elapsedMs += 100;
    const gapJump = e.level - before;
    let ticks = 31;
    while (e.level < 1 && ticks < 600) { window.__drive(1, 1000 / 60); elapsedMs += 1000 / 60; ticks += 1; }
    return { gapJump, elapsedGf: elapsedMs / (1000 / 60) };
  });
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
  // wall-clock duration. The freeze itself is exactly 6 gf at
  // every rate (3 / 6 / 12 ticks — asserted exactly by the
  // final-confirmation trace below; the float residue that used
  // to stretch it by a tick is snapped to zero in frame()). The
  // measured value additionally includes the resume tick, whose
  // step only lands once the accumulator refills, so the total
  // sits 0.5–2 gf above the nominal 6 depending on rate.
  const gfVals = rates.map((r) => r.hitstopGf);
  for (const r of rates) check(`hit-stop duration at ${r.hz}Hz ≈ 6 gf (±2.5)`, Math.abs(r.hitstopGf - 6) <= 2.5, `${r.hitstopGf}`);
  check('hit-stop duration spread across rates ≤ 1.5 gf', Math.max(...gfVals) - Math.min(...gfVals) <= 1.5, `spread=${Math.round((Math.max(...gfVals) - Math.min(...gfVals)) * 100) / 100}`);

  console.log('\n--- combat outcome spread (tolerance) ---');
  // Kills are the window delta from a re-seeded stream (see
  // runRate), so all three pages played the same 10 s from the
  // same initial conditions; the score is printed for
  // information and is observed identical — exact score
  // equality as an assertion belongs to rng-qa (Review R04).
  const scores = rates.map((r) => r.combat.score);
  console.log(`  scores (informational only): ${scores.join(' / ')}`);
  const kills = rates.map((r) => r.combat.kills);
  check('kills after 10 s within ±1 across rates', Math.max(...kills) - Math.min(...kills) <= 1, `kills=${kills.join('/')}`);

  console.log('\n--- R02: irregular intervals / background gap / state gates ---');
  const gate = await runGateCases();
  console.log(`  irregular pattern: ${gate.irregularSteps} steps in ~9.99 s`);
  check('irregular intervals accumulate to ~600 steps (±12)', Math.abs(gate.irregularSteps - 600) <= 12, `${gate.irregularSteps}`);
  check('5 s background gap advances at most the 3-step cap', gate.gapSteps >= 0 && gate.gapSteps <= 3, `${gate.gapSteps}`);
  check('no catch-up burst after the gap (next 1 s ≈ 60 steps)', Math.abs(gate.afterGapSteps - 60) <= 4, `${gate.afterGapSteps}`);
  for (const name of ['upgrade', 'gameover', 'hitstop']) {
    const g = gate.gates[name];
    console.log(`  gate ${name}: steps ran=${g.calls}, timeAcc after=${g.acc}, steps advanced=${g.advanced}`);
    check(`mid-frame ${name} transition stops queued steps (1 of 2 ran)`, g.calls === 1, `calls=${g.calls}`);
    check(`mid-frame ${name} transition discards the accumulator`, g.acc === 0, `acc=${g.acc}`);
  }
  check('hit-stop freeze at 30 Hz spans ~3 ticks (6 gf)', gate.hitstopFrozenTicks30 >= 2 && gate.hitstopFrozenTicks30 <= 4, `${gate.hitstopFrozenTicks30}`);

  console.log('\n--- R03: presentation timers (0.5 s window, all rates must agree) ---');
  const pres = [];
  for (const hz of [30, 60, 120]) pres.push(await runPresentation(hz));
  for (const p of pres) {
    console.log(`  ${p.hz}Hz: star +${Math.round(p.starDisp * 10) / 10}px, dust +${Math.round(p.dustDisp * 10) / 10}px, banner ${Math.round(p.bannerGf * 10) / 10} gf, shake ${Math.round(p.shakeAfter * 1000) / 1000}, fade ${Math.round(p.fadeAfterBanner * 100) / 100}`);
    check(`star scroll at ${p.hz}Hz ≈ 60px per 0.5 s (±6)`, Math.abs(p.starDisp - 60) <= 6, `${p.starDisp}`);
    check(`dust fall at ${p.hz}Hz ≈ 90px per 0.5 s (±8)`, Math.abs(p.dustDisp - 90) <= 8, `${p.dustDisp}`);
    check(`purified banner life at ${p.hz}Hz ≈ 30 gf (±3)`, Math.abs(p.bannerGf - 30) <= 3, `${p.bannerGf}`);
    check(`shake decay at ${p.hz}Hz ≈ 0.85^30 of 10 (±0.05)`, Math.abs(p.shakeAfter - 10 * Math.pow(0.85, 30)) <= 0.05, `${p.shakeAfter}`);
    check(`BGM fade at ${p.hz}Hz ≈ half faded after the banner window (±0.08)`, Math.abs(p.fadeAfterBanner - 0.5) <= 0.08, `${p.fadeAfterBanner}`);
  }

  console.log('\n--- final confirmation: hit-stop countdown trace (deterministic) ---');
  for (const hz of [30, 60, 120]) {
    const tr = await runHitStopTrace(hz);
    const expectTicks = hz === 30 ? 3 : hz === 60 ? 6 : 12;
    console.log(`  ${hz}Hz: hitStop reaches 0 at tick ${tr.zeroTick} (expect ${expectTicks}), residue=${tr.residue}, time frozen throughout=${tr.frozenThroughout}`);
    check(`hit-stop at ${hz}Hz reaches exactly 0 after ${expectTicks} ticks`, tr.zeroTick === expectTicks, `zeroTick=${tr.zeroTick}`);
    check(`hit-stop at ${hz}Hz leaves no float residue in (0, 1e-6)`, !tr.residue, `residue=${tr.residue}`);
    check(`hit-stop at ${hz}Hz keeps game time frozen until the counter ends`, tr.frozenThroughout, `frozen=${tr.frozenThroughout}`);
  }

  console.log('\n--- final confirmation: BGM fade uses the current frame gf ---');
  const fade = await runFadeChecks();
  console.log(`  gap-then-start: level after one 60Hz tick = ${fade.gapStart.level} (stale-gf bug gave ~0.25)`);
  check('fade starting after a 250 ms gap frame steps by the current gf (~1/60, not 15/60)', fade.gapStart.level > 0 && fade.gapStart.level <= 0.04, `level=${fade.gapStart.level}`);
  for (const hz of [30, 60, 120]) {
    const s = fade.steady[hz];
    console.log(`  steady ${hz}Hz: completed in ${s.ticks} ticks = ${Math.round(s.elapsedGf * 100) / 100} gf`);
    check(`fade at steady ${hz}Hz completes in ~60 gf of elapsed time (±3)`, Math.abs(s.elapsedGf - 60) <= 3, `${s.elapsedGf}`);
  }
  check('fade at steady 60Hz takes 60–61 ticks (unchanged curve; pre-fix measured 61)', fade.steady[60].ticks >= 60 && fade.steady[60].ticks <= 61, `ticks=${fade.steady[60].ticks}`);
  console.log(`  alternating 8/33ms: completed at ${Math.round(fade.alternating.elapsedGf * 100) / 100} gf`);
  check('fade under alternating 8/33 ms intervals completes in ~60 gf (±3)', Math.abs(fade.alternating.elapsedGf - 60) <= 3, `${fade.alternating.elapsedGf}`);
  console.log(`  mid-fade 100 ms gap: gap tick advanced the level by ${fade.midGap.gapJump}, total ${Math.round(fade.midGap.elapsedGf * 100) / 100} gf`);
  check('mid-fade 100 ms gap tick advances the fade by its own gf (~6/60 ±0.02)', Math.abs(fade.midGap.gapJump - 0.1) <= 0.02, `jump=${fade.midGap.gapJump}`);
  check('fade with a mid-fade gap still completes in ~60 gf (+ one gap gf)', fade.midGap.elapsedGf >= 57 && fade.midGap.elapsedGf <= 67, `${fade.midGap.elapsedGf}`);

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
