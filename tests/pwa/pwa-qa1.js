// Round 25 PWA QA part 1 (390x844): first online launch (SW install,
// precache, CDN warm-up, manifest, icons), offline launch (title,
// opening modules + BGM from cache, game start), save export/import
// round-trip, malformed import safety, layout checks.
//
// Environment note: this VM's headless Chromium cannot tunnel to
// cdn.jsdelivr.net (ERR_TUNNEL_CONNECTION_FAILED; curl works fine),
// so CDN requests are answered from a local mirror of the exact same
// npm files — at page level AND at the service-worker target level
// (the SW's own fetches are what populates its caches).
const puppeteer = require('/home/hatch/qa-tools/node_modules/puppeteer');
const fs = require('fs');
const path = require('path');
const BASE = 'http://localhost:8902';
const DL = '/tmp/pwa-dl';
const MIRROR = '/tmp/cdn-mirror/package';
let pass = 0, fail = 0;
function check(name, cond, extra = '') {
  if (cond) { pass += 1; console.log('  ok -', name, extra); }
  else { fail += 1; console.log('  FAIL -', name, extra); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function mirrorFile(url) {
  if (!url.startsWith('https://cdn.jsdelivr.net/npm/three@0.160.0/')) return null;
  const file = path.join(MIRROR, url.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/', ''));
  return fs.existsSync(file) ? file : null;
}

async function interceptPageCdn(page) {
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const file = mirrorFile(req.url());
    if (file) {
      req.respond({
        status: 200,
        contentType: 'text/javascript; charset=utf-8',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: fs.readFileSync(file),
      });
      return;
    }
    req.continue();
  });
}

function interceptSwCdn(browser) {
  browser.on('targetcreated', async (target) => {
    if (target.type() !== 'service_worker') return;
    try {
      const session = await target.createCDPSession();
      await session.send('Fetch.enable', { patterns: [{ urlPattern: '*cdn.jsdelivr.net*', requestStage: 'Request' }] });
      session.on('Fetch.requestPaused', async (evt) => {
        const file = mirrorFile(evt.request.url);
        try {
          if (file) {
            await session.send('Fetch.fulfillRequest', {
              requestId: evt.requestId,
              responseCode: 200,
              responseHeaders: [
                { name: 'Content-Type', value: 'text/javascript; charset=utf-8' },
                { name: 'Access-Control-Allow-Origin', value: '*' },
              ],
              body: fs.readFileSync(file).toString('base64'),
            });
          } else {
            await session.send('Fetch.continueRequest', { requestId: evt.requestId });
          }
        } catch { /* session closed */ }
      });
    } catch { /* target gone */ }
  });
}

(async () => {
  fs.rmSync(DL, { recursive: true, force: true });
  fs.mkdirSync(DL, { recursive: true });
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  interceptSwCdn(browser);
  const page = await browser.newPage();
  await page.emulate({
    viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  await interceptPageCdn(page);
  const cdp = await page.createCDPSession();
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));

  // ---- First online launch --------------------------------------
  await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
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
  check('precache populated (14 shell files)', swState.staticCount >= 14, `count=${swState.staticCount}`);
  check('BUILD_VERSION is 25.0.0', swState.version === '25.0.0');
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
  check('settings modal shows the version', versionShown === 'v25.0.0', versionShown);

  // ---- Layout at the title (browser tab must be unchanged) --------
  const browserPad = await page.evaluate(() => getComputedStyle(document.body).paddingTop);
  check('browser-tab body padding unchanged (18px)', browserPad === '18px', browserPad);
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
  const badPath = '/tmp/pwa-bad.json';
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
  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
