// Phase 3 Step 0 (R14): PWA generation-mixing regression test,
// prepared ahead of the first physical split so the split Steps
// (B onward) are verified from their first generation change.
//
// What this adds over pwa-qa1..7: the "next generation" here is not
// a bare version bump — it has the exact shape of a Phase 3 split
// release. A NEW module file joins the shell: a <script> tag in
// index.html, an entry in sw.js REQUIRED_PRECACHE_URLS, and the
// version bump. The test verifies, for that shape:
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
// R16 (Step 0 review): the module is a FIXTURE with a fixture-only
// file name (qa8-fixture-module.js). It must never collide with a
// real module name — an earlier revision used game-defs.js, the
// first real module planned for Step B; once that file exists in
// the repo, stageSite would copy it into the staged site and the
// fixture write would silently overwrite it (and the generated
// index.html would carry a duplicate script tag). Phase 2 of this
// suite proves coexistence: a site that ALREADY ships a real
// module (a game-defs.js stand-in with its own script tag and
// precache entry) goes through the same split-shaped generation
// change, and the fixture neither overwrites the real file nor
// duplicates its script tag; both bindings end up live.
//
// R17 (Step 0 review): cache assertions are scoped to the TARGET
// generation's static cache (neo-pixel-assault-static-<version>,
// the naming rule in sw.js) instead of scanning every cache, and
// each generation's consistency is checked explicitly: the cached
// game.js reports that generation's BUILD_VERSION, and the cached
// index.html carries exactly the script tags that generation
// should have (fixture tag absent in gen1, exactly once in gen2,
// and the fixture bytes are absent from gen1's static cache).
//
// The fixture is written into the staged site copy only; the repo
// tree is never touched. When real modules land in the repo
// (Step B), stageSite picks them up via SITE_FILES follow-up in
// that Step's infra commit, and this suite keeps passing unchanged
// because the fixture generation is built on top of whatever the
// current tree is.
const fs = require('fs');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;

const FIXTURE_FILE = 'qa8-fixture-module.js';
const FIXTURE_SRC = `'use strict';\n// Fixture module for pwa-qa8 (Phase 3 generation-mixing test).\nconst GAME_DEFS_FIXTURE = { marker: 'gen2-module', version: 1 };\n`;
// Phase 2 stand-in for a real module that already shipped: the
// file name IS the real Step B module name on purpose — that is
// the collision R16 is about — but the content is a marker fixture
// local to the staged copy.
const REAL_FILE = 'game-defs.js';
const REAL_SRC = `'use strict';\n// Stand-in for the real game-defs.js module (pwa-qa8 phase 2).\nconst QA8_REAL_MODULE = { marker: 'real-module', version: 1 };\n`;

const GAME_TAG = '<script src="game.js?v=noise-v4-1"></script>';
const GAME_PRECACHE_LINE = "  './game.js?v=noise-v4-1',";

// Inspect ONE generation's static cache (R17): does the cache
// exist, which BUILD_VERSION does its cached game.js carry, how
// many fixture script tags does its cached index.html carry, and
// are the fixture bytes in it? Never scans other caches.
function inspectGeneration(page, version, fixtureFile) {
  return page.evaluate(async (v, f) => {
    const staticName = `neo-pixel-assault-static-${v}`;
    const names = await caches.keys();
    if (!names.includes(staticName)) return { staticExists: false };
    const cache = await caches.open(staticName);
    const gameRes = await cache.match(`${location.origin}/game.js?v=noise-v4-1`);
    const gameText = gameRes ? await gameRes.text() : '';
    const m = /const BUILD_VERSION = '([0-9]+\.[0-9]+\.[0-9]+)';/.exec(gameText);
    const indexRes = await cache.match(`${location.origin}/index.html`);
    const indexText = indexRes ? await indexRes.text() : '';
    const fixtureRes = await cache.match(`${location.origin}/${f}`);
    return {
      staticExists: true,
      build: m ? m[1] : null,
      fixtureTags: indexText.split(`<script src="${f}"></script>`).length - 1,
      fixtureCached: !!fixtureRes,
    };
  }, version, fixtureFile).catch(() => null);
}

async function waitForNotice(page, tries) {
  for (let i = 0; i < tries; i += 1) {
    await sleep(750);
    const shown = await page.evaluate(() => !document.getElementById('pwaUpdateNotice').classList.contains('hidden')).catch(() => false);
    if (shown) return true;
  }
  return false;
}

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const browser = await lib.launchBrowser(puppeteer);
  lib.interceptSwCdn(browser);

  // ================= Phase 1: split-shaped generation change =====
  const siteDir = lib.stageSite();
  const swPath = path.join(siteDir, 'sw.js');
  const indexPath = path.join(siteDir, 'index.html');
  const gamePath = path.join(siteDir, 'game.js');
  const originalSw = fs.readFileSync(swPath, 'utf8');
  const V1 = lib.readSwVersion(originalSw);
  if (!V1) throw new Error('could not read CACHE_VERSION from staged sw.js');
  const V2 = lib.bumpPatch(V1);
  const { server, base } = await lib.startStaticServer(siteDir);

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
  check('gen1 has no fixture binding yet (fixture sanity)', off1.module === 'undefined', `typeof=${off1.module}`);
  await page.setOfflineMode(false);
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(2000);

  // ---- Generation 1 consistency, from its own static cache (R17) --
  const gen1Info = await inspectGeneration(page, V1, FIXTURE_FILE);
  check('gen1 static cache exists and its game.js reports BUILD_VERSION V1',
    !!gen1Info && gen1Info.staticExists && gen1Info.build === V1,
    gen1Info ? `build=${gen1Info.build}` : 'no data');
  check('gen1 static cache has no fixture tag and no fixture bytes',
    !!gen1Info && gen1Info.fixtureTags === 0 && gen1Info.fixtureCached === false,
    gen1Info ? `tags=${gen1Info.fixtureTags} cached=${gen1Info.fixtureCached}` : 'no data');

  // ---- Publish generation 2: a split-shaped release ---------------
  fs.writeFileSync(path.join(siteDir, FIXTURE_FILE), FIXTURE_SRC);
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  if (!indexHtml.includes(GAME_TAG)) throw new Error('game.js script tag not found in staged index.html');
  fs.writeFileSync(indexPath, indexHtml.replace(GAME_TAG, `<script src="${FIXTURE_FILE}"></script>\n    ${GAME_TAG}`));
  const swV2 = lib.setSwVersion(originalSw, V2).replace(
    GAME_PRECACHE_LINE,
    `${GAME_PRECACHE_LINE}\n  './${FIXTURE_FILE}',`,
  );
  if (!swV2.includes(`'./${FIXTURE_FILE}'`)) throw new Error('failed to add fixture to staged precache list');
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
  check('pre-apply reload boots the old generation wholesale (fixture absent)', preApply.module === 'undefined', `typeof=${preApply.module}`);
  check('pre-apply page still reports the old BUILD_VERSION', preApply.build === V1, `build=${preApply.build}`);

  // The notice must be offered again on the reloaded gen1 page.
  check('update notice is offered again after the fallback reload', await waitForNotice(page, 40));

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

  // ---- Generation 2 consistency, scoped to its static cache (R17) -
  const gen2Info = await inspectGeneration(page, V2, FIXTURE_FILE);
  check('gen2 static cache contains the fixture module (target cache only)',
    !!gen2Info && gen2Info.staticExists && gen2Info.fixtureCached === true,
    gen2Info ? `exists=${gen2Info.staticExists}` : 'no data');
  const gen1After = await inspectGeneration(page, V1, FIXTURE_FILE);
  check('fixture bytes are absent from the gen1 static cache',
    !!gen1After && (!gen1After.staticExists || gen1After.fixtureCached === false),
    gen1After ? `gen1 exists=${gen1After.staticExists} cached=${gen1After.fixtureCached}` : 'no data');
  check('gen2 static cache game.js reports BUILD_VERSION V2',
    !!gen2Info && gen2Info.build === V2, gen2Info ? `build=${gen2Info.build}` : 'no data');
  check('gen2 static cache index.html carries the fixture script tag exactly once',
    !!gen2Info && gen2Info.fixtureTags === 1, gen2Info ? `tags=${gen2Info.fixtureTags}` : 'no data');

  const gen2 = await page.evaluate(() => ({
    names: null,
    module: typeof GAME_DEFS_FIXTURE !== 'undefined' ? GAME_DEFS_FIXTURE.marker : null,
    build: BUILD_VERSION,
    profile: JSON.parse(localStorage.getItem('neo-pixel-assault-profile-v1') || 'null'),
  })).catch(() => null);
  const cacheNames = await page.evaluate(async () => caches.keys()).catch(() => []);
  check('module binding is live in the gen2 page', !!gen2 && gen2.module === 'gen2-module', gen2 ? `marker=${gen2.module}` : 'no data');
  check('gen2 page reports the new BUILD_VERSION', !!gen2 && gen2.build === V2, gen2 ? `build=${gen2.build}` : 'no data');
  // Survival is judged on the fields the game ADOPTS at boot (same
  // rule as pwa-qa2): loadProfile sanitizes the stored profile into
  // its known shape, so unknown seed fields are dropped by design
  // and must not be asserted here.
  check('profile seeded in gen1 survived the update', !!gen2 && !!gen2.profile && gen2.profile.stats.totalKills === 9 && gen2.profile.paint === 'gold');
  const retainedOld = cacheNames.filter((n) => !n.includes(V2));
  check('old caches reduced to at most the retained previous static cache',
    retainedOld.length <= 1 && retainedOld.every((n) => n.includes('static')),
    cacheNames.join(','));

  // ---- Generation 2 offline boot, fixture included ----------------
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await sleep(2500);
  const off2 = await page.evaluate(() => ({
    title: !!document.getElementById('startButton'),
    module: typeof GAME_DEFS_FIXTURE !== 'undefined' ? GAME_DEFS_FIXTURE.marker : null,
  })).catch(() => ({ title: false, module: null }));
  check('gen2 offline reload renders the title', off2.title === true);
  check('gen2 offline boot has the fixture available from cache', off2.module === 'gen2-module', `marker=${off2.module}`);
  await page.setOfflineMode(false);

  check('no page errors through the generation-mixing flow (phase 1)', errors.length === 0, errors.join(' | '));
  await page.close();
  server.close();

  // ============ Phase 2: a real module already exists (R16) =======
  // Generation 1 of this site already ships REAL_FILE (stand-in):
  // its file, its script tag and its precache entry are part of
  // gen1. The same split-shaped gen2 (fixture + bump) is then
  // published and applied. The fixture machinery must leave the
  // real module untouched: no overwrite, no duplicate tag, and
  // both bindings live in the gen2 page.
  const siteDir2 = lib.stageSite();
  const swPath2 = path.join(siteDir2, 'sw.js');
  const indexPath2 = path.join(siteDir2, 'index.html');
  const gamePath2 = path.join(siteDir2, 'game.js');
  fs.writeFileSync(path.join(siteDir2, REAL_FILE), REAL_SRC);
  const indexHtml2 = fs.readFileSync(indexPath2, 'utf8');
  if (!indexHtml2.includes(GAME_TAG)) throw new Error('game.js script tag not found in staged index.html (phase 2)');
  fs.writeFileSync(indexPath2, indexHtml2.replace(GAME_TAG, `<script src="${REAL_FILE}"></script>\n    ${GAME_TAG}`));
  const originalSw2 = fs.readFileSync(swPath2, 'utf8');
  const swGen1Real = originalSw2.replace(
    GAME_PRECACHE_LINE,
    `${GAME_PRECACHE_LINE}\n  './${REAL_FILE}',`,
  );
  if (!swGen1Real.includes(`'./${REAL_FILE}'`)) throw new Error('failed to add real module to staged precache list (phase 2)');
  fs.writeFileSync(swPath2, swGen1Real);
  const { server: server2, base: base2 } = await lib.startStaticServer(siteDir2);

  const page2 = await browser.newPage();
  await lib.emulatePhone(page2);
  const errors2 = [];
  page2.on('pageerror', (e) => errors2.push(e.message.slice(0, 160)));
  let navigations2 = 0;
  page2.on('framenavigated', () => { navigations2 += 1; });

  await page2.goto(`${base2}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(3000);
  const ctlR1 = await lib.waitForControl(page2, V1);
  check('phase2 gen1 (real module shipped) SW installed and controlling', !!ctlR1, ctlR1 ? ctlR1.names.join(',') : 'no control');
  const realGen1 = await page2.evaluate(() => ({
    real: typeof QA8_REAL_MODULE !== 'undefined' ? QA8_REAL_MODULE.marker : null,
    fixture: typeof GAME_DEFS_FIXTURE,
  })).catch(() => null);
  check('phase2 gen1 page has the real module live and no fixture yet',
    !!realGen1 && realGen1.real === 'real-module' && realGen1.fixture === 'undefined',
    realGen1 ? `real=${realGen1.real} fixture=${realGen1.fixture}` : 'no data');

  // Publish the split-shaped gen2 on top of the real-module site.
  fs.writeFileSync(path.join(siteDir2, FIXTURE_FILE), FIXTURE_SRC);
  const indexHtml2b = fs.readFileSync(indexPath2, 'utf8');
  fs.writeFileSync(indexPath2, indexHtml2b.replace(GAME_TAG, `<script src="${FIXTURE_FILE}"></script>\n    ${GAME_TAG}`));
  // Build gen2's sw.js from the PRISTINE staged sw.js (not from
  // swGen1Real): reusing the gen1 text would duplicate the
  // './game-defs.js' precache entry, since the replacement below
  // re-adds it after the game.js line.
  const swV2Real = lib.setSwVersion(originalSw2, V2).replace(
    GAME_PRECACHE_LINE,
    `${GAME_PRECACHE_LINE}\n  './${REAL_FILE}',\n  './${FIXTURE_FILE}',`,
  );
  if (!swV2Real.includes(`'./${FIXTURE_FILE}'`)) throw new Error('failed to add fixture to staged precache list (phase 2)');
  fs.writeFileSync(swPath2, swV2Real);
  fs.writeFileSync(gamePath2, lib.setBuildVersion(fs.readFileSync(gamePath2, 'utf8'), V2));

  check('phase2 fixture publish does not overwrite the real module file',
    fs.readFileSync(path.join(siteDir2, REAL_FILE), 'utf8') === REAL_SRC);
  const realTags = (fs.readFileSync(indexPath2, 'utf8').match(new RegExp(`<script src="${REAL_FILE}"></script>`, 'g')) || []).length;
  check('phase2 staged index.html keeps exactly one real-module script tag', realTags === 1, `tags=${realTags}`);

  await page2.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update();
  });
  check('phase2 gen2 update notice appears', await waitForNotice(page2, 120));
  const navs2BeforeApply = navigations2;
  await page2.evaluate(() => document.getElementById('pwaUpdateButton').click());
  let reloaded2 = false;
  for (let i = 0; i < 20 && !reloaded2; i += 1) {
    await sleep(700);
    reloaded2 = navigations2 > navs2BeforeApply;
  }
  check('phase2 tapping 更新する reloads the page', reloaded2);
  await sleep(3000);
  const ctlR2 = await lib.waitForControl(page2, V2);
  check('phase2 gen2 SW installed and controlling', !!ctlR2, ctlR2 ? ctlR2.names.join(',') : 'no control');
  const bothLive = await page2.evaluate(() => ({
    real: typeof QA8_REAL_MODULE !== 'undefined' ? QA8_REAL_MODULE.marker : null,
    fixture: typeof GAME_DEFS_FIXTURE !== 'undefined' ? GAME_DEFS_FIXTURE.marker : null,
    build: BUILD_VERSION,
  })).catch(() => null);
  check('phase2 gen2 page has BOTH the real module and the fixture live',
    !!bothLive && bothLive.real === 'real-module' && bothLive.fixture === 'gen2-module',
    bothLive ? `real=${bothLive.real} fixture=${bothLive.fixture}` : 'no data');
  check('phase2 gen2 page reports the new BUILD_VERSION', !!bothLive && bothLive.build === V2, bothLive ? `build=${bothLive.build}` : 'no data');
  const gen2Info2 = await inspectGeneration(page2, V2, FIXTURE_FILE);
  check('phase2 gen2 static cache contains the fixture (coexisting with the real module)',
    !!gen2Info2 && gen2Info2.staticExists && gen2Info2.fixtureCached === true,
    gen2Info2 ? `exists=${gen2Info2.staticExists}` : 'no data');
  check('no page errors through the coexistence flow (phase 2)', errors2.length === 0, errors2.join(' | '));
  await page2.close();
  server2.close();

  const failed = summary();
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
