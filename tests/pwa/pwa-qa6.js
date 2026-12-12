// Round 25 PWA QA part 6 — the FINAL review's tests:
//
//   Test 16 (R25): the CI version gate (tools/check-pwa-version.mjs)
//     against fixture git repos: a precache-file change without a
//     bump fails (and names the file), the same change with a bump
//     passes, a BUILD/CACHE mismatch fails, a sw.js-only change
//     without a bump fails, no change passes, and a base without
//     sw.js (first introduction) passes.
//   Test 17 (R25): same-cache-name reinstall safety. (A) A
//     byte-changed but same-version worker installs successfully
//     even with the origin sabotaged (a rebuild would 404) and
//     leaves the working cache byte-identical. (B) A cache with a
//     required entry deleted is rebuilt complete by the same
//     reinstall.
//   Test 18 (R26): generation-UNIT fallback. Gen1 and gen2 carry
//     different content at the same URLs. After gen2 activates,
//     its game.js is deleted (post-activate corruption); the next
//     navigation must be served by gen1 AS A UNIT — gen1 HTML and
//     gen1 JS together, never a mix.
//   Test 19 (final review): the import UI carries the explicit
//     "close all other tabs/windows first" instruction (settings
//     note + confirm text), and the CI workflow file wires the
//     version gate.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;
const CHECK_SCRIPT = path.join(lib.REPO_ROOT, 'tools', 'check-pwa-version.mjs');

// ---------- Test 16: version gate fixtures (node only) -------------
console.log('\nTest 16 (R25): CI version gate against fixture repos');
{
  const FIXTURE_SW = (v) => `const CACHE_VERSION = '${v}';\nconst REQUIRED_PRECACHE_URLS = [\n  './index.html',\n  './styles.css',\n];\n`;
  const FIXTURE_GAME = (v) => `const BUILD_VERSION = '${v}';\n`;
  const FULL = (v) => ({
    'sw.js': FIXTURE_SW(v),
    'game.js': FIXTURE_GAME(v),
    'index.html': '<!doctype html><title>fixture</title>\n',
    'styles.css': 'body { color: #111; }\n',
  });
  function runCase(baseFiles, workFiles) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-vercheck-'));
    const writeAll = (files) => {
      for (const [rel, content] of Object.entries(files)) {
        const target = path.join(dir, rel);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, content);
      }
    };
    const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' });
    writeAll(baseFiles);
    git('init', '-q');
    git('add', '-A');
    git('-c', 'user.email=qa@example.com', '-c', 'user.name=QA', 'commit', '-q', '-m', 'base');
    const baseSha = git('rev-parse', 'HEAD').trim();
    writeAll(workFiles);
    const res = spawnSync(process.execPath, [CHECK_SCRIPT, '--base', baseSha, '--root', dir], { encoding: 'utf8' });
    return { status: res.status, out: `${res.stdout || ''}\n${res.stderr || ''}` };
  }

  let r = runCase(FULL('1.0.0'), { 'styles.css': 'body { color: #222; }\n' });
  check('precache change without a bump FAILS', r.status === 1, r.out.split('\n')[1] || '');
  check('the failure names the changed file', r.out.includes('styles.css'));
  r = runCase(FULL('1.0.0'), {
    'styles.css': 'body { color: #222; }\n',
    'sw.js': FIXTURE_SW('1.0.1'),
    'game.js': FIXTURE_GAME('1.0.1'),
  });
  check('precache change WITH a bump passes', r.status === 0, r.out.trim().split('\n').pop());
  r = runCase(FULL('1.0.0'), { 'game.js': FIXTURE_GAME('1.0.1') });
  check('BUILD_VERSION !== CACHE_VERSION fails (equality)', r.status === 1);
  r = runCase(FULL('1.0.0'), { 'sw.js': `${FIXTURE_SW('1.0.0')}// logic-only change\n` });
  check('sw.js change without a bump fails', r.status === 1);
  r = runCase(FULL('1.0.0'), {});
  check('no change at the same version passes', r.status === 0);
  r = runCase(
    { 'index.html': '<!doctype html><title>fixture</title>\n', 'styles.css': 'body { color: #111; }\n' },
    FULL('1.0.0')
  );
  check('first introduction (base has no sw.js) passes', r.status === 0, r.out.trim().split('\n').pop());
}

// ---------- Test 19 (static half): workflow + copy ------------------
console.log('\nTest 19a: CI workflow wiring and import copy (static)');
{
  const workflow = fs.readFileSync(path.join(lib.REPO_ROOT, '.github', 'workflows', 'pwa-version-check.yml'), 'utf8');
  check('workflow runs the version gate', workflow.includes('tools/check-pwa-version.mjs'));
  check('workflow triggers on pull_request and push', workflow.includes('pull_request:') && workflow.includes('push:'));
  const indexHtml = fs.readFileSync(path.join(lib.REPO_ROOT, 'index.html'), 'utf8');
  check('settings carry the close-other-tabs instruction',
    indexHtml.includes('このゲームを開いている他のタブ・ウィンドウをすべて閉じてください'));
  // Phase 3 Step D: performSaveImport moved to game-pwa.js.
  const gamePwaJs = fs.readFileSync(path.join(lib.REPO_ROOT, 'game-pwa.js'), 'utf8');
  check('the import confirm repeats the instruction',
    gamePwaJs.includes('読み込む前に、このゲームを開いている他のタブ・ウィンドウをすべて閉じてください'));
}

// ---------- Browser scenarios ---------------------------------------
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

async function staticSnapshot(page, version) {
  return page.evaluate(async (v) => {
    const cache = await caches.open(`neo-pixel-assault-static-${v}`);
    const keys = (await cache.keys()).map((r) => {
      const u = new URL(r.url);
      return u.pathname + u.search;
    }).sort();
    const gameRes = await cache.match('./game.js?v=noise-v4-1');
    const gameText = gameRes ? await gameRes.text() : '';
    return { keys, gameText };
  }, version);
}

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const repoSw = fs.readFileSync(path.join(lib.REPO_ROOT, 'sw.js'), 'utf8');
  const V1 = lib.readSwVersion(repoSw);
  const V2 = lib.bumpPatch(V1);

  // ---------- Test 17A: idempotent same-version reinstall -----------
  console.log('\nTest 17A (R25): a complete same-version cache is left untouched');
  {
    const { siteDir, server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    // Test 19 (browser half): the settings note is in the live DOM.
    const noteText = await page.evaluate(() => {
      const el = document.querySelector('.pwa-import-note');
      return el ? el.textContent : '';
    });
    check('Test 19b: the close-other-tabs note renders in settings',
      noteText.includes('他のタブ・ウィンドウをすべて閉じてください'));
    const snap1 = await staticSnapshot(page, V1);
    check('setup: static cache holds the full shell', snap1.keys.length >= 14 && snap1.gameText.includes(V1),
      `${snap1.keys.length} entries`);
    // Sabotage the origin (a rebuild would now 404 on opening.js)
    // and change the worker's bytes WITHOUT changing its version.
    fs.rmSync(path.join(siteDir, 'opening.js'));
    const swPath = path.join(siteDir, 'sw.js');
    fs.writeFileSync(swPath, `${fs.readFileSync(swPath, 'utf8')}\n// qa6: same-version byte change\n`);
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
    });
    check('same-version update installs despite the sabotaged origin', await waitForWaitingWorker(page));
    const snap2 = await staticSnapshot(page, V1);
    check('the working cache was left untouched (same entries)',
      JSON.stringify(snap2.keys) === JSON.stringify(snap1.keys));
    check('the working cache was left untouched (same game.js)',
      snap2.gameText === snap1.gameText);
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3000);
    const alive = await page.evaluate(() => ({
      title: !!document.getElementById('startButton'),
      build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
    }));
    check('the game runs normally after the same-version update', alive.title && alive.build === V1);
    await browser.close();
    server.close();
  }

  // ---------- Test 17B: a partial cache is rebuilt -------------------
  console.log('\nTest 17B (R25): a partial same-version cache is rebuilt complete');
  {
    const { siteDir, server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    const removed = await page.evaluate(async (v) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v}`);
      return cache.delete('./portraits.js');
    }, V1);
    check('setup: a required entry was deleted from the live cache', removed === true);
    const swPath = path.join(siteDir, 'sw.js');
    fs.writeFileSync(swPath, `${fs.readFileSync(swPath, 'utf8')}\n// qa6: same-version byte change\n`);
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
    });
    check('update installs over the partial cache', await waitForWaitingWorker(page));
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3000);
    const snap = await staticSnapshot(page, V1);
    check('the rebuilt cache is complete again (portraits.js restored)',
      snap.keys.some((k) => k.includes('portraits.js')), `${snap.keys.length} entries`);
    check('the rebuilt cache carries the right generation', snap.gameText.includes(V1));
    await browser.close();
    server.close();
  }

  // ---------- Test 18: generation-unit fallback ----------------------
  console.log('\nTest 18 (R26): fallback serves the previous generation as a unit');
  {
    const siteDir = lib.stageSite();
    const indexPath = path.join(siteDir, 'index.html');
    const setGenMarker = (from, to) => {
      const text = fs.readFileSync(indexPath, 'utf8');
      const next = from
        ? text.replace(`<!-- GEN${from} -->`, `<!-- GEN${to} -->`)
        : text.replace('</body>', `<!-- GEN${to} --></body>`);
      fs.writeFileSync(indexPath, next);
    };
    setGenMarker(null, 1);
    const { server, base } = await lib.startStaticServer(siteDir);
    const browser = await lib.launchBrowser(puppeteer);
    lib.interceptSwCdn(browser);
    const page = await browser.newPage();
    await lib.emulatePhone(page);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('gen1 controlled', !!(await lib.waitForControl(page, V1)));
    const g1 = await page.evaluate(() => ({
      gen1: document.documentElement.outerHTML.includes('GEN1'),
      build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
    }));
    check('gen1 serves its own generation', g1.gen1 && g1.build === V1, JSON.stringify(g1));
    // Publish gen2 (both constants bumped, HTML marker swapped).
    const swPath = path.join(siteDir, 'sw.js');
    fs.writeFileSync(swPath, lib.setSwVersion(fs.readFileSync(swPath, 'utf8'), V2));
    const gamePath = path.join(siteDir, 'game.js');
    fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), V2));
    setGenMarker(1, 2);
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
    });
    check('gen2 waiting', await waitForWaitingWorker(page));
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3000);
    check('gen2 live after approval', !!(await lib.waitForControl(page, V2)));
    const g2 = await page.evaluate(() => ({
      gen2: document.documentElement.outerHTML.includes('GEN2'),
      build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
    }));
    check('gen2 serves its own generation while complete', g2.gen2 && g2.build === V2, JSON.stringify(g2));
    // Post-activate corruption: gen2 loses its game.js. A per-URL
    // fallback would now serve gen2 HTML over gen1 JS (a mix);
    // the unit fallback must serve gen1 whole.
    const deleted = await page.evaluate(async (v2) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v2}`);
      return cache.delete('./game.js?v=noise-v4-1');
    }, V2);
    check('setup: gen2 game.js deleted after activation', deleted === true);
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2500);
    const g3 = await page.evaluate(() => ({
      gen1: document.documentElement.outerHTML.includes('GEN1'),
      gen2: document.documentElement.outerHTML.includes('GEN2'),
      build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
      title: !!document.getElementById('startButton'),
    }));
    check('fallback serves gen1 HTML (not the incomplete gen2)', g3.gen1 && !g3.gen2, JSON.stringify(g3));
    check('fallback serves gen1 JS with it — same generation, no mix', g3.build === V1 && g3.title, `build=${g3.build}`);
    await browser.close();
    server.close();
  }

  const failed = summary();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
