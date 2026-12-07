// Round 25 PWA QA part 7 — the FINAL fix round (25.0.4):
//
//   Test 20 (R28): the navigation generation pin is keyed by
//     resultingClientId. After a fallback navigation (new
//     generation incomplete), an asset that EXISTS in both
//     generations (styles.css) must still come from the
//     generation that served the HTML — with the pin keyed by
//     event.clientId the navigation was keyed to a dead client,
//     the pin never attached, and the asset resolved from the
//     incomplete new generation (a mix). This test discriminates
//     exactly that: only game.js is deleted from the new
//     generation, so an unpinned styles.css lookup would hit the
//     NEW generation's copy.
//   Test 21 (R29): a marker-less (waiting, never approved)
//     generation cache is NEVER served — not for assets when the
//     own cache misses, and not for a navigation when the own
//     cache cannot answer and the network is gone: the handler
//     must fail safely (plain offline response) instead.
//   Test 22 (R30): install swap safety. (A) A verified snapshot
//     retained from an earlier attempt lets a reinstall restore
//     a partial cache with the shell's network blocked — and is
//     cleaned up after the successful swap. (B) A rebuild that
//     fails (network blocked) leaves the existing partial cache
//     exactly as it was and leaves no build caches behind.
const fs = require('fs');
const path = require('path');
const lib = require('./qa-lib');

const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;

async function bootScenario(puppeteer, serverOptions) {
  const siteDir = lib.stageSite();
  const { server, base } = await lib.startStaticServer(siteDir, serverOptions);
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

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const repoSw = fs.readFileSync(path.join(lib.REPO_ROOT, 'sw.js'), 'utf8');
  const V1 = lib.readSwVersion(repoSw);
  const V2 = lib.bumpPatch(V1);

  // ---------- Test 20: navigation pin via resultingClientId ----------
  console.log('\nTest 20 (R28): fallback navigation pins the NEW client to the answering generation');
  {
    const siteDir = lib.stageSite();
    const indexPath = path.join(siteDir, 'index.html');
    const stylesPath = path.join(siteDir, 'styles.css');
    const mark = (file, from, to) => {
      const text = fs.readFileSync(file, 'utf8');
      const next = from
        ? text.replace(`GEN${from}`, `GEN${to}`)
        : `${text}\n/* GEN${to} */\n`;
      fs.writeFileSync(file, next);
    };
    const markHtml = (from, to) => {
      const text = fs.readFileSync(indexPath, 'utf8');
      const next = from
        ? text.replace(`<!-- GEN${from} -->`, `<!-- GEN${to} -->`)
        : text.replace('</body>', `<!-- GEN${to} --></body>`);
      fs.writeFileSync(indexPath, next);
    };
    mark(stylesPath, null, 1);
    markHtml(null, 1);
    const { server, base } = await lib.startStaticServer(siteDir);
    const browser = await lib.launchBrowser(puppeteer);
    lib.interceptSwCdn(browser);
    const page = await browser.newPage();
    await lib.emulatePhone(page);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('gen1 controlled', !!(await lib.waitForControl(page, V1)));
    const css1 = await page.evaluate(async () => {
      const res = await fetch('styles.css');
      return res.text();
    });
    check('gen1 page assets resolve from gen1', css1.includes('GEN1') && !css1.includes('GEN2'));
    // Publish gen2 (versions + both markers).
    const swPath = path.join(siteDir, 'sw.js');
    fs.writeFileSync(swPath, lib.setSwVersion(fs.readFileSync(swPath, 'utf8'), V2));
    const gamePath = path.join(siteDir, 'game.js');
    fs.writeFileSync(gamePath, lib.setBuildVersion(fs.readFileSync(gamePath, 'utf8'), V2));
    mark(stylesPath, 1, 2);
    markHtml(1, 2);
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
    });
    check('gen2 waiting', await waitForWaitingWorker(page));
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3000);
    check('gen2 live after approval', !!(await lib.waitForControl(page, V2)));
    const css2 = await page.evaluate(async () => {
      const res = await fetch('styles.css');
      return res.text();
    });
    check('gen2 page assets resolve from gen2 while it is complete', css2.includes('GEN2'));
    // Corrupt gen2: delete ONLY game.js. styles.css still exists
    // in gen2, so without a working pin the next page would run
    // gen1 HTML over gen2 CSS/JS resolution order — the pin must
    // hold the whole unit together.
    const deleted = await page.evaluate(async (v2) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v2}`);
      return cache.delete('./game.js?v=noise-v4-1');
    }, V2);
    check('setup: gen2 game.js deleted after activation', deleted === true);
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2500);
    const after = await page.evaluate(async () => {
      const res = await fetch('styles.css');
      const css = await res.text();
      return {
        gen1Html: document.documentElement.outerHTML.includes('GEN1'),
        gen2Html: document.documentElement.outerHTML.includes('GEN2'),
        build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
        cssGen1: css.includes('GEN1'),
        cssGen2: css.includes('GEN2'),
        title: !!document.getElementById('startButton'),
      };
    });
    check('fallback navigation serves gen1 HTML', after.gen1Html && !after.gen2Html, JSON.stringify(after));
    check('fallback page runs gen1 JS', after.build === V1 && after.title, `build=${after.build}`);
    check('the pinned client keeps resolving assets from gen1 (no mix)',
      after.cssGen1 && !after.cssGen2, `cssGen1=${after.cssGen1} cssGen2=${after.cssGen2}`);
    await browser.close();
    server.close();
  }

  // ---------- Test 21: unapproved cache is never served --------------
  console.log('\nTest 21 (R29): a marker-less waiting generation is never a fallback');
  {
    const { server, base, browser, page } = await bootScenario(puppeteer);
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    // Plant a poisoned, marker-less "waiting generation" cache.
    await page.evaluate(async () => {
      const poison = await caches.open('neo-pixel-assault-static-99.9.9');
      const put = (url, body, type) => poison.put(url, new Response(body, {
        headers: { 'Content-Type': type },
      }));
      await put('./index.html', '<!doctype html><title>POISON-GEN</title>', 'text/html');
      await put('./styles.css', '/* POISON-GEN */', 'text/css');
      await put('./game.js?v=noise-v4-1', 'const BUILD_VERSION = \'99.9.9\'; /* POISON-GEN */', 'text/javascript');
    });
    // Asset path: own cache misses styles.css; the poison cache
    // holds a copy but must not be consulted — the real file
    // comes from the network instead.
    await page.evaluate(async (v) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v}`);
      await cache.delete('./styles.css');
    }, V1);
    const css = await page.evaluate(async () => {
      const res = await fetch('styles.css');
      return res.text();
    });
    check('asset fallback never serves the unapproved generation', !css.includes('POISON-GEN') && css.length > 1000,
      `len=${css.length}`);
    // Navigation path: own cache can no longer answer a
    // navigation at all, and the network is gone (the HTTP
    // server itself is stopped — page-level offline emulation
    // does not reliably cut the worker's own fetches). The
    // handler must fail safely (plain offline response), not
    // serve the poisoned shell.
    await page.evaluate(async (v) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v}`);
      await cache.delete('./index.html');
      await cache.delete('./');
      await cache.delete('./portraits.js');
    }, V1);
    server.closeAllConnections();
    server.close();
    const page2 = await browser.newPage();
    await lib.emulatePhone(page2);
    let navBody = '';
    let navStatus = 0;
    try {
      const response = await page2.goto(`${base}/index.html`, { waitUntil: 'load', timeout: 30000 });
      navStatus = response ? response.status() : 0;
      navBody = await page2.evaluate(() => document.body ? document.body.innerText : '');
    } catch (err) {
      navBody = '';
    }
    check('offline navigation does NOT serve the unapproved generation', !navBody.includes('POISON-GEN'));
    check('offline navigation fails safely (plain offline response)', navStatus === 503 && navBody.includes('Offline'),
      `status=${navStatus} body=${navBody.slice(0, 40)}`);
    await browser.close();
  }

  // ---------- Test 22A: swap restores from the retained snapshot -----
  console.log('\nTest 22A (R30): a partial cache is restored from the retained snapshot, offline');
  {
    let blockShell = false;
    const { siteDir, server, base, browser, page } = await bootScenario(puppeteer, {
      block: (p) => blockShell && p !== '/sw.js',
    });
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    // Simulate a snapshot retained by an earlier interrupted
    // attempt: a complete copy of the live static cache under
    // the snapshot name.
    const seeded = await page.evaluate(async (v) => {
      const live = await caches.open(`neo-pixel-assault-static-${v}`);
      const snap = await caches.open(`neo-pixel-assault-static-${v}-next`);
      const keys = await live.keys();
      for (const key of keys) {
        const res = await live.match(key);
        if (res) await snap.put(key, res);
      }
      return (await snap.keys()).length;
    }, V1);
    check('setup: retained snapshot seeded complete', seeded >= 14, `${seeded} entries`);
    const removed = await page.evaluate(async (v) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v}`);
      return cache.delete('./portraits.js');
    }, V1);
    check('setup: live cache made partial', removed === true);
    // Cut the shell's network: a rebuild from the origin would
    // now fail; only the snapshot can complete this install.
    blockShell = true;
    const swPath = path.join(siteDir, 'sw.js');
    fs.writeFileSync(swPath, `${fs.readFileSync(swPath, 'utf8')}\n// qa7: same-version byte change\n`);
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
    });
    check('reinstall completes from the retained snapshot (no shell network)', await waitForWaitingWorker(page));
    const state = await page.evaluate(async (v) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v}`);
      const keys = (await cache.keys()).map((r) => new URL(r.url).pathname);
      const names = await caches.keys();
      return {
        portraitsBack: keys.some((k) => k.endsWith('portraits.js')),
        entries: keys.length,
        snapshotGone: !names.some((n) => n.endsWith('-next')),
        stagingGone: !names.some((n) => n.endsWith('-install')),
      };
    }, V1);
    check('the swapped-in cache is complete again', state.portraitsBack && state.entries >= 14, JSON.stringify(state));
    check('build caches are cleaned up after a successful swap', state.snapshotGone && state.stagingGone);
    blockShell = false;
    await page.evaluate(() => document.getElementById('pwaUpdateButton').click());
    await sleep(3000);
    const alive = await page.evaluate(() => ({
      title: !!document.getElementById('startButton'),
      build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
    }));
    check('the game runs normally after the restored update', alive.title && alive.build === V1);
    await browser.close();
    server.close();
  }

  // ---------- Test 22B: a failed rebuild destroys nothing ------------
  console.log('\nTest 22B (R30): a failed rebuild leaves the existing cache exactly as it was');
  {
    let blockShell = false;
    const { siteDir, server, base, browser, page } = await bootScenario(puppeteer, {
      block: (p) => blockShell && p !== '/sw.js',
    });
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2', timeout: 60000 });
    check('v1 controlled', !!(await lib.waitForControl(page, V1)));
    const removed = await page.evaluate(async (v) => {
      const cache = await caches.open(`neo-pixel-assault-static-${v}`);
      return cache.delete('./portraits.js');
    }, V1);
    check('setup: live cache made partial', removed === true);
    blockShell = true;
    const swPath = path.join(siteDir, 'sw.js');
    fs.writeFileSync(swPath, `${fs.readFileSync(swPath, 'utf8')}\n// qa7: same-version byte change\n`);
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
    });
    await sleep(6000);
    const state = await page.evaluate(async (v) => {
      const reg = await navigator.serviceWorker.getRegistration();
      const cache = await caches.open(`neo-pixel-assault-static-${v}`);
      const keys = (await cache.keys()).map((r) => new URL(r.url).pathname + new URL(r.url).search);
      const names = await caches.keys();
      return {
        waiting: !!reg.waiting,
        hasGame: keys.some((k) => k.includes('game.js')),
        hasIndex: keys.some((k) => k.endsWith('index.html')),
        portraitsStillAbsent: !keys.some((k) => k.includes('portraits.js')),
        buildLeftovers: names.filter((n) => n.endsWith('-next') || n.endsWith('-install')),
      };
    }, V1);
    check('the blocked rebuild produced no waiting worker', state.waiting === false);
    check('the existing cache was NOT destroyed by the failed rebuild',
      state.hasGame && state.hasIndex && state.portraitsStillAbsent, JSON.stringify(state));
    check('no build caches are left behind', state.buildLeftovers.length === 0, state.buildLeftovers.join(','));
    blockShell = false;
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2000);
    const alive = await page.evaluate(() => ({
      title: !!document.getElementById('startButton'),
      build: typeof BUILD_VERSION === 'string' ? BUILD_VERSION : null,
    }));
    check('the game still runs on the untouched cache', alive.title && alive.build === V1);
    await browser.close();
    server.close();
  }

  const failed = summary();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('QA crashed:', e.message); process.exit(2); });
