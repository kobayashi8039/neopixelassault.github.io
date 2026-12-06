// Round 25 PWA QA part 4 — the review's data-safety tests:
//
//   Test 5 (R03a/b/c): save imports with abnormal values and
//     malicious strings are rejected wholesale (unknown envelope
//     key, non-canonical mission label, non-enum paint, negative
//     stats, an over-1MB file), a fully canonical file imports
//     byte-identical, and a hand-poisoned localStorage profile
//     still cannot inject markup into the records panel (the sink
//     renders labels via textContent).
//   Test 6 (R03d): localStorage failing mid-import (quota stub)
//     rolls all three keys back to their exact previous values.
//   Test 7 (R04): demo pages under the same scope neither
//     overwrite the game's cached shell nor receive it offline;
//     the game itself still boots offline from its own shell.
//   Test 8 (P2): media Range boundary cases served by the worker —
//     suffix ranges, clamping, inverted/at-EOF ranges (416), and
//     malformed ranges (full-body 200).
const fs = require('fs');
const os = require('os');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;
const SAVE_KEY = 'neo-pixel-assault-save-v2';
const PROFILE_KEY = 'neo-pixel-assault-profile-v1';
const DEBUG_KEY = 'neo-pixel-assault-debug-unlock-v1';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-qa4-'));

function writeImportFile(name, payload) {
  const file = path.join(TMP, name);
  fs.writeFileSync(file, typeof payload === 'string' ? payload : JSON.stringify(payload));
  return file;
}
function envelope(data) {
  return { format: 'neo-pixel-assault-save', version: 1, exportedAt: new Date().toISOString(), data };
}

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const siteDir = lib.stageSite({
    'fx-opening-lab/index.html': '<!doctype html><html><head><title>fixture lab</title></head><body><div id="demoMarker">DEMO-LAB-25</div><script>window.__demo = "DEMO-LAB-25";</script></body></html>',
    'opening-demo/index.html': '<!doctype html><html><head><title>fixture demo</title></head><body><div id="demoMarker">DEMO-CORE-25</div><script>window.__demo = "DEMO-CORE-25";</script></body></html>',
  });
  const { server, base } = await lib.startStaticServer(siteDir);
  const browser = await lib.launchBrowser(puppeteer);
  lib.interceptSwCdn(browser);
  const page = await browser.newPage();
  await lib.emulatePhone(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
  const VERSION = lib.readSwVersion(fs.readFileSync(path.join(siteDir, 'sw.js'), 'utf8'));
  const ctl = await lib.waitForControl(page, VERSION);
  check('setup: SW installed and controlling', !!ctl);
  await page.evaluate(() => { window.confirm = () => true; });

  const seedStorage = (save, profile, debug) => page.evaluate((s, p, d) => {
    localStorage.setItem('neo-pixel-assault-save-v2', s);
    localStorage.setItem('neo-pixel-assault-profile-v1', p);
    if (d === null) localStorage.removeItem('neo-pixel-assault-debug-unlock-v1');
    else localStorage.setItem('neo-pixel-assault-debug-unlock-v1', d);
  }, save, profile, debug);
  const readStorage = () => page.evaluate(() => ({
    save: localStorage.getItem('neo-pixel-assault-save-v2'),
    profile: localStorage.getItem('neo-pixel-assault-profile-v1'),
    debug: localStorage.getItem('neo-pixel-assault-debug-unlock-v1'),
    feedback: document.getElementById('saveDataFeedback').textContent,
  }));
  async function upload(file) {
    const input = await page.$('#importSaveFile');
    await input.uploadFile(file);
    await sleep(1000);
  }

  // ---------- Test 5: import attacks -------------------------------
  console.log('\nTest 5 (R03): malicious / abnormal imports are rejected');
  const SEED_SAVE = JSON.stringify({ stage: 4, score: 555 });
  const SEED_PROFILE = JSON.stringify({ stats: { totalKills: 11 }, paint: 'standard' });
  await seedStorage(SEED_SAVE, SEED_PROFILE, '1');

  // (a) unknown top-level key in data
  await upload(writeImportFile('evil-key.json', envelope({
    [SAVE_KEY]: JSON.stringify({ stage: 2, score: 1 }),
    'neo-pixel-assault-evil': 'x',
  })));
  let stored = await readStorage();
  check('unknown envelope key -> rejected, storage untouched', stored.save === SEED_SAVE && stored.profile === SEED_PROFILE && stored.feedback.includes('失敗'));

  // (b) evil values: tampered mission label, non-enum paint,
  // negative stat — built with the game's own canonical helpers so
  // every OTHER field is valid and only the payloads are wrong.
  const evilProfile = await page.evaluate(() => {
    const today = localDateKey();
    const missions = generateDailyMissions(today);
    missions[0] = { ...missions[0], label: '<img src=x onerror="window.__pwaXss=1">' };
    return JSON.stringify({
      stats: { totalKills: -5 },
      paint: '"><svg onload=alert(1)>',
      ship: 'raptor',
      daily: { date: today, missions, allDone: false },
    });
  });
  await upload(writeImportFile('evil-values.json', envelope({ [PROFILE_KEY]: evilProfile })));
  stored = await readStorage();
  const xss1 = await page.evaluate(() => window.__pwaXss);
  check('evil values (label/paint/negative stat) -> rejected, storage untouched', stored.profile === SEED_PROFILE && stored.feedback.includes('失敗'));
  check('no script execution from the rejected file', xss1 === undefined);

  // (c) oversize file (> 1 MB) — rejected before parsing.
  const big = envelope({ [SAVE_KEY]: JSON.stringify({ stage: 2, score: 1 }) });
  big.exportedAt = 'x'.repeat(1150 * 1024);
  await upload(writeImportFile('too-big.json', big));
  stored = await readStorage();
  check('over-1MB file -> rejected by size, storage untouched', stored.save === SEED_SAVE && stored.feedback.includes('大きすぎます'));

  // (d) a fully canonical file imports; the run save lands
  // byte-identical and the profile values are adopted.
  const canonical = await page.evaluate(() => {
    const today = localDateKey();
    const profileObj = {
      stats: { totalKills: 5, bestScore: 999 },
      achievements: { 'kills-500': false },
      paint: 'sakura',
      ship: 'raptor',
      daily: { date: today, missions: generateDailyMissions(today), allDone: false },
      codePaints: { amethyst: true },
      audio: { bgm: 80, se: 90 },
      perfMode: true,
      bossRush: { bestTime: 3600, bestScore: 12345, clears: 1 },
      pwa: { installDismissed: true },
    };
    const saveObj = { stage: 5, score: 424242, lives: 2, upgrades: { rapid: 2, power: 1 }, campaignCleared: true, timestamp: 1733500000000 };
    return { profile: JSON.stringify(profileObj), save: JSON.stringify(saveObj) };
  });
  await seedStorage(JSON.stringify({ stage: 1, score: 0 }), JSON.stringify({ stats: { totalKills: 0 } }), null);
  await upload(writeImportFile('canonical.json', envelope({
    [SAVE_KEY]: canonical.save,
    [PROFILE_KEY]: canonical.profile,
    [DEBUG_KEY]: '1',
  })));
  await sleep(1800); // import reloads the page
  await page.evaluate(() => { window.confirm = () => true; });
  stored = await readStorage();
  const adopted = stored.profile ? JSON.parse(stored.profile) : null;
  check('canonical file: run save imported byte-identical', stored.save === canonical.save);
  check('canonical file: profile values adopted (paint/ship/bossRush/audio)',
    !!adopted && adopted.paint === 'sakura' && adopted.ship === 'raptor' && adopted.bossRush.bestScore === 12345 && adopted.audio.bgm === 80);
  check('canonical file: debug unlock carried over', stored.debug === '1');

  // (e) sink audit without the importer: a hand-poisoned stored
  // profile (today's date, evil label) reaches the records panel —
  // the label must render as TEXT, never as elements.
  await page.evaluate(() => {
    const today = localDateKey();
    const poisoned = {
      daily: {
        date: today,
        missions: [{ type: 'kills', target: 30, progress: 0, done: false, label: '<img src=x onerror="window.__pwaXss=1">' }],
        allDone: false,
      },
    };
    localStorage.setItem('neo-pixel-assault-profile-v1', JSON.stringify(poisoned));
  });
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(1500);
  await page.evaluate(() => document.getElementById('recordsButton').click());
  await sleep(800);
  const sink = await page.evaluate(() => ({
    xss: window.__pwaXss,
    imgs: document.querySelectorAll('#missionList img').length,
    labelText: (document.querySelector('#missionList .mission-name') || {}).textContent || '',
  }));
  check('poisoned stored label executes nothing', sink.xss === undefined);
  check('poisoned stored label creates no elements', sink.imgs === 0);
  check('poisoned stored label is shown as literal text', sink.labelText.includes('<img'), sink.labelText.slice(0, 30));
  await page.evaluate(() => document.getElementById('recordsClose').click());

  // ---------- Test 6: quota rollback --------------------------------
  console.log('\nTest 6 (R03): a mid-import storage failure rolls back');
  const RB_SAVE = JSON.stringify({ stage: 9, score: 111 });
  const RB_PROFILE = JSON.stringify({ stats: { totalKills: 77 }, paint: 'gold' });
  await seedStorage(RB_SAVE, RB_PROFILE, '1');
  const rbFile = writeImportFile('rollback.json', envelope({
    [SAVE_KEY]: JSON.stringify({ stage: 2, score: 222 }),
    [PROFILE_KEY]: JSON.stringify({ stats: { totalKills: 88 }, paint: 'mono' }),
    [DEBUG_KEY]: '1',
  }));
  await page.evaluate(() => {
    window.confirm = () => true;
    // Fail the FIRST write of the profile key from now: the import
    // writes the run save first (succeeds), then the profile write
    // throws, so only a real rollback can restore the save. Keyed
    // by storage key (not by call count) so the R16 tab heartbeat
    // writes — which use their own key prefix — cannot disturb
    // the sequencing; the rollback's own profile write is the
    // second one and succeeds.
    const original = Storage.prototype.setItem;
    let profileWrites = 0;
    window.__restoreSetItem = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function (k, v) {
      if (k === 'neo-pixel-assault-profile-v1') {
        profileWrites += 1;
        if (profileWrites === 1) throw new DOMException('simulated quota', 'QuotaExceededError');
      }
      return original.call(this, k, v);
    };
  });
  await upload(rbFile);
  stored = await readStorage();
  check('failed import rolled the run save back', stored.save === RB_SAVE);
  check('failed import left the profile untouched', stored.profile === RB_PROFILE);
  check('failed import left the debug flag untouched', stored.debug === '1');
  check('rollback is reported to the player', stored.feedback.includes('復元'), stored.feedback.slice(0, 40));
  await page.evaluate(() => { if (window.__restoreSetItem) window.__restoreSetItem(); });

  // ---------- Test 7: demo separation --------------------------------
  console.log('\nTest 7 (R04): demo pages and the game shell stay separate');
  const demoPage = await browser.newPage();
  await lib.emulatePhone(demoPage);
  await demoPage.goto(`${base}/fx-opening-lab/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(1000);
  const demoOnline = await demoPage.evaluate(() => window.__demo);
  check('demo page loads online under the same scope', demoOnline === 'DEMO-LAB-25', String(demoOnline));
  const shellIntact = await page.evaluate(async () => {
    const names = await caches.keys();
    const staticName = names.find((n) => n.includes('static'));
    if (!staticName) return { ok: false, why: 'no static cache' };
    const cache = await caches.open(staticName);
    const res = await cache.match('./index.html');
    if (!res) return { ok: false, why: 'no cached index' };
    const text = await res.text();
    return { ok: text.includes('startButton') && !text.includes('DEMO-LAB-25'), why: `len=${text.length}` };
  });
  check('visiting the demo did NOT overwrite the cached game shell', shellIntact.ok, shellIntact.why);
  await demoPage.setOfflineMode(true);
  await demoPage.reload({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
  await sleep(1200);
  const demoOffline = await demoPage.evaluate(() => ({
    marker: window.__demo,
    hasGame: !!document.getElementById('startButton'),
  })).catch(() => null);
  check('offline demo serves its OWN cached page', !!demoOffline && demoOffline.marker === 'DEMO-LAB-25');
  check('offline demo is NOT served the game shell', !!demoOffline && demoOffline.hasGame === false);
  const unvisited = await demoPage.goto(`${base}/fx-opening-lab/effects.html`, { waitUntil: 'load', timeout: 30000 }).catch((e) => ({ status: () => `nav-error: ${e.message.slice(0, 40)}` }));
  const unvisitedHasGame = await demoPage.evaluate(() => !!document.getElementById('startButton')).catch(() => false);
  check('never-visited demo page offline does NOT fall back to the game shell', unvisitedHasGame === false, `status=${unvisited.status()}`);
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
  await sleep(2000);
  const mainOffline = await page.evaluate(() => !!document.getElementById('startButton'));
  check('the game itself still boots offline from its own shell', mainOffline);
  await page.setOfflineMode(false);
  await demoPage.setOfflineMode(false);

  // ---------- Test 8: Range boundaries --------------------------------
  console.log('\nTest 8 (P2): media Range boundary handling');
  const ranges = await page.evaluate(async () => {
    const full = await (await fetch('bgm-title.mp3')).blob();
    const size = full.size;
    async function probe(range) {
      const res = await fetch('bgm-title.mp3', { headers: { Range: range } });
      const body = await res.blob();
      return { status: res.status, contentRange: res.headers.get('Content-Range'), length: body.size };
    }
    return {
      size,
      head: await probe('bytes=0-99'),
      suffix: await probe('bytes=-50'),
      beyond: await probe('bytes=999999999-'),
      inverted: await probe('bytes=50-20'),
      malformed: await probe('bytes=abc'),
      clamped: await probe('bytes=0-999999999'),
    };
  });
  check('normal range -> 206 with the exact slice', ranges.head.status === 206 && ranges.head.length === 100 && ranges.head.contentRange === `bytes 0-99/${ranges.size}`, JSON.stringify(ranges.head));
  check('suffix range -> 206 with the last bytes', ranges.suffix.status === 206 && ranges.suffix.length === 50 && ranges.suffix.contentRange === `bytes ${ranges.size - 50}-${ranges.size - 1}/${ranges.size}`, JSON.stringify(ranges.suffix));
  check('start beyond EOF -> 416', ranges.beyond.status === 416, JSON.stringify(ranges.beyond));
  check('inverted range -> 416', ranges.inverted.status === 416, JSON.stringify(ranges.inverted));
  check('malformed range -> full-body 200', ranges.malformed.status === 200 && ranges.malformed.length === ranges.size, JSON.stringify(ranges.malformed));
  check('end beyond EOF -> clamped 206', ranges.clamped.status === 206 && ranges.clamped.contentRange === `bytes 0-${ranges.size - 1}/${ranges.size}`, JSON.stringify(ranges.clamped));

  check('no page errors through the whole session', errors.length === 0, errors.join(' | '));
  const failed = summary();
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
