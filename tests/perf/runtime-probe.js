// Neo Pixel Assault — Phase 4 runtime probe.
//
// Measurement-only tooling (no game code is modified). Modes:
//
//   census  Per-step cost + Array.prototype.filter census in scripted
//           dense (STAGE 9) and boss (guardian) states. The game loop
//           is paused (state.paused) and updateEntities() /
//           resolveCollisions() are driven manually for an exact
//           number of steps, so the numbers are per-STEP, not
//           per-frame, and independent of the VM's frame rate.
//   alloc   CDP HeapProfiler allocation sampling during 20 s of live
//           dense play; aggregates sampled bytes by function.
//   spike   Live dense + boss runs with perfProbe on, one-shot game
//           events (saves, wave spawns, boss death flow, ...) wrapped
//           with timestamp recorders, and a per-rAF heap sampler.
//           Reports the worst logic/collision probe frames and the
//           events that coincide with them.
//   heap    120 s soak (STAGE 9 dense) with a forced GC + heap read
//           every 10 s: distinguishes a leak (post-GC heap keeps
//           growing) from bounded warm-up (post-GC heap plateaus).
//
// Usage:
//   NODE_PATH=~/qa-tools/node_modules node tests/perf/runtime-probe.js \
//     --mode census|alloc|spike|heap [--out <json>]
'use strict';
const fs = require('fs');
const path = require('path');
const qa = require('../pwa/qa-lib.js');
const perf = require('./perf-lib.js');

const { sleep } = qa;
const args = process.argv.slice(2);
function argVal(name, dflt) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : dflt;
}
const MODE = argVal('--mode', 'census');
const OUT = argVal('--out', null);

let base = null;
let browser = null;
const pageErrors = [];

async function newPage() {
  const page = await browser.newPage();
  page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e)));
  await qa.emulatePhone(page);
  await qa.interceptPageCdn(page);
  await page.evaluateOnNewDocument(perf.UNLOCK_SRC);
  return page;
}

async function waitReady(page) {
  await page.waitForFunction(
    () => typeof state === 'object' && typeof startDebugStage === 'function' && typeof debugTools === 'object',
    { timeout: 30000 },
  );
  const unlocked = await page.evaluate(() => debugTools.unlocked);
  if (!unlocked) {
    await page.evaluate(() => { try { localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1'); } catch (e) {} });
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof state === 'object' && debugTools.unlocked, { timeout: 30000 });
  }
}

async function openingGone(page) {
  return page.evaluate(() => {
    const o = document.getElementById('opening');
    if (!o) return true;
    const cs = getComputedStyle(o);
    return o.classList.contains('hidden') || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0';
  }).catch(() => true);
}

async function skipOpening(page) {
  for (let i = 0; i < 24; i += 1) {
    if (await openingGone(page)) return true;
    await page.keyboard.press('Space').catch(() => {});
    await sleep(500);
  }
  return openingGone(page);
}

async function toTitle(page) {
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await waitReady(page);
  await skipOpening(page);
}

async function setPlay(page) {
  await page.evaluate(() => {
    debugTools.invincible = true;
    state.settings.autoFire = true;
    state.settings.soundEnabled = false;
  });
}

async function startStage(page, n) {
  await page.evaluate((stage) => {
    const inp = document.getElementById('dbgStageInput');
    if (inp) inp.value = String(stage);
    startDebugStage();
    cancelScene();
  }, n);
  await sleep(1500);
}

const SAVE_KEY = 'neo-pixel-assault-save-v2';
const CLEARED_SAVE = JSON.stringify({
  stage: 7, score: 555, lives: 2, bombs: 3, wave: 2, difficulty: 'normal',
  upgrades: { rapid: 2, power: 1 }, campaignCleared: true, endless: false, timestamp: Date.now(),
});

async function startRush(page) {
  const seeded = await page.evaluate((key, val) => {
    const btn = document.getElementById('bossRushButton');
    if (btn && btn.hidden) { localStorage.setItem(key, val); return true; }
    return false;
  }, SAVE_KEY, CLEARED_SAVE);
  if (seeded) {
    await page.reload({ waitUntil: 'load' });
    await waitReady(page);
    await skipOpening(page);
  }
  await page.evaluate(() => document.getElementById('bossRushButton').click());
  await sleep(1200);
  await page.evaluate(() => { cancelScene(); if (state.boss) state.boss.entering = 0; });
  await page.waitForFunction(() => !!state.boss, { timeout: 20000 });
}

async function waitDense(page, timeoutMs) {
  const t0 = Date.now();
  let snap = { en: 0, eb: 0 };
  while (Date.now() - t0 < timeoutMs) {
    snap = await page.evaluate(() => ({ en: state.enemies.length, eb: state.enemyBullets.length }));
    if (snap.en >= 15 && snap.eb >= 20) return { reached: true, ...snap };
    await sleep(500);
  }
  return { reached: false, ...snap };
}

// Live runs must not stall on the wave-clear upgrade choice (the
// world freezes while choosing): poll and pick the first card,
// mirroring what bench.js does around boss kills.
async function startChoiceClicker(page) {
  const timer = setInterval(async () => {
    try {
      await page.evaluate(() => {
        const card = document.querySelector('#upgradeCards .upgrade-card');
        if (card && state.upgradeChoosing) { card.click(); return; }
        if (state.cutscene) cancelScene();
      });
    } catch (e) { /* page closed */ }
  }, 600);
  return () => clearInterval(timer);
}

// ---------------------------------------------------------------- census
async function censusRun(page, label, steps) {
  return page.evaluate((n, lbl) => {
    let calls = 0;
    let elems = 0;
    const origFilter = Array.prototype.filter;
    Array.prototype.filter = function (cb, thisArg) {
      calls += 1; elems += this.length;
      return origFilter.call(this, cb, thisArg);
    };
    let tLogic = 0;
    let tCol = 0;
    const heap0 = performance.memory ? performance.memory.usedJSHeapSize : null;
    for (let i = 0; i < n; i += 1) {
      let t = performance.now();
      updateEntities();
      tLogic += performance.now() - t;
      t = performance.now();
      resolveCollisions();
      tCol += performance.now() - t;
    }
    Array.prototype.filter = origFilter;
    const heap1 = performance.memory ? performance.memory.usedJSHeapSize : null;
    return {
      label: lbl,
      steps: n,
      logic_ms_per_step: Math.round((tLogic / n) * 1000) / 1000,
      collision_ms_per_step: Math.round((tCol / n) * 1000) / 1000,
      filter_calls_per_step: Math.round((calls / n) * 100) / 100,
      filter_elems_per_step: Math.round((elems / n) * 100) / 100,
      heap_delta_bytes: (heap0 != null && heap1 != null) ? heap1 - heap0 : null,
      counts_end: {
        enemies: state.enemies.length, bullets: state.bullets.length,
        enemyBullets: state.enemyBullets.length, particles: state.particles.length,
        effects: state.effects.length, popups: state.popups.length,
        powerups: state.powerups.length, mines: state.mines.length,
        meteors: state.meteors.length, debris: state.debrisBlocks.length,
        boss: state.boss ? state.boss.form : null, score: state.score, time: state.time,
      },
    };
  }, steps, label);
}

async function modeCensus() {
  const out = {};
  {
    const page = await newPage();
    await toTitle(page);
    await startStage(page, 9);
    await setPlay(page);
    const dense = await waitDense(page, 45000);
    // Freeze the rAF loop's stepping; drive steps manually.
    await page.evaluate(() => { state.paused = true; });
    await sleep(300);
    out.dense = await censusRun(page, 'dense-stage9', 300);
    out.dense.dense_reached = dense.reached;
    await page.close();
  }
  {
    const page = await newPage();
    await toTitle(page);
    await startRush(page);
    await setPlay(page);
    await page.waitForFunction(() => !!state.boss && !state.boss.entering, { timeout: 15000 }).catch(() => {});
    await sleep(2000);
    await page.evaluate(() => { state.paused = true; });
    await sleep(300);
    out.boss = await censusRun(page, 'boss-guardian', 300);
    await page.close();
  }
  return out;
}

// ---------------------------------------------------------------- alloc
function aggregateAllocProfile(profile) {
  // Chrome's sampling profile: nodes carry selfSize (sampled bytes
  // attributed to that exact stack), and `samples` entries are
  // { size, nodeId, ordinal }. Aggregate selfSize by the node's own
  // call frame — the allocation site.
  const byFn = new Map();
  (function walk(node) {
    const cf = node.callFrame || {};
    const name = cf.functionName || '(anonymous)';
    const key = `${name} @${(cf.url || '').split('/').pop()}:${(cf.lineNumber || 0) + 1}`;
    const cur = byFn.get(key) || { fn: key, self_bytes: 0, nodes: 0 };
    cur.self_bytes += node.selfSize || 0;
    cur.nodes += 1;
    byFn.set(key, cur);
    for (const c of node.children || []) walk(c);
  })(profile.head);
  return [...byFn.values()]
    .filter((r) => r.self_bytes > 0)
    .sort((a, b) => b.self_bytes - a.self_bytes)
    .slice(0, 25);
}

async function modeAlloc() {
  const page = await newPage();
  // Sampling must start before navigation or this Chrome build
  // attributes almost nothing (verified empirically).
  const session = await page.target().createCDPSession();
  await session.send('HeapProfiler.enable');
  await session.send('HeapProfiler.startSampling', { samplingInterval: 16384 });
  await toTitle(page);
  await startStage(page, 9);
  await setPlay(page);
  const dense = await waitDense(page, 45000);
  const stopClicker = await startChoiceClicker(page);
  await sleep(20000);
  const { profile } = await session.send('HeapProfiler.stopSampling');
  stopClicker();
  await session.send('HeapProfiler.disable').catch(() => {});
  const top = aggregateAllocProfile(profile);
  await page.close();
  return { dense_reached: dense.reached, total_samples: (profile.samples || []).length, top };
}

// ---------------------------------------------------------------- spike
const EVENT_WRAP_SRC = `
window.__evLog = [];
(function () {
  const names = ['saveProfile', 'saveProgress', 'spawnWave', 'advanceAfterWaveClear',
    'onEnemyKilled', 'spawnExplosion', 'completePurification', 'openUpgradeChoice',
    'playScene', 'destroyDebrisBlock', 'destroyMine', 'destroyMeteor',
    'finalizeBombKill', 'detonateBomb', 'triggerHitStop', 'triggerSlowMo',
    'checkAchievements', 'spawnEnemy', 'startBossRush', 'rushOnBossDefeated'];
  window.__evWrapped = [];
  for (const n of names) {
    try {
      const orig = window[n];
      if (typeof orig !== 'function') continue;
      window[n] = function (...a) {
        const t0 = performance.now();
        const r = orig.apply(this, a);
        window.__evLog.push({ n, t: t0, dur: performance.now() - t0 });
        if (window.__evLog.length > 4000) window.__evLog.splice(0, 2000);
        return r;
      };
      window.__evWrapped.push(n);
    } catch (e) {}
  }
})();
window.__heapSampler = { on: false, frames: [] };
(function __hsLoop() {
  requestAnimationFrame(__hsLoop);
  const s = window.__heapSampler;
  if (!s || !s.on) return;
  s.frames.push({
    t: performance.now(),
    heap: (performance.memory ? performance.memory.usedJSHeapSize : -1),
    en: state.enemies.length, eb: state.enemyBullets.length,
    pt: state.particles.length, boss: state.boss ? state.boss.form : '',
    wave: state.waveInStage, stage: state.stage, score: state.score,
  });
})();
`;

async function spikeRun(page, label, setupFn, seconds) {
  await setupFn();
  // Injected after setup: the rush setup may reload the page.
  await page.evaluate(EVENT_WRAP_SRC);
  const stopClicker = await startChoiceClicker(page);
  await page.evaluate(() => {
    perfProbe.setEnabled(true);
    perfProbe.reset();
    window.__evLog.length = 0;
    window.__heapSampler.frames.length = 0;
    window.__heapSampler.on = true;
  });
  await sleep(seconds * 1000);
  stopClicker();
  const raw = await page.evaluate(() => {
    window.__heapSampler.on = false;
    perfProbe.setEnabled(false);
    return {
      probe: perfProbe.frames.slice(),
      events: window.__evLog.slice(),
      heap: window.__heapSampler.frames.slice(),
      wrapped: window.__evWrapped,
    };
  });
  // Worst logic / collision frames with coincident events.
  const spikes = [];
  for (const f of raw.probe) {
    if (f.logic > 3 || f.collision > 3) {
      const evs = raw.events.filter((e) => e.t >= f.t - 2 && e.t <= f.t + Math.max(f.total, 50));
      spikes.push({
        t: Math.round(f.t), logic: Math.round(f.logic * 100) / 100,
        collision: Math.round(f.collision * 100) / 100, total: Math.round(f.total * 100) / 100,
        bg: Math.round(f.bg * 100) / 100, fx: Math.round(f.fx * 100) / 100,
        events: evs.map((e) => `${e.n}(${Math.round(e.dur * 100) / 100}ms)`),
      });
    }
  }
  spikes.sort((a, b) => (b.logic + b.collision) - (a.logic + a.collision));
  const secStats = perf.summarizeSections(raw.probe);
  return {
    label, sections: secStats, wrapped: raw.wrapped, spike_count: spikes.length, worst: spikes.slice(0, 12),
    raw_events: raw.events, raw_heap: raw.heap,
    raw_probe_worst: raw.probe.slice()
      .sort((a, b) => b.total - a.total).slice(0, 8)
      .map((f) => ({
        t: Math.round(f.t), total: Math.round(f.total * 100) / 100, bg: Math.round(f.bg * 100) / 100,
        logic: Math.round(f.logic * 100) / 100, collision: Math.round(f.collision * 100) / 100,
        draw: Math.round(f.draw * 100) / 100, fx: Math.round(f.fx * 100) / 100, hud: Math.round(f.hud * 100) / 100,
      })),
  };
}

async function modeSpike() {
  const only = argVal('--spike-only', '');
  const out = {};
  if (!only || only === 'dense') {
    const page = await newPage();
    await toTitle(page);
    out.dense = await spikeRun(page, 'dense-stage9', async () => {
      await startStage(page, 9);
      await setPlay(page);
      await waitDense(page, 45000);
    }, 14);
    await page.close();
  }
  if (!only || only === 'boss') {
    const page = await newPage();
    await toTitle(page);
    out.boss = await spikeRun(page, 'boss-guardian', async () => {
      await startRush(page);
      await setPlay(page);
      await page.waitForFunction(() => !!state.boss && !state.boss.entering, { timeout: 15000 }).catch(() => {});
      await sleep(1000);
    }, 14);
    await page.close();
  }
  if (!only || only === 'bossDeath') {
    // Boss-death window: guardian HP lowered so the death flow
    // (explosions + saves + purification + scene) lands inside.
    const page = await newPage();
    await toTitle(page);
    out.bossDeath = await spikeRun(page, 'boss-death', async () => {
      await startRush(page);
      await setPlay(page);
      await page.waitForFunction(() => !!state.boss && !state.boss.entering, { timeout: 15000 }).catch(() => {});
      await page.evaluate(() => {
        if (!state.boss) return;
        for (const p of state.boss.parts || []) { p.hp = 0; p.alive = false; }
        state.boss.hp = 30;
      });
    }, 12);
    await page.close();
  }
  return out;
}

// ---------------------------------------------------------------- heap
async function modeHeap() {
  const page = await newPage();
  await toTitle(page);
  await startStage(page, 9);
  await setPlay(page);
  const dense = await waitDense(page, 45000);
  const stopClicker = await startChoiceClicker(page);
  const session = await page.target().createCDPSession();
  await session.send('HeapProfiler.enable');
  const series = [];
  for (let s = 0; s <= 120; s += 10) {
    if (s > 0) await sleep(10000);
    await session.send('HeapProfiler.collectGarbage');
    const snap = await page.evaluate(() => ({
      heap: performance.memory ? performance.memory.usedJSHeapSize : null,
      totalHeap: performance.memory ? performance.memory.totalJSHeapSize : null,
      enemies: state.enemies.length, particles: state.particles.length,
      enemyBullets: state.enemyBullets.length, effects: state.effects.length,
      popups: state.popups.length, powerups: state.powerups.length,
      stage: state.stage, time: state.time, score: state.score,
    }));
    series.push({ at_s: s, ...snap });
    console.log(`t=${s}s post-GC heap=${snap.heap}`);
  }
  stopClicker();
  await session.send('HeapProfiler.disable').catch(() => {});
  await page.close();
  return { dense_reached: dense.reached, series };
}

// ---------------------------------------------------------------- main
(async () => {
  const puppeteer = qa.loadPuppeteer();
  const srv = await qa.startStaticServer(qa.REPO_ROOT);
  base = srv.base;
  browser = await qa.launchBrowser(puppeteer);
  qa.interceptSwCdn(browser);
  console.log('serving', qa.REPO_ROOT, 'at', base, '| mode:', MODE);

  let result;
  if (MODE === 'census') result = await modeCensus();
  else if (MODE === 'alloc') result = await modeAlloc();
  else if (MODE === 'spike') result = await modeSpike();
  else if (MODE === 'heap') result = await modeHeap();
  else throw new Error(`unknown mode ${MODE}`);

  const version = await browser.version().catch(() => 'unknown');
  await browser.close();
  srv.server.close();
  const payload = {
    meta: {
      generated_at: new Date().toISOString(), browser: version, mode: MODE,
      page_errors: pageErrors,
      caveat: 'Headless Chromium on a software-rendering VM: absolute values are NOT representative of a real phone. Use for relative comparison only.',
    },
    result,
  };
  const outPath = OUT || path.join(__dirname, 'results', `phase4-${MODE}-${new Date().toISOString().slice(0, 10)}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
  console.log(JSON.stringify(result, null, 2));
  console.log('\nwrote', outPath);
})().catch((err) => { console.error(err); process.exit(1); });
