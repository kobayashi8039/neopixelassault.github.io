// Neo Pixel Assault — AudioContext resume QA (Review R01).
//
// Phase 5 suspends the WebAudio context when the tab hides. The
// old ensureAudio() only resumed while `audioState.unlocked` was
// still false, so a once-unlocked context suspended in the
// background could never resume again (dead SFX / synth fallback
// until reload). This suite pins the fixed contract:
//
//   1. Unit drive (fake context swapped into audioState.ctx):
//      a rejected resume() does not latch `unlocked`, and the
//      next ensureAudio() retries and succeeds.
//   2. Unit drive: a resume that resolves after a suspend has
//      bumped resumeSeq (the race guard) must NOT mark the
//      context unlocked; a fresh attempt afterwards still works.
//   3. Integration (real AudioContext): with the context
//      suspended and `unlocked` already true (the exact reported
//      bug state), a real key gesture must call resume() again.
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/audio-resume-qa.js
'use strict';
const qa = require('../pwa/qa-lib.js');

const { sleep } = qa;
let passed = 0; let failed = 0;
const pageErrors = [];
function check(name, ok, extra) {
  if (ok) { passed += 1; console.log('  ok -', name); }
  else { failed += 1; console.log('  FAIL -', name, extra || ''); }
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const srv = await qa.startStaticServer(qa.REPO_ROOT);
  const browser = await qa.launchBrowser(puppeteer);
  qa.interceptSwCdn(browser);
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e)));
    await qa.emulatePhone(page);
    await qa.interceptPageCdn(page);
    await page.goto(`${srv.base}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof state === 'object' && typeof ensureAudio === 'function', { timeout: 30000 });
    await page.evaluate(() => { state.settings.soundEnabled = true; });

    // --- 1+2: unit drive with a fake context -------------------
    const unit = await page.evaluate(async () => {
      const realCtx = audioState.ctx;
      const out = {};
      const tick = () => new Promise((r) => setTimeout(r, 10));

      // Fake whose resume() rejects once, then succeeds.
      const fake = {
        state: 'suspended',
        resumeCalls: 0,
        resume() {
          this.resumeCalls += 1;
          if (this.resumeCalls === 1) return Promise.reject(new Error('NotAllowedError'));
          this.state = 'running';
          return Promise.resolve();
        },
      };
      audioState.ctx = fake;
      audioState.unlocked = false;
      ensureAudio();
      await tick();
      out.afterReject = { calls: fake.resumeCalls, unlocked: audioState.unlocked, state: fake.state };
      ensureAudio();
      await tick();
      out.afterRetry = { calls: fake.resumeCalls, unlocked: audioState.unlocked, state: fake.state };

      // Race: a resume in flight when a suspend lands must not
      // mark the context unlocked when it resolves late.
      const race = {
        state: 'suspended',
        resumeCalls: 0,
        _resolve: null,
        resume() {
          this.resumeCalls += 1;
          return new Promise((res) => { this._resolve = res; });
        },
      };
      audioState.ctx = race;
      audioState.unlocked = false;
      ensureAudio(); // attempt starts, promise pending
      audioState.resumeSeq += 1; // what the visibilitychange suspend does
      race.state = 'running'; // the in-flight resume lands late
      race._resolve();
      await tick();
      out.race = { unlocked: audioState.unlocked };
      // A fresh attempt after the race still unlocks (the context
      // has since been suspended again, so resume is needed).
      race.state = 'suspended';
      race.resume = function resume() { this.resumeCalls += 1; this.state = 'running'; return Promise.resolve(); };
      ensureAudio();
      await tick();
      out.raceRetry = { unlocked: audioState.unlocked, calls: race.resumeCalls };

      audioState.ctx = realCtx;
      return out;
    });
    check('rejected resume does not latch unlocked',
      unit.afterReject.calls === 1 && unit.afterReject.unlocked === false,
      JSON.stringify(unit.afterReject));
    check('next ensureAudio retries after rejection and unlocks',
      unit.afterRetry.calls === 2 && unit.afterRetry.unlocked === true && unit.afterRetry.state === 'running',
      JSON.stringify(unit.afterRetry));
    check('stale resume resolution after suspend does not unlock (race guard)',
      unit.race.unlocked === false, JSON.stringify(unit.race));
    check('fresh attempt after the race still unlocks',
      unit.raceRetry.unlocked === true && unit.raceRetry.calls === 2,
      JSON.stringify(unit.raceRetry));

    // --- 3: real context, the reported bug state ---------------
    const integ = await page.evaluate(async () => {
      const ctx = getAudioContext();
      window.__resumeCalls = 0;
      if (!ctx.__wrappedResume) {
        const orig = ctx.resume.bind(ctx);
        ctx.resume = () => { window.__resumeCalls += 1; return orig(); };
        ctx.__wrappedResume = true;
      }
      if (ctx.state === 'running') await ctx.suspend();
      audioState.unlocked = true; // the bug's precondition: unlocked long ago
      return { state: ctx.state };
    });
    check('real context driven to suspended for the integration case',
      integ.state === 'suspended', JSON.stringify(integ));
    await page.keyboard.press('a'); // window keydown listener -> ensureAudio()
    await sleep(400);
    const after = await page.evaluate(() => ({
      calls: window.__resumeCalls,
      state: audioState.ctx ? audioState.ctx.state : 'none',
    }));
    check('gesture after background suspend calls resume() again (bug: 0 calls)',
      after.calls >= 1, JSON.stringify(after));
    check('real context is running again after the gesture',
      after.state === 'running', JSON.stringify(after));

    // --- audio paths still intact ------------------------------
    const paths = await page.evaluate(async () => {
      const out = { errors: [] };
      try { playSfx('shot'); } catch (e) { out.errors.push(`shot: ${e.message}`); }
      try { playSfx('explosion'); } catch (e) { out.errors.push(`explosion: ${e.message}`); }
      try {
        audioState.bgmUnavailable = true;
        syncBgmPlayback();
        out.synthTimer = !!audioState.bgmTimer;
        if (audioState.bgmTimer) { clearInterval(audioState.bgmTimer); audioState.bgmTimer = null; }
        audioState.bgmUnavailable = false;
      } catch (e) { out.errors.push(`synth: ${e.message}`); }
      try { syncBgmPlayback(); out.fileBgmOk = true; } catch (e) { out.errors.push(`file bgm: ${e.message}`); }
      return out;
    });
    check('SFX paths (oscillator + noise) run without throwing', paths.errors.length === 0, JSON.stringify(paths.errors));
    check('synth BGM fallback starts its timer', paths.synthTimer === true, JSON.stringify(paths));
    check('file BGM sync runs without throwing', paths.fileBgmOk === true, JSON.stringify(paths));

    check('no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
    await page.close();
  } finally {
    await browser.close().catch(() => {});
    if (srv && srv.server) srv.server.close();
  }
  console.log(`\naudio-resume-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
