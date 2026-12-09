// Neo Pixel Assault — RNG separation QA (Review R04).
//
// Before the split, draw code consumed Math.random per rAF tick
// (star wraps, glitch blocks, shake jitter) and particle bursts
// consumed it per step in quality-preset-dependent counts, so
// the gameplay RNG stream desynced across refresh rates and
// quality presets (hz-qa could only assert kills within ±1 and
// treated score as informational). With cosmetic randomness on
// its own stream (drawRandom), this suite asserts the strong
// form: from an identical seed and an identical fresh stage
// start, SCORE and KILLS reproduce EXACTLY across
//   - refresh rates 30 / 60 / 120 Hz (same quality), and
//   - quality presets ULTRA / STANDARD / LIGHT (same rate),
// over 10 game-seconds of dense auto-fire play.
//
// Method: Math.random is replaced by a seeded LCG before load
// (as in hz-qa). The measured window starts from a reseeded,
// fresh startDebugStage() so the starting state — not just the
// stream — is identical in every run. Draw-path settings are
// left NATURAL (no star freeze, no forced purification): the
// draw path running at full tilt is exactly what must not leak
// into the gameplay stream.
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/rng-qa.js
'use strict';
const qa = require('../pwa/qa-lib.js');
const perf = require('./perf-lib.js');
const { sleep } = qa;

const SEED = 987654321;

function stubSrc(quality) {
  return `
window.__rafQ = [];
window.requestAnimationFrame = function (cb) { window.__rafQ.push(cb); return window.__rafQ.length; };
(function () {
  let s = 123456789;
  Math.random = function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  window.__reseedRng = function (seed) { s = seed >>> 0; };
})();
try {
  const key = 'neo-pixel-assault-profile-v1';
  const cur = JSON.parse(localStorage.getItem(key) || '{}');
  cur.quality = '${quality}';
  localStorage.setItem(key, JSON.stringify(cur));
} catch (e) {}
`;
}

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

async function drive(page, ticks, hz) {
  let left = ticks;
  while (left > 0) {
    const n = Math.min(left, 120);
    await page.evaluate((nn, step) => window.__drive(nn, step), n, 1000 / hz);
    left -= n;
  }
}

async function runCase(hz, quality) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e)));
  await qa.emulatePhone(page);
  await qa.interceptPageCdn(page);
  await page.evaluateOnNewDocument(perf.UNLOCK_SRC + stubSrc(quality));
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(
    () => typeof state === 'object' && typeof startDebugStage === 'function' && debugTools.unlocked,
    { timeout: 30000 },
  );
  await page.evaluate(DRIVE_SRC);
  // Skip the opening (same pattern as hz-qa's boot).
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
  // The measured window: reseed, then a FRESH stage 9 start, so
  // both the RNG stream and the world state are identical in
  // every run. Draw settings stay natural (stars scroll and
  // wrap, purification sits wherever stage 9 puts it, glitch
  // fires) — none of it may touch the gameplay stream.
  const baseline = await page.evaluate((seed) => {
    const inp = document.getElementById('dbgStageInput');
    if (inp) inp.value = '9';
    // Phase 2.5 root cause (test-side): the five cases share one
    // browser profile, so daily-mission progress/completion from
    // an earlier case leaks into the next case's starting state.
    // A mission that completes mid-window adds
    // MISSION_REWARD_SCORE (+5000) to that case's score only,
    // which broke the exact-score premise (the gameplay stream
    // itself was verified identical: same kills, same graze
    // count, same purification). Reset the daily state to the
    // fresh-profile state — what ensureDaily() generates for a
    // first launch today — so every case starts from identical
    // state, as this suite's method requires. The mission then
    // completes (or not) identically in every case.
    profile.daily = null;
    ensureDaily();
    window.__reseedRng(seed);
    startDebugStage();
    cancelScene();
    debugTools.invincible = true;
    state.settings.autoFire = true;
    state.settings.soundEnabled = false;
    state.settings.screenShake = false;
    state.settings.controlMode = 'pc';
    return {
      score: state.score,
      kills: profile.stats.totalKills,
      time: state.time,
      quality: state.settings.quality,
      level: qualityLevel(),
    };
  }, SEED);
  await drive(page, hz * 10, hz);
  const out = await page.evaluate((bl) => ({
    score: state.score,
    kills: profile.stats.totalKills - bl.kills,
    steps: state.time - bl.time,
    enemies: state.enemies.length,
    particles: state.particles.length,
  }), baseline);
  await page.close();
  return { hz, quality, baseline, ...out };
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const srv = await qa.startStaticServer(qa.REPO_ROOT);
  base = srv.base;
  browser = await qa.launchBrowser(puppeteer);
  qa.interceptSwCdn(browser);
  console.log('serving', qa.REPO_ROOT, 'at', base);

  const cases = [
    [60, 'ultra'],
    [30, 'ultra'],
    [120, 'ultra'],
    [60, 'standard'],
    [60, 'light'],
  ];
  const results = [];
  for (const [hz, quality] of cases) {
    const r = await runCase(hz, quality);
    results.push(r);
    console.log(`  ${hz}Hz/${quality}: steps=${r.steps} score=${r.score} kills=${r.kills} enemies=${r.enemies} particles(end)=${r.particles} level=${r.baseline.level}`);
  }
  const ref = results[0];
  check('reference run actually played (score > 0, kills > 0)', ref.score > 0 && ref.kills > 0, `score=${ref.score} kills=${ref.kills}`);
  for (const r of results.slice(1)) {
    check(`score EXACTLY matches at ${r.hz}Hz/${r.quality}`, r.score === ref.score, `${r.score} vs ${ref.score}`);
    check(`kills EXACTLY match at ${r.hz}Hz/${r.quality}`, r.kills === ref.kills, `${r.kills} vs ${ref.kills}`);
    check(`step count matches at ${r.hz}Hz/${r.quality} (±3)`, Math.abs(r.steps - ref.steps) <= 3, `${r.steps} vs ${ref.steps}`);
  }
  // The presets really were different during the runs (particle
  // end counts are a weak signal; the level readout is the proof).
  check('preset levels took effect', results[3].baseline.level === 'standard' && results[4].baseline.level === 'light',
    `standard=${results[3].baseline.level} light=${results[4].baseline.level}`);

  console.log('\npage errors:', pageErrors.length ? pageErrors.slice(0, 5) : 'none');
  check('no page errors', pageErrors.length === 0, `${pageErrors.length}`);

  await browser.close();
  srv.server.close();
  console.log(`\nrng-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
