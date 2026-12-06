// Round 25 PWA QA part 2: the update flow. Serves v25.0.0, installs
// it, seeds a save, starts a run, then swaps the served sw.js to a
// bumped CACHE_VERSION (25.0.1) and triggers an update check.
// Expectations: the in-game notice appears, the apply button stays
// hidden while the run is active, NOTHING reloads on its own, and
// only after returning to the title and tapping 更新する does the
// page reload — into the new caches, with the save intact and the
// old caches deleted.
const puppeteer = require('/home/hatch/qa-tools/node_modules/puppeteer');
const fs = require('fs');
const path = require('path');
const BASE = 'http://localhost:8902';
const SW_PATH = '/tmp/pwa-test-v1/sw.js';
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
  const originalSw = fs.readFileSync(SW_PATH, 'utf8');
  if (!originalSw.includes("'25.0.0'")) throw new Error('test dir sw.js is not at 25.0.0');
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  interceptSwCdn(browser);
  const page = await browser.newPage();
  await page.emulate({
    viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  let navigations = 0;
  page.on('framenavigated', () => { navigations += 1; });

  await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(3000);
  const v1 = await page.evaluate(async () => ({
    names: await caches.keys(),
    controlled: !!navigator.serviceWorker.controller,
  }));
  check('v1 SW installed and controlling', v1.controlled && v1.names.some((n) => n.includes('25.0.0')), v1.names.join(','));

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

  // Publish v2: bump the served CACHE_VERSION and ask for an update.
  fs.writeFileSync(SW_PATH, originalSw.replace("const CACHE_VERSION = '25.0.0';", "const CACHE_VERSION = '25.0.1';"));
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
  check('new caches only (25.0.1), old ones deleted', v2.names.length >= 1 && v2.names.every((n) => n.includes('25.0.1')), v2.names.join(','));
  // The run save's content legitimately belongs to the run started
  // above; what must survive the update is the storage itself and
  // the profile markers the game adopted at boot.
  check('save data survived the update', !!v2.save && !!v2.profile && v2.profile.stats.totalKills === 9 && v2.profile.paint === 'gold');
  check('page is controlled by the new worker', v2.controlled);
  check('no page errors through the update flow', errors.length === 0, errors.join(' | '));

  fs.writeFileSync(SW_PATH, originalSw);
  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  try { fs.writeFileSync(SW_PATH, fs.readFileSync('/home/hatch/workspace/projects/neopixelassault.github.io/sw.js', 'utf8')); } catch { /* ignore */ }
  console.error('QA crashed:', e.message);
  process.exit(2);
});
