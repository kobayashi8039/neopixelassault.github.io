// Neo Pixel Assault — Phase 3 functional QA for the adaptive
// quality engine. Headless Chromium (iPhone emulation, same
// qa-lib as the PWA suite). Checks:
//   Q1 fresh profile defaults to AUTO at ULTRA
//   Q2 preset table sanity (monotonic trims, LIGHT == old perfMode)
//   Q3 settings select persists across reload (+ perfMode mirror)
//   Q4 legacy profile {perfMode:true} migrates to LIGHT and the
//      particle halving still applies
//   Q5 legacy profile {perfMode:false} migrates to AUTO
//   Q6 stored quality wins over a contradictory perfMode boolean
//   Q7 invalid stored quality falls back through the migration
//   Q8 AUTO under the dense STAGE 9 load steps down, never flaps
//      (switch log with timestamps, >= cooldown apart)
//   Q9 import validator accepts quality, rejects bad values
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/quality-qa.js
'use strict';
const qa = require('../pwa/qa-lib.js');
const perf = require('./perf-lib.js');
const { sleep } = qa;

const PROFILE_KEY = 'neo-pixel-assault-profile-v1';
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) { pass += 1; console.log(`  ok - ${name}`); }
  else { fail += 1; failures.push(name); console.log(`  FAIL - ${name} ${detail}`); }
}

async function freshPage(browser, seedProfile) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('  [pageerror]', String(e && e.message || e)));
  await qa.emulatePhone(page);
  await qa.interceptPageCdn(page);
  await page.evaluateOnNewDocument(perf.UNLOCK_SRC);
  if (seedProfile !== undefined) {
    await page.evaluateOnNewDocument((key, val) => {
      try { localStorage.setItem(key, val); } catch (e) {}
    }, PROFILE_KEY, JSON.stringify(seedProfile));
  }
  return page;
}

async function toTitle(page, base) {
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(
    () => typeof state === 'object' && typeof qualityDebug === 'function',
    { timeout: 30000 },
  );
  // Skip the opening the same way bench.js does.
  for (let i = 0; i < 24; i += 1) {
    const gone = await page.evaluate(() => {
      const o = document.getElementById('opening');
      if (!o) return true;
      const cs = getComputedStyle(o);
      return o.classList.contains('hidden') || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0';
    }).catch(() => true);
    if (gone) break;
    await page.keyboard.press('Space').catch(() => {});
    await sleep(500);
  }
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const srv = await qa.startStaticServer(qa.REPO_ROOT);
  const base = srv.base;
  const browser = await qa.launchBrowser(puppeteer);
  qa.interceptSwCdn(browser);
  console.log('serving', qa.REPO_ROOT, 'at', base);

  // ---- Q1/Q2: defaults + preset table --------------------------
  {
    const page = await freshPage(browser, undefined);
    // Capture the level at the first moment it is observable —
    // afterwards AUTO is entitled to move it, so a late read
    // cannot testify about the starting level.
    await page.evaluateOnNewDocument(() => {
      window.__qwatch = setInterval(() => {
        if (typeof qualityDebug === 'function') {
          window.__firstLevel = qualityDebug().level;
          clearInterval(window.__qwatch);
        }
      }, 50);
    });
    await toTitle(page, base);
    const d = await page.evaluate(() => ({
      firstLevel: window.__firstLevel,
      settingsQuality: state.settings.quality,
      settingsPerfMode: state.settings.perfMode,
      debug: qualityDebug(),
      display: qualityDisplay(),
      presets: JSON.parse(JSON.stringify(QUALITY_PRESETS)),
      selectValue: document.getElementById('qualityMode').value,
      particleCounts: (() => {
        const out = {};
        for (const m of ['ultra', 'high', 'standard', 'light']) {
          setQualityMode(m);
          state.particles = [];
          spawnParticles(100, 100, { count: 20 });
          out[m] = state.particles.length;
        }
        setQualityMode('auto');
        return out;
      })(),
    }));
    console.log('\nQ1/Q2 defaults + presets');
    check('fresh profile: settings.quality is auto', d.settingsQuality === 'auto', JSON.stringify(d.settingsQuality));
    check('fresh profile: effective level starts at ultra', d.firstLevel === 'ultra', JSON.stringify(d.firstLevel));
    check('fresh profile: display reads AUTO → <level>', d.display.startsWith('AUTO → '), d.display);
    check('settings select shows auto', d.selectValue === 'auto', d.selectValue);
    check('particle counts by preset (20 -> 20/17/14/10)',
      d.particleCounts.ultra === 20 && d.particleCounts.high === 17 && d.particleCounts.standard === 14 && d.particleCounts.light === 10,
      JSON.stringify(d.particleCounts));
    const p = d.presets;
    check('LIGHT == legacy perfMode (0.5 / ambient off / stars 0.5 / stride 2 / no debris / no shake / no glow)',
      p.light.particleFrac === 0.5 && p.light.ambient === 0 && p.light.starFrac === 0.5 && p.light.dustStride === 2
      && p.light.debris === false && p.light.shake === false && p.light.glowAnim === false && p.light.glowBlur === false,
      JSON.stringify(p.light));
    check('ULTRA == legacy full quality (everything on, frac 1)',
      p.ultra.particleFrac === 1 && p.ultra.ambient === 1 && p.ultra.starFrac === 1 && p.ultra.dustStride === 1
      && p.ultra.debris === true && p.ultra.shake === true && p.ultra.glowAnim === true && p.ultra.glowBlur === true,
      JSON.stringify(p.ultra));
    check('particleFrac is monotonic ultra>=high>=standard>=light',
      p.ultra.particleFrac >= p.high.particleFrac && p.high.particleFrac >= p.standard.particleFrac && p.standard.particleFrac >= p.light.particleFrac);
    await page.close();
  }

  // ---- Q3: settings persistence --------------------------------
  {
    const page = await freshPage(browser, undefined);
    await toTitle(page, base);
    await page.evaluate(() => {
      const sel = document.getElementById('qualityMode');
      sel.value = 'light';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(300);
    const before = await page.evaluate(() => ({
      level: qualityDebug().level,
      stored: JSON.parse(localStorage.getItem('neo-pixel-assault-profile-v1') || '{}'),
    }));
    console.log('\nQ3 persistence');
    check('selecting LIGHT takes effect immediately', before.level === 'light', JSON.stringify(before));
    check('profile.quality persisted as light', before.stored.quality === 'light', JSON.stringify(before.stored.quality));
    check('profile.perfMode mirror persisted as true', before.stored.perfMode === true, JSON.stringify(before.stored.perfMode));
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof state === 'object' && typeof qualityDebug === 'function', { timeout: 30000 });
    const after = await page.evaluate(() => ({
      level: qualityDebug().level,
      perfLight: perfLight(),
      selectValue: document.getElementById('qualityMode').value,
    }));
    check('after reload: still LIGHT', after.level === 'light' && after.perfLight === true, JSON.stringify(after));
    check('after reload: select restored to light', after.selectValue === 'light', after.selectValue);
    await page.close();
  }

  // ---- Q4–Q7: profile migration --------------------------------
  const migrationCases = [
    { id: 'Q4', seed: { perfMode: true }, wantQuality: 'light', wantLevel: 'light', wantPerfLight: true },
    { id: 'Q5', seed: { perfMode: false }, wantQuality: 'auto', wantLevel: null, wantPerfLight: false }, // level is AUTO's to choose; mode is the migration result
    { id: 'Q6', seed: { quality: 'standard', perfMode: true }, wantQuality: 'standard', wantLevel: 'standard', wantPerfLight: false },
    { id: 'Q7', seed: { quality: 'bogus', perfMode: true }, wantQuality: 'light', wantLevel: 'light', wantPerfLight: true },
  ];
  for (const c of migrationCases) {
    const page = await freshPage(browser, c.seed);
    await toTitle(page, base);
    const d = await page.evaluate(() => {
      state.particles = [];
      spawnParticles(100, 100, { count: 10 });
      return {
        quality: state.settings.quality,
        mode: qualityDebug().mode,
        level: qualityDebug().level,
        perfLight: perfLight(),
        particles: state.particles.length,
        profilePerfMode: profile.perfMode,
      };
    });
    console.log(`\n${c.id} migration from ${JSON.stringify(c.seed)}`);
    check(`${c.id}: quality migrates to ${c.wantQuality}`, d.quality === c.wantQuality, JSON.stringify(d));
    if (c.wantLevel) check(`${c.id}: effective level is ${c.wantLevel}`, d.level === c.wantLevel, JSON.stringify(d));
    else check(`${c.id}: engine mode is auto (level left to AUTO)`, d.mode === 'auto', JSON.stringify(d));
    check(`${c.id}: perfLight() is ${c.wantPerfLight}`, d.perfLight === c.wantPerfLight, JSON.stringify(d));
    if (c.id === 'Q4') check('Q4: particle halving still applies (10 -> 5)', d.particles === 5, String(d.particles));
    if (c.id === 'Q6') check('Q6: contradictory perfMode normalized to false', d.profilePerfMode === false, JSON.stringify(d));
    await page.close();
  }

  // ---- Q9: import validator ------------------------------------
  {
    const page = await freshPage(browser, undefined);
    await toTitle(page, base);
    const d = await page.evaluate(() => ({
      goodHigh: validateImportedProfile({ quality: 'high', perfMode: false }),
      goodAuto: validateImportedProfile({ quality: 'auto' }),
      goodAbsent: validateImportedProfile({ perfMode: true }),
      badValue: validateImportedProfile({ quality: 'bogus' }),
      badType: validateImportedProfile({ quality: 3 }),
    }));
    console.log('\nQ9 import validator');
    check('validator accepts quality high / auto / absent', d.goodHigh && d.goodAuto && d.goodAbsent, JSON.stringify(d));
    check('validator rejects bogus / non-string quality', !d.badValue && !d.badType, JSON.stringify(d));
    await page.close();
  }

  // ---- Q8: AUTO behaviour under dense load ----------------------
  {
    // Seed explicitly: pages in one browser share localStorage, so
    // without a seed this page would inherit Q7's LIGHT profile.
    const page = await freshPage(browser, { quality: 'auto', perfMode: false });
    await toTitle(page, base);
    await page.evaluate(() => {
      debugTools.invincible = true;
      state.settings.autoFire = true;
      state.settings.soundEnabled = false;
      const inp = document.getElementById('dbgStageInput');
      if (inp) inp.value = '9';
      startDebugStage();
      cancelScene();
    });
    console.log('\nQ8 AUTO under STAGE 9 dense load (observing up to 90 s)');
    const t0 = Date.now();
    let dbg = null;
    while (Date.now() - t0 < 90000) {
      dbg = await page.evaluate(() => qualityDebug());
      if (dbg.switches.length >= 1 && dbg.level !== 'ultra') break;
      await sleep(3000);
    }
    // Keep observing 20 s more to watch for flapping.
    await sleep(20000);
    dbg = await page.evaluate(() => qualityDebug());
    console.log('  final:', JSON.stringify(dbg));
    check('AUTO stepped down at least once under load', dbg.switches.length >= 1, JSON.stringify(dbg.switches));
    const gapsOk = dbg.switches.every((s, i) => i === 0 || (s.t - dbg.switches[i - 1].t) * 1000 >= 4000 - 50);
    check('switches respect the 4 s cooldown (no flapping)', gapsOk, JSON.stringify(dbg.switches));
    check('switch count stays bounded (<= 3 in the window)', dbg.switches.length <= 3, String(dbg.switches.length));
    const downOnly = dbg.switches.every((s) => ['ultra', 'high', 'standard', 'light'].indexOf(s.to) > ['ultra', 'high', 'standard', 'light'].indexOf(s.from));
    check('all observed switches step DOWN under sustained load', downOnly, JSON.stringify(dbg.switches));
    await page.close();
  }

  await browser.close();
  srv.server.close();
  console.log(`\nquality-qa: ${pass} passed, ${fail} failed`);
  if (failures.length) console.log('failed:', failures.join('; '));
  process.exit(fail ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
