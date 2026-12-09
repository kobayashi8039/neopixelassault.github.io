// Neo Pixel Assault — BGM resume-after-rejection QA (26.0.0).
//
// Final-review fix: resumeBgmAfterBackground() used to clear
// the resume debt (entry.hiddenPaused / playDeferred) BEFORE
// attempting play(). When iOS rejects the programmatic resume
// (NotAllowedError outside a user gesture), the debt was gone
// and no later gesture could ever retry — BGM stayed dead
// until a reload. The 31 checks in audio-device-qa.js run in a
// Chromium with a relaxed autoplay policy, so real rejections
// never occur there; this sibling suite therefore FORCES them:
//
//   - window.AudioContext is wrapped (init script) so the game
//     is told the context is 'running' while the REAL context
//     stays 'suspended'. That isolates the suite from autoplay
//     policy entirely: ensureAudio() takes its "already
//     running" branch (the one that re-runs the BGM resume) no
//     matter what the browser would have decided, and the SFX
//     nodes schedule silently on the suspended context. Nothing
//     here depends on real autoplay behaviour.
//   - each pooled element's play() is stubbed per case to
//     reject with a fabricated NotAllowedError / AbortError,
//     to hold its promise open (in-flight guard), or to count
//     calls (no-resume cases), delegating to the real play()
//     otherwise.
//
// Cases:
//   1. NotAllowedError on the first resume attempt -> the debt
//      survives; a later simulated gesture (ensureAudio, the
//      real gesture entry point) retries and the BGM resumes.
//   2. AbortError on the resume attempt -> benign: no failure
//      state, debt kept, the next attempt succeeds.
//   3. Muted while parked -> the resume path never calls
//      play() and cancels the debt (the normal sync restarts
//      BGM on unmute instead — covered by audio-device-qa).
//   4. Fade-out completed while parked (pagehide park, frames
//      keep running, the fade driver finishes and clears
//      `playing`) -> never resurrected; debt cancelled.
//   5. Double resume call while an attempt is in flight ->
//      exactly one effective play(); the debt clears only
//      after that play() resolves.
//
// Parking uses the pagehide path (like audio-device-qa): it
// parks without flipping document.hidden, so the resume
// attempts below run against a "visible" document — exactly
// the foreground-return situation under test.
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/audio-resume-reject-qa.js
'use strict';
const qa = require('../pwa/qa-lib.js');

const { sleep } = qa;
let passed = 0; let failed = 0;
const pageErrors = [];
function check(name, ok, extra) {
  if (ok) { passed += 1; console.log('  ok -', name); }
  else { failed += 1; console.log('  FAIL -', name, extra || ''); }
}

async function waitFor(page, fn, timeout = 12000) {
  const start = Date.now();
  for (;;) {
    if (await page.evaluate(fn)) return true;
    if (Date.now() - start > timeout) return false;
    await sleep(120);
  }
}

// Injected before any page script: the state the game SEES is
// fully controlled by the suite via window.__fakeCtxState, and
// the fake resume()/suspend() just flip it. The game's resume
// bookkeeping (R01) therefore runs its real branches —
// "already running" and "suspended -> resume -> running" —
// deterministically, whatever the browser's autoplay policy
// would have decided about the real context underneath.
const FAKE_RUNNING_CTX_SRC = `
  (() => {
    const RealAC = window.AudioContext || window.webkitAudioContext;
    if (!RealAC) return;
    window.__fakeCtxState = 'running';
    function FakeAudioContext(...args) {
      const real = new RealAC(...args);
      const proxy = new Proxy(real, {
        get(target, prop) {
          if (prop === 'state') return window.__fakeCtxState;
          if (prop === 'resume') return () => { window.__fakeCtxState = 'running'; return Promise.resolve(); };
          if (prop === 'suspend') return () => { window.__fakeCtxState = 'suspended'; return Promise.resolve(); };
          const v = target[prop];
          return typeof v === 'function' ? v.bind(target) : v;
        },
      });
      window.__lastFakeCtx = { real, proxy };
      return proxy;
    }
    FakeAudioContext.prototype = RealAC.prototype;
    window.AudioContext = FakeAudioContext;
    if (window.webkitAudioContext) window.webkitAudioContext = FakeAudioContext;
  })();
`;

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const siteDir = qa.stageSite();
  const srv = await qa.startStaticServer(siteDir);
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
  });
  qa.interceptSwCdn(browser);
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e)));
    await qa.emulatePhone(page);
    await qa.interceptPageCdn(page);
    await page.evaluateOnNewDocument(FAKE_RUNNING_CTX_SRC);
    await page.goto(`${srv.base}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof state === 'object' && typeof switchBgmTo === 'function', { timeout: 30000 });

    // Boot + start the stage track for real.
    await page.evaluate(() => {
      state.settings.soundEnabled = true;
      state.settings.bgmVolume = 100;
      ensureAudio();
      switchBgmTo('stage');
    });
    const started = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e && e.playing && !e.el.paused && e.level === 1;
    });
    check('stage BGM starts and fades to full level', started);
    const fakeState = await page.evaluate(() => ({
      seen: audioState.ctx ? audioState.ctx.state : 'none',
      holdsProxy: !!window.__lastFakeCtx && audioState.ctx === window.__lastFakeCtx.proxy,
      unlocked: audioState.unlocked,
    }));
    check('the game runs against the suite-controlled context (autoplay-isolated)',
      fakeState.seen === 'running' && fakeState.holdsProxy === true && fakeState.unlocked === true,
      JSON.stringify(fakeState));

    // Helpers installed once: a play() stub controller on the
    // stage element. Modes: 'real' (delegate), 'notallowed',
    // 'abort', 'hold' (promise stays open until released).
    await page.evaluate(() => {
      const e = audioState.bgmPool.stage;
      const ctl = {
        mode: 'real', calls: 0, release: null,
        realPlay: e.el.play.bind(e.el),
      };
      e.el.play = function playStub() {
        ctl.calls += 1;
        if (ctl.mode === 'notallowed') {
          return Promise.reject(Object.assign(new Error('gesture required'), { name: 'NotAllowedError' }));
        }
        if (ctl.mode === 'abort') {
          return Promise.reject(Object.assign(new Error('play() interrupted by pause()'), { name: 'AbortError' }));
        }
        if (ctl.mode === 'hold') {
          return new Promise((resolve) => { ctl.release = () => resolve(ctl.realPlay()); });
        }
        return ctl.realPlay();
      };
      window.__playCtl = ctl;
    });
    const parkStage = async () => {
      await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); });
      return waitFor(page, () => {
        const e = audioState.bgmPool.stage;
        return e.el.paused && e.hiddenPaused === true;
      });
    };
    const ctlState = () => page.evaluate(() => {
      const e = audioState.bgmPool.stage;
      return {
        calls: window.__playCtl.calls,
        mode: window.__playCtl.mode,
        hiddenPaused: e.hiddenPaused,
        playDeferred: e.playDeferred,
        resumeAttempt: e.resumeAttempt,
        playing: e.playing,
        pendingPlay: e.pendingPlay,
        failed: e.failed,
        paused: e.el.paused,
        level: e.level,
        target: e.target,
      };
    });
    const setMode = (mode) => page.evaluate((m) => {
      window.__playCtl.mode = m;
      window.__playCtl.calls = 0;
    }, mode);

    // --- Case 1: NotAllowedError, then a gesture retries -------
    check('case 1 setup: stage parked by pagehide', await parkStage());
    await setMode('notallowed');
    await page.evaluate(() => { resumeBgmAfterBackground(); });
    const rejected = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e.resumeAttempt === 0 && e.pendingPlay === false;
    });
    const afterReject = await ctlState();
    check('rejected resume attempt settles (no wedged in-flight state)', rejected, JSON.stringify(afterReject));
    check('NotAllowedError keeps the resume debt (hiddenPaused survives)',
      afterReject.hiddenPaused === true && afterReject.calls === 1, JSON.stringify(afterReject));
    check('rejection is not a failure and the element stays paused',
      afterReject.failed === false && afterReject.paused === true && afterReject.playing === true,
      JSON.stringify(afterReject));
    await setMode('real');
    // The gesture: the context is (seen as) suspended after the
    // background trip — the R01 scenario — so ensureAudio must
    // drive BOTH the context resume and, on its success, the
    // BGM resume retry.
    await page.evaluate(() => { window.__fakeCtxState = 'suspended'; ensureAudio(); });
    const resumed = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e.playing && !e.el.paused && e.hiddenPaused === false;
    });
    const afterGesture = await ctlState();
    check('next user gesture retries and the BGM resumes', resumed && afterGesture.calls === 1,
      JSON.stringify(afterGesture));
    const ctxBack = await page.evaluate(() => window.__fakeCtxState);
    check('the gesture also drove the context back to running (R01 path)', ctxBack === 'running', ctxBack);
    check('successful resume clears the debt', afterGesture.playDeferred === false
      && afterGesture.resumeAttempt === 0, JSON.stringify(afterGesture));

    // --- Case 2: AbortError is benign and retryable -------------
    check('case 2 setup: stage parked again', await parkStage());
    await setMode('abort');
    await page.evaluate(() => { resumeBgmAfterBackground(); });
    const aborted = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e.resumeAttempt === 0 && e.pendingPlay === false;
    });
    const afterAbort = await ctlState();
    check('AbortError settles without wedging', aborted, JSON.stringify(afterAbort));
    check('AbortError is benign: debt kept, no failure state, still parked',
      afterAbort.hiddenPaused === true && afterAbort.failed === false && afterAbort.paused === true,
      JSON.stringify(afterAbort));
    await setMode('real');
    await page.evaluate(() => { resumeBgmAfterBackground(); });
    const abortResumed = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e.playing && !e.el.paused && e.hiddenPaused === false;
    });
    check('the attempt after an AbortError resumes normally', abortResumed);

    // --- Case 3: muted while parked -> never resumed ------------
    check('case 3 setup: stage parked again', await parkStage());
    await setMode('real'); // counts calls from here
    await page.evaluate(() => {
      state.settings.soundEnabled = false;
      resumeBgmAfterBackground();
    });
    const mutedState = await ctlState();
    check('muted while parked: play() is never called',
      mutedState.calls === 0, JSON.stringify(mutedState));
    check('muted while parked: the debt is cancelled and the element stays paused',
      mutedState.hiddenPaused === false && mutedState.paused === true, JSON.stringify(mutedState));
    await page.evaluate(() => { state.settings.soundEnabled = true; });

    // Restart the way the product's own unmute paths do
    // (applySettingsFromUI / KeyM): sync while muted routes to
    // stopBgm (full reset), sync after unmute restarts the
    // desired track through switchBgmTo.
    const restartViaUnmute = async () => {
      await page.evaluate(() => {
        state.settings.soundEnabled = false;
        syncBgmPlayback();
        state.settings.soundEnabled = true;
        // Phase 2.5 premise fix (test-side): the product unmute
        // paths this mimics run mid-run, where state.started is
        // true and desiredBgmKey() names the stage track. The
        // suite never started a run, so the sync restarted the
        // title track instead and the stage entry watched below
        // never came back. Establish the started state the
        // sequence intends (stage 1 -> desired 'stage').
        state.started = true;
        syncBgmPlayback();
      });
      return waitFor(page, () => {
        const e = audioState.bgmPool.stage;
        return e && e.playing && !e.el.paused && e.level === 1;
      });
    };

    // --- Case 4: fade-out completed while parked ----------------
    // The element is playing again (via the unmute sequence),
    // then parked; the fade completion is staged exactly as the
    // fade driver leaves it (target 0, level 0, playing false)
    // while the park flag survives — the pagehide sequence.
    check('case 4 setup: BGM restarted through the product unmute sequence', await restartViaUnmute());
    check('case 4 setup: stage parked again', await parkStage());
    await setMode('real');
    await page.evaluate(() => {
      const e = audioState.bgmPool.stage;
      e.target = 0; e.level = 0; e.playing = false; // fade driver finished it
      resumeBgmAfterBackground();
    });
    const fadedState = await ctlState();
    check('fade-out completed while parked: play() is never called',
      fadedState.calls === 0, JSON.stringify(fadedState));
    check('fade-out completed while parked: debt cancelled, track stays down',
      fadedState.hiddenPaused === false && fadedState.playing === false && fadedState.paused === true,
      JSON.stringify(fadedState));

    // --- Case 5: in-flight attempt deduplicates -----------------
    check('case 5 setup: BGM restarted through the product unmute sequence', await restartViaUnmute());
    check('case 5 setup: stage parked again', await parkStage());
    await setMode('hold');
    await page.evaluate(() => {
      resumeBgmAfterBackground();
      resumeBgmAfterBackground(); // duplicate while in flight
      resumeBgmAfterBackground(); // and once more
    });
    const inflight = await ctlState();
    check('concurrent resume calls collapse into a single play() attempt',
      inflight.calls === 1 && inflight.resumeAttempt !== 0, JSON.stringify(inflight));
    check('the debt is still held while the attempt is in flight',
      inflight.hiddenPaused === true, JSON.stringify(inflight));
    await page.evaluate(() => { window.__playCtl.release(); });
    const settled = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e.playing && !e.el.paused && e.hiddenPaused === false && e.resumeAttempt === 0;
    });
    const afterSettle = await ctlState();
    check('once the held play() resolves, the track plays and the debt clears',
      settled && afterSettle.calls === 1, JSON.stringify(afterSettle));
    await page.evaluate(() => { resumeBgmAfterBackground(); });
    await sleep(300);
    const noDebt = await ctlState();
    check('a resume call with no debt left is a no-op', noDebt.calls === 1, JSON.stringify(noDebt));

    check('no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
    await page.close();
  } finally {
    await browser.close().catch(() => {});
    if (srv && srv.server) srv.server.close();
  }
  console.log(`\naudio-resume-reject-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
