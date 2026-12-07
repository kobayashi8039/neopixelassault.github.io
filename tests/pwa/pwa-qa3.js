// Round 25 PWA QA part 3 — the review's update-hardening tests:
//
//   Test 1 (R01): an update whose new game.js is INCOMPATIBLE with
//     the old HTML must not leak into the running client before the
//     player approves: after the new worker is waiting, a full page
//     reload still boots the OLD generation wholesale, because the
//     active worker serves its whole shell cache-first.
//   Test 2 (R02): the notice arrives at the title, the player then
//     STARTS a run, and even a forcibly-unhidden apply button must
//     refuse at click time. After approval at the title, run starts
//     are locked (buttons disabled, pwaStartLocked()).
//   Test 3 (P2): two tabs — tab A applies the update and reloads;
//     tab B, mid-run, is NOT reloaded and keeps playing.
//   Test 4 (R05): a required shell file 404s while the new worker
//     installs -> the install fails, the new worker is discarded,
//     no new caches remain, and the old generation still boots
//     offline afterwards.
//
// Each scenario gets a fresh staged site + browser profile.
const fs = require('fs');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;

async function bootScenario(puppeteer, options = {}) {
  const siteDir = lib.stageSite();
  const { server, base } = await lib.startStaticServer(siteDir, options);
  const browser = await lib.launchBrowser(puppeteer);
  lib.interceptSwCdn(browser);
  const page = await browser.newPage();
  await lib.emulatePhone(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  return { siteDir, server, base, browser, page, errors };
}

async function startRun(page) {
  await page.mouse.click(195, 420);
  await sleep(700);
  await page.evaluate(() => document.getElementById('startButton').click());
  await sleep(1200);
  const skip = await page.$('#csSkip');
  if (skip) await skip.click().catch(() => {});
  for (let i = 0; i < 10; i += 1) {
    const running = await page.evaluate(() => state.running === true).catch(() => false);
    if (running) return true;
    await sleep(600);
  }
  return false;
}

async function waitForWaitingWorker(page, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    const waiting = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return !!reg.waiting;
    }).catch(() => false);
    if (waiting) return true;
    await sleep(500);
  }
  return false;
}

async function publishSwUpdate(page, siteDir, version) {
  const swPath = path.join(siteDir, 'sw.js');
  const current = fs.readFileSync(swPath, 'utf8');
  fs.writeFileSync(swPath, lib.setSwVersion(current, version));
  // A well-formed release bumps BOTH version constants — since
  // R22 the worker rejects a snapshot whose game.js disagrees.
  const gamePath = path.join(siteDir, 'game.js');
  fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), version));
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update();
  });
}

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const repoSw = fs.readFileSync(path.join(lib.REPO_ROOT, 'sw.js'), 'utf8');
  const V1 = lib.readSwVersion(repoSw);
  const V2 = lib.bumpPatch(V1);

  // ---------- Test 1: no mixed generations before approval --------
  console.log(`\nTest 1 (R01): generation consistency ${V1} -> ${V2}`);
  {
    const { siteDir, server, browser, page } = await bootScenario(puppeteer);
    const base = `http://localhost:${server.address().port}`;
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    const ctl = await lib.waitForControl(page, V1);
    check('v1 installed and controlling', !!ctl);
    // Publish an incompatible new generation: new sw.js AND a new
    // game.js (different BUILD_VERSION string).
    const gamePath = path.join(siteDir, 'game.js');
    fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), V2));
    await publishSwUpdate(page, siteDir, V2);
    check('new worker installed and waiting', await waitForWaitingWorker(page));
    // Reload WITHOUT approving: the old worker must serve its own
    // generation wholesale — old BUILD_VERSION, old script body.
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2000);
    const afterReload = await page.evaluate(async () => {
      const scriptText = await (await fetch('game.js?v=noise-v4-1')).text();
      const match = /const BUILD_VERSION = '([0-9.]+)';/.exec(scriptText);
      return { build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null, servedBuild: match && match[1] };
    });
    check('after reload the page still runs the OLD generation', afterReload.build === V1, `build=${afterReload.build}`);
    check('the shell script is served from the OLD cache (exact URL)', afterReload.servedBuild === V1, `served=${afterReload.servedBuild}`);
    // Approve at the title: now the new generation takes over.
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3500);
    const afterApply = await page.evaluate(() => (typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null));
    check('after approval the NEW generation is live', afterApply === V2, `build=${afterApply}`);
    await browser.close();
    server.close();
  }

  // ---------- Test 2: notice at title, run starts, apply blocked --
  console.log('\nTest 2 (R02): apply is refused mid-run even via a forced click');
  {
    const { siteDir, server, browser, page } = await bootScenario(puppeteer);
    const base = `http://localhost:${server.address().port}`;
    let navigations = 0;
    page.on('framenavigated', () => { navigations += 1; });
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    const ctl = await lib.waitForControl(page, V1);
    check('v1 installed and controlling', !!ctl);
    await publishSwUpdate(page, siteDir, V2);
    check('new worker waiting', await waitForWaitingWorker(page));
    let noticeAtTitle = null;
    for (let i = 0; i < 30; i += 1) {
      noticeAtTitle = await page.evaluate(() => ({
        notice: !document.getElementById('pwaUpdateNotice').classList.contains('hidden'),
        button: !document.getElementById('pwaUpdateButton').classList.contains('hidden'),
        started: state.started,
      })).catch(() => null);
      if (noticeAtTitle && noticeAtTitle.notice && noticeAtTitle.button) break;
      await sleep(500);
    }
    check('notice + apply button offered at the title', !!noticeAtTitle && noticeAtTitle.notice && noticeAtTitle.button && noticeAtTitle.started === false);
    // The player starts a run instead of updating.
    const running = await startRun(page);
    check('run started after the notice arrived', running);
    await page.evaluate(() => { debugTools.unlocked = true; debugTools.invincible = true; });
    const navsBefore = navigations;
    // Force the button visible and click it: the handler itself
    // must refuse because a run is in progress.
    await page.evaluate(() => {
      document.getElementById('pwaUpdateNotice').classList.remove('hidden');
      document.getElementById('pwaUpdateButton').classList.remove('hidden');
      document.getElementById('pwaUpdateButton').click();
    });
    await sleep(2500);
    const blocked = await page.evaluate(async () => ({
      running: state.running,
      names: await caches.keys(),
    }));
    check('forced apply click mid-run caused no reload', navigations === navsBefore, `navs=${navigations}`);
    check('run is still active after the forced click', blocked.running === true);
    check('old generation caches intact (update NOT applied)', blocked.names.some((n) => n.includes(V1)), blocked.names.join(','));
    // Back at the title the same click works — and locks run starts.
    await page.evaluate(() => backToTitle());
    await sleep(800);
    const lockState = await page.evaluate(() => {
      document.getElementById('pwaUpdateButton').click();
      return { locked: pwaStartLocked(), startDisabled: document.getElementById('startButton').disabled };
    });
    check('approving at the title locks run starts until the reload', lockState.locked === true && lockState.startDisabled === true);
    let reloaded = false;
    for (let i = 0; i < 20 && !reloaded; i += 1) {
      await sleep(700);
      reloaded = navigations > navsBefore;
    }
    check('the approved update reloads into the new generation', reloaded);
    await sleep(2500);
    const names = await page.evaluate(async () => caches.keys());
    // R18: one previous-generation static cache is retained as
    // the fallback; everything else old must be gone.
    const retainedOld = names.filter((n) => !n.includes(V2));
    check('new generation live after approval (one retained previous static cache allowed, R18)',
      names.some((n) => n.includes(V2)) && retainedOld.length <= 1 && retainedOld.every((n) => n.includes('static')),
      names.join(','));
    await browser.close();
    server.close();
  }

  // ---------- Test 3: multi-tab safety ------------------------------
  console.log('\nTest 3 (P2): applying in one tab never reloads another tab mid-run');
  {
    const { siteDir, server, browser, page: pageA } = await bootScenario(puppeteer);
    const base = `http://localhost:${server.address().port}`;
    const pageB = await browser.newPage();
    await lib.emulatePhone(pageB);
    let navsB = 0;
    pageB.on('framenavigated', () => { navsB += 1; });
    await pageA.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pageB.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    const ctlA = await lib.waitForControl(pageA, V1);
    check('tab A controlled by v1', !!ctlA);
    // Tab B starts a run and stays in it.
    const runningB = await startRun(pageB);
    check('tab B run is active', runningB);
    await pageB.evaluate(() => { debugTools.unlocked = true; debugTools.invincible = true; });
    const navsBBefore = navsB;
    // The update lands; tab A (at the title) applies it.
    await publishSwUpdate(pageA, siteDir, V2);
    check('new worker waiting (seen from tab A)', await waitForWaitingWorker(pageA));
    await sleep(1000);
    await pageA.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(4000);
    const aNames = await pageA.evaluate(async () => caches.keys()).catch(() => []);
    check('tab A moved to the new generation', aNames.some((n) => n.includes(V2)), aNames.join(','));
    const bState = await pageB.evaluate(() => ({ running: state.running, started: state.started })).catch(() => null);
    check('tab B was NOT reloaded', navsB === navsBBefore, `navsB=${navsB}`);
    check('tab B run is still in progress on the old generation', !!bState && bState.running === true && bState.started === true);
    await browser.close();
    server.close();
  }

  // ---------- Test 4: required asset fails during install ---------
  console.log('\nTest 4 (R05): a 404 on a required asset discards the update');
  {
    const gate = { blockGame: false };
    const { siteDir, server, browser, page } = await bootScenario(puppeteer, {
      block: (p) => gate.blockGame && p.endsWith('game.js'),
    });
    const base = `http://localhost:${server.address().port}`;
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    const ctl = await lib.waitForControl(page, V1);
    check('v1 installed and controlling', !!ctl);
    const v1Names = await page.evaluate(async () => caches.keys());
    // Break the deploy: game.js (a required shell file) now 404s,
    // and a new sw.js version is published on top of it.
    gate.blockGame = true;
    await publishSwUpdate(page, siteDir, V2);
    await sleep(8000);
    const after = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return {
        waiting: !!reg.waiting,
        installing: !!reg.installing,
        notice: !document.getElementById('pwaUpdateNotice').classList.contains('hidden'),
        names: await caches.keys(),
      };
    });
    check('no waiting worker after the failed install', after.waiting === false && after.installing === false);
    check('update notice never appeared', after.notice === false);
    check('caches are exactly the old generation (failed one left nothing)', JSON.stringify(after.names.sort()) === JSON.stringify(v1Names.sort()), after.names.join(','));
    // The old generation still boots, fully offline.
    gate.blockGame = false;
    await page.setOfflineMode(true);
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
    await sleep(2500);
    const title = await page.evaluate(() => !!document.getElementById('startButton') && typeof BUILD_VERSION === 'string');
    check('old generation still boots offline after the failed update', title);
    await page.setOfflineMode(false);
    await browser.close();
    server.close();
  }

  const failed = summary();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
