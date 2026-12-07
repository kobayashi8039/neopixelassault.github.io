// Neo Pixel Assault — profiler / AUTO review QA (Round 26 review R07).
//
// Verifies the R07 evaluation outcomes:
//   (a) a >250 ms silence between recorded frames flags the next
//       frame as a segment break (gap), so interval statistics
//       can skip it instead of reading the silence as a frame;
//   (b) stopping and resuming the probe flags the resume frame
//       the same way (blank periods stay out of the stats);
//   (c) every recorded frame carries a scene label
//       (title/play/scene/pause/ending);
//   (d) the ring buffer trims in batches and stays within
//       maxFrames under sustained recording;
//   (e) AUTO quality does not mistake a healthy 30 Hz display
//       for low performance (misses are counted at window close
//       against the freshly updated vsync estimate), while a
//       genuinely overloaded 30 Hz cadence still steps down,
//       and a healthy 60 Hz cadence stays at the top.
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/profiler-qa.js
'use strict';
const qa = require('../pwa/qa-lib.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let passed = 0;
let failed = 0;
function check(name, ok, extra) {
  if (ok) { passed += 1; console.log('  ok -', name); }
  else { failed += 1; console.log('  FAIL -', name, extra || ''); }
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const { server: srv, base } = await qa.startStaticServer(qa.REPO_ROOT);
  const browser = await qa.launchBrowser(puppeteer);
  try {
    // --- Probe behaviour on a live page -------------------------
    const page = await browser.newPage();
    await qa.emulatePhone(page);
    await qa.interceptPageCdn(page);
    await page.evaluateOnNewDocument(() => {
      try { localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1'); } catch (e) {}
    });
    await page.goto(`${base}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof state === 'object' && typeof perfProbe === 'object', { timeout: 30000 });

    await page.evaluate(() => { perfProbe.reset(); perfProbe.setEnabled(true); });
    await page.waitForFunction(() => perfProbe.frames.length >= 30, { timeout: 15000 });
    const nFrozen = await page.evaluate(() => {
      perfProbe.setEnabled(false);
      return perfProbe.frames.length;
    });
    await sleep(500); // the "blank" period: tab hidden / probe stopped
    await page.evaluate(() => perfProbe.setEnabled(true));
    await page.waitForFunction((n) => perfProbe.frames.length >= n + 30, { timeout: 15000 }, nFrozen);
    const seg = await page.evaluate((n) => {
      const f = perfProbe.frames;
      return {
        firstGap: f[n] && f[n].gap === true,
        rawInterval: f[n] ? f[n].t - f[n - 1].t : -1,
        laterGaps: f.slice(n + 1).filter((x) => x.gap).length,
        gapIdx: f.map((x, i) => (x.gap ? i : -1)).filter((i) => i >= 0),
        scenes: [...new Set(f.map((x) => x.scene))],
      };
    }, nFrozen);
    check('R07(b): first frame after stop/resume is gap-flagged', seg.firstGap === true, JSON.stringify(seg));
    check('R07(a): the raw interval across the stop really exceeds 250 ms (would have polluted stats)',
      seg.rawInterval > 250, `interval=${seg.rawInterval}`);
    check('R07(b): no further gap flags inside the resumed segment', seg.laterGaps === 0, JSON.stringify(seg.gapIdx));
    check('R07(c): frames on the title screen are scene-labeled "title"',
      seg.scenes.length === 1 && seg.scenes[0] === 'title', JSON.stringify(seg.scenes));

    // Time-based gap branch: pretend the previous frame ended
    // 1000 ms ago; exactly one more gap flag must appear.
    const gapsBefore = seg.gapIdx.length;
    await page.evaluate(() => { perfProbe._prevEndT = perfProbe._now() - 1000; });
    await sleep(200);
    const gapsAfter = await page.evaluate(() => perfProbe.frames.filter((f) => f.gap).length);
    check('R07(a): a >250 ms timestamp gap flags exactly one frame', gapsAfter === gapsBefore + 1,
      `before=${gapsBefore} after=${gapsAfter}`);

    // Scene label follows gameplay once a stage runs (the debug
    // stage opens with its intro cutscene: advance through it).
    await page.evaluate(() => {
      startDebugStage(9);
      let guard = 0;
      while (state.cutscene && guard++ < 80) advanceScene();
    });
    await page.waitForFunction(() => perfProbe.frames.some((f) => f.scene === 'play'), { timeout: 15000 });
    check('R07(c): gameplay frames are scene-labeled "play"', true);

    // Ring buffer: sustained manual recording stays bounded and
    // keeps the newest frames (batched trim).
    const ring = await page.evaluate(() => {
      perfProbe.reset();
      perfProbe.setEnabled(true);
      for (let i = 0; i < 25000; i++) { perfProbe.beginFrame(); perfProbe.endFrame(); }
      const f = perfProbe.frames;
      return { len: f.length, max: perfProbe.maxFrames, lastAge: perfProbe._now() - f[f.length - 1].t };
    });
    check('R07(d): ring buffer stays within maxFrames under 25k recordings',
      ring.len <= ring.max, JSON.stringify(ring));
    check('R07(d): batched trim keeps the buffer near capacity and retains the newest frame',
      ring.len > ring.max - 1800 - 500 && ring.lastAge < 5000, JSON.stringify(ring));
    await page.evaluate(() => perfProbe.setEnabled(false));
    await page.close();

    // --- AUTO cadence simulation (stubbed clock, manual drive) --
    const page2 = await browser.newPage();
    await qa.emulatePhone(page2);
    await qa.interceptPageCdn(page2);
    await page2.evaluateOnNewDocument(() => {
      window.__t = 10000;
      window.__setT = (v) => { window.__t = v; };
      performance.now = () => window.__t;
      window.__rafQ = [];
      window.requestAnimationFrame = (cb) => { window.__rafQ.push(cb); return window.__rafQ.length; };
    });
    await page2.goto(`${base}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page2.waitForFunction(() => typeof state === 'object' && typeof qualityAutoTick === 'function', { timeout: 30000 });

    const drive = (pattern, windows) => page2.evaluate((pat, wins) => {
      // Fresh AUTO entry state, with the switch cooldown already
      // satisfied (worst case for a spurious first-window switch).
      setQualityMode('auto');
      qualityEngine.level = 'ultra';
      qualityEngine._ema = 0;
      qualityEngine._dts = [];
      qualityEngine._winDts = [];
      qualityEngine._winFrames = 0;
      qualityEngine._goodWins = 0;
      qualityEngine._vsync = 1000 / 60;
      qualityEngine._vsyncSeen = null;
      qualityEngine._lastT = 0;
      qualityEngine._lastSwitch = 0;
      qualityEngine.switches = [];
      let t = window.__t;
      qualityAutoTick(); // primes _lastT
      let k = 0;
      for (let w = 0; w < wins; w++) {
        for (let i = 0; i < 90; i++) {
          t += pat[k % pat.length]; k += 1;
          window.__setT(t);
          qualityAutoTick();
        }
      }
      return { level: qualityEngine.level, switches: qualityEngine.switches.length, vsync: Math.round(qualityEngine._vsync * 100) / 100 };
    }, pattern, windows);

    const healthy30 = await drive([100 / 3], 30);
    check('R07(e): healthy 30 Hz cadence never steps AUTO down',
      healthy30.level === 'ultra' && healthy30.switches === 0, JSON.stringify(healthy30));
    check('R07(e): vsync estimate converges to the 30 Hz cadence',
      Math.abs(healthy30.vsync - 100 / 3) < 1, JSON.stringify(healthy30));

    const healthy60 = await drive([50 / 3], 30);
    check('R07(e): healthy 60 Hz cadence stays at the top',
      healthy60.level === 'ultra' && healthy60.switches === 0, JSON.stringify(healthy60));

    const overloaded30 = await drive([100 / 3, 100 / 3, 100 / 3, 120], 10);
    check('R07(e): overloaded 30 Hz cadence (25% frames at 120 ms) still steps AUTO down',
      overloaded30.level !== 'ultra' && overloaded30.switches >= 1, JSON.stringify(overloaded30));

    // Two-phase cadence: light 60 Hz frames first (the title
    // screen), then a uniform 33.3 ms under stage load. The
    // sticky-downward estimate must keep the evidenced 16.7 ms
    // quantum, so the half-rate cadence reads as misses and
    // AUTO steps down (the dense-load contract).
    const halfRate = await page2.evaluate(() => {
      setQualityMode('auto');
      qualityEngine.level = 'ultra';
      qualityEngine._ema = 0;
      qualityEngine._dts = [];
      qualityEngine._winDts = [];
      qualityEngine._winFrames = 0;
      qualityEngine._goodWins = 0;
      qualityEngine._vsync = 1000 / 60;
      qualityEngine._vsyncSeen = null;
      qualityEngine._lastT = 0;
      qualityEngine._lastSwitch = 0;
      qualityEngine.switches = [];
      let t = window.__t;
      qualityAutoTick();
      for (let w = 0; w < 12; w++) {
        const dt = w < 2 ? 50 / 3 : 100 / 3;
        for (let i = 0; i < 90; i++) { t += dt; window.__setT(t); qualityAutoTick(); }
      }
      return { level: qualityEngine.level, switches: qualityEngine.switches.length, vsync: Math.round(qualityEngine._vsync * 100) / 100 };
    });
    check('R07(e): 60 Hz evidence then uniform half-rate load steps AUTO down (sticky estimate)',
      halfRate.level !== 'ultra' && halfRate.switches >= 1 && Math.abs(halfRate.vsync - 50 / 3) < 1,
      JSON.stringify(halfRate));
    await page2.close();
  } finally {
    await browser.close();
    srv.close();
  }
  console.log(`\nprofiler-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
