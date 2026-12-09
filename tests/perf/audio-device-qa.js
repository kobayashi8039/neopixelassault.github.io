// Neo Pixel Assault — real-device audio fixes QA (26.0.0).
//
// Two iPhone reports against the live build, both rooted in the
// HTMLAudio-based BGM path:
//
//   Bug 1: BGM kept playing after switching away from the PWA.
//     Nothing paused the media elements on backgrounding (25.0.4
//     had no audio visibility handling at all; the perf branch's
//     Phase 5 suspended only the WebAudio context). The fix parks
//     exactly the elements it started (entry.hiddenPaused) and
//     resumes only those on return.
//   Bug 2: the BGM volume slider moved/persisted but changed
//     nothing audible. The level was applied ONLY via
//     HTMLAudioElement.volume, which iOS Safari ignores (media
//     volume there is hardware-controlled). The fix routes each
//     element through WebAudio gains — per-track gain = fade
//     level, master gain = BASE x slider — which iOS honours.
//
// This suite pins, in headless Chromium (where el.volume works,
// so the assertions target the GAIN GRAPH, not the element):
//   (a) visibility hidden pauses the playing element and
//       suspends the context; visible resumes exactly the
//       previously playing track;
//   (b) slider at 50% mid-play -> master gain = BASE x 0.5 on the
//       playing track AND on the next track after a switch;
//       slider 0 -> gain 0 while the track keeps "playing" and
//       the mute flag stays untouched; reload -> the persisted
//       value is applied from the first play;
//   (c) a crossfade parked by the background pause does not
//       resurrect the fading track, and a BGM start attempted
//       while hidden is deferred, not started.
//
// Visibility is driven by overriding document.hidden /
// visibilityState in-page and dispatching visibilitychange —
// this Chromium build's protocol has no
// Emulation.setPageVisibilityOverride. Every production path
// under test keys off document.hidden (the visibilitychange
// handler, the playBgmEntry background guard, the synth
// fallback), so the override exercises the real code; the one
// difference from a true backgrounding is that rAF keeps
// running, which the mid-fade case accounts for by staging the
// fade levels directly. The site is staged so a second real
// track file (a copy of Untitled.mp3 as bgm-boss.mp3) exists
// for switches.
//
// Usage: NODE_PATH=~/qa-tools/node_modules node tests/perf/audio-device-qa.js
'use strict';
const fs = require('fs');
const path = require('path');
const qa = require('../pwa/qa-lib.js');

const { sleep } = qa;
let passed = 0; let failed = 0;
const pageErrors = [];
function check(name, ok, extra) {
  if (ok) { passed += 1; console.log('  ok -', name); }
  else { failed += 1; console.log('  FAIL -', name, extra || ''); }
}
const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;

async function waitFor(page, fn, timeout = 12000) {
  const start = Date.now();
  for (;;) {
    if (await page.evaluate(fn)) return true;
    if (Date.now() - start > timeout) return false;
    await sleep(150);
  }
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  // Stage the site and give the boss track a real file (a copy of
  // the shipped Untitled.mp3) so track switches can really play.
  const siteDir = qa.stageSite();
  fs.copyFileSync(path.join(qa.REPO_ROOT, 'Untitled.mp3'), path.join(siteDir, 'bgm-boss.mp3'));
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
    const setHidden = async (hidden) => {
      await page.evaluate((h) => {
        if (h) {
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
          Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        } else {
          delete document.hidden;
          delete document.visibilityState;
        }
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);
      await sleep(250);
    };
    await page.goto(`${srv.base}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof state === 'object' && typeof switchBgmTo === 'function', { timeout: 30000 });

    // --- boot state + start the stage track --------------------
    await page.evaluate(() => {
      state.settings.soundEnabled = true;
      state.settings.bgmVolume = 100;
      state.settings.seVolume = 100;
      ensureAudio();
      switchBgmTo('stage');
    });
    const started = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e && e.playing && !e.el.paused && e.level === 1;
    });
    check('stage BGM starts and fades to full level', started);
    const boot = await page.evaluate(() => {
      const e = audioState.bgmPool.stage;
      return {
        routed: !!e.gain && !!e.source,
        elVolume: e.el.volume,
        trackGain: e.gain ? e.gain.gain.value : null,
        master: audioState.bgmGain ? audioState.bgmGain.gain.value : null,
        ctxState: audioState.ctx ? audioState.ctx.state : 'none',
      };
    });
    check('BGM element is routed through WebAudio (iOS volume fix)', boot.routed, JSON.stringify(boot));
    check('routed element volume is pinned to 1 (gains govern)', boot.elVolume === 1, JSON.stringify(boot));
    check('master gain = BASE 0.35 at slider 100%', near(boot.master, 0.35), JSON.stringify(boot));
    check('track gain = fade level 1 at full fade-in', near(boot.trackGain, 1), JSON.stringify(boot));

    // --- (b) slider mid-play ------------------------------------
    await page.evaluate(() => {
      const input = document.getElementById('bgmVolume');
      input.value = '50';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const mid = await page.evaluate(() => ({
      setting: state.settings.bgmVolume,
      master: audioState.bgmGain.gain.value,
      trackGain: audioState.bgmPool.stage.gain.gain.value,
      level: audioState.bgmPool.stage.level,
    }));
    check('slider drag updates the setting live', mid.setting === 50, JSON.stringify(mid));
    check('master gain follows the slider immediately (0.35 x 0.5)',
      near(mid.master, 0.175), JSON.stringify(mid));
    check('effective BGM level = fade x user volume (1 x 0.175)',
      near(mid.master * mid.trackGain, 0.175), JSON.stringify(mid));

    // SE slider scales the SE master gain the same way.
    await page.evaluate(() => {
      playSfx('shot');
      const input = document.getElementById('seVolume');
      input.value = '50';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const se = await page.evaluate(() => ({
      setting: state.settings.seVolume,
      seGain: audioState.seGain ? audioState.seGain.gain.value : null,
    }));
    check('SE slider scales the SE master gain (0.5)', se.setting === 50 && near(se.seGain, 0.5), JSON.stringify(se));

    // --- (b) slider applies to the NEXT track after a switch ----
    await page.evaluate(() => { switchBgmTo('boss'); });
    const switched = await waitFor(page, () => {
      const e = audioState.bgmPool.boss;
      return e && e.playing && !e.el.paused && e.level === 1;
    });
    check('boss track takes over on switch', switched);
    const boss = await page.evaluate(() => {
      const e = audioState.bgmPool.boss;
      return {
        routed: !!e.gain,
        master: audioState.bgmGain.gain.value,
        effective: e.gain ? e.gain.gain.value * audioState.bgmGain.gain.value : null,
      };
    });
    check('next track is routed too and inherits the slider (effective 0.175)',
      boss.routed && near(boss.master, 0.175) && near(boss.effective, 0.175), JSON.stringify(boss));

    // --- (b) slider 0: silent, but not the mute flag ------------
    await page.evaluate(() => {
      const input = document.getElementById('bgmVolume');
      input.value = '0';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const zero = await page.evaluate(() => ({
      master: audioState.bgmGain.gain.value,
      soundEnabled: state.settings.soundEnabled,
      playing: audioState.bgmPool.boss.playing,
      paused: audioState.bgmPool.boss.el.paused,
      persisted: (JSON.parse(localStorage.getItem('neo-pixel-assault-profile-v1') || '{}').audio || {}).bgm,
    }));
    check('slider 0 -> master gain 0 (silence)', zero.master === 0, JSON.stringify(zero));
    check('slider 0 is NOT the mute flag (sound stays enabled, track keeps playing)',
      zero.soundEnabled === true && zero.playing === true && zero.paused === false, JSON.stringify(zero));
    check('slider value persisted to the profile on change', zero.persisted === 0, JSON.stringify(zero));

    // Restore 50% and persist, then reload: applied from first play.
    await page.evaluate(() => {
      const input = document.getElementById('bgmVolume');
      input.value = '50';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.reload({ waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof state === 'object' && typeof switchBgmTo === 'function', { timeout: 30000 });
    const bootSetting = await page.evaluate(() => state.settings.bgmVolume);
    check('persisted slider value is restored at boot (50)', bootSetting === 50, String(bootSetting));
    await page.evaluate(() => { ensureAudio(); switchBgmTo('stage'); });
    const replayed = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e && e.playing && !e.el.paused && e.level === 1;
    });
    check('BGM plays again after reload', replayed);
    const afterReload = await page.evaluate(() => ({
      master: audioState.bgmGain ? audioState.bgmGain.gain.value : null,
    }));
    check('persisted volume applied from the first play after reload (0.175)',
      near(afterReload.master, 0.175), JSON.stringify(afterReload));

    // --- (a) background pause / resume ---------------------------
    await setHidden(true);
    const hiddenState = await page.evaluate(() => {
      const e = audioState.bgmPool.stage;
      return {
        paused: e.el.paused,
        hiddenPaused: e.hiddenPaused,
        playing: e.playing,
        ctxState: audioState.ctx ? audioState.ctx.state : 'none',
      };
    });
    check('going to background pauses the BGM element', hiddenState.paused === true, JSON.stringify(hiddenState));
    check('the pause is remembered as ours (hiddenPaused, still logically playing)',
      hiddenState.hiddenPaused === true && hiddenState.playing === true, JSON.stringify(hiddenState));
    check('WebAudio context is suspended in background (Phase 5 behaviour kept)',
      hiddenState.ctxState === 'suspended', JSON.stringify(hiddenState));

    // (c) a BGM start attempted while hidden must not start.
    await page.evaluate(() => { switchBgmTo('boss'); });
    await sleep(400);
    const deferred = await page.evaluate(() => {
      const e = audioState.bgmPool.boss;
      return { paused: e.el.paused, playDeferred: e.playDeferred, hiddenPaused: e.hiddenPaused };
    });
    check('track switch while hidden is deferred, not started',
      deferred.paused === true && deferred.playDeferred === true && deferred.hiddenPaused === true,
      JSON.stringify(deferred));

    await setHidden(false);
    const resumed = await waitFor(page, () => {
      const e = audioState.bgmPool.boss;
      return e && e.playing && !e.el.paused;
    });
    check('returning to foreground resumes playback (the deferred/current track)', resumed);
    const afterShow = await page.evaluate(() => {
      const bossE = audioState.bgmPool.boss;
      const stageE = audioState.bgmPool.stage;
      return {
        bossHiddenPaused: bossE.hiddenPaused,
        ctxState: audioState.ctx ? audioState.ctx.state : 'none',
        stagePaused: stageE.el.paused,
      };
    });
    check('resume clears the parked flags', afterShow.bossHiddenPaused === false, JSON.stringify(afterShow));
    check('WebAudio context is running again after return', afterShow.ctxState === 'running', JSON.stringify(afterShow));

    // (c) crossfade parked mid-fade: the fading-out track must end
    // paused by the fade driver, not resurrected for good. The
    // fade levels are staged directly (boss half-faded-out, stage
    // half-faded-in, both playing) so the case is deterministic
    // even though rAF keeps running under the visibility override.
    await waitFor(page, () => audioState.bgmPool.boss.level === 1);
    await page.evaluate(() => {
      switchBgmTo('stage');
      const b = audioState.bgmPool.boss;
      const s = audioState.bgmPool.stage;
      b.level = 0.5; b.target = 0;
      s.level = 0.5; s.target = 1;
    });
    await setHidden(true);
    const parked = await page.evaluate(() => ({
      bossPaused: audioState.bgmPool.boss.el.paused,
      bossParked: audioState.bgmPool.boss.hiddenPaused,
      stagePaused: audioState.bgmPool.stage.el.paused,
      stageParked: audioState.bgmPool.stage.hiddenPaused,
    }));
    check('mid-crossfade backgrounding parks BOTH elements',
      parked.bossPaused && parked.bossParked && parked.stagePaused && parked.stageParked,
      JSON.stringify(parked));
    await setHidden(false);
    const fadeDone = await waitFor(page, () => {
      const b = audioState.bgmPool.boss;
      const s = audioState.bgmPool.stage;
      return b.level === 0 && b.playing === false && b.el.paused === true
        && s.playing === true && s.el.paused === false && s.level === 1;
    }, 15000);
    check('after return, the fade completes: old track parked for good, new track plays',
      fadeDone);

    // pagehide is a second parking path (belt-and-braces).
    await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); });
    const ph = await page.evaluate(() => ({
      paused: audioState.bgmPool.stage.el.paused,
      hiddenPaused: audioState.bgmPool.stage.hiddenPaused,
    }));
    check('pagehide parks the BGM element too', ph.paused === true && ph.hiddenPaused === true, JSON.stringify(ph));
    await page.evaluate(() => { resumeBgmAfterBackground(); });
    const phBack = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e.playing && !e.el.paused && !e.hiddenPaused;
    });
    check('parked-by-pagehide track resumes via the resume path', phBack);

    // Muting while parked wins over the resume.
    await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); });
    await page.evaluate(() => {
      state.settings.soundEnabled = false;
      syncBgmPlayback(); // routes to stopBgm()
    });
    const muted = await page.evaluate(() => {
      const e = audioState.bgmPool.stage;
      return { hiddenPaused: e.hiddenPaused, playing: e.playing, paused: e.el.paused };
    });
    check('stopBgm while parked clears the resume obligation (mute wins)',
      muted.hiddenPaused === false && muted.playing === false && muted.paused === true,
      JSON.stringify(muted));
    await page.evaluate(() => {
      state.settings.soundEnabled = true;
      // Phase 2.5 premise fix (test-side): this case exercises a
      // mid-run unmute, but the suite never started a run, so
      // desiredBgmKey() — which keys off state.started — named
      // the title track and the stage entry this case watches
      // never restarted. (The suite used to pass only because
      // an unstaged bgm-title.mp3 fell back to the stage file.)
      // Establish the started state the case intends: with
      // stage 1 loaded, the desired track is 'stage'.
      state.started = true;
      ensureAudio();
      syncBgmPlayback();
    });
    const unmuted = await waitFor(page, () => {
      const e = audioState.bgmPool.stage;
      return e && e.playing && !e.el.paused;
    });
    check('unmuting restarts BGM through the normal sync', unmuted);

    check('no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
    await page.close();
  } finally {
    await browser.close().catch(() => {});
    if (srv && srv.server) srv.server.close();
  }
  console.log(`\naudio-device-qa: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
