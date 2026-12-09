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
// Starting-state isolation (PR #4 review R06): each case runs
// in its OWN BrowserContext (fresh localStorage/profile), so no
// state of any kind can leak between cases through the shared
// browser profile. On top of that, the daily-mission
// configuration is FIXED for every case (see FIXED_MISSIONS):
// the mission set no longer comes from today's date seed, so
// the suite is date-independent — the graze x20 mission that
// caused the Phase 2.5 leak (+5000 MISSION_REWARD_SCORE in the
// first case only) is now present in EVERY case and completes
// identically in each, which is exactly the regression the
// extra pair of cases at the end proves. The wall clock itself
// is deliberately NOT frozen: game.js also uses Date.now() for
// the PWA heartbeat / tab id, so freezing Date would change
// behaviour the suite is not testing; fixing the mission
// configuration is what removed the date dependence.
// The regression pair runs the same fixed-daily scenario twice
// in two fresh contexts and asserts EXACT score/kills plus a
// pristine daily state in the second context.
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/rng-qa.js
'use strict';
const qa = require('../pwa/qa-lib.js');
const perf = require('./perf-lib.js');
const { sleep } = qa;

const SEED = 987654321;

// Fixed daily-mission configuration for every case (R06). The
// graze x20 entry is the Phase 2.5 leak condition: it completes
// inside the 10 s window, so a leak (or a date-dependent mission
// set) would break the exact-score comparison immediately.
// kills 30 completes identically in every case (same kills);
// purify 1 never completes in the window (purification ~29%).
const FIXED_MISSIONS = [
  { type: 'graze', target: 20, label: 'グレイズ 20 回' },
  { type: 'kills', target: 30, label: '敵を 30 機倒す' },
  { type: 'purify', target: 1, label: 'セクターを 100% 浄化する' },
];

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
  // R06: a fresh BrowserContext per case — its own localStorage
  // and profile — so daily-mission (or any other) state from an
  // earlier case cannot leak into this one.
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  try {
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
    // Pristine-state probe (R06 regression): in a fresh context
    // no daily mission may already be done or progressed. This is
    // read BEFORE the fixed configuration below is applied.
    const pristine = await page.evaluate(() => {
      const d = profile.daily;
      if (!d || !Array.isArray(d.missions)) return true;
      return !d.missions.some((m) => m.done || m.progress > 0);
    });
    // The measured window: reseed, then a FRESH stage 9 start, so
    // both the RNG stream and the world state are identical in
    // every run. Draw settings stay natural (stars scroll and
    // wrap, purification sits wherever stage 9 puts it, glitch
    // fires) — none of it may touch the gameplay stream.
    // The daily-mission configuration is FIXED here (R06): the
    // same three missions, with today's date key so ensureDaily()
    // does not regenerate them from the date seed mid-window.
    // The graze x20 mission is the Phase 2.5 leak condition —
    // it completes inside the window in every case, so any
    // cross-case leak (or date-dependent mission set) breaks
    // the exact-score premise instead of hiding behind it.
    const baseline = await page.evaluate((seed, fixed) => {
      const inp = document.getElementById('dbgStageInput');
      if (inp) inp.value = '9';
      profile.daily = {
        date: localDateKey(),
        missions: fixed.map((m) => ({ type: m.type, target: m.target, progress: 0, done: false, label: m.label })),
        allDone: false,
      };
      saveProfile();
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
        missions: profile.daily.missions.map((m) => `${m.type}x${m.target}`),
      };
    }, SEED, FIXED_MISSIONS);
    await drive(page, hz * 10, hz);
    const out = await page.evaluate((bl) => ({
      score: state.score,
      kills: profile.stats.totalKills - bl.kills,
      steps: state.time - bl.time,
      enemies: state.enemies.length,
      particles: state.particles.length,
      daily: profile.daily.missions.map((m) => ({ type: m.type, target: m.target, progress: m.progress, done: m.done })),
    }), baseline);
    return { hz, quality, baseline, pristine, ...out };
  } finally {
    await page.close().catch(() => {});
    await ctx.close().catch(() => {});
  }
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
    console.log(`  ${hz}Hz/${quality}: steps=${r.steps} score=${r.score} kills=${r.kills} enemies=${r.enemies} particles(end)=${r.particles} level=${r.baseline.level} pristine=${r.pristine} grazeDone=${r.daily[0].done}`);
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
  // R06: every case started from the same fixed mission set —
  // the date-seeded set is no longer part of the premise.
  const fixedKey = FIXED_MISSIONS.map((m) => `${m.type}x${m.target}`).join(',');
  check('fixed daily mission set applied in all cases (graze x20 included)',
    results.every((r) => r.baseline.missions.join(',') === fixedKey)
      && results.every((r) => r.pristine),
    `missions=${results.map((r) => r.baseline.missions.join(',')).join(' | ')} pristine=${results.map((r) => r.pristine).join(',')}`);
  // R06 regression pair: the graze x20 leak condition, run twice
  // in two fresh contexts. Both must complete the mission and
  // reproduce score/kills EXACTLY; the second context must start
  // pristine (no completion leaked from the first).
  const regA = await runCase(60, 'ultra');
  const regB = await runCase(60, 'ultra');
  console.log(`  regression pair: A score=${regA.score} kills=${regA.kills} grazeDone=${regA.daily[0].done} | B score=${regB.score} kills=${regB.kills} grazeDone=${regB.daily[0].done} pristine=${regB.pristine}`);
  check('regression (graze x20 leak): two isolated contexts reproduce score EXACTLY', regA.score === regB.score, `${regA.score} vs ${regB.score}`);
  check('regression (graze x20 leak): two isolated contexts reproduce kills EXACTLY', regA.kills === regB.kills, `${regA.kills} vs ${regB.kills}`);
  check('regression (graze x20 leak): graze x20 completed in both, second context started pristine',
    regA.daily[0].done && regB.daily[0].done && regB.pristine,
    `A done=${regA.daily[0].done} B done=${regB.daily[0].done} B pristine=${regB.pristine}`);

  console.log('\npage errors:', pageErrors.length ? pageErrors.slice(0, 5) : 'none');
  check('no page errors', pageErrors.length === 0, `${pageErrors.length}`);

  await browser.close();
  srv.server.close();
  console.log(`\nrng-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
