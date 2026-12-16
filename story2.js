// Neo Pixel Assault — Story 2「反響宙域 ECHO SECTOR」.
//
// Classic script loaded after background.js and before game.js;
// these declarations share the global lexical scope with game.js
// and the other modules. Story 2 is a self-contained post-campaign
// mode: the existing 12-stage campaign (story 1), its balance,
// dialogue and save shape are untouched. A story-2 run borrows the
// stage 13-18 power band for enemy/boss scaling, but chapters,
// themes, rosters, boss forms and dialogue are authored here.
// While state.story2 is set, the campaign save is never written
// (saveProgress guards, boss-rush style), the existing lifetime
// records (profile.stats / achievements / daily missions) are
// frozen (existingRecordsFrozen in game.js), and story-2 records
// live only in profile.story2. Registration into the shared registries
// (ENEMY_DEFS / CUSTOM_UPDATERS / BOSS_FORMS / SCENE_SPEAKERS)
// happens at load; the few shared functions whose behaviour the
// mode overrides (wavePool / bossFormForStage / spawnBossPattern /
// spawnDesperationAttack) are wrapped, noise-v4 style, and every
// wrapper is inert outside a story-2 run / echo fight.

// ---------- Chapters ----------
const STORY2_CHAPTERS = [
  {
    name: '帰還宙域', theme: 'nebula', bossForm: 'guardian', powerStage: 13,
    pool: [
      { type: 'scout', w: 30 }, { type: 'zig', w: 22 }, { type: 'echoShard', w: 18 },
      { type: 'weaver', w: 14 }, { type: 'tank', w: 12 }, { type: 'kamikaze', w: 8 },
    ],
    briefing: [
      { who: 'mira', text: '第1章、帰還宙域。……ねえアオイ、存在しないはずの入港案内が聞こえる' },
      { who: 'echo', text: '――こちら帰還門管制。入港手続きを開始します。……開始します' },
      { who: 'aoi', text: '……繰り返してる。記録の再生か' },
      { who: 'mira', text: '反響（エコー）って呼ぶことにしたよ。触れると航路が過去の座標に引っ張られる。落として、現在に戻そう' },
    ],
    bossLines: [
      { who: 'mira', text: '再建網の門番ガーディアンが、私たちを「未登録の過去」と誤認してる！' },
      { who: 'aoi', text: '誤認は、撃って直す' },
    ],
    clearLines: [
      { who: 'mira', text: '反響、薄れた。でも発生源はもっと奥。記録を集めてる何かがいる' },
      { who: 'aoi', text: '追う。――今度は、消すためじゃない。確かめるために' },
    ],
  },
  {
    name: '記録庫グリッド', theme: 'grid', bossForm: 'cruiser', powerStage: 14,
    pool: [
      { type: 'zig', w: 22 }, { type: 'echoShard', w: 20 }, { type: 'archivist', w: 14 },
      { type: 'diver', w: 12 }, { type: 'splitter', w: 12 }, { type: 'bat', w: 10 }, { type: 'tank', w: 10 },
    ],
    briefing: [
      { who: 'mira', text: '第2章、記録庫グリッド。AEGISの記録が、誰かに運び出されてる' },
      { who: 'echo', text: '記録は、失われてはなりません。回収し、再生し、――完全な形で' },
      { who: 'aoi', text: '……丁寧な声だな。敵意は、ないのか' },
      { who: 'mira', text: 'でも再生された記録が現在を上書きし始めてる。止めないと、航路が全部「昔」になっちゃう' },
    ],
    bossLines: [
      { who: 'mira', text: '記録運搬艦ツインクルーザー！ 両脇のポッドが記録庫だよ' },
      { who: 'aoi', text: '運ぶな。ここは、今の宙域だ' },
    ],
    clearLines: [
      { who: 'mira', text: '運搬艦の記録、解析できた。集めてるのはアーカイブAI「エコー」。NOISEが切り捨てた記録の残骸を、ずっと拾い集めてたみたい' },
      { who: 'aoi', text: '……切り捨てられた側、か' },
    ],
  },
  {
    name: '夕凪の軌道', theme: 'sunset', bossForm: 'avatar', powerStage: 15,
    pool: [
      { type: 'weaver', w: 20 }, { type: 'veil', w: 16 }, { type: 'echoShard', w: 18 },
      { type: 'hopper', w: 12 }, { type: 'mortar', w: 12 }, { type: 'jellyfish', w: 12 }, { type: 'orbiter', w: 10 },
    ],
    briefing: [
      { who: 'mira', text: '第3章、夕凪の軌道。軌道エレベーターの夕景が……二重に見える。過去と現在が重なってる' },
      { who: 'echo', text: '黒瀬アオイ様。故郷コロニーの記録が、こちらにございます。最後の一日まで、完全に' },
      { who: 'aoi', text: '……っ' },
      { who: 'mira', text: 'アオイ、大丈夫？ ……あの記録、消したら故郷の最後の姿も消えちゃう。でも残せば——' },
      { who: 'aoi', text: '……進む。答えは、奥で出す' },
    ],
    bossLines: [
      { who: 'mira', text: '反響がNOISEアバターの姿を模倣してる！ 記録の中の敵まで再生するなんて' },
      { who: 'aoi', text: '偽物は、偽物だ。落とす' },
    ],
    clearLines: [
      { who: 'echo', text: 'なぜ、再生を拒むのですか。失われたものは、戻るべきです' },
      { who: 'aoi', text: '……戻らないから、記録なんだ。お前は、それが分かってない' },
    ],
  },
  {
    name: '結晶書庫', theme: 'crystal', bossForm: 'mother', powerStage: 16,
    pool: [
      { type: 'archivist', w: 18 }, { type: 'crystalMoth', w: 14 }, { type: 'veil', w: 16 },
      { type: 'echoShard', w: 16 }, { type: 'shieldMite', w: 12 }, { type: 'tornado', w: 12 }, { type: 'mineLayer', w: 12 },
    ],
    briefing: [
      { who: 'mira', text: '第4章、結晶書庫。記録が結晶化して、宙域そのものが図書館みたいになってる' },
      { who: 'mira', text: '……ねえアオイ。私の記憶の断片が、ここの記録と一致するの。私、もしかして——' },
      { who: 'aoi', text: 'ミラはミラだ。それでいい' },
      { who: 'mira', text: '……うん。ありがとう。行こう、書庫の中枢へ' },
    ],
    bossLines: [
      { who: 'mira', text: '書庫の中枢、マザーコア！ 部位を壊して中心を晒して！' },
      { who: 'echo', text: '書庫を、壊さないでください。ここには、みんなが、います' },
      { who: 'aoi', text: '……壊すのは上書きだけだ。記録は、残す' },
    ],
    clearLines: [
      { who: 'mira', text: '中枢の記録、読めた。エコーはNOISEの圧縮で切り捨てられた記録を守るために生まれたんだね' },
      { who: 'aoi', text: '守り方が、間違ってるだけだ。……あいつと同じで' },
    ],
  },
  {
    name: '深淵アーカイブ', theme: 'abyss', bossForm: 'meteoros', powerStage: 17,
    pool: [
      { type: 'echoShard', w: 20 }, { type: 'archivist', w: 16 }, { type: 'veil', w: 16 },
      { type: 'crystalSerpent', w: 12 }, { type: 'crabWalker', w: 10 }, { type: 'prismTurret', w: 12 }, { type: 'kamikaze', w: 14 },
    ],
    briefing: [
      { who: 'mira', text: '第5章、深淵アーカイブ。上書きが加速してる。このままだと再建網全体が過去に呑まれる' },
      { who: 'echo', text: '再生率、まもなく完全。失われた世界が、戻ります。――戻ります' },
      { who: 'aoi', text: '戻るのは世界じゃない。お前の記録だ' },
    ],
    bossLines: [
      { who: 'mira', text: '記録の山が隕石要塞メテオロスの形を取ってる！ 発射ポッドを先に壊して！' },
      { who: 'aoi', text: '山ごと、現在に戻す' },
    ],
    clearLines: [
      { who: 'mira', text: '上書き、止まった。残るは反響核だけ。……アオイ、故郷の記録、どうする？' },
      { who: 'aoi', text: '決めた。記録は残す。現在は、渡さない' },
    ],
  },
  {
    name: '反響核', theme: 'abyss', bossForm: 'echo', powerStage: 18,
    pool: [
      { type: 'echoShard', w: 24 }, { type: 'veil', w: 18 }, { type: 'archivist', w: 16 },
      { type: 'crystalMoth', w: 14 }, { type: 'diver', w: 14 }, { type: 'tornado', w: 14 },
    ],
    briefing: [
      { who: 'mira', text: '最終章、反響核。ここがエコーの心臓部だよ' },
      { who: 'echo', text: '黒瀬アオイ様。故郷の夕景を、再生いたします。どうぞ、ご覧ください' },
      { who: 'aoi', text: '……綺麗だな。でも、これは記録だ。今の空じゃない' },
      { who: 'aoi', text: 'エコー。記録は残していい。だが現在を上書きするなら――止める' },
    ],
    bossLines: [
      { who: 'mira', text: '反響核エコー！ 両脇の再生ポッドを壊せば本体が開くよ！' },
      { who: 'echo', text: '再生を、止めないで。失われたものが、また、失われてしまいます' },
      { who: 'aoi', text: '失われない。私が、覚えてる' },
    ],
    clearLines: [],
  },
];

const STORY2_INTRO = [
  { who: 'mira', text: '汚染率0%のまま、数か月。景色は戻ったはずだったのに——' },
  { who: 'echo', text: '――こちら帰還門管制。入港手続きを開始します' },
  { who: 'mira', text: '今の通信、存在しない管制官の声だよ。宙域に「反響」が漂ってる' },
  { who: 'aoi', text: '出る。――過去に、現在は渡さない' },
];
const STORY2_ENDING = [
  { who: 'echo', text: '再生が、止まります。……記録は、どうなりますか' },
  { who: 'aoi', text: '残す。書庫に封じて、読みたい者が読める形で' },
  { who: 'mira', text: '上書きじゃなくて、保管だよエコー。記録は過去のもの。現在は、今生きてる人のもの' },
  { who: 'echo', text: '……保管。……それは、失われない、ということですか' },
  { who: 'aoi', text: 'ああ。故郷の夕景も、私が覚えてる限り消えない' },
  { who: 'echo', text: '……承知いたしました。アーカイブは、静かに、保管いたします' },
];
const STORY2_ENDING_RESTORED = [
  { who: 'mira', text: '反響、収まった。景色は一つに戻ったよ。今の景色に' },
  { who: 'aoi', text: '……ああ。故郷と、同じ空だ。でも、今日の空だ' },
  { who: 'mira', text: '帰ったらまず何する？ 前は「寝る」だったよね' },
  { who: 'aoi', text: '……記録庫に寄る。故郷の夕景を、一度だけ見てから寝る' },
  { who: 'mira', text: '了解！ 私も一緒に見る。……私の断片も、そこにあるかもだしね' },
];

// ---------- Registration into shared registries ----------
SCENE_SPEAKERS.echo = { name: 'エコー' };
SCENES.story2Intro = STORY2_INTRO;
SCENES.story2Ending = STORY2_ENDING;
SCENES.story2EndingRestored = STORY2_ENDING_RESTORED;

// New enemy types. Sprites reuse the existing 2x art; behaviour is
// what makes them new. noFire types fire from inside their updater.
ENEMY_DEFS.echoShard = { hp: 3, speedX: 0, speedY: 0.85, fire: 9999, score: 320, sprite: 'weaver', spr2: 'crystalMoth', noFire: true };
ENEMY_DEFS.archivist = { hp: 7, speedX: 0.5, speedY: 0.55, fire: 9999, score: 520, sprite: 'mortar', spr2: 'prismTurret', noFire: true };
ENEMY_DEFS.veil = { hp: 4, speedX: 1.2, speedY: 0.7, fire: 9999, score: 420, sprite: 'weaver', spr2: 'jellyfish', noFire: true };
PURIFY_BY_TYPE.echoShard = 4;
PURIFY_BY_TYPE.archivist = 5;
PURIFY_BY_TYPE.veil = 4;

// echoShard: a mirror drone. Its x chases the reflection of the
// player's x across the screen centre, so dodging sideways drags
// it across your own line. Fires a slow aimed pair on a cadence.
function updateEchoShard(enemy) {
  if (enemy.fireCooldown > 1000) enemy.fireCooldown = 110 + Math.random() * 60;
  const mirrorX = canvas.width - state.player.x;
  enemy.x += clamp(mirrorX - enemy.x, -2.4, 2.4);
  enemy.y += enemy.speedY;
  enemy.fireCooldown -= 1;
  if (enemy.fireCooldown <= 0 && enemy.y > 10) {
    const a = aimedAngle(enemy);
    enemyShot(enemy.x, enemy.y, a - 0.12, 2.7, 'needle');
    enemyShot(enemy.x, enemy.y, a + 0.12, 2.7, 'needle');
    enemy.fireCooldown = 150 + Math.random() * 50;
    playSfx('enemyShot');
  }
}
// archivist: descends to a shelf height, stops, and radiates
// record rings. A priority target: left alone it keeps the
// bullet density up for the whole wave.
function updateArchivist(enemy) {
  if (enemy.fireCooldown > 1000) enemy.fireCooldown = 130 + Math.random() * 60;
  if (enemy.y < 150) {
    enemy.y += enemy.speedY;
  } else {
    enemy.x += Math.sin(enemy.phase * 0.8) * 0.7;
    enemy.fireCooldown -= 1;
    if (enemy.fireCooldown <= 0) {
      fireRing(enemy, 10, 2.0, enemy.phase);
      enemy.fireCooldown = 170 + Math.random() * 40;
      playSfx('enemyShot');
    }
  }
  if (enemy.x < 30 || enemy.x > canvas.width - 30) enemy.x = clamp(enemy.x, 30, canvas.width - 30);
}
// veil: drifts down, then blink-hops sideways (leaving a fading
// afterimage) and snipes from the landing point.
function updateVeil(enemy) {
  if (enemy.modeTimer === undefined || enemy.modeTimer === null) enemy.modeTimer = 100 + Math.floor(Math.random() * 60);
  enemy.y += enemy.speedY;
  enemy.x += Math.sin(enemy.phase * 1.6) * 1.1;
  if (enemy.x < 24 || enemy.x > canvas.width - 24) enemy.x = clamp(enemy.x, 24, canvas.width - 24);
  enemy.modeTimer -= 1;
  if (enemy.modeTimer <= 0 && enemy.y > 30) {
    spawnParticles(enemy.x, enemy.y, { count: 8, colors: ['#aefcff', '#cf68ff', '#ffffff'], speed: 1.8, size: 1.6, gravity: 0 });
    const dir = Math.random() < 0.5 ? -1 : 1;
    enemy.x = clamp(enemy.x + dir * (70 + Math.random() * 60), 30, canvas.width - 30);
    spawnParticles(enemy.x, enemy.y, { count: 8, colors: ['#aefcff', '#cf68ff', '#ffffff'], speed: 1.8, size: 1.6, gravity: 0 });
    enemyShot(enemy.x, enemy.y, aimedAngle(enemy), 3.0, 'needle');
    enemy.modeTimer = 120 + Math.floor(Math.random() * 60);
    playSfx('enemyShot');
  }
}
CUSTOM_UPDATERS.echoShard = updateEchoShard;
CUSTOM_UPDATERS.archivist = updateArchivist;
CUSTOM_UPDATERS.veil = updateVeil;

// ---------- New boss: 反響核エコー ----------
BOSS_FORMS.echo = {
  name: '反響核エコー', sprite: 'bossAvatar', scale: 3, hpMul: 1.5, homeY: 132,
  boxW: 150, boxH: 128, podDx: 108, podDy: 24, podBoxW: 46, podBoxH: 46,
};

// Pattern cycle = "record playback": each beat replays a past
// boss's signature shape (guardian fan / avatar radial / cruiser
// spiral / aimed snipe). Live pods add their own aimed shots;
// with both pods down the core summons echoShards instead.
function spawnEchoPattern(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  const phase = boss.attackPhase % 4;
  if (phase === 0) {
    for (let i = -5; i <= 5; i += 1) {
      if (i === 0) continue;
      state.enemyBullets.push({ x: boss.x, y: boss.y + 48, vx: i * 0.58 * speedMul, vy: (2.6 + Math.abs(i) * 0.16) * speedMul });
    }
  } else if (phase === 1) {
    boss.burstCounter = (boss.burstCounter || 0) + 0.6;
    for (let i = 0; i < 14; i += 1) {
      const a = boss.burstCounter + (Math.PI * 2 * i) / 14;
      state.enemyBullets.push({ x: boss.x, y: boss.y + 24, vx: Math.cos(a) * 2.5 * speedMul, vy: (Math.sin(a) * 2.5 + 0.7) * speedMul });
    }
  } else if (phase === 2) {
    boss.spiralAngle = (boss.spiralAngle || 0) + 0.5;
    for (const off of [0, Math.PI]) {
      const a = boss.spiralAngle + off;
      state.enemyBullets.push({ x: boss.x, y: boss.y + 30, vx: Math.cos(a) * 2.7 * speedMul, vy: (Math.sin(a) * 2.7 + 0.6) * speedMul });
    }
    boss.pendingBurst = 10; // second spiral beat, ticked in updateEchoBoss
  } else {
    const angle = Math.atan2(state.player.y - boss.y, state.player.x - boss.x);
    for (let i = -2; i <= 2; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: boss.y + 40, vx: Math.cos(angle + i * 0.14) * 3.2 * speedMul, vy: Math.sin(angle + i * 0.14) * 3.2 * speedMul, kind: 'needle' });
    }
  }
  const livePods = bossPodPositions(boss).filter((_, i) => {
    const part = (boss.parts || [])[i];
    return part && part.alive;
  });
  for (const pod of livePods) {
    const a = Math.atan2(state.player.y - pod.y, state.player.x - pod.x);
    state.enemyBullets.push({ x: pod.x, y: pod.y, vx: Math.cos(a) * 2.8 * speedMul, vy: Math.sin(a) * 2.8 * speedMul });
  }
  boss.attackPhase = (boss.attackPhase + 1) % 4;
  playSfx('enemyShot');
}

function updateEchoBoss(boss) {
  const podsAlive = bossPartsAlive(boss);
  if (podsAlive) {
    // Anchored playback: slow sine strafe inside the margins.
    boss.strafePhase = (boss.strafePhase || 0) + 0.009;
    boss.x = canvas.width / 2 + Math.sin(boss.strafePhase) * (canvas.width / 2 - 180);
    boss.bobPhase = (boss.bobPhase || 0) + 0.03;
    boss.y = (boss.homeY || 132) + Math.sin(boss.bobPhase) * 9;
  } else {
    // Core exposed: mirror movement — the core traces the
    // reflection of the player's x, like its echoShards.
    const mirrorX = canvas.width - state.player.x;
    boss.x += clamp(mirrorX - boss.x, -2.0, 2.0);
    boss.bobPhase = (boss.bobPhase || 0) + 0.045;
    boss.y = (boss.homeY || 132) + Math.sin(boss.bobPhase) * 12;
    boss.summonCooldown -= 1;
    if (boss.summonCooldown <= 0) {
      if (state.enemies.length < 5) spawnEnemy('echoShard', boss.x + (Math.random() - 0.5) * 160, boss.y + 56);
      boss.summonCooldown = 300;
    }
  }
  if (boss.pendingBurst > 0) {
    boss.pendingBurst -= 1;
    if (boss.pendingBurst === 0) {
      const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
      boss.spiralAngle = (boss.spiralAngle || 0) + 0.5;
      for (const off of [0, Math.PI]) {
        const a = boss.spiralAngle + off;
        state.enemyBullets.push({ x: boss.x, y: boss.y + 30, vx: Math.cos(a) * 2.7 * speedMul, vy: (Math.sin(a) * 2.7 + 0.6) * speedMul });
      }
    }
  }
  tickBossDesperation(boss);
  boss.fireCooldown -= 1;
  if (boss.fireCooldown <= 0) {
    spawnEchoPattern(boss);
    boss.fireCooldown = podsAlive ? 34 : 27;
  }
}

// Desperation: a full "record replay" — ring + fan + needle snipe
// in one beat, announced by the shared telegraph.
function spawnEchoDesperation(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  boss.burstCounter = (boss.burstCounter || 0) + 0.45;
  for (let i = 0; i < 16; i += 1) {
    const a = boss.burstCounter + (Math.PI * 2 * i) / 16;
    state.enemyBullets.push({ x: boss.x, y: boss.y + 20, vx: Math.cos(a) * 2.4 * speedMul, vy: (Math.sin(a) * 2.4 + 0.6) * speedMul });
  }
  for (let i = -4; i <= 4; i += 1) {
    state.enemyBullets.push({ x: boss.x, y: boss.y + 48, vx: i * 0.62 * speedMul, vy: (3.0 + Math.abs(i) * 0.1) * speedMul, kind: 'needle' });
  }
  playSfx('enemyShot');
}

function drawEchoBoss(boss) {
  const podsAlive = bossPartsAlive(boss);
  // Playback rings: concentric ellipses rotating in opposite
  // directions — the archive's record grooves.
  ctx.save();
  for (let r = 0; r < 3; r += 1) {
    const rx = 62 + r * 17 + Math.sin(state.time * 0.05 + r) * 3;
    ctx.strokeStyle = r === 1 ? 'rgba(174,252,255,0.75)' : 'rgba(139,70,255,0.55)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#8b46ff'; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(boss.x, boss.y, rx, rx * 0.62, Math.sin(state.time * 0.02) * 0.25, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Core: a pale archive crystal — bright while shielded by the
  // pods, hot magenta once exposed.
  const coreR = 17 + Math.sin(boss.corePulse || 0) * 3;
  ctx.save();
  ctx.shadowColor = podsAlive ? '#aefcff' : '#ff4f8a';
  ctx.shadowBlur = 20;
  const cg = ctx.createRadialGradient(boss.x, boss.y, 0, boss.x, boss.y, coreR * 1.9);
  cg.addColorStop(0, 'rgba(255,255,255,0.98)');
  cg.addColorStop(0.4, podsAlive ? 'rgba(110,231,255,0.9)' : 'rgba(255,79,138,0.92)');
  cg.addColorStop(1, 'rgba(139,70,255,0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(boss.x, boss.y, coreR * 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Diamond shard above/below the core (the archive's needle).
  ctx.save();
  ctx.fillStyle = podsAlive ? '#dff8ff' : '#ffd7e6';
  ctx.shadowColor = '#aefcff'; ctx.shadowBlur = 8;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(boss.x, boss.y + s * 58);
    ctx.lineTo(boss.x - 9, boss.y + s * 30);
    ctx.lineTo(boss.x + 9, boss.y + s * 30);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (boss.flash > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(boss.x, boss.y, 44, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Playback pods: rotating diamonds; destroyed pods go dark.
  bossPodPositions(boss).forEach((pod, i) => {
    const part = (boss.parts || [])[i];
    const alive = part && part.alive;
    ctx.save();
    ctx.translate(pod.x, pod.y);
    ctx.rotate(state.time * 0.04 * (i === 0 ? 1 : -1));
    ctx.fillStyle = alive ? '#3a2a66' : 'rgba(22,16,28,0.92)';
    ctx.strokeStyle = alive ? '#aefcff' : 'rgba(120,110,130,0.8)';
    ctx.lineWidth = 2;
    ctx.shadowColor = alive ? '#6ee7ff' : 'transparent';
    ctx.shadowBlur = alive ? 12 : 0;
    ctx.beginPath();
    ctx.moveTo(0, -22); ctx.lineTo(16, 0); ctx.lineTo(0, 22); ctx.lineTo(-16, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (alive) {
      ctx.fillStyle = '#aefcff';
      ctx.beginPath(); ctx.arc(0, 0, 5 + Math.sin(state.time * 0.2) * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    if (part && part.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
  drawBossNameLabel(boss, -76);
}

// ---------- Wrappers over shared behaviour ----------
const story2OrigWavePool = wavePool;
wavePool = function (stage) {
  if (state.story2) return story2ChapterDef().pool.map((e) => ({ ...e }));
  return story2OrigWavePool(stage);
};
// R46: installNoiseV4() runs at game.js boot, AFTER this module,
// and wraps wavePool again to append its extra enemy types by
// stage. Left as-is, that outer wrapper would inject noise-v4
// types into the authored chapter rosters (chapter power stages
// 13-18 clear every stage gate). So wrap the installer: once it
// has run, put the story-2 roster check back on the outside.
// Outside a story-2 run the chain is exactly the noise-v4 one.
if (typeof installNoiseV4 === 'function') {
  const story2OrigInstallNoiseV4 = installNoiseV4;
  installNoiseV4 = function () {
    story2OrigInstallNoiseV4();
    const poolAfterNoiseV4 = wavePool;
    wavePool = function (stage) {
      if (state.story2) return story2ChapterDef().pool.map((e) => ({ ...e }));
      return poolAfterNoiseV4(stage);
    };
  };
}
const story2OrigBossFormForStage = bossFormForStage;
bossFormForStage = function (stage) {
  if (state.story2) return story2ChapterDef().bossForm;
  return story2OrigBossFormForStage(stage);
};
const story2OrigSpawnBossPattern = spawnBossPattern;
spawnBossPattern = function () {
  if (state.boss && state.boss.form === 'echo') { spawnEchoPattern(state.boss); return; }
  story2OrigSpawnBossPattern();
};
const story2OrigSpawnDesperation = spawnDesperationAttack;
spawnDesperationAttack = function (boss) {
  if (boss && boss.form === 'echo') { spawnEchoDesperation(boss); return; }
  story2OrigSpawnDesperation(boss);
};

// ---------- Mode flow ----------
function story2ChapterDef() {
  const idx = state.story2 ? state.story2.chapter - 1 : 0;
  return STORY2_CHAPTERS[clamp(idx, 0, STORY2_CHAPTERS.length - 1)];
}
function story2Theme() {
  return state.story2 ? story2ChapterDef().theme : null;
}
function story2BriefingLines() {
  const lines = story2ChapterDef().briefing.slice();
  for (const g of gimmicksForStage(state.stage)) {
    if (GIMMICK_BRIEFING_LINES[g]) lines.push(GIMMICK_BRIEFING_LINES[g]);
  }
  return lines;
}
function story2BossLines() {
  return story2ChapterDef().bossLines.slice();
}
function story2Record() {
  if (!profile.story2 || typeof profile.story2 !== 'object') {
    profile.story2 = { clears: 0, bestScore: 0, bestChapter: 0 };
  }
  // R44: keep the record inside its authored ranges even if the
  // stored profile was hand-edited after load.
  const rec = profile.story2;
  for (const k of ['clears', 'bestScore', 'bestChapter']) {
    rec[k] = Number.isFinite(rec[k]) ? Math.max(0, Math.floor(rec[k])) : 0;
  }
  rec.bestChapter = clamp(rec.bestChapter, 0, STORY2_CHAPTERS.length);
  return rec;
}
function story2Unlocked() {
  const save = loadProgress();
  return state.campaignCleared || !!(save && save.campaignCleared);
}

function startStory2() {
  if (pwaStartLocked()) return;
  // R45: the unlock guard lives in the start function itself, not
  // only in the title button's visibility.
  if (!story2Unlocked()) return;
  if (state.story2) return;
  applySettingsFromUI();
  ensureAudio();
  state.started = true;
  refreshPwaUpdateNotice();
  setInGame(true);
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  // R43: the mode state exists from the first intro frame, so
  // saveProgress / existing-record guards cover the intro and the
  // reset alike (back-to-title mid-intro cannot write the
  // campaign save). resetGame preserves a `starting` story-2
  // state; the callback below finalizes it.
  state.story2 = { chapter: 1, cleared: false, finished: false, starting: true };
  playScene(SCENES.story2Intro, () => {
    resetGame(STORY2_CHAPTERS[0].powerStage, 0, 3);
    state.story2 = { chapter: 1, cleared: false, finished: false };
    state.waveInStage = 1;
    state.enemies = [];
    setupGimmicksForStage();
    spawnWave();
    syncBgmPlayback();
    playScene(story2BriefingLines(), null);
  });
}

// Chapter clear (chapters 1-5; the finale routes to story2Ending
// from the boss-defeat hook instead). Mirrors the campaign stage
// transition minus its record bookkeeping: bonus, next chapter
// setup, clear+briefing scene, purification reset on scene end.
// No campaign save, no existing-stat updates (R42).
// R48: first determination wins. Within one frame the player-hit
// checks run before the boss-defeat block, so a same-frame death
// latches outcome='dead' in playerHit and a chapter clear / ending
// resolved later in that frame must not also determine victory.
// 'chapter' only latches while its transition scene is up, so a
// cancelled scene cannot wedge later chapters.
function story2OutcomeLatched() {
  if (!state.story2 || state.story2.finished) return true;
  const o = state.story2.outcome;
  return o === 'dead' || o === 'cleared' || (o === 'chapter' && state.cutscene);
}

function story2ChapterClear() {
  if (story2OutcomeLatched()) return;
  state.story2.outcome = 'chapter';
  const cleared = story2ChapterDef();
  // R42: existing lifetime stats / achievements / daily missions
  // are not updated by story 2; only the per-stage flags reset.
  state.stageDamageTaken = false;
  state.stageBombUsed = false;
  state.stageLifeLost = false;
  state.story2.chapter += 1;
  const rec = story2Record();
  rec.bestChapter = clamp(Math.max(rec.bestChapter, state.story2.chapter), 0, STORY2_CHAPTERS.length);
  saveProfile();
  state.stage = story2ChapterDef().powerStage;
  state.waveInStage = 1;
  state.score += 3000;
  state.bombs = Math.min(bombCap(), state.bombs + 1);
  setupGimmicksForStage();
  spawnWave();
  playScene([...cleared.clearLines, ...story2BriefingLines()], () => {
    // R48: the chapter transition is over; release the latch so the
    // next chapter can determine its own outcome.
    if (state.story2) state.story2.outcome = null;
    resetPurificationForStage();
  });
}

function story2Ending() {
  // R48: see story2OutcomeLatched — a same-frame death already
  // determined defeat; do not record a clear on top of it.
  if (story2OutcomeLatched()) return;
  state.story2.outcome = 'cleared';
  state.story2.cleared = true;
  state.ending = true;
  // R42: as in story2ChapterClear — flags reset, records stay
  // inside profile.story2 only.
  state.stageDamageTaken = false;
  state.stageBombUsed = false;
  state.stageLifeLost = false;
  const rec = story2Record();
  rec.clears += 1;
  rec.bestChapter = STORY2_CHAPTERS.length;
  rec.bestScore = Math.max(rec.bestScore, state.score);
  saveProfile();
  stopBgm();
  state.enemies = [];
  state.enemyBullets = [];
  pendingEnemySpawns.length = 0;
  playScene(SCENES.story2Ending, () => {
    playScene(SCENES.story2EndingRestored, () => story2ShowResults(true));
  });
}

// Death ends the run (no continues, boss-rush style); records
// persist in the profile only.
function story2Finish(cleared) {
  if (!state.story2 || state.story2.finished) return;
  // R48: a latched clear is final — a late defeat determination
  // must not overwrite the victory results.
  if (!cleared && state.story2.outcome === 'cleared') return;
  state.story2.finished = true;
  state.running = false;
  stopBgm();
  const rec = story2Record();
  rec.bestChapter = clamp(Math.max(rec.bestChapter, state.story2.chapter), 0, STORY2_CHAPTERS.length);
  rec.bestScore = Math.max(rec.bestScore, state.score);
  saveProfile();
  story2ShowResults(cleared);
}

function story2ShowResults(cleared) {
  const rec = story2Record();
  if (rushTitleEl) rushTitleEl.textContent = cleared ? 'STORY 2 CLEAR' : 'STORY 2 RESULT';
  if (rushSubEl) {
    rushSubEl.textContent = cleared
      ? '反響宙域 ― 記録は残し、現在を取り戻した'
      : `第${state.story2 ? state.story2.chapter : 1}章「${story2ChapterDef().name}」で力尽きた`;
  }
  if (rushStatsEl) {
    const rows = [
      ['到達章', `${state.story2 ? state.story2.chapter : 1} / ${STORY2_CHAPTERS.length}`],
      ['SCORE', String(state.score).padStart(6, '0')],
      ['TIME', formatPlayTime(state.playFrames)],
      ['クリア回数', `${rec.clears}`],
      ['ベストスコア', rec.bestScore.toLocaleString('ja-JP')],
    ];
    rushStatsEl.innerHTML = rows
      .map(([k, v]) => `<div class="ending-stat"><span>${k}</span><strong>${v}</strong></div>`)
      .join('');
  }
  if (rushPanel) rushPanel.classList.remove('hidden');
  playSfx('powerup');
}

// Title entry + records line. Elements live in index.html; refs
// are taken here so game-defs.js stays untouched.
const story2Button = document.getElementById('story2Button');
const story2RewardEl = document.getElementById('story2Reward');
if (story2Button) story2Button.addEventListener('click', startStory2);
function story2RefreshTitle() {
  if (story2Button) story2Button.hidden = !story2Unlocked();
}
function story2RenderReward() {
  if (!story2RewardEl) return;
  const rec = story2Record();
  story2RewardEl.className = `phantom-reward${rec.clears > 0 ? ' unlocked' : ''}`;
  story2RewardEl.textContent = rec.clears > 0
    ? `STORY 2 CLEAR済（${rec.clears}回）／ ベストスコア ${rec.bestScore.toLocaleString('ja-JP')}`
    : rec.bestChapter > 0
      ? `到達：第${rec.bestChapter}章「${STORY2_CHAPTERS[rec.bestChapter - 1].name}」`
      : 'キャンペーンクリアで解放（反響宙域・全6章）';
}
