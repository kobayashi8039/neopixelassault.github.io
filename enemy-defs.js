// Neo Pixel Assault — enemy definitions and spawning (Phase 3 Step C).
// Classic script loaded after sprite-pipeline.js and before game.js;
// these declarations share the global lexical scope with game.js,
// noise-v4.js and the developer portal. This is candidate 2a from
// phase3-move-lists.md (11 items), moved verbatim from game.js.
// wavePool stays a plain function declaration: noise-v4.js reassigns
// it at install time, so the binding must remain writable.
// Enemy roster (round 6): waves draw from a stage-gated pool, so the
// cast keeps changing as the player descends. `noFire` types never use
// the generic aimed-shot block (diver dives instead; mini just darts).
const ENEMY_DEFS = {
  scout: { hp: 1, speedX: 1.6, speedY: 1.05, fire: 130, score: 130, sprite: 'scout', spr2: 'eyeScout' },
  tank: { hp: 4, speedX: 0.8, speedY: 0.7, fire: 180, score: 250, sprite: 'tank', spr2: 'turretTank' },
  zig: { hp: 2, speedX: 2.2, speedY: 0.95, fire: 120, score: 180, sprite: 'zig', spr2: 'insect' },
  gold: { hp: 3, speedX: 2.4, speedY: 1.6, fire: 200, score: 5000, sprite: 'gold', spr2: 'goldPod' },
  weaver: { hp: 2, speedX: 1.4, speedY: 0.8, fire: 150, score: 200, sprite: 'weaver', spr2: 'weaver' },
  diver: { hp: 2, speedX: 0.6, speedY: 0.55, fire: 9999, score: 220, sprite: 'diver', spr2: 'diver', noFire: true },
  splitter: { hp: 5, speedX: 0.9, speedY: 0.6, fire: 170, score: 300, sprite: 'splitter', spr2: 'splitter' },
  mini: { hp: 1, speedX: 2.6, speedY: 2.3, fire: 9999, score: 60, sprite: 'mini', noFire: true },
  mortar: { hp: 5, speedX: 0.7, speedY: 0.65, fire: 210, score: 320, sprite: 'mortar', spr2: 'mortar' },
  // ---- Round 14 zako: the sprite-lab cast joins the roster ----
  // HP/score stay in the zako band; each has a bespoke updater (see
  // ZAKO_UPDATERS) and most never use the generic aimed shot.
  kamikaze: { hp: 1, speedX: 0.8, speedY: 1.1, fire: 9999, score: 150, sprite: 'diver', spr2: 'kamikaze', noFire: true },
  bat: { hp: 2, speedX: 1.8, speedY: 0.9, fire: 9999, score: 160, sprite: 'zig', spr2: 'bat', noFire: true },
  hopper: { hp: 2, speedX: 2.4, speedY: 0.5, fire: 9999, score: 170, sprite: 'zig', spr2: 'hopper', noFire: true },
  orbiter: { hp: 2, speedX: 0, speedY: 0.85, fire: 9999, score: 180, sprite: 'scout', spr2: 'orbiterKai', noFire: true },
  mineLayer: { hp: 4, speedX: 0.7, speedY: 0.55, fire: 9999, score: 260, sprite: 'splitter', spr2: 'mineLayer', noFire: true },
  tornado: { hp: 4, speedX: 1.2, speedY: 1.0, fire: 9999, score: 300, sprite: 'weaver', spr2: 'tornado', noFire: true },
  shieldMite: { hp: 2, speedX: 0.9, speedY: 0.8, fire: 9999, score: 280, sprite: 'tank', spr2: 'shieldMite', noFire: true },
  jellyfish: { hp: 3, speedX: 1.0, speedY: 0.6, fire: 150, score: 240, sprite: 'weaver', spr2: 'jellyfish' },
  // ---- Round 14 elites: crystal family, rare from stage 8 ----
  // Tanky (several times a zako's effective HP after stage scaling)
  // with real patterns; they purify like mid-size enemies.
  crystalMoth: { hp: 6, speedX: 1.6, speedY: 0.9, fire: 170, score: 600, sprite: 'weaver', spr2: 'crystalMoth' },
  prismTurret: { hp: 8, speedX: 0.5, speedY: 0.8, fire: 9999, score: 700, sprite: 'mortar', spr2: 'prismTurret', noFire: true },
  crabWalker: { hp: 11, speedX: 1.1, speedY: 0.5, fire: 9999, score: 800, sprite: 'tank', spr2: 'crabWalker', noFire: true },
  crystalSerpent: { hp: 8, speedX: 1.5, speedY: 0.75, fire: 9999, score: 750, sprite: 'weaver', spr2: 'crystalSerpent', noFire: true },
};

// Enemies spawned as a side effect of a kill (splitter -> minis) are
// queued here and drained at the top of updateEntities, so a kill
// handler never mutates the enemies array mid-iteration.
const pendingEnemySpawns = [];

function spawnEnemy(type, x, y) {
  const diff = difficultyTable[state.settings.difficulty];
  const base = ENEMY_DEFS[type] || ENEMY_DEFS.scout;

  const stageMul = 1 + (state.stage - 1) * 0.14;
  state.enemies.push({
    type, x, y,
    hp: Math.ceil((base.hp + Math.floor(state.stage / 2)) * diff.enemyHpMul * stageMul),
    maxHp: Math.ceil((base.hp + Math.floor(state.stage / 2)) * diff.enemyHpMul * stageMul),
    speedX: base.speedX * diff.enemySpeedMul * (Math.random() > 0.5 ? 1 : -1),
    speedY: base.speedY * diff.enemySpeedMul,
    fireCooldown: base.fire * diff.enemyFireMul * (0.65 + Math.random() * 0.7),
    noFire: !!base.noFire,
    vx: 0, vy: 0,
    mode: type === 'diver' ? 'descend' : null,
    modeTimer: type === 'diver' ? 90 + Math.floor(Math.random() * 70) : 0,
    score: Math.floor(base.score * stageMul),
    sprite: sprites[base.sprite],
    sprKey: base.spr2 || null,
    flash: 0, hitShake: 0,
    phase: Math.random() * Math.PI * 2,
  });
  // Round 14: bespoke movers carry their own little state machines.
  const e = state.enemies[state.enemies.length - 1];
  // Round 15: pattern state for the shared attack library —
  // volley counter (patterns key off it), burst schedule, and the
  // spiral axis for the stream accent.
  e.volley = 0;
  e.burstLeft = 0;
  e.burstTimer = 0;
  e.burstGap = 8;
  e.burstKind = 'aimed';
  e.spiralA = Math.random() * Math.PI * 2;
  if (type === 'kamikaze') { e.mode = 'approach'; e.modeTimer = 0; }
  if (type === 'bat') { e.mode = 'glide'; e.modeTimer = 60 + Math.floor(Math.random() * 60); }
  if (type === 'hopper') { e.mode = 'pause'; e.modeTimer = 40 + Math.floor(Math.random() * 40); }
  if (type === 'orbiter') { e.ax = x; e.ay = y; }
  if (type === 'mineLayer') { e.dropTimer = 90 + Math.floor(Math.random() * 60); e.minesDropped = 0; }
  if (type === 'prismTurret') { e.mode = 'advance'; e.modeTimer = 70; e.burstTimer = 0; }
  if (type === 'shieldMite') { e.shieldHp = 6; e.shieldMax = 6; }
  // The bespoke-pattern types carry fire: 9999 in their def (it
  // disables the generic shot), but their updaters count down
  // fireCooldown themselves — seed a sane first-shot delay.
  if (type === 'tornado') e.fireCooldown = 130;
  if (type === 'crabWalker') e.fireCooldown = 100;
  if (type === 'crystalSerpent') e.fireCooldown = 120;
}

// Stage-gated wave roster: new cast members join as stages progress
// so the same enemies never run for the whole game.
function wavePool(stage) {
  const pool = [
    { type: 'scout', w: 45 },
    { type: 'zig', w: 33 },
    { type: 'tank', w: 22 },
  ];
  if (stage >= 2) pool.push({ type: 'weaver', w: 16 }, { type: 'diver', w: 12 });
  if (stage >= 3) pool.push({ type: 'splitter', w: 12 }, { type: 'mortar', w: 10 });
  // Round 14: the new zako join in small weights so the classics
  // stay the common sight; elites are rare spice from stage 8.
  if (stage >= 2) pool.push({ type: 'kamikaze', w: 7 }, { type: 'bat', w: 7 });
  if (stage >= 3) pool.push({ type: 'hopper', w: 7 }, { type: 'orbiter', w: 7 });
  if (stage >= 4) pool.push({ type: 'mineLayer', w: 6 }, { type: 'tornado', w: 6 });
  if (stage >= 5) pool.push({ type: 'shieldMite', w: 6 }, { type: 'jellyfish', w: 6 });
  if (stage >= 8) pool.push({ type: 'crystalMoth', w: 4 }, { type: 'prismTurret', w: 3 }, { type: 'crabWalker', w: 3 }, { type: 'crystalSerpent', w: 3 });
  return pool;
}

function pickWaveType(stage) {
  const pool = wavePool(stage);
  const total = pool.reduce((sum, e) => sum + e.w, 0);
  let roll = Math.random() * total;
  for (const entry of pool) {
    roll -= entry.w;
    if (roll <= 0) return entry.type;
  }
  return 'scout';
}

function spawnWave() {
  // Round 15: every wave (re)starts with an empty release queue —
  // the boss branch below never queues anything.
  state.spawnQueue = [];
  state.spawnTimer = 0;
  state.spawnReleased = 0;
  if (state.waveInStage === WAVES_PER_STAGE) {
    // Round 10: the boss arena is clean — wreckage is swept away and
    // every gimmick stays off for the whole boss wave.
    state.debrisBlocks = [];
    state.mines = [];
    state.meteors = [];
    state.meteorWarns = [];
    const form = bossFormForStage(state.stage);
    const formDef = BOSS_FORMS[form];
    state.warningTimer = 150;
    state.bossName = formDef.name;
    setBanner('WARNING', formDef.name, 150, '#ff4f6d');
    const diff = difficultyTable[state.settings.difficulty];
    const baseHp = Math.max(40, Math.floor((350 + state.stage * 120) * diff.bossHpMul * 0.1));
    // Round 15/16/19: boss totals are the base pool x BOSS_HP_MUL
    // (100/3 since round 19 — guardian stage 1: 47 -> 1567; the
    // NOISE本体 at stage 12: 251 -> 8367). Part splits below are
    // percentages of this total, so they scale along.
    const maxHp = Math.round(Math.round(baseHp * (formDef.hpMul || 1)) * BOSS_HP_MUL);
    state.boss = {
      form,
      name: formDef.name,
      x: canvas.width / 2,
      y: -70,
      hp: maxHp,
      maxHp,
      direction: 1,
      fireCooldown: 30,
      summonCooldown: 140,
      attackPhase: 0,
      burstCounter: 0,
      flash: 0, entering: 150, corePulse: 0,
      armPose: 'down', strafePhase: Math.random() * Math.PI * 2, bobPhase: 0,
      homeY: formDef.homeY || 130,
      spiralAngle: 0, blinkTimer: 140, pendingBurst: 0, driftPhase: 0,
    };
    if (form === 'mother') {
      // Secret boss: total effective HP is ~0.2x a normal boss of
      // this stage. (Rebalance history: launched at 7x, cut to 0.7x
      // in fix v7 — stage 4: 581 -> 58 — and players still found the
      // fight a slog, so round 13 cuts it again to 0.2x: stage 4
      // total 58 -> 17, stage 8 total 92 -> 26.) Each of the 4 parts
      // holds 18% of the total (72% across all four; min 1, so a
      // part can never be stillborn at low totals); the center core
      // holds the remainder (~28%) and is shielded until every part
      // is destroyed.
      // Round 15/16/19: the boss multiplier applies to the mother
      // too (stage 4: 17 -> 567; parts 18% each, centre ~28%).
      const total = Math.round(Math.round(baseHp * 0.2) * BOSS_HP_MUL);
      const partHp = Math.max(1, Math.round(total * 0.18));
      const centerHp = Math.max(1, total - partHp * 4);
      state.boss.hp = centerHp;
      state.boss.maxHp = centerHp;
      state.boss.totalMaxHp = total;
      state.boss.centerOpen = false;
      state.boss.scoreBonus = 50000 * (state.stage / 4);
      state.boss.parts = [
        { kind: 'cannon', dx: -118, dy: 30, hp: partHp, maxHp: partHp, alive: true, flash: 0, fireCooldown: 80, phase: 0 },
        { kind: 'cannon', dx: 118, dy: 30, hp: partHp, maxHp: partHp, alive: true, flash: 0, fireCooldown: 120, phase: 0 },
        { kind: 'core', dx: -58, dy: 38, hp: partHp, maxHp: partHp, alive: true, flash: 0, fireCooldown: 150, phase: 0 },
        { kind: 'core', dx: 58, dy: 38, hp: partHp, maxHp: partHp, alive: true, flash: 0, fireCooldown: 190, phase: 0 },
      ];
    }
    if (form === 'echo') {
      // Story 2 final boss: playback pods are parts at 25% of the
      // total each, the archive core keeps 50% — the shared shield
      // rule applies (core takes no damage while a pod lives).
      const total = maxHp;
      const podHp = Math.max(1, Math.round(total * 0.25));
      const bodyHp = Math.max(1, total - podHp * 2);
      state.boss.hp = bodyHp;
      state.boss.maxHp = bodyHp;
      state.boss.totalMaxHp = total;
      state.boss.scoreBonus = 100000;
      state.boss.parts = [
        { kind: 'pod', side: -1, hp: podHp, maxHp: podHp, alive: true, flash: 0 },
        { kind: 'pod', side: 1, hp: podHp, maxHp: podHp, alive: true, flash: 0 },
      ];
      state.boss.summonCooldown = 300;
    }
    if (form === 'noiseCore') {
      // Round 11 final boss: phase state (1: avatar patterns,
      // 2: + summons & teleports, 3: compression) is derived from
      // the HP fraction in updateNoiseCoreBoss; phase starts at 1.
      state.boss.phase = 1;
      state.boss.scoreBonus = 100000;
    }
    if (form === 'guardian') {
      // Round 13 follow-up: the claw arms are real parts with their
      // own HP pools — 30% of the total each, the body keeps the
      // remaining ~40%. While either arm lives the body takes NO
      // damage (the mother core's shield rule, applied to every
      // part boss); a destroyed arm stops firing from that hand.
      const total = maxHp;
      const armHp = Math.max(1, Math.round(total * 0.3));
      const bodyHp = Math.max(1, total - armHp * 2);
      state.boss.hp = bodyHp;
      state.boss.maxHp = bodyHp;
      state.boss.totalMaxHp = total;
      state.boss.parts = [
        { kind: 'arm', side: -1, hp: armHp, maxHp: armHp, alive: true, flash: 0 },
        { kind: 'arm', side: 1, hp: armHp, maxHp: armHp, alive: true, flash: 0 },
      ];
    }
    if (form === 'cruiser') {
      // Round 13 follow-up: the twin pods are parts too — 25% of
      // the total each, the hull keeps ~50%. Same shield rule as
      // the guardian: the hull is invulnerable until both pods are
      // destroyed, and a dead pod stops its spiral / volley /
      // launches (the hull falls back to a simple aimed shot once
      // both pods are gone).
      const total = maxHp;
      const podHp = Math.max(1, Math.round(total * 0.25));
      const bodyHp = Math.max(1, total - podHp * 2);
      state.boss.hp = bodyHp;
      state.boss.maxHp = bodyHp;
      state.boss.totalMaxHp = total;
      state.boss.parts = [
        { kind: 'pod', side: -1, hp: podHp, maxHp: podHp, alive: true, flash: 0 },
        { kind: 'pod', side: 1, hp: podHp, maxHp: podHp, alive: true, flash: 0 },
      ];
    }
    if (form === 'meteoros') {
      // Round 20: the launcher pods are parts at 25% of the total
      // each, the fortress core keeps 50% — the shared shield rule
      // applies (the core takes no damage while a pod lives).
      // The signature-attack clocks live on the boss: meteorTimer
      // counts down to the next barrage, laserState walks the
      // laser through idle -> charge -> lock -> fire.
      const total = maxHp;
      const podHp = Math.max(1, Math.round(total * 0.25));
      const bodyHp = Math.max(1, total - podHp * 2);
      state.boss.hp = bodyHp;
      state.boss.maxHp = bodyHp;
      state.boss.totalMaxHp = total;
      state.boss.parts = [
        { kind: 'pod', side: -1, hp: podHp, maxHp: podHp, alive: true, flash: 0, fireCooldown: 90 },
        { kind: 'pod', side: 1, hp: podHp, maxHp: podHp, alive: true, flash: 0, fireCooldown: 150 },
      ];
      state.boss.meteorTimer = 210;
      state.boss.laserTimer = 430;
      state.boss.laserState = 'idle';
      state.boss.laserT = 0;
      state.boss.laserAngle = Math.PI / 2;
      state.boss.summonCooldown = 320;
    }
    // Round 24: the boss track takes over as the intro scene plays.
    syncBgmPlayback();
    playScene(
      // Round 23: in the boss rush the full intro scenes would
      // stall the gauntlet — one Mira line per boss instead. The
      // campaign / endless path is untouched.
      state.bossRush
        ? rushIntroLines(form)
        : state.story2 ? story2BossLines()
        : form === 'noiseCore' ? SCENES.finalBossIntro : bossSceneLines(formDef.name, form, state.stage),
      null,
    );
    return;
  }
  // Round 10: the stage banner names the sector's gimmick(s), so the
  // hazard is announced before it is met.
  const gimmickSub = state.gimmicks.map((g) => GIMMICK_DEFS[g].label).join(' ＋ ');
  setBanner(
    state.waveInStage === 1
      ? (state.story2 ? `第${state.story2.chapter}章 ${story2ChapterDef().name}` : `STAGE ${state.stage}`)
      : `WAVE ${state.waveInStage}`,
    state.waveInStage === 1 ? (gimmickSub || 'AREA START') : '', 90);

  // Round 15: the wave's roster is tripled and QUEUED, not
  // spawned. tickSpawnQueue releases it in staggered sub-groups
  // during play; the wave banner still announces the wave up front.
  const baseCount = 6 + state.waveInStage * 2 + Math.min(state.stage, 7);
  const count = baseCount * WAVE_COUNT_MUL;
  for (let i = 0; i < count; i += 1) {
    let type = pickWaveType(state.stage);
    // Rare golden enemy: ~4% of scouts in normal waves become 'gold'.
    if (type === 'scout' && Math.random() < 0.04) type = 'gold';
    state.spawnQueue.push({ type });
  }
  // The first sub-group walks in immediately; the rest trickle.
  state.spawnTimer = 0;
  // Round 24: a fresh wave is where stage context is settled (run
  // start, stage advance, post-boss return) — re-pick the BGM track.
  syncBgmPlayback();
}

// Round 15: the release valve for the wave queue. Runs inside
// updateEntities, so cutscenes, the upgrade choice and pauses
// freeze the trickle exactly like everything else. Releases at
// most SPAWN_CHUNK enemies per beat, only while the live field is
// under the concurrent cap, at entry points spread across the top
// so a sub-group never lands as one clump.
function tickSpawnQueue() {
  if (state.spawnQueue.length === 0 || state.boss) return;
  if (state.spawnTimer > 0) { state.spawnTimer -= 1; return; }
  if (state.enemies.length >= SPAWN_CONCURRENT_CAP) return; // crowded: retry next frame
  const n = Math.min(SPAWN_CHUNK, state.spawnQueue.length, SPAWN_CONCURRENT_CAP - state.enemies.length);
  for (let j = 0; j < n; j += 1) {
    const item = state.spawnQueue.shift();
    const idx = state.spawnReleased + j;
    const x = 48 + ((idx * 83) % (canvas.width - 96));
    const y = -30 - (idx % 3) * 18;
    if (item.type === 'gold') showRareToast();
    spawnEnemy(item.type, x, y);
  }
  state.spawnReleased += n;
  state.spawnTimer = SPAWN_INTERVAL_MIN + Math.floor(Math.random() * (SPAWN_INTERVAL_MAX - SPAWN_INTERVAL_MIN));
}

// Round 14: an enemy's on-screen size comes from its new 2x art
// when it has some (drawn at SPR2_SCALE), else from the legacy map.
function enemyDispW(enemy) {
  const e = enemy.sprKey ? SPR2[enemy.sprKey] : null;
  return e ? e.w * SPR2_SCALE : enemy.sprite[0].length * ENEMY_SCALE;
}
function enemyDispH(enemy) {
  const e = enemy.sprKey ? SPR2[enemy.sprKey] : null;
  return e ? e.h * SPR2_SCALE : enemy.sprite.length * ENEMY_SCALE;
}

function getEnemyBounds(enemy) {
  return { x: enemy.x, y: enemy.y, w: enemyDispW(enemy), h: enemyDispH(enemy) };
}

// The zig insect drone flaps: two frames alternate every ~10 frames.
function enemyDrawSprite(enemy) {
  if (enemy.type !== 'zig') return enemy.sprite;
  return Math.floor(state.time / 10 + enemy.phase * 5) % 2 === 0 ? sprites.zig : sprites.zigB;
}
