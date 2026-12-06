// Round 25 PWA QA part 5 — the SECOND review's tests:
//
//   Test 9  (R16): multi-tab save protection. An import is
//     refused while another live tab is detected (heartbeat +
//     roll-call); after that tab closes, the same import succeeds.
//     A tab that receives the 'pwa-import-done' broadcast freezes
//     its own save writes immediately.
//   Test 10 (R17): rollback integrity. A backup READ failure
//     aborts before any write; a mid-write failure rolls back AND
//     the restore is verified (previous data byte-identical, no
//     success claim); when the rollback itself cannot restore,
//     the UI reports the restore failure instead of success.
//   Test 11 (R18): the new generation's static cache is corrupted
//     between install and activate -> activation discards it, the
//     retained previous generation serves, and the game still
//     boots (offline) on the previous generation.
//   Test 12 (R19): after a generation switch approved in tab A,
//     tab B (not reloaded, old generation) still resolves a shell
//     asset that is missing from the new cache — served from the
//     retained previous-generation cache.
//   Test 13 (R20): SKIP_WAITING is sent but controllerchange never
//     arrives (the staged worker ignores the message) -> the
//     game-start lock is released after the timeout, a failure
//     message shows, and a run can be started.
//   Test 14 (R21): the runtime version self-check warns (settings
//     modal line, never blocking) when the deployed sw.js
//     CACHE_VERSION disagrees with BUILD_VERSION, and stays quiet
//     when they agree.
//   Test 15 (R22): an update whose game.js BUILD_VERSION does not
//     match the new CACHE_VERSION fails its install — no waiting
//     worker, no new caches, the old generation keeps serving.
const fs = require('fs');
const os = require('os');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;
const SAVE_KEY = 'neo-pixel-assault-save-v2';
const PROFILE_KEY = 'neo-pixel-assault-profile-v1';
const DEBUG_KEY = 'neo-pixel-assault-debug-unlock-v1';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-qa5-'));

function envelope(data) {
  return { format: 'neo-pixel-assault-save', version: 1, exportedAt: new Date().toISOString(), data };
}
function writeImportFile(name, payload) {
  const file = path.join(TMP, name);
  fs.writeFileSync(file, JSON.stringify(payload));
  return file;
}

async function bootScenario(puppeteer) {
  const siteDir = lib.stageSite();
  const { server, base } = await lib.startStaticServer(siteDir);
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

// Publishes a well-formed release (both version constants bumped)
// from the staged files and asks the registration to update.
async function publishUpdate(page, siteDir, version, mutateSw) {
  const swPath = path.join(siteDir, 'sw.js');
  let swText = lib.setSwVersion(fs.readFileSync(swPath, 'utf8'), version);
  if (mutateSw) swText = mutateSw(swText);
  fs.writeFileSync(swPath, swText);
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
  const V3 = lib.bumpPatch(V2);

  // ---------- Test 9: multi-tab import protection ------------------
  console.log('\nTest 9 (R16): import is refused while another tab is alive');
  {
    const { server, base, browser, page: pageA } = await bootScenario(puppeteer);
    const pageB = await browser.newPage();
    await lib.emulatePhone(pageB);
    await pageA.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pageB.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('tab A controlled', !!(await lib.waitForControl(pageA, V1)));
    check('tab B controlled', !!(await lib.waitForControl(pageB, V1)));
    const SEED_SAVE = JSON.stringify({ stage: 4, score: 555 });
    const SEED_PROFILE = JSON.stringify({ stats: { totalKills: 11 }, paint: 'standard' });
    const IMPORT_SAVE = JSON.stringify({ stage: 7, score: 777 });
    await pageA.evaluate((s, p) => {
      window.confirm = () => true;
      localStorage.setItem('neo-pixel-assault-save-v2', s);
      localStorage.setItem('neo-pixel-assault-profile-v1', p);
    }, SEED_SAVE, SEED_PROFILE);
    const importFile = writeImportFile('tab-import.json', envelope({
      [SAVE_KEY]: IMPORT_SAVE,
      [PROFILE_KEY]: JSON.stringify({ stats: { totalKills: 22 }, paint: 'gold' }),
    }));
    const uploadToA = async () => {
      const input = await pageA.$('#importSaveFile');
      await input.uploadFile(importFile);
      await sleep(1800);
    };
    const readA = () => pageA.evaluate(() => ({
      save: localStorage.getItem('neo-pixel-assault-save-v2'),
      feedback: document.getElementById('saveDataFeedback').textContent,
    }));
    await uploadToA();
    let stateA = await readA();
    check('import refused while tab B is alive', stateA.feedback.includes('他のタブ'), stateA.feedback.slice(0, 50));
    check('storage untouched by the refused import', stateA.save === SEED_SAVE);
    // Close B: its heartbeat is removed on unload (and would go
    // stale at worst), so a retry must eventually succeed.
    await pageB.close();
    let imported = false;
    for (let attempt = 0; attempt < 8 && !imported; attempt += 1) {
      await uploadToA();
      stateA = await readA().catch(() => null);
      imported = !!stateA && stateA.save === IMPORT_SAVE;
      if (!imported) await sleep(2500);
    }
    check('the same import succeeds once the other tab is gone', imported);
    await sleep(2000); // the import's reload lands
    await browser.close();
    server.close();
  }
  {
    // The completion broadcast freezes a bystander tab's writes.
    const { server, base, browser, page: pageA } = await bootScenario(puppeteer);
    const pageB = await browser.newPage();
    await lib.emulatePhone(pageB);
    await pageA.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pageB.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('freeze setup: both tabs controlled', !!(await lib.waitForControl(pageB, V1)));
    await pageB.evaluate(() => {
      const ch = new BroadcastChannel('neo-pixel-assault-pwa');
      ch.postMessage({ type: 'pwa-import-done', from: 'tab-someone-else' });
      ch.close();
    });
    await sleep(900);
    const frozen = await pageB.evaluate(() => ({
      frozen: pwaWritesFrozen(),
      feedback: document.getElementById('saveDataFeedback').textContent,
    }));
    check('receiving tab froze its save writes', frozen.frozen === true);
    check('receiving tab was told to reload', frozen.feedback.includes('別のタブ'));
    const before = await pageB.evaluate(() => localStorage.getItem('neo-pixel-assault-profile-v1'));
    await pageB.evaluate(() => { profile.stats.totalKills = 424242; saveProfile(); });
    const after = await pageB.evaluate(() => localStorage.getItem('neo-pixel-assault-profile-v1'));
    check('frozen tab cannot flush its stale profile over the import', after === before);
    await browser.close();
    server.close();
  }

  // ---------- Test 10: rollback integrity ---------------------------
  console.log('\nTest 10 (R17): backup failure aborts; rollback is verified');
  {
    const { server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('setup controlled', !!(await lib.waitForControl(page, V1)));
    const SEED_SAVE = JSON.stringify({ stage: 9, score: 111 });
    const SEED_PROFILE = JSON.stringify({ stats: { totalKills: 77 }, paint: 'gold' });
    const NEW_SAVE = JSON.stringify({ stage: 2, score: 222 });
    await page.evaluate((s, p) => {
      window.confirm = () => true;
      localStorage.setItem('neo-pixel-assault-save-v2', s);
      localStorage.setItem('neo-pixel-assault-profile-v1', p);
      localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1');
    }, SEED_SAVE, SEED_PROFILE);
    const importFile = writeImportFile('rollback2.json', envelope({
      [SAVE_KEY]: NEW_SAVE,
      [PROFILE_KEY]: JSON.stringify({ stats: { totalKills: 88 }, paint: 'mono' }),
      [DEBUG_KEY]: '1',
    }));
    const readAll = () => page.evaluate(() => ({
      save: localStorage.getItem('neo-pixel-assault-save-v2'),
      profile: localStorage.getItem('neo-pixel-assault-profile-v1'),
      debug: localStorage.getItem('neo-pixel-assault-debug-unlock-v1'),
      feedback: document.getElementById('saveDataFeedback').textContent,
    }));
    const upload = async () => {
      const input = await page.$('#importSaveFile');
      await input.uploadFile(importFile);
      await sleep(1800);
    };

    // (a) backup READ failure (profile key) -> abort before writes.
    await page.evaluate(() => {
      const original = Storage.prototype.getItem;
      window.__restoreStorage = () => { Storage.prototype.getItem = original; };
      Storage.prototype.getItem = function (k) {
        if (k === 'neo-pixel-assault-profile-v1') throw new Error('simulated read failure');
        return original.call(this, k);
      };
    });
    await upload();
    await page.evaluate(() => window.__restoreStorage());
    let stored = await readAll();
    check('backup read failure aborts the import', stored.feedback.includes('退避できませんでした'), stored.feedback.slice(0, 50));
    check('backup read failure left every key untouched',
      stored.save === SEED_SAVE && stored.profile === SEED_PROFILE && stored.debug === '1');

    // (b) mid-write failure -> rollback runs and is VERIFIED.
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      let profileWrites = 0;
      window.__restoreStorage = () => { Storage.prototype.setItem = original; };
      Storage.prototype.setItem = function (k, v) {
        if (k === 'neo-pixel-assault-profile-v1') {
          profileWrites += 1;
          if (profileWrites === 1) throw new DOMException('simulated quota', 'QuotaExceededError');
        }
        return original.call(this, k, v);
      };
    });
    await upload();
    await page.evaluate(() => window.__restoreStorage());
    stored = await readAll();
    check('mid-write failure restored the previous data byte-identical',
      stored.save === SEED_SAVE && stored.profile === SEED_PROFILE && stored.debug === '1');
    check('verified rollback is reported as a restore', stored.feedback.includes('復元しました'), stored.feedback.slice(0, 50));
    check('no success was claimed for the failed import', !stored.feedback.includes('読み込みました。再読み込み'));

    // (c) the rollback itself cannot restore the save -> the UI
    // must report the restore failure, not a success.
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      let saveWrites = 0;
      let profileWrites = 0;
      window.__restoreStorage = () => { Storage.prototype.setItem = original; };
      Storage.prototype.setItem = function (k, v) {
        if (k === 'neo-pixel-assault-save-v2') {
          saveWrites += 1;
          if (saveWrites === 2) throw new DOMException('simulated quota', 'QuotaExceededError');
        }
        if (k === 'neo-pixel-assault-profile-v1') {
          profileWrites += 1;
          if (profileWrites === 1) throw new DOMException('simulated quota', 'QuotaExceededError');
        }
        return original.call(this, k, v);
      };
    });
    await upload();
    await page.evaluate(() => window.__restoreStorage());
    stored = await readAll();
    check('un-restorable rollback is reported as a restore failure', stored.feedback.includes('復元も確認できませんでした'), stored.feedback.slice(0, 60));
    check('no restore success was claimed', !stored.feedback.includes('復元しました'));
    check('the failed rollback honestly left the imported save in place', stored.save === NEW_SAVE);
    await browser.close();
    server.close();
  }

  // ---------- Test 11: incomplete new cache recovers (R18) ----------
  console.log('\nTest 11 (R18): a corrupted new generation falls back to the previous one');
  {
    const { siteDir, server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    await publishUpdate(page, siteDir, V2);
    check('v2 waiting', await waitForWaitingWorker(page));
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3000);
    check('v2 live after approval', !!(await lib.waitForControl(page, V2)));
    const v2Build = await page.evaluate(() => BUILD_VERSION);
    check('page runs v2', v2Build === V2, `build=${v2Build}`);
    // Publish v3, let it install, then DELETE a required entry
    // from its static cache before it activates.
    await publishUpdate(page, siteDir, V3);
    check('v3 waiting', await waitForWaitingWorker(page));
    await sleep(800);
    const deleted = await page.evaluate(async (v3) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v3}`);
      return cache.delete('./game.js?v=noise-v4-1');
    }, V3);
    check('required entry removed from the waiting v3 cache', deleted === true);
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3500);
    const after = await page.evaluate(async (v3) => {
      const names = await caches.keys();
      let v3Shell = false;
      const v3Name = names.find((n) => n.includes('static') && n.includes(v3));
      if (v3Name) {
        const cache = await caches.open(v3Name);
        v3Shell = !!(await cache.match('./index.html'));
      }
      return {
        build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
        title: !!document.getElementById('startButton'),
        names,
        v3Shell,
      };
    }, V3);
    check('broken v3 cache holds no shell after activation', after.v3Shell === false, after.names.join(','));
    check('the previous generation (v2) serves the page instead', after.build === V2 && after.title, `build=${after.build}`);
    await page.setOfflineMode(true);
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
    await sleep(2500);
    const offline = await page.evaluate(() => ({
      title: !!document.getElementById('startButton'),
      build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
    })).catch(() => null);
    check('the game still boots OFFLINE on the previous generation', !!offline && offline.title && offline.build === V2);
    await page.setOfflineMode(false);
    await browser.close();
    server.close();
  }

  // ---------- Test 12: old tab after the switch (R19) ----------------
  console.log('\nTest 12 (R19): an un-reloaded old tab keeps resolving shell assets');
  {
    const { siteDir, server, base, browser, page: pageA } = await bootScenario(puppeteer);
    const pageB = await browser.newPage();
    await lib.emulatePhone(pageB);
    let navsB = 0;
    pageB.on('framenavigated', () => { navsB += 1; });
    await pageA.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pageB.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('both tabs on v1', !!(await lib.waitForControl(pageA, V1)) && !!(await lib.waitForControl(pageB, V1)));
    await publishUpdate(pageA, siteDir, V2);
    check('v2 waiting', await waitForWaitingWorker(pageA));
    await sleep(800);
    await pageA.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3000);
    const aBuild = await pageA.evaluate(() => BUILD_VERSION).catch(() => null);
    check('tab A moved to v2', aBuild === V2, `build=${aBuild}`);
    // Remove opening.js from the NEW static cache: a late fetch
    // from the old tab can now only be answered by the retained
    // previous generation.
    await pageA.evaluate(async (v2) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v2}`);
      await cache.delete('./opening.js');
    }, V2);
    const navsBBefore = navsB;
    const fetched = await pageB.evaluate(async () => {
      const res = await fetch('opening.js');
      const text = await res.text();
      return { status: res.status, length: text.length };
    });
    check('old tab fetch is served from the retained previous generation', fetched.status === 200 && fetched.length > 1000, JSON.stringify(fetched));
    check('tab B was not reloaded by the switch', navsB === navsBBefore, `navsB=${navsB}`);
    const bBuild = await pageB.evaluate(() => BUILD_VERSION);
    check('tab B still runs its own (old) code', bBuild === V1, `build=${bBuild}`);
    await browser.close();
    server.close();
  }

  // ---------- Test 13: apply failure releases the lock (R20) ---------
  console.log('\nTest 13 (R20): a stuck activation releases the game-start lock');
  {
    const { siteDir, server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    // The v2 worker installs and waits, but its SKIP_WAITING
    // handler is neutered: controllerchange will never fire.
    await publishUpdate(page, siteDir, V2, (text) => text.replace('self.skipWaiting();', '/* qa5: activation blocked */'));
    check('v2 waiting (with a deaf worker)', await waitForWaitingWorker(page));
    await sleep(800);
    const locked = await page.evaluate(() => {
      document.getElementById('pwaUpdateButton').click();
      return { locked: pwaStartLocked(), startDisabled: document.getElementById('startButton').disabled };
    });
    check('approving locks run starts', locked.locked === true && locked.startDisabled === true);
    let released = null;
    for (let i = 0; i < 24; i += 1) {
      await sleep(1000);
      released = await page.evaluate(() => ({
        locked: pwaStartLocked(),
        startDisabled: document.getElementById('startButton').disabled,
        notice: !document.getElementById('pwaUpdateNotice').classList.contains('hidden'),
        text: document.querySelector('.pwa-update-text').textContent,
      })).catch(() => null);
      if (released && released.locked === false) break;
    }
    check('the lock is released after the apply timeout', !!released && released.locked === false && released.startDisabled === false);
    check('a failure message replaces the notice text', !!released && released.text.includes('適用できませんでした'), released && released.text);
    check('the notice stays up so the player can retry', !!released && released.notice === true);
    const running = await startRun(page);
    check('a run can be started after the release', running);
    await browser.close();
    server.close();
  }

  // ---------- Test 14: runtime version self-check (R21) --------------
  console.log('\nTest 14 (R21): version self-check warns on mismatch only');
  {
    const { server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('matched setup controlled', !!(await lib.waitForControl(page, V1)));
    await sleep(3000);
    const matched = await page.evaluate(() => document.getElementById('pwaVersionWarning').classList.contains('hidden'));
    check('matched versions: no warning', matched === true);
    await browser.close();
    server.close();
  }
  {
    // Deploy a mismatched pair: game.js bumped, sw.js not.
    const siteDir = lib.stageSite();
    const gamePath = path.join(siteDir, 'game.js');
    fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), V2));
    const { server, base } = await lib.startStaticServer(siteDir);
    const browser = await lib.launchBrowser(puppeteer);
    lib.interceptSwCdn(browser);
    const page = await browser.newPage();
    await lib.emulatePhone(page);
    const warnings = [];
    page.on('console', (msg) => { if (msg.type() === 'warning' || msg.type() === 'warn') warnings.push(msg.text().slice(0, 120)); });
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    let warned = null;
    for (let i = 0; i < 20; i += 1) {
      warned = await page.evaluate(() => {
        const el = document.getElementById('pwaVersionWarning');
        return { hidden: el.classList.contains('hidden'), text: el.textContent };
      }).catch(() => null);
      if (warned && !warned.hidden) break;
      await sleep(600);
    }
    check('mismatched versions: the settings warning appears', !! warned && warned.hidden === false && warned.text.includes('不整合'), warned && warned.text);
    check('mismatched versions: a console warning was logged', warnings.some((w) => w.includes('version mismatch')), warnings.join(' | '));
    const playable = await page.evaluate(() => !!document.getElementById('startButton'));
    check('the warning never blocks the game', playable);
    await browser.close();
    server.close();
  }

  // ---------- Test 15: mixed snapshot install fails (R22) ------------
  console.log('\nTest 15 (R22): an update with a mismatched game.js is discarded');
  {
    const { siteDir, server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    const v1Names = await page.evaluate(async () => caches.keys());
    // Publish sw.js at V2 but game.js at V3: the snapshot mixes
    // generations and the install must fail on the R22 check.
    const swPath = path.join(siteDir, 'sw.js');
    fs.writeFileSync(swPath, lib.setSwVersion(fs.readFileSync(swPath, 'utf8'), V2));
    const gamePath = path.join(siteDir, 'game.js');
    fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), V3));
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
    });
    await sleep(9000);
    const after = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return {
        waiting: !!reg.waiting,
        installing: !!reg.installing,
        notice: !document.getElementById('pwaUpdateNotice').classList.contains('hidden'),
        names: await caches.keys(),
      };
    });
    check('no waiting worker after the mixed install', after.waiting === false && after.installing === false);
    check('update notice never appeared', after.notice === false);
    check('no new-generation caches remain', JSON.stringify(after.names.sort()) === JSON.stringify(v1Names.sort()), after.names.join(','));
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2000);
    const build = await page.evaluate(() => BUILD_VERSION);
    check('the old generation keeps serving', build === V1, `build=${build}`);
    await browser.close();
    server.close();
  }

  const failed = summary();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
