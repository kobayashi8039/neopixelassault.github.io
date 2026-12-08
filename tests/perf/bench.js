// Neo Pixel Assault — reproducible performance benchmark suite
// (Phase 1). Drives the real game in headless Chromium (iPhone
// 390x844 emulation, local static server, byte-identical Three.js
// CDN mirror via tests/pwa/qa-lib.js) and measures nine scenarios
// with the external rAF sampler from perf-lib.js.
//
// Game states are reached ONLY through the game's own shipped
// mechanisms: the debug unlock + stage jump (startDebugStage),
// debug invincibility, auto-fire setting, and the boss-rush mode
// behind a campaign-cleared save. Two scenarios (part destruction,
// boss burst) additionally lower a part/boss HP pool from the
// harness so the destruction EVENT itself is reproducible inside
// a fixed window; that is measurement setup, disclosed in the
// output — no game code or balance is changed.
//
// Usage:
//   NODE_PATH=~/qa-tools/node_modules node tests/perf/bench.js \
//     [--only S1,S2,...] [--probe on|off] [--soak-sec 120] \
//     [--quality auto|ultra|high|standard|light] \
//     [--out tests/perf/results/<name>.json]
// --quality (Phase 3) seeds the profile's quality mode before the
// page loads, so every scenario (title included) runs under it;
// each result records the effective quality + AUTO switch log.
//
// --probe on/off toggles game.js's perfProbe (Phase 1
// instrumentation) when present; on the unmodified baseline build
// it does not exist and section timings come back null (取得不可).
'use strict';
const fs = require('fs');
const path = require('path');
const qa = require('../pwa/qa-lib.js');
const perf = require('./perf-lib.js');

const { sleep } = qa;
const args = process.argv.slice(2);
function argVal(name, dflt) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : dflt;
}
const ONLY = (argVal('--only', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const PROBE = argVal('--probe', 'auto'); // on | off | auto (leave as-is)
const QUALITY = argVal('--quality', ''); // '' = leave the profile alone (new-profile default: auto)
const SOAK_SEC = Number(argVal('--soak-sec', '120'));
const OUT = argVal('--out', null);
const want = (id) => !ONLY.length || ONLY.includes(id);

const SAVE_KEY = 'neo-pixel-assault-save-v2';
const CLEARED_SAVE = JSON.stringify({
  stage: 7, score: 555, lives: 2, bombs: 3, wave: 2, difficulty: 'normal',
  upgrades: { rapid: 2, power: 1 }, campaignCleared: true, endless: false, timestamp: Date.now(),
});

let base = null;
let browser = null;
const pageErrors = [];

async function newPage() {
  const page = await browser.newPage();
  page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e)));
  await qa.emulatePhone(page);
  await qa.interceptPageCdn(page);
  await page.evaluateOnNewDocument(perf.SAMPLER_SRC + perf.UNLOCK_SRC);
  if (QUALITY) {
    // Seed the quality mode into the stored profile before any
    // page script runs (loadProfile migrates/normalizes it).
    await page.evaluateOnNewDocument((q) => {
      try {
        const key = 'neo-pixel-assault-profile-v1';
        const cur = JSON.parse(localStorage.getItem(key) || '{}');
        cur.quality = q;
        localStorage.setItem(key, JSON.stringify(cur));
      } catch (e) {}
    }, QUALITY);
  }
  return page;
}

async function waitReady(page) {
  await page.waitForFunction(
    () => typeof state === 'object' && typeof startDebugStage === 'function' && typeof debugTools === 'object',
    { timeout: 30000 },
  );
  const unlocked = await page.evaluate(() => debugTools.unlocked);
  if (!unlocked) {
    await page.evaluate(() => { try { localStorage.setItem('neo-pixel-assault-debug-unlock-v1', '1'); } catch (e) {} });
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof state === 'object' && debugTools.unlocked, { timeout: 30000 });
  }
}

async function openingGone(page) {
  return page.evaluate(() => {
    const o = document.getElementById('opening');
    if (!o) return true;
    const cs = getComputedStyle(o);
    return o.classList.contains('hidden') || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0';
  }).catch(() => true);
}

async function skipOpening(page) {
  for (let i = 0; i < 24; i += 1) {
    if (await openingGone(page)) return true;
    await page.keyboard.press('Space').catch(() => {});
    await sleep(500);
  }
  return openingGone(page);
}

async function toTitle(page) {
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await waitReady(page);
  await skipOpening(page);
}

async function setPlay(page) {
  await page.evaluate(() => {
    debugTools.invincible = true;
    state.settings.autoFire = true;
    state.settings.soundEnabled = false;
  });
}

async function setProbe(page) {
  if (PROBE === 'auto') return;
  await page.evaluate((on) => {
    if (typeof perfProbe === 'object' && perfProbe) perfProbe.setEnabled(on);
  }, PROBE === 'on');
}

async function startSample(page) {
  await page.evaluate(() => {
    window.__neoPerfSampler.start();
    if (typeof perfProbe === 'object' && perfProbe) perfProbe.reset();
  });
}

async function stopSample(page) {
  return page.evaluate(() => {
    window.__neoPerfSampler.stop();
    return {
      frames: window.__neoPerfSampler.frames,
      probe: (typeof perfProbe === 'object' && perfProbe) ? perfProbe.frames.slice() : null,
      quality: (typeof qualityDebug === 'function') ? qualityDebug() : null,
    };
  });
}

async function sampleSeconds(page, sec) {
  await startSample(page);
  await sleep(sec * 1000);
  return stopSample(page);
}

function pack(id, label, setup, raw, extra = {}) {
  return {
    id, label, setup,
    summary: perf.summarize(raw.frames),
    sections: perf.summarizeSections(raw.probe),
    quality: raw.quality || null,
    ...extra,
  };
}

async function startStage(page, n) {
  await page.evaluate((stage) => {
    const inp = document.getElementById('dbgStageInput');
    if (inp) inp.value = String(stage);
    startDebugStage();
    cancelScene();
  }, n);
  await sleep(1500);
}

async function startRush(page) {
  const seeded = await page.evaluate((key, val) => {
    const btn = document.getElementById('bossRushButton');
    if (btn && btn.hidden) { localStorage.setItem(key, val); return true; }
    return false;
  }, SAVE_KEY, CLEARED_SAVE);
  if (seeded) {
    await page.reload({ waitUntil: 'load' });
    await waitReady(page);
    await skipOpening(page);
  }
  await page.evaluate(() => document.getElementById('bossRushButton').click());
  await sleep(1200);
  await page.evaluate(() => { cancelScene(); if (state.boss) state.boss.entering = 0; });
  await page.waitForFunction(() => !!state.boss, { timeout: 20000 });
}

async function forceKillBoss(page) {
  await page.evaluate(() => {
    state.player.invincible = 100000;
    if (state.boss) {
      for (const p of state.boss.parts || []) { p.hp = 0; p.alive = false; }
      state.boss.hp = 0;
      resolveCollisions();
    }
  });
  await sleep(2800);
  await page.evaluate(() => {
    const card = document.querySelector('#upgradeCards .upgrade-card');
    if (card) card.click();
  });
  await sleep(2200);
  await page.evaluate(() => { cancelScene(); if (state.boss) state.boss.entering = 0; });
}

async function waitBossActive(page) {
  await page.waitForFunction(() => !!state.boss && !state.boss.entering, { timeout: 15000 }).catch(() => {});
}

async function waitDense(page, timeoutMs) {
  const t0 = Date.now();
  let snap = { en: 0, eb: 0 };
  while (Date.now() - t0 < timeoutMs) {
    snap = await page.evaluate(() => ({ en: state.enemies.length, eb: state.enemyBullets.length }));
    if (snap.en >= 15 && snap.eb >= 20) return { reached: true, ...snap };
    await sleep(500);
  }
  return { reached: false, ...snap };
}

const results = [];
async function run(id, fn) {
  if (!want(id)) return;
  console.log(`\n=== ${id} ===`);
  try {
    const r = await fn();
    results.push(r);
    console.log(JSON.stringify(r.summary));
  } catch (err) {
    console.log('SCENARIO FAILED:', err && err.message);
    results.push({ id, label: id, setup: '', error: String(err && err.message || err), summary: null, sections: null });
  }
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const srv = await qa.startStaticServer(qa.REPO_ROOT);
  base = srv.base;
  browser = await qa.launchBrowser(puppeteer);
  qa.interceptSwCdn(browser);
  console.log('serving', qa.REPO_ROOT, 'at', base);

  // ---- S9 opening + S1 title share one fresh page ----------------
  {
    const page = await newPage();
    if (want('S9')) {
      await run('S9', async () => {
        // Turn the sampler on at DOMContentLoaded — the closest
        // observable point to the opening's first frame.
        await page.evaluateOnNewDocument(() => {
          window.addEventListener('DOMContentLoaded', () => { window.__neoPerfSampler.on = true; });
        });
        await page.goto(`${base}/index.html`, { waitUntil: 'load' });
        const t0 = Date.now();
        let finished = false;
        while (Date.now() - t0 < 30000) {
          if (await openingGone(page)) { finished = true; break; }
          await sleep(500);
        }
        const raw = await stopSample(page);
        return pack('S9', 'オープニング再生', 'ページ読み込み直後の自動再生を最初から計測', raw,
          { extra: { opening_finished_within_window: finished, window_cap_s: 30 } });
      });
    }
    if (want('S1')) {
      await run('S1', async () => {
        if (!(await openingGone(page))) await skipOpening(page);
        await sleep(1000);
        const raw = await sampleSeconds(page, 10);
        return pack('S1', 'タイトル画面', 'オープニングをスキップしタイトルで静止', raw);
      });
    }
    await page.close();
  }

  // ---- Stage scenarios -------------------------------------------
  {
    const page = await newPage();
    if (want('S2')) {
      await run('S2', async () => {
        await toTitle(page);
        await startStage(page, 1);
        await setPlay(page);
        await setProbe(page);
        const raw = await sampleSeconds(page, 12);
        return pack('S2', '通常ステージ', 'デバッグステージジャンプで STAGE 1 を開始（無敵・自動射撃）', raw);
      });
    }
    if (want('S3')) {
      await run('S3', async () => {
        await toTitle(page);
        await startStage(page, 9);
        await setPlay(page);
        await setProbe(page);
        const dense = await waitDense(page, 45000);
        const raw = await sampleSeconds(page, 12);
        return pack('S3', '高密度（敵・弾幕）', 'STAGE 9 で敵15体以上・敵弾20発以上の状態に到達してから計測', raw,
          { extra: { dense_threshold_reached: dense.reached, counts_at_start: dense } });
      });
    }
    if (want('S8')) {
      await run('S8', async () => {
        await toTitle(page);
        await startStage(page, 9);
        await setPlay(page);
        await setProbe(page);
        const dense = await waitDense(page, 45000);
        const memStart = await page.evaluate(() => (performance.memory ? performance.memory.usedJSHeapSize : null));
        const raw = await sampleSeconds(page, SOAK_SEC);
        const memEnd = await page.evaluate(() => (performance.memory ? performance.memory.usedJSHeapSize : null));
        const frames = raw.frames;
        const t0 = frames.length ? frames[0].t : 0;
        const first = perf.summarize(frames.filter((f) => f.t - t0 <= 10000));
        const last = perf.summarize(frames.filter((f) => f.t - t0 >= (SOAK_SEC - 10) * 1000));
        return pack('S8', `長時間プレイ（短縮プロキシ ${SOAK_SEC} 秒）`, 'STAGE 9 の高密度状態を継続。実時間の短縮プロキシであり、実機の長時間劣化そのものではない', raw,
          {
            extra: {
              dense_threshold_reached: dense.reached,
              heap_start_bytes: memStart, heap_end_bytes: memEnd,
              heap_delta_bytes: (memStart != null && memEnd != null) ? memEnd - memStart : null,
              first_10s: first, last_10s: last,
            },
          });
      });
    }
    await page.close();
  }

  // ---- Boss-rush scenarios ----------------------------------------
  {
    const page = await newPage();
    if (want('S4')) {
      await run('S4', async () => {
        await toTitle(page);
        await startRush(page);
        await setPlay(page);
        await waitBossActive(page);
        await setProbe(page);
        const raw = await sampleSeconds(page, 12);
        return pack('S4', 'ボス戦', 'ボスラッシュ 1 戦目ガーディアン戦（無敵・自動射撃）', raw);
      });
    }
    if (want('S5')) {
      await run('S5', async () => {
        await toTitle(page);
        await startRush(page);
        await setPlay(page);
        for (let i = 0; i < 4; i += 1) {
          const form = await page.evaluate(() => state.boss && state.boss.form);
          if (form === 'meteoros') break;
          await forceKillBoss(page);
        }
        await page.waitForFunction(() => state.boss && state.boss.form === 'meteoros', { timeout: 20000 });
        let laserSeen = false;
        const t0 = Date.now();
        while (Date.now() - t0 < 40000) {
          laserSeen = await page.evaluate(() => !!state.boss && state.boss.laserState === 'fire');
          if (laserSeen) break;
          await sleep(250);
        }
        await setProbe(page);
        const raw = await sampleSeconds(page, 12);
        return pack('S5', '極太レーザー発射', 'ボスラッシュを METEOROS まで進め、laserState=fire を確認してから 12 秒計測（発射の時間占有率は summary.laser_fire_share）', raw,
          { extra: { laser_fire_seen_before_window: laserSeen } });
      });
    }
    if (want('S6')) {
      await run('S6', async () => {
        await toTitle(page);
        await startRush(page);
        await setPlay(page);
        await waitBossActive(page);
        // The guardian's arms swing on a fast articulated
        // animation and their bullet box is only ~34px wide, so a
        // Node-side aim loop cannot track them (verified
        // empirically: bursts of hits, then none). The tracker
        // therefore runs in-page at rAF cadence, following the
        // arm's own bullet box; the arm's HP is lowered to 8 so
        // the destruction event lands inside the window. Both are
        // measurement setup, disclosed here and in baseline.md.
        await page.evaluate(() => {
          if (state.boss && state.boss.parts && state.boss.parts[0]) state.boss.parts[0].hp = 8;
          window.__s6 = { brokeAbsT: null };
          (function track() {
            const b = state.boss;
            if (!b || !b.parts || !b.parts[0]) return;
            const part = b.parts[0];
            if (part.alive) {
              const bb = bossPartBulletBox(b, part);
              state.player.x = Math.max(24, Math.min(canvas.width - 24, bb.x));
              state.player.y = Math.min(canvas.height - 60, bb.y + bb.h / 2 + 90);
              requestAnimationFrame(track);
            } else if (window.__s6.brokeAbsT === null) {
              window.__s6.brokeAbsT = performance.now();
            }
          })();
        });
        await setProbe(page);
        await startSample(page);
        const t0 = Date.now();
        let brokeAbsT = null;
        while (Date.now() - t0 < 30000) {
          brokeAbsT = await page.evaluate(() => window.__s6 && window.__s6.brokeAbsT);
          if (brokeAbsT !== null) { await sleep(3000); break; }
          await sleep(250);
        }
        const raw = await stopSample(page);
        const frames = raw.frames;
        const breakAtMs = (brokeAbsT !== null && frames.length) ? Math.round(brokeAbsT - frames[0].t) : null;
        let around = null;
        if (breakAtMs !== null && frames.length) {
          const bt = frames[0].t + breakAtMs;
          around = perf.summarize(frames.filter((f) => Math.abs(f.t - bt) <= 1000));
        }
        return pack('S6', '部位分割破壊', 'ガーディアンの左腕 HP を計測用に 8 へ下げ、自機をページ内 rAF トラッキングで腕の判定ボックスへ追随させ実射撃で破壊', raw,
          { extra: { part_break_after_ms: breakAtMs, window_around_break_2s: around } });
      });
    }
    if (want('S7')) {
      await run('S7', async () => {
        await toTitle(page);
        await startRush(page);
        await setPlay(page);
        await waitBossActive(page);
        await page.evaluate(() => {
          if (!state.boss) return;
          for (const p of state.boss.parts || []) { p.hp = 0; p.alive = false; }
          state.boss.hp = 3;
        });
        await setProbe(page);
        await startSample(page);
        const t0 = Date.now();
        let deathAtMs = null;
        while (Date.now() - t0 < 20000) {
          const gone = await page.evaluate(() => !state.boss);
          if (gone) { deathAtMs = Date.now() - t0; await sleep(4000); break; }
          await sleep(200);
        }
        const raw = await stopSample(page);
        return pack('S7', '大規模撃破エフェクト', '部位を無効化し本体 HP を計測用に 3 へ下げ、実射撃で撃破。撃破後 4 秒まで計測', raw,
          { extra: { boss_death_after_ms: deathAtMs } });
      });
    }
    await page.close();
  }

  const version = await browser.version().catch(() => 'unknown');
  await browser.close();
  srv.server.close();

  const meta = {
    generated_at: new Date().toISOString(),
    browser: version,
    viewport: '390x844 (iPhone emulation, deviceScaleFactor 2)',
    probe_mode: PROBE,
    quality_mode: QUALITY || '(profile default)',
    sound: 'disabled during measurement (headless audio is not representative)',
    page_errors: pageErrors,
    caveat: 'Headless Chromium on a software-rendering VM: absolute FPS values are NOT representative of a real phone. Use for relative comparison only.',
  };
  const outJson = OUT || path.join(__dirname, 'results', `bench-${new Date().toISOString().slice(0, 10)}.json`);
  fs.mkdirSync(path.dirname(outJson), { recursive: true });
  fs.writeFileSync(outJson, JSON.stringify({ meta, scenarios: results }, null, 2));
  fs.writeFileSync(outJson.replace(/\.json$/, '.csv'), perf.toCsv(results));
  console.log('\nwrote', outJson);
  const failed = results.filter((r) => r.error || !r.summary || r.summary.error);
  console.log(`scenarios: ${results.length}, failed: ${failed.length}`);
  process.exit(failed.length ? 2 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
