// Phase 3 Step 0 (R14): PWA generation-mixing regression test,
// prepared ahead of the first physical split so the split Steps
// (B onward) are verified from their first generation change.
//
// What this adds over pwa-qa1..7: the "next generation" here is not
// a bare version bump — it has the exact shape of a Phase 3 split
// release. A NEW module file (game-defs.js, the first planned
// module) joins the shell: a <script> tag in index.html, an entry
// in sw.js REQUIRED_PRECACHE_URLS, and the version bump. The test
// verifies, for that shape:
//   - generation 1 installs, controls, and boots offline
//   - the update is offered, and before the player applies it a
//     reload still boots generation 1 WHOLESALE (no mixing: the
//     new module is absent, BUILD_VERSION is still the old one) —
//     this is the old-generation fallback behaving correctly
//   - after applying, the new generation controls the page, its
//     static cache really contains the new module, the module's
//     binding is live in the page, and BUILD_VERSION moved
//   - storage seeded in generation 1 survives
//   - generation 2 also boots offline, module included
//   - old caches are reduced to at most the one retained previous
//     static fallback cache (same rule as pwa-qa2's R18 check)
//
// The module is a fixture written into the staged site copy only;
// the repo tree is never touched. When a real module lands in the
// repo (Step B), stageSite picks it up via SITE_FILES follow-up in
// that Step's infra commit, and this suite keeps passing unchanged
// because the fixture generation is built on top of whatever the
// current tree is.
const fs = require('fs');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;

const MODULE_FILE = 'game-defs.js';
const MODULE_SRC = `'use strict';\n// Fixture module for pwa-qa8 (Phase 3 generation-mixing test).\nconst GAME_DEFS_FIXTURE = { marker: 'gen2-module', version: 1 };\n`;

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const siteDir = lib.stageSite();
  const swPath = path.join(siteDir, 'sw.js');
  const indexPath = path.join(siteDir, 'index.html');
  const gamePath = path.join(siteDir, 'game.js');
  const originalSw = fs.readFileSync(swPath, 'utf8');
  const V1 = lib.readSwVersion(originalSw);
  if (!V1) throw new Error('could not read CACHE_VERSION from staged sw.js');
  const V2 = lib.bumpPatch(V1);
  const { server, base } = await lib.startStaticServer(siteDir);

  const browser = await lib.launchBrowser(puppeteer);
  lib.interceptSwCdn(browser);
  const page = await browser.newPage();
  await lib.emulatePhone(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  let navigations = 0;
  page.on('framenavigated', () => { navigations += 1; });

  // ---- Generation 1: install, seed, offline boot ------------------
  await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(3000);
  const ctl1 = await lib.waitForControl(page, V1);
  check('gen1 SW installed and controlling', !!ctl1, ctl1 ? ctl1.names.join(',') : 'no control');

  await page.evaluate(() => {
    localStorage.setItem('neo-pixel-assault-profile-v1', JSON.stringify({ stats: { totalKills: 9 }, paint: 'gold' }));
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(2000);

  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await sleep(2500);
  const off1 = await page.evaluate(() => ({
    title: !!document.getElementById('startButton'),
    module: typeof GAME_DEFS_FIXTURE,
  })).catch(() => ({ title: false, module: 'error' }));
  check('gen1 offline reload renders the title', off1.title === true);
  check('gen1 has no module binding yet (fixture sanity)', off1.module === 'undefined', `typeof=${off1.module}`);
  await page.setOfflineMode(false);
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(2000);

  // ---- Publish generation 2: a split-shaped release ---------------
  fs.writeFileSync(path.join(siteDir, MODULE_FILE), MODULE_SRC);
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  const gameTag = '<script src="game.js?v=noise-v4-1"></script>';
  if (!indexHtml.includes(gameTag)) throw new Error('game.js script tag not found in staged index.html');
  fs.writeFileSync(indexPath, indexHtml.replace(gameTag, `<script src="${MODULE_FILE}"></script>\n    ${gameTag}`));
  const swV2 = lib.setSwVersion(originalSw, V2).replace(
    "  './game.js?v=noise-v4-1',",
    `  './game.js?v=noise-v4-1',\n  './${MODULE_FILE}',`,
  );
  if (!swV2.includes(`'./${MODULE_FILE}'`)) throw new Error('failed to add module to staged precache list');
  fs.writeFileSync(swPath, swV2);
  fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), V2));

  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update();
  });
  let notice = null;
  for (let i = 0; i < 120; i += 1) {
    await sleep(750);
    const sample = await page.evaluate(() => ({
      notice: !document.getElementById('pwaUpdateNotice').classList.contains('hidden'),
      buttonHidden: document.getElementById('pwaUpdateButton').classList.contains('hidden'),
      running: state.running,
    })).catch(() => null);
    if (sample && sample.notice) { notice = sample; break; }
  }
  check('gen2 update notice appears at the title', !!notice && notice.running === false);
  check('apply button is offered at the title', !!notice && notice.buttonHidden === false);

  // ---- Fallback: a reload BEFORE applying stays on gen1 wholesale -
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(2500);
  const preApply = await page.evaluate(() => ({
    module: typeof GAME_DEFS_FIXTURE,
    build: BUILD_VERSION,
  })).catch(() => ({ module: 'error', build: null }));
  check('pre-apply reload boots the old generation wholesale (module absent)', preApply.module === 'undefined', `typeof=${preApply.module}`);
  check('pre-apply page still reports the old BUILD_VERSION', preApply.build === V1, `build=${preApply.build}`);

  // The notice must be offered again on the reloaded gen1 page.
  let notice2 = false;
  for (let i = 0; i < 40 && !notice2; i += 1) {
    await sleep(750);
    notice2 = await page.evaluate(() => !document.getElementById('pwaUpdateNotice').classList.contains('hidden')).catch(() => false);
  }
  check('update notice is offered again after the fallback reload', notice2);

  // ---- Apply: reload into generation 2 ----------------------------
  const navsBeforeApply = navigations;
  await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
  let reloaded = false;
  for (let i = 0; i < 20 && !reloaded; i += 1) {
    await sleep(700);
    reloaded = navigations > navsBeforeApply;
  }
  check('tapping 更新する reloads the page', reloaded);
  await sleep(3000);
  const ctl2 = await lib.waitForControl(page, V2);
  check('gen2 SW installed and controlling', !!ctl2, ctl2 ? ctl2.names.join(',') : 'no control');

  const gen2 = await page.evaluate(async (moduleFile) => {
    const names = await caches.keys();
    let moduleCached = false;
    for (const name of names) {
      const cache = await caches.open(name);
      if (await cache.match(`${location.origin}/${moduleFile}`)) moduleCached = true;
    }
    return {
      names,
      moduleCached,
      module: typeof GAME_DEFS_FIXTURE !== 'undefined' ? GAME_DEFS_FIXTURE.marker : null,
      build: BUILD_VERSION,
      profile: JSON.parse(localStorage.getItem('neo-pixel-assault-profile-v1') || 'null'),
    };
  }, MODULE_FILE).catch(() => null);
  check('gen2 static cache contains the new module', !!gen2 && gen2.moduleCached === true, gen2 ? gen2.names.join(',') : 'no data');
  check('module binding is live in the gen2 page', !!gen2 && gen2.module === 'gen2-module', gen2 ? `marker=${gen2.module}` : 'no data');
  check('gen2 page reports the new BUILD_VERSION', !!gen2 && gen2.build === V2, gen2 ? `build=${gen2.build}` : 'no data');
  // Survival is judged on the fields the game ADOPTS at boot (same
  // rule as pwa-qa2): loadProfile sanitizes the stored profile into
  // its known shape, so unknown seed fields are dropped by design
  // and must not be asserted here.
  check('profile seeded in gen1 survived the update', !!gen2 && !!gen2.profile && gen2.profile.stats.totalKills === 9 && gen2.profile.paint === 'gold');
  const retainedOld = gen2 ? gen2.names.filter((n) => !n.includes(V2)) : ['?'];
  check('old caches reduced to at most the retained previous static cache',
    !!gen2 && retainedOld.length <= 1 && retainedOld.every((n) => n.includes('static')),
    gen2 ? gen2.names.join(',') : 'no data');

  // ---- Generation 2 offline boot, module included -----------------
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await sleep(2500);
  const off2 = await page.evaluate(() => ({
    title: !!document.getElementById('startButton'),
    module: typeof GAME_DEFS_FIXTURE !== 'undefined' ? GAME_DEFS_FIXTURE.marker : null,
  })).catch(() => ({ title: false, module: null }));
  check('gen2 offline reload renders the title', off2.title === true);
  check('gen2 offline boot has the module available from cache', off2.module === 'gen2-module', `marker=${off2.module}`);
  await page.setOfflineMode(false);

  check('no page errors through the generation-mixing flow', errors.length === 0, errors.join(' | '));

  const failed = summary();
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
