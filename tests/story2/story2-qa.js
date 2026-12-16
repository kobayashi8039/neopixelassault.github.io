// Story 2「反響宙域」browser QA: unlock gating (no save /
// uncleared / old save), profile migration + import validation,
// intro-period save protection, chapter start, existing-record
// non-contamination (campaign save + profile.stats / achievements
// / daily missions) across shared combat bookkeeping, chapter
// rosters without noise-v4 additions, new enemy/boss registration,
// echo part-shield rule, chapter advance, natural ending-scene
// transition to results, and natural return to title + existing
// campaign start. Shared setup lives in ../pwa/qa-lib.js.
'use strict';
const lib = require('../pwa/qa-lib');
const { check, summary } = lib.makeChecker();
const sleep = lib.sleep;

(async () => {
  const puppeteer = lib.loadPuppeteer();
  const siteDir = lib.stageSite();
  const { server, base } = await lib.startStaticServer(siteDir);
  const browser = await lib.launchBrowser(puppeteer);
  lib.interceptSwCdn(browser);
  const page = await browser.newPage();
  await lib.emulatePhone(page);
  await lib.interceptPageCdn(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));

  // Snapshot of everything story 2 must never touch: the whole
  // campaign save string plus the existing profile records
  // (profile.story2 is the mode's own record and excluded).
  await page.evaluateOnNewDocument(() => {
    window.__existingSnapshot = () => JSON.stringify({
      save: localStorage.getItem('neo-pixel-assault-save-v2'),
      stats: profile.stats,
      achievements: profile.achievements,
      daily: profile.daily,
      bossRush: profile.bossRush,
    });
  });

  async function seedAndReload(save, profileData) {
    await page.evaluate(({ saveData, profData }) => {
      if (saveData === null) localStorage.removeItem('neo-pixel-assault-save-v2');
      else localStorage.setItem('neo-pixel-assault-save-v2', JSON.stringify(saveData));
      if (profData === null) localStorage.removeItem('neo-pixel-assault-profile-v1');
      else {
        if (profData.daily === '__GENERATE__') {
          profData.daily = { date: localDateKey(), missions: generateDailyMissions(localDateKey()), allDone: false };
        }
        localStorage.setItem('neo-pixel-assault-profile-v1', JSON.stringify(profData));
      }
    }, { saveData: save, profData: profileData });
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(1500);
  }

  await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(1000);

  // R45: no save at all — entry hidden and the start function
  // itself refuses.
  await seedAndReload(null, null);
  const noSave = await page.evaluate(() => {
    const hidden = document.getElementById('story2Button').hidden;
    startStory2();
    return { hidden, story2: state.story2, started: state.started };
  });
  check('story2 entry hidden with no save', noSave.hidden);
  check('startStory2 refused with no save', noSave.story2 === null && !noSave.started);

  // R45: uncleared old save (no campaignCleared, no story2 field).
  await seedAndReload(
    { stage: 5, score: 111, lives: 3, upgrades: {}, timestamp: 1 },
    { stats: { totalKills: 10 }, achievements: {}, paint: 'standard', ship: 'falcon' },
  );
  const uncleared = await page.evaluate(() => {
    const hidden = document.getElementById('story2Button').hidden;
    startStory2();
    return { hidden, story2: state.story2, started: state.started, profileStory2: profile.story2 };
  });
  check('story2 entry hidden before campaign clear', uncleared.hidden);
  check('startStory2 refused before campaign clear', uncleared.story2 === null && !uncleared.started);
  check('old profile migrates story2 record', uncleared.profileStory2
    && uncleared.profileStory2.clears === 0 && uncleared.profileStory2.bestChapter === 0);

  // Cleared old save + profile with stats just below achievement
  // thresholds, a live daily set, and an out-of-range bestChapter
  // (R44 clamp). Any leaked bookkeeping would unlock achievements
  // or move a counter, and the snapshot comparison would catch it.
  await seedAndReload(
    { stage: 13, score: 123456, lives: 3, upgrades: {}, campaignCleared: true, timestamp: 1 },
    {
      stats: {
        totalKills: 499, totalGrazes: 49, goldKills: 4, bossKills: 9, motherKills: 0,
        sectorsPurified: 11, miraSaves: 0, maxCombo: 8, noDamageStageClears: 2,
        bestScore: 299999, stagesCleared: 11, campaignClears: 1, maxGrazeChain: 7,
        corePickups: 4, bombsUsed: 29, noBombStageClears: 0, noDeathStageClears: 4,
        maxStageReached: 12,
      },
      achievements: {}, paint: 'standard', ship: 'falcon', daily: '__GENERATE__',
      story2: { clears: 0, bestScore: 0, bestChapter: 99 },
    },
  );

  const boot = await page.evaluate(() => ({
    version: BUILD_VERSION,
    story2ButtonVisible: !document.getElementById('story2Button').hidden,
    chapters: STORY2_CHAPTERS.length,
    chapterForms: STORY2_CHAPTERS.map((c) => c.bossForm).join(','),
    echoForm: !!BOSS_FORMS.echo,
    newEnemies: ['echoShard', 'archivist', 'veil'].every((t) => ENEMY_DEFS[t] && CUSTOM_UPDATERS[t]),
    profileStory2: profile.story2,
    campaignPoolStage1: wavePool(1).map((e) => e.type).join(','),
    campaignPoolStage13: wavePool(13).map((e) => e.type),
    campaignBossStage12: bossFormForStage(12),
    importValid: validateImportedProfile({ story2: { clears: 2, bestScore: 123, bestChapter: 6 } }),
    importBadChapter: validateImportedProfile({ story2: { clears: 0, bestScore: 0, bestChapter: 7 } }),
    importBadTypes: validateImportedProfile({ story2: { clears: -1, bestScore: 'x', bestChapter: 1.5 } }),
    importBadShape: validateImportedProfile({ story2: 42 }),
  }));
  check('build version is 27.0.0', boot.version === '27.0.0', boot.version);
  check('story2 entry visible after campaign clear', boot.story2ButtonVisible);
  check('six chapters authored', boot.chapters === 6);
  check('chapter boss forms', boot.chapterForms === 'guardian,cruiser,avatar,mother,meteoros,echo', boot.chapterForms);
  check('echo boss form registered', boot.echoForm);
  check('new enemy types registered', boot.newEnemies);
  check('bestChapter clamped to 0..6 on load', boot.profileStory2 && boot.profileStory2.bestChapter === 6);
  check('campaign wave pool unchanged outside mode', boot.campaignPoolStage1 === 'scout,zig,tank', boot.campaignPoolStage1);
  check('noise-v4 additions present in campaign pool', ['prism', 'wraith', 'serpent', 'crawler', 'maw']
    .every((t) => boot.campaignPoolStage13.includes(t)), boot.campaignPoolStage13.join(','));
  check('campaign boss mapping unchanged', boot.campaignBossStage12 === 'noiseCore');
  check('PWA import accepts valid story2 record', boot.importValid === true);
  check('PWA import rejects out-of-range bestChapter', boot.importBadChapter === false);
  check('PWA import rejects invalid story2 fields', boot.importBadTypes === false && boot.importBadShape === false);

  // Reset the mode's own record (the clamp proof is done) and take
  // the non-contamination snapshot for the whole run.
  const snapshot = await page.evaluate(() => {
    profile.story2.bestChapter = 0;
    saveProfile();
    return window.__existingSnapshot();
  });

  // R43: during the intro the mode state already exists, so save
  // and record writes are guarded; leaving mid-intro is safe too.
  await page.evaluate(() => { state.settings.soundEnabled = false; document.getElementById('story2Button').click(); });
  await sleep(400);
  const intro = await page.evaluate((snap) => {
    const during = {
      chapter: state.story2 && state.story2.chapter,
      starting: !!(state.story2 && state.story2.starting),
      cutscene: state.cutscene,
    };
    saveProgress();
    noteStageReached();
    checkAchievements();
    addMissionProgress('kills', 999);
    during.unchanged = window.__existingSnapshot() === snap;
    backToTitle();
    return {
      ...during,
      afterBackUnchanged: window.__existingSnapshot() === snap,
      story2AfterBack: state.story2,
      menuVisible: !document.getElementById('menuPanel').classList.contains('hidden'),
    };
  }, snapshot);
  check('story2 state active during intro', intro.chapter === 1 && intro.starting && intro.cutscene);
  check('save and records guarded during intro', intro.unchanged);
  check('back to title during intro is safe', intro.afterBackUnchanged && intro.story2AfterBack === null && intro.menuVisible);

  // Start for real, skip intro + briefing scenes (scene skip is
  // the player's own path; endScene fires the chained onDone).
  await page.evaluate(() => { state.settings.soundEnabled = false; document.getElementById('story2Button').click(); });
  await sleep(400);
  await page.evaluate(() => { endScene(); });
  await sleep(400);
  const started = await page.evaluate(() => {
    const pool = wavePool(state.stage).map((e) => e.type);
    const r = {
      chapter: state.story2.chapter, stage: state.stage, theme: currentTheme(),
      starting: !!state.story2.starting, pool,
      chapterPool: STORY2_CHAPTERS[0].pool.map((e) => e.type),
      queue: state.spawnQueue.length,
    };
    endScene();
    return r;
  });
  check('story2 chapter 1 starts', started.chapter === 1 && started.stage === 13 && !started.starting);
  check('chapter 1 theme authored', started.theme === 'nebula', started.theme);
  check('chapter 1 roster exact, no noise-v4 additions',
    JSON.stringify(started.pool) === JSON.stringify(started.chapterPool), started.pool.join(','));
  check('wave roster queued', started.queue > 0, String(started.queue));

  // Campaign save must not be written during story 2.
  const saveGuard = await page.evaluate((snap) => {
    state.score = 999999;
    saveProgress();
    noteStageReached();
    return {
      unchanged: window.__existingSnapshot() === snap,
      maxStage: profile.stats.maxStageReached || 0,
    };
  }, snapshot);
  check('campaign save and records untouched in story2', saveGuard.unchanged);
  check('maxStageReached not polluted', saveGuard.maxStage === 12, String(saveGuard.maxStage));

  // R42: drive every shared bookkeeping path (kill, missions,
  // score/combo, bomb, graze, purification, Mira save, core
  // pickup, achievements) and prove nothing existing moved.
  const combat = await page.evaluate((snap) => {
    state.score = 999999;
    state.combo = 9;
    state.lives = 1;
    state.miraCharge = MIRA_CHARGE_MAX;
    state.player.invincible = 0;
    state.settings.invincibleMode = false;
    state.bombs = 3;
    state.running = true;
    state.cutscene = false;
    state.upgradeChoosing = false;
    state.bombFx = null;
    state.purification = 99.9;
    state.purifiedCelebrated = false;
    state.grazeChain = 7;
    noteKill({ type: 'gold' });
    for (const t of ['kills', 'gold', 'graze', 'bombs', 'purify', 'boss', 'score']) addMissionProgress(t, 999999);
    noteRunScore();
    noteMaxCombo();
    useBomb();
    onGraze({});
    applyPowerup('core');
    playerHit();
    checkAchievements();
    return { unchanged: window.__existingSnapshot() === snap, lives: state.lives };
  }, snapshot);
  check('shared combat bookkeeping does not pollute existing records', combat.unchanged && combat.lives === 1);

  // New enemies spawn and update without errors.
  const enemyTick = await page.evaluate(() => {
    state.enemies = []; state.spawnQueue = []; state.bombFx = null;
    spawnEnemy('echoShard', 100, 120);
    spawnEnemy('archivist', 200, 60);
    spawnEnemy('veil', 300, 120);
    for (let i = 0; i < 200; i += 1) updateEntities();
    return { alive: state.enemies.length, bullets: state.enemyBullets.length };
  });
  check('new enemies update cleanly', enemyTick.alive >= 1, JSON.stringify(enemyTick));

  // Chapter advance: clear chapter 1 boss wave -> chapter 2.
  const advance = await page.evaluate((snap) => {
    state.enemies = []; state.enemyBullets = []; state.boss = null;
    state.waveInStage = WAVES_PER_STAGE;
    advanceAfterWaveClear();
    const r = {
      chapter: state.story2.chapter, stage: state.stage, theme: currentTheme(), wave: state.waveInStage,
      pool: wavePool(state.stage).map((e) => e.type),
      chapterPool: STORY2_CHAPTERS[1].pool.map((e) => e.type),
      unchanged: window.__existingSnapshot() === snap,
    };
    cancelScene();
    return r;
  }, snapshot);
  check('chapter advance to 2', advance.chapter === 2 && advance.stage === 14 && advance.wave === 1);
  check('chapter 2 theme authored', advance.theme === 'grid', advance.theme);
  check('chapter 2 roster exact, no noise-v4 additions',
    JSON.stringify(advance.pool) === JSON.stringify(advance.chapterPool), advance.pool.join(','));
  check('chapter clear does not pollute existing records', advance.unchanged);

  // Final chapter echo boss: parts shield the core.
  const echo = await page.evaluate(() => {
    state.story2.chapter = 6;
    state.stage = STORY2_CHAPTERS[5].powerStage;
    state.waveInStage = WAVES_PER_STAGE;
    state.enemies = []; state.enemyBullets = [];
    spawnWave();
    cancelScene();
    const boss = state.boss;
    const before = boss.hp;
    hitPartBossWithBullet(boss, { x: boss.x, y: boss.y, power: 10 }, { x: boss.x, y: boss.y, w: 8, h: 8 });
    const shielded = boss.hp === before;
    for (const part of boss.parts) { part.hp = 1; }
    hitPartBossWithBullet(boss, { x: boss.x - 108, y: boss.y + 24, power: 10 }, { x: boss.x - 108, y: boss.y + 24, w: 8, h: 8 });
    hitPartBossWithBullet(boss, { x: boss.x + 108, y: boss.y + 24, power: 10 }, { x: boss.x + 108, y: boss.y + 24, w: 8, h: 8 });
    const partsDown = !bossPartsAlive(boss);
    hitPartBossWithBullet(boss, { x: boss.x, y: boss.y, power: 10 }, { x: boss.x, y: boss.y, w: 8, h: 8 });
    return {
      form: boss.form, name: boss.name, parts: boss.parts.length,
      shielded, partsDown, coreDamaged: boss.hp < before,
      totalMax: bossTotalMaxHp(boss),
    };
  });
  check('echo boss spawns in chapter 6', echo.form === 'echo' && echo.parts === 2, JSON.stringify(echo));
  check('echo core shielded while pods live', echo.shielded);
  check('echo pods destructible', echo.partsDown);
  check('echo core damageable after pods', echo.coreDamaged);

  // R47: kill the echo core and walk the ending scenes through
  // their own onDone chain (scene skip only — no direct calls to
  // story2Ending / story2ShowResults) until the results panel.
  await page.evaluate(() => {
    state.boss.hp = 0;
    state.boss.entering = 0;
    resolveCollisions();
  });
  await sleep(300);
  const ending = await page.evaluate((snap) => {
    for (let i = 0; i < 6 && document.getElementById('rushPanel').classList.contains('hidden'); i += 1) {
      endScene();
    }
    return {
      clears: profile.story2.clears,
      bestChapter: profile.story2.bestChapter,
      resultsVisible: !document.getElementById('rushPanel').classList.contains('hidden'),
      title: document.getElementById('rushTitle').textContent,
      save: JSON.parse(localStorage.getItem('neo-pixel-assault-save-v2')),
      unchanged: window.__existingSnapshot() === snap,
    };
  }, snapshot);
  check('story2 clear recorded in profile', ending.clears === 1 && ending.bestChapter === 6);
  check('story2 results panel shown via ending scenes', ending.resultsVisible && ending.title === 'STORY 2 CLEAR');
  check('campaign save still intact after clear', ending.save.stage === 13 && ending.save.score === 123456);
  check('ending does not pollute existing records', ending.unchanged);

  // R47: return via the results panel's own title button, then
  // start the existing campaign via its title button + intro skip
  // (no forced resetGame).
  await page.evaluate(() => { document.getElementById('rushTitleButton').click(); });
  await sleep(300);
  const title = await page.evaluate(() => ({
    story2: state.story2,
    menuVisible: !document.getElementById('menuPanel').classList.contains('hidden'),
    story2ButtonVisible: !document.getElementById('story2Button').hidden,
  }));
  check('results title button returns to title', title.story2 === null && title.menuVisible && title.story2ButtonVisible);
  await page.evaluate(() => { document.getElementById('startButton').click(); });
  await sleep(400);
  const campaign = await page.evaluate((snap) => {
    endScene();
    return {
      stage: state.stage, story2: state.story2, queue: state.spawnQueue.length,
      menuHidden: document.getElementById('menuPanel').classList.contains('hidden'),
      unchanged: window.__existingSnapshot() === snap,
    };
  }, snapshot);
  check('existing campaign starts at stage 1', campaign.stage === 1 && campaign.story2 === null
    && campaign.queue > 0 && campaign.menuHidden);
  check('existing records intact after campaign restart', campaign.unchanged);

  // R48: simultaneous last-life death + boss kill must determine
  // exactly one outcome (defeat latches first in frame order), for
  // both a chapter clear and the finale ending; plus the normal
  // game-over -> results -> title -> continue path. Reseed clean.
  await seedAndReload(
    { stage: 13, score: 123456, lives: 3, upgrades: {}, campaignCleared: true, timestamp: 1 },
    {
      stats: { totalKills: 10, maxStageReached: 12 },
      achievements: {}, paint: 'standard', ship: 'falcon', daily: '__GENERATE__',
      story2: { clears: 0, bestScore: 0, bestChapter: 0 },
    },
  );
  const snapshot2 = await page.evaluate(() => window.__existingSnapshot());
  async function startStory2SkippingScenes() {
    await page.evaluate(() => { state.settings.soundEnabled = false; document.getElementById('story2Button').click(); });
    await sleep(400);
    await page.evaluate(() => { endScene(); });
    await sleep(400);
    await page.evaluate(() => { endScene(); });
    await sleep(200);
  }
  async function lethalBulletOnPlayer() {
    await page.evaluate(() => {
      state.lives = 1;
      state.miraCharge = 0;
      state.player.invincible = 0;
      state.settings.invincibleMode = false;
      state.running = true;
      state.cutscene = false;
      state.enemyBullets = [{ x: state.player.x, y: state.player.y, vx: 0, vy: 0, kind: 'normal' }];
      resolveCollisions();
    });
    await sleep(300);
  }
  async function walkScenesToResults() {
    return page.evaluate(() => {
      for (let i = 0; i < 6 && document.getElementById('rushPanel').classList.contains('hidden'); i += 1) {
        endScene();
      }
      return {
        resultsVisible: !document.getElementById('rushPanel').classList.contains('hidden'),
        title: document.getElementById('rushTitle').textContent,
        chapter: state.story2 && state.story2.chapter,
        outcome: state.story2 && state.story2.outcome,
        finished: !!(state.story2 && state.story2.finished),
        clears: profile.story2.clears,
      };
    });
  }

  // Chapter 1: boss at hp 0 and a lethal bullet in the same frame.
  await startStory2SkippingScenes();
  await page.evaluate(() => {
    state.enemies = []; state.spawnQueue = [];
    state.waveInStage = WAVES_PER_STAGE;
    spawnWave();
    cancelScene();
    state.boss.hp = 0;
    state.boss.entering = 0;
    state.boss.x = 60; state.boss.y = 60;
  });
  await lethalBulletOnPlayer();
  const chapterRace = await walkScenesToResults();
  check('R48 same-frame death+boss kill: no chapter advance',
    chapterRace.chapter === 1 && chapterRace.outcome === 'dead', JSON.stringify(chapterRace));
  check('R48 same-frame death+boss kill: defeat results only',
    chapterRace.resultsVisible && chapterRace.title === 'STORY 2 RESULT' && chapterRace.finished && chapterRace.clears === 0,
    JSON.stringify(chapterRace));
  await page.evaluate(() => { document.getElementById('rushTitleButton').click(); });
  await sleep(300);

  // Finale: echo core at hp 0 and a lethal bullet in the same frame.
  await startStory2SkippingScenes();
  await page.evaluate(() => {
    state.story2.chapter = 6;
    state.stage = STORY2_CHAPTERS[5].powerStage;
    state.enemies = []; state.spawnQueue = [];
    state.waveInStage = WAVES_PER_STAGE;
    spawnWave();
    cancelScene();
    state.boss.hp = 0;
    state.boss.entering = 0;
    state.boss.x = 60; state.boss.y = 60;
  });
  await lethalBulletOnPlayer();
  const finaleRace = await walkScenesToResults();
  check('R48 same-frame death+finale kill: no clear recorded',
    finaleRace.clears === 0 && finaleRace.outcome === 'dead', JSON.stringify(finaleRace));
  check('R48 same-frame death+finale kill: defeat results only',
    finaleRace.resultsVisible && finaleRace.title === 'STORY 2 RESULT' && finaleRace.finished,
    JSON.stringify(finaleRace));
  await page.evaluate(() => { document.getElementById('rushTitleButton').click(); });
  await sleep(300);

  // Normal game over (no boss): results -> title -> continue the
  // existing campaign save.
  await startStory2SkippingScenes();
  await page.evaluate(() => { state.enemies = []; state.spawnQueue = []; state.boss = null; state.waveInStage = 1; });
  await lethalBulletOnPlayer();
  const gameOver = await walkScenesToResults();
  check('normal game over reaches defeat results',
    gameOver.resultsVisible && gameOver.title === 'STORY 2 RESULT' && gameOver.finished,
    JSON.stringify(gameOver));
  await page.evaluate(() => { document.getElementById('rushTitleButton').click(); });
  await sleep(300);
  const backTitle = await page.evaluate((snap) => ({
    story2: state.story2,
    menuVisible: !document.getElementById('menuPanel').classList.contains('hidden'),
    continueVisible: !document.getElementById('continueButton').hidden,
    continueText: document.getElementById('continueButton').textContent,
    unchanged: window.__existingSnapshot() === snap,
  }), snapshot2);
  check('game over returns to title with continue offered',
    backTitle.story2 === null && backTitle.menuVisible && backTitle.continueVisible
      && backTitle.continueText.includes('STAGE 13'), JSON.stringify(backTitle));
  check('existing records untouched through R48 paths', backTitle.unchanged);
  await page.evaluate(() => { document.getElementById('continueButton').click(); });
  await sleep(400);
  const continued = await page.evaluate(() => {
    endScene();
    const save = JSON.parse(localStorage.getItem('neo-pixel-assault-save-v2'));
    return {
      stage: state.stage, score: state.score, story2: state.story2,
      menuHidden: document.getElementById('menuPanel').classList.contains('hidden'),
      saveStage: save.stage, saveScore: save.score,
    };
  });
  check('continue restores existing campaign save',
    continued.stage === 13 && continued.score === 123456 && continued.story2 === null
      && continued.menuHidden && continued.saveStage === 13 && continued.saveScore === 123456,
    JSON.stringify(continued));

  check('no page errors', errors.length === 0, errors.join(' | '));

  await browser.close();
  server.close();
  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
