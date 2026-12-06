// Round 25 PWA QA part 1 (390x844): first online launch (SW install,
// precache, CDN warm-up, manifest, icons), offline launch (title,
// opening modules + BGM from cache, game start), save export/import
// round-trip, malformed import safety, layout checks (including the
// review's P2 item: viewport-fit=cover must not change the normal
// browser-tab layout).
//
// Shared setup lives in qa-lib.js; environment specifics (puppeteer
// location, the CDN mirror, the BGM assets) come from the
// environment — see qa-lib.js for the variables.
const fs = require('fs');
const os = require('os');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const siteDir = lib.stageSite();
  const swText = fs.readFileSync(path.join(siteDir, 'sw.js'), 'utf8');
  const VERSION = lib.readSwVersion(swText);
  if (!VERSION) throw new Error('could not read CACHE_VERSION from staged sw.js');
  const { server, base } = await lib.startStaticServer(siteDir);
  const DL = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-dl-'));

  const browser = await lib.launchBrowser(puppeteer);
  lib.interceptSwCdn(browser);
  const page = await browser.newPage();
  await lib.emulatePhone(page);
  await lib.interceptPageCdn(page);
  const cdp = await page.createCDPSession();
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));

  // ---- First online launch --------------------------------------
  await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(2500);
  await page.mouse.click(195, 420); // gesture: unlock audio, title BGM starts fetching
  await sleep(3000);

  const swState = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    const names = await caches.keys();
    let staticCount = 0, runtimeUrls = [];
    for (const name of names) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      if (name.includes('static')) staticCount = keys.length;
      if (name.includes('runtime')) runtimeUrls = keys.map((r) => r.url);
    }
    return {
      hasReg: !!reg,
      controlled: !!navigator.serviceWorker.controller,
      names,
      staticCount,
      runtimeUrls,
      version: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
    };
  });
  check('SW registered and controlling', swState.hasReg && swState.controlled);
  check('cache names use the project prefix + version', swState.names.length >= 1 && swState.names.every((n) => n.startsWith('neo-pixel-assault-')), swState.names.join(','));
  check('precache populated (14 required shell files)', swState.staticCount >= 14, `count=${swState.staticCount}`);
  check('BUILD_VERSION matches CACHE_VERSION', swState.version === VERSION, `build=${swState.version} cache=${VERSION}`);
  check('CDN warm-up cached all 11 Three.js modules at install', swState.runtimeUrls.filter((u) => u.includes('cdn.jsdelivr.net')).length === 11, `${swState.runtimeUrls.filter((u) => u.includes('cdn.jsdelivr.net')).length} cdn entries`);
  check('title BGM cached at runtime (via media-range path)', swState.runtimeUrls.some((u) => u.endsWith('bgm-title.mp3')));

  const manifest = await page.evaluate(async () => {
    const res = await fetch('manifest.webmanifest');
    return res.json();
  });
  check('manifest parses, standalone + portrait', manifest.display === 'standalone' && manifest.orientation === 'portrait' && manifest.name === 'ネオピクセルアサルト');
  check('manifest icons 192/512/maskable', manifest.icons.some((i) => i.sizes === '192x192') && manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'any') && manifest.icons.some((i) => i.purpose === 'maskable'));
  const iconStatus = await page.evaluate(async () => {
    const out = {};
    for (const p of ['icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']) {
      const r = await fetch(p);
      out[p] = r.status;
    }
    return out;
  });
  check('all icons reachable (200)', Object.values(iconStatus).every((s) => s === 200), JSON.stringify(iconStatus));
  const versionShown = await page.evaluate(() => document.getElementById('appVersion').textContent);
  check('settings modal shows the version', versionShown === `v${VERSION}`, versionShown);

  // ---- Layout at the title (browser tab must be unchanged) --------
  const layout = await page.evaluate(() => ({
    padTop: getComputedStyle(document.body).paddingTop,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    viewportFit: (document.querySelector('meta[name="viewport"]') || {}).content || '',
  }));
  check('browser-tab body padding unchanged (18px)', layout.padTop === '18px', layout.padTop);
  // P2: viewport-fit=cover is present (standalone needs it) but in a
  // normal browser tab it must not stretch or shift the layout.
  check('viewport-fit=cover declared, no horizontal overflow in a browser tab',
    layout.viewportFit.includes('viewport-fit=cover') && layout.scrollWidth <= layout.innerWidth,
    `scrollWidth=${layout.scrollWidth} innerWidth=${layout.innerWidth}`);
  // This headless build does not apply display-mode emulation to
  // matchMedia (verified: setEmulatedMedia leaves the query false),
  // so the standalone block is verified structurally against the
  // served stylesheet instead; real-device verification is noted in
  // docs/pwa.md as outstanding.
  const cssText = await page.evaluate(async () => {
    const r = await fetch('styles.css');
    return r.text();
  });
  const standaloneBlock = cssText.slice(cssText.indexOf('@media (display-mode: standalone)'));
  check('styles.css has a standalone block with safe-area padding', standaloneBlock.includes('env(safe-area-inset-top)') && standaloneBlock.includes('body.in-game'), '');
  // The pre-Round-25 stylesheet already had exactly 4 component-level
  // env() uses (bottom-anchored panels/touch deck + this round's
  // update notice). The check: no NEW layout-level safe-area rules
  // outside the standalone block — the outside count stays 4.
  const beforeBlock = cssText.slice(0, cssText.indexOf('@media (display-mode: standalone)'));
  const outsideCount = (beforeBlock.match(/safe-area-inset/g) || []).length;
  check('no new layout safe-area rules outside the standalone block', outsideCount === 4, `outside=${outsideCount}`);

  // ---- Save export ------------------------------------------------
  const SEED_SAVE = JSON.stringify({ stage: 7, score: 123456, marker: 'qa-seed' });
  await page.evaluate((seedSave) => {
    localStorage.setItem('neo-pixel-assault-save-v2', seedSave);
    localStorage.setItem('neo-pixel-assault-profile-v1', JSON.stringify({ stats: { totalKills: 42 }, paint: 'gold' }));
    localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1');
  }, SEED_SAVE);
  await page.evaluate(() => document.getElementById('exportSaveButton').click());
  await sleep(1200);
  const dlFiles = fs.readdirSync(DL);
  check('export downloads neo-pixel-assault-save.json', dlFiles.includes('neo-pixel-assault-save.json'), dlFiles.join(','));
  const exported = JSON.parse(fs.readFileSync(path.join(DL, 'neo-pixel-assault-save.json'), 'utf8'));
  check('export payload shape (format/version/data)', exported.format === 'neo-pixel-assault-save' && exported.version === 1 && exported.data['neo-pixel-assault-save-v2'] === SEED_SAVE && exported.data['neo-pixel-assault-debug-unlock-v1'] === '1');

  // ---- Wipe + import ----------------------------------------------
  await page.evaluate(() => {
    localStorage.removeItem('neo-pixel-assault-save-v2');
    localStorage.removeItem('neo-pixel-assault-profile-v1');
    localStorage.removeItem('neo-pixel-assault-debug-unlock-v1');
    window.confirm = () => true;
  });
  const input = await page.$('#importSaveFile');
  await input.uploadFile(path.join(DL, 'neo-pixel-assault-save.json'));
  await sleep(2000); // import reloads the page
  const restored = await page.evaluate(() => ({
    save: localStorage.getItem('neo-pixel-assault-save-v2'),
    profile: JSON.parse(localStorage.getItem('neo-pixel-assault-profile-v1') || 'null'),
    debug: localStorage.getItem('neo-pixel-assault-debug-unlock-v1'),
  }));
  check('import restores the run save byte-identical', restored.save === SEED_SAVE);
  check('import restores profile data (kills=42, paint=gold)', !!restored.profile && restored.profile.stats && restored.profile.stats.totalKills === 42 && restored.profile.paint === 'gold');
  check('import restores the debug unlock flag', restored.debug === '1');

  // ---- Malformed import -------------------------------------------
  const badPath = path.join(DL, 'pwa-bad.json');
  fs.writeFileSync(badPath, '{"format":"other-game","version":9,"data":{"evil":"x"}}');
  await page.evaluate(() => { window.confirm = () => true; });
  const before = await page.evaluate(() => localStorage.getItem('neo-pixel-assault-save-v2'));
  const input2 = await page.$('#importSaveFile');
  await input2.uploadFile(badPath);
  await sleep(800);
  const afterBad = await page.evaluate(() => ({
    save: localStorage.getItem('neo-pixel-assault-save-v2'),
    feedback: document.getElementById('saveDataFeedback').textContent,
    evil: localStorage.getItem('evil'),
  }));
  check('malformed import writes nothing', afterBad.save === before && afterBad.evil === null);
  check('malformed import reports failure', afterBad.feedback.includes('失敗'), afterBad.feedback.slice(0, 40));

  // ---- Offline launch ----------------------------------------------
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
  await sleep(3000);
  const offline = await page.evaluate(async () => {
    const out = { title: !!document.getElementById('startButton'), openingGone: !document.getElementById('opening') };
    try {
      const r = await fetch('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
      out.cdn = r.status;
    } catch { out.cdn = 'error'; }
    return out;
  });
  check('offline reload renders the title', offline.title);
  check('offline: Three.js module served from SW cache', offline.cdn === 200, `cdn=${offline.cdn}`);
  await page.mouse.click(195, 420); // dismiss/skip the opening film
  await sleep(800);
  await page.evaluate(() => document.getElementById('startButton').click());
  await sleep(1200);
  const skip = await page.$('#csSkip');
  if (skip) { await skip.click().catch(() => {}); }
  let running = false;
  for (let i = 0; i < 10 && !running; i += 1) {
    await sleep(600);
    running = await page.evaluate(() => state.running === true).catch(() => false);
    if (!running) await page.mouse.click(195, 420);
  }
  check('offline: game run starts', running);
  const offlineBgm = await page.evaluate(() =>
    Object.values(audioState.bgmPool).map((e) => ({ ready: e.el.readyState, failed: e.failed })));
  check('offline: a BGM track has data (from cache)', offlineBgm.some((a) => a.ready >= 2), JSON.stringify(offlineBgm));
  await page.setOfflineMode(false);

  check('no page errors through the whole session', errors.length === 0, errors.join(' | '));
  const failed = summary();
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
