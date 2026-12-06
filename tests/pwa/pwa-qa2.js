// Round 25 PWA QA part 2: the update flow. Serves the current
// version, installs it, seeds a save, starts a run, then swaps the
// staged sw.js to a bumped CACHE_VERSION (patch + 1, derived from
// the files themselves) and triggers an update check.
// Expectations: the in-game notice appears, the apply button stays
// hidden while the run is active, NOTHING reloads on its own, and
// only after returning to the title and tapping 更新する does the
// page reload — into the new caches, with the save intact and the
// old caches deleted.
const fs = require('fs');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const siteDir = lib.stageSite();
  const swPath = path.join(siteDir, 'sw.js');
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

  await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(3000);
  const v1 = await page.evaluate(async () => ({
    names: await caches.keys(),
    controlled: !!navigator.serviceWorker.controller,
  }));
  check('v1 SW installed and controlling', v1.controlled && v1.names.some((n) => n.includes(V1)), v1.names.join(','));

  // Seed storage, then reload so the game boots WITH this data (its
  // in-memory profile now carries the markers, so the saveProfile()
  // calls during play re-serialize them instead of replacing them).
  await page.evaluate(() => {
    localStorage.setItem('neo-pixel-assault-save-v2', JSON.stringify({ stage: 3, score: 777, marker: 'update-seed' }));
    localStorage.setItem('neo-pixel-assault-profile-v1', JSON.stringify({ stats: { totalKills: 9 }, paint: 'gold' }));
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(2500);

  // Start a run (title -> intro cutscene -> skip -> gameplay).
  await page.mouse.click(195, 420);
  await sleep(700);
  await page.evaluate(() => document.getElementById('startButton').click());
  await sleep(1200);
  const skip = await page.$('#csSkip');
  if (skip) await skip.click().catch(() => {});
  let running = false;
  for (let i = 0; i < 10 && !running; i += 1) {
    await sleep(600);
    running = await page.evaluate(() => state.running === true).catch(() => false);
  }
  check('run is active before the update lands', running);
  // Keep the run alive for the whole update window (an idle player
  // would die and end the run mid-check): the game's own debug
  // invincibility flag, used by the debug menu.
  await page.evaluate(() => { debugTools.unlocked = true; debugTools.invincible = true; });
  const navsBeforeUpdate = navigations;

  // Publish v2: bump the staged CACHE_VERSION and ask for an update.
  // A well-formed release bumps BUILD_VERSION in game.js too —
  // since R22 the worker refuses to install a mixed snapshot.
  fs.writeFileSync(swPath, lib.setSwVersion(originalSw, V2));
  const gamePath = path.join(siteDir, 'game.js');
  fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), V2));
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update();
  });
  // Sample the three facts atomically: the instant the notice is
  // visible during the run, the apply button must be hidden.
  let midRun = null;
  for (let i = 0; i < 120; i += 1) {
    await sleep(750);
    const sample = await page.evaluate(() => ({
      notice: !document.getElementById('pwaUpdateNotice').classList.contains('hidden'),
      buttonHidden: document.getElementById('pwaUpdateButton').classList.contains('hidden'),
      running: state.running,
    })).catch(() => null);
    if (sample && sample.notice) { midRun = sample; break; }
  }
  check('update notice appears while the run is active', !!midRun && midRun.running === true);
  check('apply button is suppressed mid-run', !!midRun && midRun.buttonHidden === true && midRun.running === true);
  await sleep(2500);
  check('no automatic reload happened', navigations === navsBeforeUpdate, `navs=${navigations}`);

  // Back to the title: the button may now be offered.
  await page.evaluate(() => backToTitle());
  await sleep(800);
  const atTitle = await page.evaluate(() => ({
    notice: !document.getElementById('pwaUpdateNotice').classList.contains('hidden'),
    buttonHidden: document.getElementById('pwaUpdateButton').classList.contains('hidden'),
    running: state.running,
  }));
  check('at the title the apply button is offered', atTitle.notice && atTitle.buttonHidden === false && atTitle.running === false);

  // Apply: expect exactly one reload into the new version.
  const navsBeforeApply = navigations;
  await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
  let reloaded = false;
  for (let i = 0; i < 20 && !reloaded; i += 1) {
    await sleep(700);
    reloaded = navigations > navsBeforeApply;
  }
  check('tapping 更新する reloads the page', reloaded);
  await sleep(3000);
  const v2 = await page.evaluate(async () => ({
    names: await caches.keys(),
    save: localStorage.getItem('neo-pixel-assault-save-v2'),
    profile: JSON.parse(localStorage.getItem('neo-pixel-assault-profile-v1') || 'null'),
    controlled: !!navigator.serviceWorker.controller,
  }));
  // R18: exactly one previous-generation STATIC cache is retained
  // as the fallback; every other old cache must be gone.
  const retainedOld = v2.names.filter((n) => !n.includes(V2));
  check('new generation caches live; at most the one retained previous static cache remains',
    v2.names.some((n) => n.includes(V2)) && retainedOld.length <= 1 && retainedOld.every((n) => n.includes('static')),
    v2.names.join(','));
  // The run save's content legitimately belongs to the run started
  // above; what must survive the update is the storage itself and
  // the profile markers the game adopted at boot.
  check('save data survived the update', !!v2.save && !!v2.profile && v2.profile.stats.totalKills === 9 && v2.profile.paint === 'gold');
  check('page is controlled by the new worker', v2.controlled);
  check('no page errors through the update flow', errors.length === 0, errors.join(' | '));

  const failed = summary();
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
