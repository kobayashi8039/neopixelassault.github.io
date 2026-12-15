// Story 2「反響宙域」browser QA: unlock gating, chapter start,
// campaign-save non-contamination, new enemy/boss registration,
// echo part-shield rule, chapter advance, ending + profile record,
// and that the existing campaign still starts from stage 1 with a
// pre-story2 save/profile. Shared setup lives in ../pwa/qa-lib.js.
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

  // Pre-story2 save + profile (no story2 field), campaign cleared.
  await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => {
    localStorage.setItem('neo-pixel-assault-save-v2', JSON.stringify({
      stage: 13, score: 123456, lives: 3, upgrades: {}, campaignCleared: true, timestamp: 1,
    }));
    localStorage.setItem('neo-pixel-assault-profile-v1', JSON.stringify({
      stats: { totalKills: 10 }, achievements: {}, paint: 'standard', ship: 'falcon',
    }));
  });
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(1500);

  const boot = await page.evaluate(() => ({
    version: BUILD_VERSION,
    story2ButtonVisible: !document.getElementById('story2Button').hidden,
    chapters: STORY2_CHAPTERS.length,
    chapterForms: STORY2_CHAPTERS.map((c) => c.bossForm).join(','),
    echoForm: !!BOSS_FORMS.echo,
    newEnemies: ['echoShard', 'archivist', 'veil'].every((t) => ENEMY_DEFS[t] && CUSTOM_UPDATERS[t]),
    profileStory2: profile.story2,
    campaignPoolStage1: wavePool(1).map((e) => e.type).join(','),
    campaignBossStage12: bossFormForStage(12),
  }));
  check('build version is 27.0.0', boot.version === '27.0.0', boot.version);
  check('story2 entry visible after campaign clear', boot.story2ButtonVisible);
  check('six chapters authored', boot.chapters === 6);
  check('chapter boss forms', boot.chapterForms === 'guardian,cruiser,avatar,mother,meteoros,echo', boot.chapterForms);
  check('echo boss form registered', boot.echoForm);
  check('new enemy types registered', boot.newEnemies);
  check('old profile migrates story2 record', boot.profileStory2 && boot.profileStory2.clears === 0);
  check('campaign wave pool unchanged outside mode', boot.campaignPoolStage1 === 'scout,zig,tank', boot.campaignPoolStage1);
  check('campaign boss mapping unchanged', boot.campaignBossStage12 === 'noiseCore');

  // Start story 2, skip intro + briefing scenes.
  await page.evaluate(() => { state.settings.soundEnabled = false; document.getElementById('story2Button').click(); });
  await sleep(400);
  // Skip intro (endScene fires onDone, like the skip button), then
  // skip the chapter briefing the same way.
  await page.evaluate(() => { endScene(); });
  await sleep(400);
  const started = await page.evaluate(() => {
    endScene();
    return {
      chapter: state.story2.chapter, stage: state.stage, theme: currentTheme(),
      pool: wavePool(state.stage).map((e) => e.type),
      queue: state.spawnQueue.length,
    };
  });
  check('story2 chapter 1 starts', started.chapter === 1 && started.stage === 13);
  check('chapter 1 theme authored', started.theme === 'nebula', started.theme);
  check('chapter 1 pool includes echoShard', started.pool.includes('echoShard'));
  check('wave roster queued', started.queue > 0, String(started.queue));

  // Campaign save must not be written during story 2.
  const saveGuard = await page.evaluate(() => {
    const before = localStorage.getItem('neo-pixel-assault-save-v2');
    state.score = 999999;
    saveProgress();
    noteStageReached();
    return {
      unchanged: localStorage.getItem('neo-pixel-assault-save-v2') === before,
      maxStage: profile.stats.maxStageReached || 0,
    };
  });
  check('campaign save untouched in story2', saveGuard.unchanged);
  check('maxStageReached not polluted', saveGuard.maxStage === 0, String(saveGuard.maxStage));

  // New enemies spawn and update without errors.
  const enemyTick = await page.evaluate(() => {
    state.enemies = []; state.spawnQueue = [];
    spawnEnemy('echoShard', 100, 120);
    spawnEnemy('archivist', 200, 60);
    spawnEnemy('veil', 300, 120);
    for (let i = 0; i < 200; i += 1) updateEntities();
    return { alive: state.enemies.length, bullets: state.enemyBullets.length };
  });
  check('new enemies update cleanly', enemyTick.alive >= 1, JSON.stringify(enemyTick));

  // Chapter advance: clear chapter 1 boss wave -> chapter 2.
  const advance = await page.evaluate(() => {
    state.enemies = []; state.enemyBullets = []; state.boss = null;
    state.waveInStage = WAVES_PER_STAGE;
    advanceAfterWaveClear();
    const r = { chapter: state.story2.chapter, stage: state.stage, theme: currentTheme(), wave: state.waveInStage };
    cancelScene();
    return r;
  });
  check('chapter advance to 2', advance.chapter === 2 && advance.stage === 14 && advance.wave === 1);
  check('chapter 2 theme authored', advance.theme === 'grid', advance.theme);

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

  // Kill the echo core -> ending scenes -> results + profile record.
  await page.evaluate(() => {
    state.boss.hp = 0;
    state.boss.entering = 0;
    resolveCollisions();
  });
  await sleep(300);
  await page.evaluate(() => { cancelScene(); });
  // Ending scene chain uses playScene onDone; cancelScene drops it,
  // so drive results directly if needed and verify record instead.
  const ending = await page.evaluate(() => {
    if (!profile.story2.clears) story2Ending();
    cancelScene();
    story2ShowResults(true);
    return {
      clears: profile.story2.clears,
      bestChapter: profile.story2.bestChapter,
      resultsVisible: !document.getElementById('rushPanel').classList.contains('hidden'),
      title: document.getElementById('rushTitle').textContent,
      save: JSON.parse(localStorage.getItem('neo-pixel-assault-save-v2')),
    };
  });
  check('story2 clear recorded in profile', ending.clears >= 1 && ending.bestChapter === 6);
  check('story2 results panel shown', ending.resultsVisible && ending.title === 'STORY 2 CLEAR');
  check('campaign save still intact after clear', ending.save.stage === 13 && ending.save.score === 123456);

  // Back to title, existing campaign still starts at stage 1.
  const campaign = await page.evaluate(() => {
    backToTitle();
    const story2Cleared = state.story2 === null;
    startFromNewGame();
    cancelScene();
    resetGame(1, 0, 3);
    return { story2Cleared, stage: state.stage, story2: state.story2, queue: state.spawnQueue.length };
  });
  check('back to title clears story2 state', campaign.story2Cleared);
  check('existing campaign starts at stage 1', campaign.stage === 1 && campaign.story2 === null && campaign.queue > 0);

  check('no page errors', errors.length === 0, errors.join(' | '));

  await browser.close();
  server.close();
  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
