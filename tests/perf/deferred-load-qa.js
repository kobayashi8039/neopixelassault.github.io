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
//   6. (Review R05) failure recovery: a failed fetch clears the
//      loader's started flag; a later trigger retries and can
//      succeed; a success is never fetched twice. Verified both
//      as a unit drive of the loader state machine and end to
//      end (shadow server root without the two files -> 404 ->
//      files appear -> 'online' event / code re-entry -> load).
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/deferred-load-qa.js
'use strict';
const fs = require('fs');
const os = require('os');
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

    // --- Case D (R05): loader state machine, unit drive --------
    const page3 = await browser.newPage();
    await qa.emulatePhone(page3);
    await qa.interceptPageCdn(page3);
    await page3.goto(`${baseUrl}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page3.waitForFunction(() => typeof state === 'object' && typeof PORTRAITS !== 'undefined', { timeout: 30000 });
    const unit = await page3.evaluate(() => {
      const out = {};
      // Capture appended <script> nodes without attaching them
      // (no network), so the handlers can be fired manually.
      window.__cap = [];
      const head = document.head;
      const orig = head.appendChild.bind(head);
      head.appendChild = (node) => { window.__cap.push(node); return node; };
      try {
        deferredPortraitsLoaded = false; deferredPortraitsStarted = false;
        deferredPortalLoaded = false; deferredPortalStarted = false;
        debugTools.unlocked = true;
        loadPortraitsDeferred();
        loadPortraitsDeferred(); // duplicate trigger while in flight
        out.portraitsAfterFirst = window.__cap.filter((n) => n.src.includes('portraits.js')).length;
        const p1 = window.__cap.find((n) => n.src.includes('portraits.js'));
        p1.onerror(new Event('error')); // simulated fetch failure
        loadPortraitsDeferred(); // retry after failure
        out.portraitsAfterRetry = window.__cap.filter((n) => n.src.includes('portraits.js')).length;
        const p2 = window.__cap.filter((n) => n.src.includes('portraits.js'))[1];
        p2.onload(new Event('load')); // retry succeeds
        loadPortraitsDeferred(); // must be a no-op now
        out.portraitsAfterSuccess = window.__cap.filter((n) => n.src.includes('portraits.js')).length;

        ensureDeveloperPortal();
        ensureDeveloperPortal();
        out.portalAfterFirst = window.__cap.filter((n) => n.src.includes('developer-portal.js')).length;
        const d1 = window.__cap.find((n) => n.src.includes('developer-portal.js'));
        d1.onerror(new Event('error'));
        unlockDebug(); // already-unlocked branch: the manual retry path
        out.portalAfterRetry = window.__cap.filter((n) => n.src.includes('developer-portal.js')).length;
        const d2 = window.__cap.filter((n) => n.src.includes('developer-portal.js'))[1];
        d2.onload(new Event('load'));
        ensureDeveloperPortal();
        out.portalAfterSuccess = window.__cap.filter((n) => n.src.includes('developer-portal.js')).length;
      } finally {
        head.appendChild = orig;
      }
      return out;
    });
    check('R05 unit: duplicate trigger while portraits load is in flight adds no second fetch',
      unit.portraitsAfterFirst === 1, JSON.stringify(unit));
    check('R05 unit: failed portraits fetch clears the latch and a retry fetches again',
      unit.portraitsAfterRetry === 2, JSON.stringify(unit));
    check('R05 unit: portraits success latches (no third fetch)',
      unit.portraitsAfterSuccess === 2, JSON.stringify(unit));
    check('R05 unit: duplicate portal trigger adds no second fetch',
      unit.portalAfterFirst === 1, JSON.stringify(unit));
    check('R05 unit: failed portal fetch retries via code re-entry (unlockDebug)',
      unit.portalAfterRetry === 2, JSON.stringify(unit));
    check('R05 unit: portal success latches (no third fetch)',
      unit.portalAfterSuccess === 2, JSON.stringify(unit));
    await page3.close();

    // --- Case E (R05): end-to-end offline -> recovery ----------
    // A shadow root that mirrors the repo EXCEPT the two deferred
    // files: their first fetches 404 (the offline-first-visit
    // shape). Once the files "appear", the 'online' event must
    // recover portraits and a code re-entry must recover the
    // portal.
    const shadow = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-shadow-'));
    for (const entry of fs.readdirSync(root)) {
      if (entry === 'portraits.js' || entry === 'developer-portal.js' || entry === '.git') continue;
      fs.symlinkSync(path.join(root, entry), path.join(shadow, entry));
    }
    const srv2 = await qa.startStaticServer(shadow);
    try {
      const page4 = await browser.newPage();
      await qa.emulatePhone(page4);
      await qa.interceptPageCdn(page4);
      await page4.evaluateOnNewDocument(() => {
        try { localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1'); } catch (e) {}
      });
      await page4.goto(`${srv2.base}/index.html`, { waitUntil: 'load', timeout: 60000 });
      await page4.waitForFunction(() => typeof state === 'object', { timeout: 30000 });
      await sleep(1500);
      const before = await page4.evaluate(() => ({
        portraits: typeof PORTRAITS !== 'undefined',
        portalFetched: performance.getEntriesByType('resource').some((e) => e.name.includes('developer-portal.js') && e.responseStatus === 200),
      }));
      check('R05 e2e: with the files missing, portraits stay absent (no latch crash)', before.portraits === false, JSON.stringify(before));
      // The files appear (connectivity restored).
      fs.symlinkSync(path.join(root, 'portraits.js'), path.join(shadow, 'portraits.js'));
      fs.symlinkSync(path.join(root, 'developer-portal.js'), path.join(shadow, 'developer-portal.js'));
      await page4.evaluate(() => window.dispatchEvent(new Event('online')));
      await page4.waitForFunction(() => typeof PORTRAITS !== 'undefined', { timeout: 15000 });
      check('R05 e2e: portraits recover on the online event', true);
      await page4.evaluate(() => { tryCodeInput('8039'); }); // 'already' -> unlockDebug retry path
      await page4.waitForFunction(() => performance.getEntriesByType('resource')
        .some((e) => e.name.includes('developer-portal.js') && e.responseStatus === 200), { timeout: 15000 });
      check('R05 e2e: portal recovers on code re-entry after failure', true);
      await page4.close();
    } finally {
      if (srv2 && srv2.server) srv2.server.close();
      fs.rmSync(shadow, { recursive: true, force: true });
    }
  } finally {
    await browser.close().catch(() => {});
    if (srv && srv.server) srv.server.close();
  }
  console.log(`\ndeferred-load-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
