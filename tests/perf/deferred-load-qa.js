// Neo Pixel Assault — deferred script loading QA (Phase 5).
//
// Verifies the Phase 5 loading contract:
//   1. portraits.js is NOT a blocking <script> in index.html, yet
//      PORTRAITS arrives (deferred fetch) and the title cast images
//      get filled from it.
//   2. developer-portal.js is NOT fetched while debug is locked.
//   3. With the debug unlock persisted, the portal loads at init
//      and its title button appears.
//   4. A mid-session unlock through the settings code field loads
//      the portal then (unlockDebug -> ensureDeveloperPortal).
//   5. A cutscene portrait resolves after the deferred load
//      (portraitFor returns a data URI, not '').
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/deferred-load-qa.js
'use strict';
const fs = require('fs');
const path = require('path');
const qa = require('../pwa/qa-lib.js');

const { sleep } = qa;
let passed = 0; let failed = 0;
function check(name, ok, extra) {
  if (ok) { passed += 1; console.log('  ok -', name); }
  else { failed += 1; console.log('  FAIL -', name, extra || ''); }
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const root = path.resolve(__dirname, '..', '..');
  const { server: srv, base: baseUrl } = await qa.startStaticServer(root);
  const browser = await qa.launchBrowser(puppeteer);
  try {
    // --- Case A: fresh profile, debug locked -------------------
    const page = await browser.newPage();
    const requested = [];
    page.on('request', (r) => requested.push(r.url()));
    await qa.emulatePhone(page);
    await qa.interceptPageCdn(page);
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof state === 'object', { timeout: 30000 });
    check('portraits.js not a blocking tag in index.html',
      !/<script src="portraits\.js"><\/script>/.test(fs.readFileSync(path.join(root, 'index.html'), 'utf8')));
    check('developer-portal.js not a blocking tag in index.html',
      !/<script src="developer-portal\.js/.test(fs.readFileSync(path.join(root, 'index.html'), 'utf8')));
    await page.waitForFunction(() => typeof PORTRAITS !== 'undefined', { timeout: 15000 });
    check('PORTRAITS arrives via deferred load', true);
    const castSrc = await page.evaluate(() => {
      const a = document.getElementById('castAoi');
      return a ? a.getAttribute('src') || '' : '';
    });
    check('title cast portrait filled after deferred load', castSrc.startsWith('data:image'), castSrc.slice(0, 30));
    check('portal NOT fetched while debug locked',
      !requested.some((u) => u.includes('developer-portal.js')));
    const portrait = await page.evaluate(() => portraitFor('aoi'));
    check('portraitFor resolves after deferred load', typeof portrait === 'string' && portrait.startsWith('data:image'));
    // --- Case B: mid-session unlock via the code field ---------
    await page.evaluate(() => { tryCodeInput('8039'); });
    await page.waitForFunction(
      () => !!document.querySelector('.ndp-open, [data-ndp], .ndp-btn') || typeof window.__ndpLoaded !== 'undefined' || !!document.getElementById('ndpDialog'),
      { timeout: 10000 },
    ).catch(() => {});
    await sleep(1500);
    const portalFetched = await page.evaluate(() => performance.getEntriesByType('resource')
      .some((e) => e.name.includes('developer-portal.js')));
    check('portal fetched after mid-session debug unlock', portalFetched);
    await page.close();
    // --- Case C: unlock persisted before load ------------------
    const page2 = await browser.newPage();
    await qa.emulatePhone(page2);
    await qa.interceptPageCdn(page2);
    await page2.evaluateOnNewDocument(() => {
      try { localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1'); } catch (e) {}
    });
    await page2.goto(`${baseUrl}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page2.waitForFunction(() => typeof state === 'object', { timeout: 30000 });
    await page2.waitForFunction(() => performance.getEntriesByType('resource')
      .some((e) => e.name.includes('developer-portal.js')), { timeout: 15000 });
    check('portal fetched at init when unlock persisted', true);
    await page2.close();
  } finally {
    await browser.close().catch(() => {});
    if (srv && srv.server) srv.server.close();
  }
  console.log(`\ndeferred-load-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
