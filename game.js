const canvas = document.getElementById('game');
// `let`, not `const`: drawPurifiedBackground temporarily points this
// at the purification buffer's context while the background scene is
// rendered at tier resolution (Round 26), then restores it.
let ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const hitsEl = document.getElementById('hits');
const stageEl = document.getElementById('stage');
const waveEl = document.getElementById('wave');
const weaponEl = document.getElementById('weapon');
const comboEl = document.getElementById('combo');
const bossBar = document.getElementById('bossBar');
const bossLabel = document.getElementById('bossLabel');
const grazeEl = document.getElementById('graze');
const purifyBar = document.getElementById('purifyBar');
const purifyPct = document.getElementById('purifyPct');
const bombMeter = document.getElementById('bombMeter');
const lifeMeter = document.getElementById('lifeMeter');

const menuPanel = document.getElementById('menuPanel');
const startButton = document.getElementById('startButton');
const continueButton = document.getElementById('continueButton');

const difficultySelect = document.getElementById('difficulty');
const controlModeSelect = document.getElementById('controlMode');
const autoFireInput = document.getElementById('autoFire');
const screenShakeInput = document.getElementById('screenShake');
const soundEnabledInput = document.getElementById('soundEnabled');
// Round 18: volume sliders + performance mode + code apply button.
const bgmVolumeInput = document.getElementById('bgmVolume');
const seVolumeInput = document.getElementById('seVolume');
const bgmVolumeVal = document.getElementById('bgmVolumeVal');
const seVolumeVal = document.getElementById('seVolumeVal');
const qualityInput = document.getElementById('qualityMode');
const debugCodeApply = document.getElementById('debugCodeApply');
const debugCodeFeedback = document.getElementById('debugCodeFeedback');
const playerSkinSelect = document.getElementById('playerSkin');
const debugModeInput = document.getElementById('debugMode');
const invincibleModeInput = document.getElementById('invincibleMode');

const touchHud = document.getElementById('touchHud');
const stickBase = document.getElementById('stickBase');
const stickKnob = document.getElementById('stickKnob');
const touchShoot = document.getElementById('touchShoot');
const touchBomb = document.getElementById('touchBomb');
const touchPause = document.getElementById('touchPause');
const touchRestart = document.getElementById('touchRestart');
const touchTitle = document.getElementById('touchTitle');
const debugPanel = document.getElementById('debugPanel');
const backToTitleButton = document.getElementById('backToTitleButton');
const shipCards = document.querySelectorAll('.ship-card');
const cutsceneEl = document.getElementById('cutscene');
const csPortrait = document.getElementById('csPortrait');
const csName = document.getElementById('csName');
const csText = document.getElementById('csText');
const csSkip = document.getElementById('csSkip');
const commsToast = document.getElementById('commsToast');
const commsToastPortrait = document.getElementById('commsToastPortrait');
const commsToastText = document.getElementById('commsToastText');
const miraSupportEl = document.getElementById('miraSupport');
const upgradePanel = document.getElementById('upgradePanel');
const upgradeMiraEl = document.getElementById('upgradeMira');
const upgradeCardsEl = document.getElementById('upgradeCards');
const endingPanel = document.getElementById('endingPanel');
const endingStatsEl = document.getElementById('endingStats');
const endingTitleButton = document.getElementById('endingTitleButton');
const endlessButton = document.getElementById('endlessButton');
// Round 23: boss-rush title entry + results panel elements.
const bossRushButton = document.getElementById('bossRushButton');
const rushPanel = document.getElementById('rushPanel');
const rushTitleEl = document.getElementById('rushTitle');
const rushSubEl = document.getElementById('rushSub');
const rushStatsEl = document.getElementById('rushStats');
const rushTitleButton = document.getElementById('rushTitleButton');
const bossRushRewardEl = document.getElementById('bossRushReward');
const settingsButton = document.getElementById('settingsButton');
const settingsPanel = document.getElementById('settingsPanel');
const settingsClose = document.getElementById('settingsClose');
const helpButton = document.getElementById('helpButton');
const helpPanel = document.getElementById('helpPanel');
const helpClose = document.getElementById('helpClose');
const recordsButton = document.getElementById('recordsButton');
const recordsPanel = document.getElementById('recordsPanel');
const recordsClose = document.getElementById('recordsClose');
const missionDateEl = document.getElementById('missionDate');
const missionListEl = document.getElementById('missionList');
const achievementGridEl = document.getElementById('achievementGrid');
const achievementCountEl = document.getElementById('achievementCount');
const paintRowEl = document.getElementById('paintRow');
const phantomRewardEl = document.getElementById('phantomReward');
const achievementToastEl = document.getElementById('achievementToast');
const achievementToastTitleEl = document.getElementById('achievementToastTitle');
const achievementToastTextEl = document.getElementById('achievementToastText');
// Round 13: debug menu (code-unlocked) elements.
const bossHpText = document.getElementById('bossHpText');
const debugOpenButton = document.getElementById('debugOpenButton');
const debugOpenButtonHud = document.getElementById('debugOpenButtonHud');
const debugCodeInput = document.getElementById('debugCodeInput');
const debugCodeState = document.getElementById('debugCodeState');
const debugMenuPanel = document.getElementById('debugMenuPanel');
const debugMenuClose = document.getElementById('debugMenuClose');
const dbgShowHpInput = document.getElementById('dbgShowHp');
const dbgInvincibleInput = document.getElementById('dbgInvincible');
const dbgInfBombsInput = document.getElementById('dbgInfBombs');
const dbgStageInput = document.getElementById('dbgStageInput');
const dbgStageStart = document.getElementById('dbgStageStart');
const dbgUpgradeList = document.getElementById('dbgUpgradeList');
const castAoi = document.getElementById('castAoi');
const castMira = document.getElementById('castMira');
const castGreeting = document.getElementById('castGreeting');

const SAVE_KEY = 'neo-pixel-assault-save-v2';
// Round 25 (PWA): the app version shown in the settings modal. It
// MUST match CACHE_VERSION in sw.js — the two are the single bump
// point for a release (see docs/pwa.md). Bump both, in one commit,
// whenever any cached file changes.
const BUILD_VERSION = '26.0.0';
// Round 25 review (R03e): the save-import freeze flag. Declared
// with var at the top on purpose: the boot sequence reaches
// saveProfile() (via ensureDaily) BEFORE the PWA section at the
// end of this file evaluates, and a let/const there would still be
// in its temporal dead zone. As a var it reads as undefined
// (unfrozen) until the PWA section assigns it.
var pwaImportFrozen = false;
const WAVES_PER_STAGE = 5;
// Round 15: waves field three times the old headcount, released
// from a spawn queue in small staggered sub-groups instead of one
// instant block, so the screen stays readable (and the frame rate
// holds) while the total pressure triples. A wave is only clear
// once the queue has fully drained AND every released enemy is
// gone. The concurrent cap keeps the release valve shut while the
// field is crowded; the fire-density scale lengthens individual
// enemies' shot intervals as the crowd grows, so tripling the cast
// does not triple the bullet count.
const WAVE_COUNT_MUL = 3;
const SPAWN_CHUNK = 5; // enemies per release
const SPAWN_INTERVAL_MIN = 42; // frames between releases
const SPAWN_INTERVAL_MAX = 68;
const SPAWN_CONCURRENT_CAP = 26; // release pauses at/above this many live enemies
const ENEMY_FIRE_CROWD_START = 14; // crowd size where fire intervals start stretching
const ENEMY_FIRE_CROWD_MAX = 1.7; // interval multiplier at a full field
// Round 15: every boss form's TOTAL HP is multiplied (the part
// splits — guardian 30/30/40, cruiser 25/25/50, mother 18x4/28 —
// are percentages of the total, so they scale with it, and the
// bomb rules are %-of-pool, so they stay proportional). Player
// damage numbers are unchanged.
// Round 16: the multiplier drops from 100 to 50 — at x100 the
// fights outstayed their welcome; x50 keeps them epic (guardian
// stage 1: 47 -> 2350) without the slog.
// Round 19: totals scale again, to 2/3 of the round-16 values —
// the multiplier becomes 100/3 and both creation sites round the
// product, so every total stays an integer (guardian stage 1:
// 47 -> 1567; mother stage 4: 17 -> 567; NOISE本体 stage 12:
// 251 -> 8367). Part splits are percentages applied after this,
// so they stay exact.
const BOSS_HP_MUL = 100 / 3;
// Round 15: the stage background is no longer a player setting —
// it rotates automatically with the stage number across five
// themes (the old three plus the crystal field and the abyss).
const STAGE_THEMES = ['nebula', 'grid', 'sunset', 'crystal', 'abyss'];
// Round 11: the campaign is 12 stages. Clearing stage 12's boss
// (NOISE本体) ends the campaign with the ending sequence; stages
// 13+ are the unlocked endless sectors.
const CAMPAIGN_FINAL_STAGE = 12;
const PLAYER_SCALE = 3;
const ENEMY_SCALE = 3;
const BOSS_SCALE = 3;
const BGM_FILE = 'Untitled.mp3';
// Golden core (gold-enemy drop only): OVERDRIVE lasts 12s of game time.
const OVERDRIVE_FRAMES = 12 * 60;
// Bomb tuning (round 5 nerf): strong against small fry, no longer a
// guaranteed full wipe. Tanks are armoured and take reduced blast
// damage; the boss takes ~10% of its max HP (min 4).
const BOMB_ENEMY_DAMAGE = 6;
const BOMB_TANK_DAMAGE = 3;

// ---------- Round 8: purification / graze / time dilation ----------
// The core loop of the game: 「撃つたびに、世界の解像度が戻っていく」.
// Each stage starts at 0% purification; kills and grazes restore the
// sector, the boss kill completes it, and the world visibly sharpens
// across 5 tiers (see drawPurifiedBackground).
const PURIFY_BY_TYPE = { tank: 4, splitter: 4, mortar: 4, gold: 10, crystalMoth: 4, prismTurret: 4, crabWalker: 4, crystalSerpent: 4, tornado: 4, mineLayer: 4 };
const PURIFY_DEFAULT = 2;
const PURIFY_GRAZE = 1;
const PURIFY_BONUS_SCORE = 5000;
// Mira speaks at these thresholds (once each per stage); Aoi speaks
// at 100%. Keys are purification percentages.
const PURIFY_TOASTS = {
  25: '浄化率25%！ 景色の解像度、戻り始めてるよ',
  50: '浄化率50%！ 星が増えてきた。あと半分！',
  75: '浄化率75%！ ノイズが薄れてる。このまま押し切って！',
};
const PURIFY_TOAST_BITS = { 25: 1, 50: 2, 75: 4 };
const AOI_PURIFIED_LINE = '解像度、戻った';
// Background render scale per purification tier (0..4). Tier 4 is
// native resolution (no pixelation pass at all).
const PURIFY_BG_SCALES = [1 / 8, 1 / 5, 1 / 3, 1 / 2, 1];
// Star richness per tier: fraction of stars drawn and alpha factor.
const PURIFY_STAR_FRAC = [0.45, 0.6, 0.75, 0.9, 1];
const PURIFY_STAR_ALPHA = [0.4, 0.6, 0.78, 0.9, 1];
const PURIFY_SWEEP_FRAMES = 26;
const PURIFIED_BANNER_FRAMES = 170;
// Graze: an enemy bullet passing within this many px of the player
// hitbox (without touching it) counts as a graze.
const GRAZE_RANGE = 24;
const GRAZE_CHAIN_CAP = 8;

// ---------- Fix v12: danmaku core hitbox + upgrade pacing ----------
// The player's collision box is a small core at the ship's centre
// (classic danmaku practice): the sprite is ~66x60, but only this
// 14x14 core can be hit. Graze is measured from this box's edge, so
// the graze ring hugs the core. Pickups keep using the full sprite
// box (getPlayerSpriteBounds) so they stay forgiving.
const PLAYER_HITBOX_W = 14;
const PLAYER_HITBOX_H = 14;
const PLAYER_CORE_RING_R = 7; // drawn marker ring radius (= hitbox half-width)
const PLAYER_CORE_DOT_R = 3;
// Upgrade pacing: the choice no longer slams in on the same frame
// as the wave clear. A WAVE CLEAR beat plays first, the cards fade
// in with input locked briefly (a finger still holding SHOT from
// the clear cannot fat-finger a card), the pick is highlighted, and
// a short READY beat plays before the next wave drops. ~2.1s added.
const UPGRADE_BANNER_FRAMES = 54; // ~0.9s WAVE CLEAR beat
const UPGRADE_INPUT_LOCK_FRAMES = 30; // ~0.5s no-input window on the cards
const UPGRADE_PICK_FRAMES = 30; // ~0.5s chosen-card highlight
const UPGRADE_READY_FRAMES = 42; // ~0.7s READY beat before the wave
// HUD meters: the bomb/life tracks always render this many slots
// (bomb max = cap 7: 5 base + 2 from the bomb upgrade), so the
// meters row can never change width when a count changes.
const BOMB_METER_SLOTS = 7;
const LIFE_METER_SLOTS = 5;

// ---------- Round 9: wave-between upgrades + Mira support ----------
// The plan's second pillar: give the player decisions, and put Mira
// inside the gameplay instead of only in cutscenes. Upgrades are a
// per-run build: chosen after each non-boss wave, kept until the run
// ends (game over / back to title / new game all funnel through
// resetGame, which zeroes them). Round 9's rule was that Continue
// restored stage + score only and the build started over; Round 22
// reverses that — the build is part of the run save now, and
// Continue (title or game-over restart) restores it through the
// same resetGame path. New Game and the endless entry still start
// un-upgraded: they pass no saved build.
// Stat composition rule: upgrade effects are computed from the ship's
// base stats at the point of use, and OVERDRIVE multiplies on top, so
// the two systems never fight (power: (base + 0.5/lv) x OD; cooldown:
// base x 0.88^lv x OD; speed: base x (1 + 0.08/lv) x OD).
const UPGRADE_DEFS = [
  { id: 'rapid', name: '連射アップ', max: 4, desc: '連射間隔 ×0.88', glyph: [
    '....9......',
    '...99......',
    '..99.......',
    '.999999....',
    '...99......',
    '..99.......',
    '.99........',
    '99.........',
  ] },
  { id: 'power', name: '火力アップ', max: 4, desc: '弾の威力 +0.5', glyph: [
    '....9......',
    '...999.....',
    '...999.....',
    '...eee.....',
    '...eee.....',
    '...eee.....',
    '...e7e.....',
    '....7......',
  ] },
  { id: 'spread', name: '拡散ショット', max: 2, desc: '斜め弾を追加（段階式）', glyph: [
    'k....k....k',
    '.k...k...k.',
    '..k..k..k..',
    '...k.k.k...',
    '....kkk....',
    '.....k.....',
    '.....k.....',
  ] },
  { id: 'speed', name: '機動力アップ', max: 3, desc: '移動速度 +8%', glyph: [
    '...........',
    '.tttt......',
    '.....tttt..',
    '.tttttttt..',
    '.....tttt..',
    '.tttt......',
    '...........',
  ] },
  // The game's shield is a timed barrier (shield pickup / Mira save),
  // not a charge pool, so "capacity" is its duration: +90 frames per
  // level on pickups, +30 on Mira's save shield.
  { id: 'shield', name: 'シールド強化', max: 3, desc: 'シールド持続時間アップ', glyph: [
    '..kkkkkkk..',
    '.k3333333k.',
    'k333333333k',
    'k333333333k',
    '.k3333333k.',
    '..k33333k...',
    '...k333k...',
    '....kkk....',
    '.....k.....',
  ] },
  { id: 'bomb', name: 'ボム増設', max: 2, desc: 'ボム+1＆所持上限アップ', glyph: [
    '......99...',
    '.......9...',
    '......9....',
    '....jjj....',
    '..jjjjjjj..',
    '.jjijjjjjj.',
    '.jjjjjjjjj.',
    '.jjjjjjjjj.',
    '..jjjjjjj..',
    '....jjj....',
  ] },
  { id: 'graze', name: 'グレイズ拡大', max: 2, desc: 'グレイズ判定 +8px', glyph: [
    '...aaaaa...',
    '..a.....a..',
    '.a.......a.',
    'a....f....a',
    'a...fff...a',
    'a....f....a',
    '.a.......a.',
    '..a.....a..',
    '...aaaaa...',
  ] },
  { id: 'purify', name: '浄化ブースト', max: 1, desc: '浄化の上昇量 ×1.5', glyph: [
    '.....6.....',
    '.....6.....',
    '..6..6..6..',
    '...66666...',
    '66666f66666',
    '...66666...',
    '..6..6..6..',
    '.....6.....',
    '.....6.....',
  ] },
];
// One-shot offers used to fill the card row when fewer than three
// real upgrades remain (deep in a run): always applicable in some
// form, never capped. Round 22: once no real upgrades remain at
// all, these three are the whole row (see buildUpgradeOffers).
const UPGRADE_FALLBACKS = {
  fbScore: { id: 'fbScore', name: 'スコアボーナス', desc: 'スコア +2000', glyph: [
    '.....9.....',
    '....999....',
    '....999....',
    '99999999999',
    '.999999999.',
    '..9999999..',
    '..999.999..',
    '.99.....99.',
  ] },
  fbRepair: { id: 'fbRepair', name: '緊急修理', desc: '残機 +1', glyph: [
    '....666....',
    '....666....',
    '....666....',
    '.666666666.',
    '.666666666.',
    '....666....',
    '....666....',
    '....666....',
  ] },
  fbBomb: { id: 'fbBomb', name: 'ボム補給', desc: 'ボム +1', glyph: null }, // reuses the bomb glyph
};
UPGRADE_FALLBACKS.fbBomb.glyph = UPGRADE_DEFS.find((d) => d.id === 'bomb').glyph;
const UPGRADE_FALLBACK_SCORE = 2000;
const UPGRADE_MIRA_LINES = [
  'ウェーブクリア！ 拾った資材で機体を改修できるよ。どれにする？',
  '強化の時間だよ、アオイ。好きなのを選んで',
  '次のウェーブはもっと硬いよ。備え、忘れずにね',
  'ふふ、選ぶ楽しみってやつだね。慎重にどうぞ',
  'その調子！ ついでに機体も育てちゃおう',
];
// Mira support: her shield charge refills over ~45s of active play
// and starts full on a fresh run. It is spent only on a hit that
// would take the last life (see playerHit).
const MIRA_CHARGE_MAX = 45 * 60;
const MIRA_SAVE_INVINCIBLE = 240;
const MIRA_SAVE_LINE = '今のは私が受けたよ！ ……次は、落とされちゃダメだよ';
// Round 19: the old per-pattern warning lines (the diver callout
// and the generic boss warning) are retired — in long fights they
// fired every few seconds and became noise. The ONE attack
// announcement left is the desperation warning below, spoken once
// per boss fight when the boss first drops to <=30% total HP and
// unlocks its signature attack.
const MIRA_WARN_DESPERATION = '警告！ ボスの様子がおかしい…！ ここから攻撃が激しくなるよ、気をつけて！';
const MIRA_CHEERS = [
  'すごい、今の近かった！ その調子！',
  'グレイズ、上手くなってる！ ノイズを剥がしていこう',
  'ひゃー、心臓に悪い……でも、格好いいよ',
];
// Support toasts (warnings / cheers) share one gate with every other
// comms toast: nothing new is shown within this gap of the previous
// toast, so Mira can never spam over the purification callouts.
const MIRA_TOAST_GAP_MS = 4500;

// ---------- Round 10: stage gimmicks ----------
// Stages stop being palette swaps: most sectors now carry a named
// hazard that changes how the space itself plays. The rotation is
// authored, not random — stage 1 stays vanilla (the tutorial space),
// each mechanic debuts alone, and combinations arrive from stage 7.
// Gimmicks apply to NORMAL WAVES ONLY: the boss wave (wave 5) always
// fights clean — spawnWave clears the field, and every gimmick tick /
// render path is gated on there being no boss.
// Intensity level rises every five stages (1: stages 2-6, 2: 7-11,
// 3: 12+) and scales each gimmick mildly (see the tunings below).
const GIMMICK_DEFS = {
  debris: { label: '残骸ベルト' },
  gravity: { label: '重力場' },
  dark: { label: '暗黒宙域' },
};
const GIMMICK_TABLE = {
  2: ['debris'],
  3: ['gravity'],
  4: ['debris'],
  5: ['dark'],
  6: ['gravity'],
  7: ['debris', 'gravity'],
  8: ['dark'],
  9: ['debris', 'dark'],
  10: ['gravity', 'dark'],
  11: ['debris', 'gravity'],
  12: ['debris', 'dark'],
};
// Beyond the authored table the combinations keep rotating.
const GIMMICK_ROTATION_DEEP = [['debris', 'gravity'], ['gravity', 'dark'], ['debris', 'dark']];

function gimmicksForStage(stage) {
  if (stage < 2) return [];
  if (GIMMICK_TABLE[stage]) return GIMMICK_TABLE[stage].slice();
  return GIMMICK_ROTATION_DEEP[stage % 3].slice();
}

function gimmickLevelForStage(stage) {
  return Math.min(3, 1 + Math.floor(Math.max(0, stage - 2) / 5));
}

// Debris blocks (残骸): drifting wreckage, NOT enemies. They never
// join state.enemies, so they can never block wave-clear; they fall
// off the bottom and despawn. Both sides' bullets die on them, they
// can be shot apart (flat score, no combo feed, no drops — they are
// terrain, not targets), and flying into one wrecks it and you.
const DEBRIS_HP_BASE = 4; // + 2 per intensity level -> 6 / 8 / 10
const DEBRIS_SCORE = 100;
const DEBRIS_PURIFY = 1; // same slice as a graze: terrain cleared is sector restored
const DEBRIS_INTERVALS = [200, 165, 130]; // frames between spawns, by level
const DEBRIS_CAP_BASE = 4; // + level concurrent blocks -> 5 / 6 / 7

// Gravity well (重力場): bends ENEMY bullets and drags the player
// ship. Player bullets fly true (your fire control compensates —
// and straight return fire keeps the well readable as a hazard, not
// a tax on aiming). Enemy ships are unaffected: their drives hold
// formation, only loose objects drift. The player pull peaks at
// 2.0 px/frame at level 3, well under the slowest ship's thrust
// (Nova, 5), so the well bends play but can never trap the ship.
const GRAVITY_RADIUS_BASE = 135; // + 15 per level -> 135 / 150 / 165
const GRAVITY_BULLET_ACCEL = [0.05, 0.065, 0.08]; // px/frame^2, by level
const GRAVITY_BULLET_SPEED_CAP = 7;
const GRAVITY_PLAYER_PULL = [1.5, 1.75, 2.0]; // px/frame at the centre, by level

// Dark sector (暗黒宙域): a darkness mask with light punched out
// around the ship, its muzzle and explosions; wreckage beacons glow
// faintly. Enemy bullets are re-drawn glowing ON TOP of the mask, so
// the one thing that can kill you is never hidden. Mira's searchlight
// is the player light: it widens as purification rises — restoring
// the sector literally brings the light back.
const DARK_ALPHAS = [0.86, 0.89, 0.92]; // mask opacity, by level
const DARK_LIGHT_BASE = [118, 110, 102]; // player light radius at 0%, by level
const DARK_LIGHT_PER_PURIFY = 1.15; // + radius per purification % -> +115 at 100%

const GIMMICK_BRIEFING_LINES = {
  debris: { who: 'mira', text: 'この宙域、残骸ベルトだよ。漂う残骸は弾も機体も止める。盾にもなるけど、ぶつかると痛いよ' },
  gravity: { who: 'mira', text: '重力場を検知。敵弾もアオイの機体も中心へ引かれる。流れに逆らって飛んで' },
  dark: { who: 'mira', text: '暗黒宙域……視界はほぼゼロ。私の探照ライトを頼って。浄化が進めば、光は広がるよ' },
};
const GIMMICK_TOASTS = {
  debris: '残骸接近！ 弾を防ぐ壁にもなるよ',
  gravity: '重力場に入ったよ。弾道が曲がるから気をつけて',
  dark: '暗黒宙域。私のライトの範囲だけが頼りだよ',
};

const sprites = {
  // ---- Player ships: fighter jets (nose, glass canopy, swept wings, twin nozzles) ----
  // FALCON: sleek standard-issue jet.
  playerFalcon: [
    '0000000000330000000000',
    '0000000003kk3000000000',
    '000000003kkkk300000000',
    '00000003kkkkkk30000000',
    '0000003hhhhhhhh3000000',
    '000003hhhhhhhhhh300000',
    '00003hh2hhhhhh2hh30000',
    '0003hh22hhhhhh22hh3000',
    '003hh222hhhhhh222hh300',
    '03hh22hhhhhhhhhh22hh30',
    '3hh22hhiihhhhiihh22hh3',
    'hh22hhiiiiiiiiiihh22hh',
    'h22hhiii333333iiihh22h',
    '022hhii3dddddd3iihh220',
    '0022hii3d7dd7d3iih2200',
    '00022ii3dddddd3ii22000',
    '00002iii3dddd3iii20000',
    '000000iii3003iii000000',
    '0000000ii3003ii0000000',
    '00000000i3003i00000000',
  ],
  // RAPTOR: aggressive interceptor, sharp nose, forward-swept wings.
  playerRaptor: [
    '0000000000880000000000',
    '0000000008kk8000000000',
    '000000008kkkk800000000',
    '00000008kkkkkk80000000',
    '0000008iiiiiiii8000000',
    '000008ii8iiii8ii800000',
    '00008iii8iiii8iii80000',
    '88808iiiiiiiiiiii80888',
    '88888iiiii88iiiii88888',
    '088888iii8888iii888880',
    '00888iiiii88iiiii88800',
    '00088iiiiiiiiiiii88000',
    '00008iii3iiii3iii80000',
    '000008ii3dddd3ii800000',
    '0000008i3d77d3i8000000',
    '00000008i3dd3i80000000',
    '0000000083dd3800000000',
    '0000000008338000000000',
    '0000000000880000000000',
    '0000000000000000000000',
  ],
  // NOVA: heavy wide-body gunship, twin cannons, big engine band.
  playerNova: [
    '0020000000330000000200',
    '0020000003kk3000000200',
    '002000003kkkk300000200',
    '00200003hhhhhh30000200',
    '0000003hhhhhhhh3000000',
    '000003hhhhhhhhhh300000',
    '00003hh22hhhh22hh30000',
    '0003hh2222hh2222hh3000',
    '003hh22hhhhhhhh22hh300',
    '03hh22hhiiiiiihh22hh30',
    '3hh22hhiiiiiiiihh22hh3',
    'hh22hhii777777iihh22hh',
    'h22hhii7dddddd7iihh22h',
    '022hii73d7dd7d37iih220',
    '0022ii3dddddddd3ii2200',
    '00022i3dddddddd3i22000',
    '00002ii3dddddd3ii20000',
    '000000iii3333iii000000',
    '0000002ii3003ii2000000',
    '00000000ii33ii00000000',
  ],
  // ---- AEGIS defense machines ----
  // scout: eye-drone — one big red eye, two side rotor rings, antenna.
  scout: [
    '0000000990000000',
    '0000000ii0000000',
    '3330iiiiiiii0333',
    '3030ihhhhhhi0303',
    '3030ihllllhi0303',
    '3030ihlfllhi0303',
    '3030ihhhhhhi0303',
    '3330iiiiiiii0333',
    '00000ii77ii00000',
    '000000i77i000000',
    '0000000ii0000000',
    '0000000000000000',
  ],
  // tank: heavy turret mech — twin gun barrels, dome turret, armored skirt, treads.
  tank: [
    '00000dd000000dd00000',
    '00000dd000000dd00000',
    '00000ddiiiiiidd00000',
    '0000iihhhhhhhhii0000',
    '000ihhhhilllihhhi000',
    '00ihhhhhhhhhhhhhhi00',
    '0ihh22hhhhhhhh22hhi0',
    '0ihh22hiiiiiih22hhi0',
    '0ihhhhhiiiiiihhhhhi0',
    '00ihhhhiiiiiihhhhi00',
    '00ijjjjjjjjjjjjjji00',
    '0ijjj9jjjjjjjj9jjji0',
    '0iddddiiddddiiddddi0',
    '00dddddddddddddddd00',
  ],
  // zig: insect drone, wings out (frame A).
  zig: [
    '0000000llll0000000',
    '0000000icci0000000',
    '000000icccci000000',
    '00cc0iccllcci0cc00',
    '0cccc0icccci0cccc0',
    'cccc00icccci00cccc',
    '0cc0000icci0000cc0',
    '0000000icci0000000',
    '00000000cc00000000',
    '000000000c00000000',
  ],
  // zig: insect drone, wings raised (frame B, flapping).
  zigB: [
    '0cc0000llll0000cc0',
    '0ccc000icci000ccc0',
    '00ccc0icccci0ccc00',
    '000cciccllccicc000',
    '00000iiccccii00000',
    '000000icccci000000',
    '0000000icci0000000',
    '0000000icci0000000',
    '00000000cc00000000',
    '000000000c00000000',
  ],
  // gold: supply transport — golden cargo container in a carrier-drone frame.
  gold: [
    '0000000ii0000000',
    'i00000iiii00000i',
    'ii000iggggi000ii',
    '0ii0iggggggi0ii0',
    '00iiggggggggii00',
    '00iggg9999gggi00',
    '00iggg9999gggi00',
    '00iiggggggggii00',
    '0ii0iggggggi0ii0',
    'ii000iggggi000ii',
    'i00000i77i00000i',
    '00000ii00ii00000',
  ],
  // boss: sector guardian — horned machine face, red eyes, core in the chest.
  boss: [
    '0n00000000000000nn0000000000000n0',
    '0nn000000000000nnn000000000000nn0',
    '00nn0000000000n9n000000000000nn00',
    '00nnn000000000iiiii000000000nnn00',
    '000nnn00000iiihhhhhiii00000nnn000',
    '0000nnn000iihhlllllhhii000nnn0000',
    '00000nn00iiihhlllllhhiii00nn00000',
    '00000n00iiihhhhhhhhhhhiii00n00000',
    '0000n0oohhhiihhhhhhhiihhhoo0n0000',
    '0000n0oohhhii9999999iihhhoo0n0000',
    '0000n0oohhhii9999999iihhhoo0n0000',
    '0000n0oohhhiihhhhhhhiihhhoo0n0000',
    '0000n0oohhhiidddddddiihhhoo0n0000',
    '00000nn00iihhdddddddhhii00nn00000',
    '000000nn0iiihhhhhhhhhiii0nn000000',
    '0000000nnneeeeeeeeeeeeennn0000000',
    '00000000nneeeeeeeeeeeeenn00000000',
    '000000000neeeeeeeeeeeeen000000000',
    '0000000000dddnnnnnnnddd0000000000',
    '00000000000dnnnnnnnnnd00000000000',
    '000000000000d9d9d9d9d000000000000',
    '0000000000000d9d9d9d0000000000000',
  ],
  // boss arms (right side; the left arm is drawn mirrored). One sprite per pose.
  // DOWN: arm hanging at the side, claw at the bottom.
  bossArmDown: [
    'eei0000000',
    'eeee000000',
    '0eee000000',
    '0eeee00000',
    '00eee00000',
    '00eeee0000',
    '000eei0000',
    '000eeee000',
    '0000eee000',
    '0000eeee00',
    '00000eei00',
    '00000hhh00',
    '0000h0h0h0',
    '0000h0h0h0',
    '00000h0h00',
    '0000000000',
  ],
  // RAISED: arm up/out with the claw open (shoulder joint near the bottom).
  bossArmRaised: [
    '00000h00h0',
    '00000h00h0',
    '000000hh00',
    '00000eei00',
    '0000eeee00',
    '0000eee000',
    '000eee0000',
    '000eei0000',
    '00eeee0000',
    '00eee00000',
    '0eeee00000',
    '0eee000000',
    'eeee000000',
    'eei0000000',
    '0000000000',
    '0000000000',
  ],
  // FIRE: arm thrust forward (toward the player), claw open.
  bossArmFire: [
    'eei0000000',
    'eeee000000',
    '0eeee00000',
    '0eeee00000',
    '0eeei00000',
    '0eeee00000',
    '00eeee0000',
    '00eeee0000',
    '00eeei0000',
    '00eeee0000',
    '000hhh0000',
    '00h0h0h000',
    '00h0h0h000',
    '00h000h000',
    '0000000000',
    '0000000000',
  ],
  power: [
    '000aa000',
    '00affa00',
    '0affffa0',
    'affffffa',
    'affffffa',
    '0affffa0',
    '00affa00',
    '000aa000',
  ],
  // ---- Round 6 roster additions ----
  // weaver: teal hover-dart drone (stage 2+), sine-weaves across the field.
  weaver: [
    '0000000990000000',
    '0000000ii0000000',
    '0000iiiiiiii0000',
    '00ttihhhhhhiitt0',
    '0tttihkffkhittt0',
    '0tttihhhhhhittt0',
    '00ttiiiiiiiitt00',
    '0000ii7777ii0000',
    '00000i7777i00000',
    '0000000ii0000000',
  ],
  // diver: orange dart drone (stage 2+); telegraphs, then dives at the player.
  diver: [
    '0000000770000000',
    '0000007777000000',
    '0000077ii7770000',
    '000077iiii777000',
    '00077iillii77700',
    '0077iiiiiiii7770',
    '077iiiiiiiiii770',
    '77iiiiiiiiiiii77',
    '00iiiiiiiiiiii00',
    '000iii7777iii000',
    '0000ii7777ii0000',
    '00000i7777i00000',
    '0000007777000000',
    '0000000770000000',
  ],
  // splitter: green bulky pod (stage 3+); splits into two minis when killed.
  splitter: [
    '000000iiiiii000000',
    '0000ii666666ii0000',
    '000i6666666666i000',
    '00i666iiiiii666i00',
    '0i66ii666666ii66i0',
    '0i6ii66llll66ii6i0',
    'i66ii66666666ii66i',
    'i66iiiiiiiiiiii66i',
    '0i6666666666666i00',
    '00ii6666666666ii00',
    '0000iiiiiiiiii0000',
    '00000jjjjjjjj00000',
    '000000jjjjjj000000',
  ],
  // mini: small fast drone spawned by a dying splitter.
  mini: [
    '0000ii0000',
    '00iiiiii00',
    '0ihllllhi0',
    'ihhlfflhhi',
    '0ihhhhhhi0',
    '00ii77ii00',
    '000i77i000',
  ],
  // mine: hazard dropped by the mine layer (round 14) — a spiked
  // orb with a blinking red heart, drawn at scale 3 (30x30).
  mine: [
    '0000ll0000',
    '0l00ii00l0',
    '00iijjii00',
    '00ijeeji00',
    'l0ieeeei0l',
    '00ijeeji00',
    '00iijjii00',
    '0l00ii00l0',
    '0000ll0000',
    '0000000000',
  ],
  // mortar: tank variant with three mortar tubes (stage 3+), 3-way spread.
  mortar: [
    '00000660066006600000',
    '00000jj00jj00jj00000',
    '00000jjiiiiiijj00000',
    '0000iihhhhhhhhii0000',
    '000ihhhhi6666ihhhi00',
    '00ihhhhhhhhhhhhhhi00',
    '0ihh66hhhhhhhh66hhi0',
    '0ihh66hiiiiiih66hhi0',
    '0ihhhhhiiiiiihhhhhi0',
    '00ihhhhiiiiiihhhhi00',
    '00ijjjjjjjjjjjjjji00',
    '0ijjj6jjjjjjjj6jjji0',
    '0iddddiiddddiiddddi0',
    '00dddddddddddddddd00',
  ],
  // boss form 2: twin cruiser — wide hull, two side pods (stage 2, 6, ...).
  bossCruiser: [
    '0000000000000000000990000000000000000000',
    '000000000000000000iiii000000000000000000',
    '000000000000000iihhhhhhii000000000000000',
    '000000000000iihhhhhhhhhhhhii000000000000',
    '0000000ooiihhhhhhhhhhhhhhhhhhiioo0000000',
    '0000ooooiihhhhhhhhhhhhhhhhhhhhiioooo0000',
    '00oohhiieeeeeeeeeeeeeeeeeeeeeeeeiihhoo00',
    '00oohhiieeeeee999999999999eeeeeeiihhoo00',
    '00oohhiieeeeeeeeeeddddeeeeeeeeeeiihhoo00',
    '0000ooooiihhhhhhhhhhhhhhhhhhhhiioooo0000',
    '0000000ooiihhhhhhhhhhhhhhhhhhiioo0000000',
    '000000000000iijjjjjjjjjjjjii000000000000',
    '0000000000000000i777777i0000000000000000',
    '0000000000000000007777000000000000000000',
  ],
  // boss form 3: NOISE avatar — glitch face (stage 3, 7, ...).
  bossAvatar: [
    '0000nn000000000000000000nn0000',
    '000nnn000000000000000000nnn000',
    '00000nnnnnnnnnnnnnnnnnnnn00000',
    '0000nnnnnnnnnnnnnnnnnnnnnn0000',
    '000nniiiiiiiiiiiiiiiiiiiinn000',
    '000nniiiikkiiiiiiiikkiiiinn000',
    '00nniiilllliiiiiiiilllliiinn00',
    '00nniiilffliiiiiiiilffliiinn00',
    '00nniiilllliiiiiiiilllliiinn00',
    '000nniiiiiiiiiiiiiiiiiiiinn000',
    '000nniiiiiieeeeeeeeiiiiiinn000',
    '000nniiiiiiefefefefiiiiiinn000',
    '000nniiiiiieeeeeeeeiiiiiinn000',
    '0000nniiiiiiiiiiiiiiiiiinn0000',
    '00000nnnnnnnnnnnnnnnnnnnn00000',
    '0000000nnnnnnnnnnnnnnnn0000000',
    '000000000eennnnnnnnee000000000',
    '000000000000ennnne000000000000',
    '00000000000000ee00000000000000',
  ],
  // final boss (round 11): NOISE本体 — the corrupted learning core
  // itself. A fractured dark-red orb: broken shell plates, one huge
  // cracked eye, violet glitch shards tearing out of the seams.
  // 34x18, drawn at scale 4 ≈ 136x72px (avatar is 90x57).
  noiseCore: [
    '0000000000nnnnnnnnnnnn000000000000',
    '0000000nnnnnnnnnnnnnnnnnnn00000000',
    '00000nnnnnnoooooooonnnnnnnnn000000',
    '0000nnnnooooooooooooonnnnnnnn00000',
    '000nnnnooiijjjjjjjjiioonnnnnn00000',
    '00nnnnooiijjjjjjjjjjjjiioonnccnnn0',
    '00nnnooiijjddddddjjiioonnnnn000000',
    '0nnnnoijjdddeeeeddjjioonnnnn000000',
    '0nnnoijjddeeffeeddjjiioonnccnnn000',
    '0nnnoijjddeeeeeeeeddjjiioonnnnn000',
    '0cnnoijjddleeeeelddjjiioonnnnn0000',
    '0nnnooijjdddeeedjjjiioonnccnnnn000',
    '00nnnooiijjjjjjjjjjiioonnnnnnn0000',
    '000nnnnoooiiiioooonnnnnnnn00000000',
    '0000nnnnnoooooonnnnnnnnnn000000000',
    '00000nnnnnnnnnnnnnnnnnnnn000000000',
    '0000000nncnnnnnnnnnncnn00000000000',
    '00000000000nnnnnnnn000000000000000',
  ],
  // secret boss: mother core hull (46x16, drawn at scale 7 ≈ 322px wide).
  motherHull: [
    '00000000000000000000nnnnnn00000000000000000000',
    '0000000000000000iinnnnnnnnnnii0000000000000000',
    '000000000000iinnnnnnnnnnnnnnnnnnii000000000000',
    '00000000ooiinnnnnnnnnnnnnnnnnnnnnniioo00000000',
    '00000oooiieeeeeeeeeeeeeeeeeeeeeeeeeeiiooo00000',
    '000ooohhiieeeeeeeeeeeeeeeeeeeeeeeeeeiihhooo000',
    '0oohhiieeeeeeeeoooo99999999ooooeeeeeeeeiihhoo0',
    '0oohhiieeeeeeoooooo99999999ooooooeeeeeeiihhoo0',
    '0oohhiieeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeiihhoo0',
    '000ooohhiieeeeeeeeeeeeeeeeeeeeeeeeeeiihhooo000',
    '00000oooiieeeeeeeeeeeeeeeeeeeeeeeeeeiiooo00000',
    '00000000ooiijjjjjjjjjjjjjjjjjjjjjjiioo00000000',
    '000000000000iijjjjjjjjjjjjjjjjjjii000000000000',
    '0000000000000000007777777777000000000000000000',
    '0000000000000000000077777700000000000000000000',
    '0000000000000000000000770000000000000000000000',
  ],
  // mother core part: side cannon (aimed shots).
  motherCannon: [
    '0000jjjjjj0000',
    '000jddddddj000',
    '00jddllllddj00',
    '00jddddddddj00',
    '0jjjdd77ddjjj0',
    '0jddddddddddj0',
    '00dddddddddd00',
    '000dddddddd000',
  ],
  // mother core part: sub-core (radial mini-bursts).
  motherCorePart: [
    '0000iiii0000',
    '00iieeeeii00',
    '00ieeeeeei00',
    '0iee9999eei0',
    '0ie999999ei0',
    'ieee9999eeei',
    'ieee9999eeei',
    '0ie999999ei0',
    '0iee9999eei0',
    '00ieeeeeei00',
    '00iieeeeii00',
    '0000iiii0000',
  ],
};

const palette = {
  0: null,
  2: '#4f6cff',
  3: '#8ff5ff',
  6: '#42ff9e',
  7: '#ff8460',
  8: '#ff4f8a',
  9: '#ffe96d',
  a: '#66b5ff',
  c: '#cf68ff',
  d: '#141c30',
  e: '#ff3860',
  f: '#ffffff',
  g: '#ffb400',
  h: '#aebfd4',
  i: '#5b6b82',
  j: '#2e3d55',
  k: '#37e0ff',
  l: '#ff2e4d',
  n: '#8f1023',
  o: '#e02340',
  t: '#2dd4bf',
};
const playerSpriteMap = { falcon: sprites.playerFalcon, raptor: sprites.playerRaptor, nova: sprites.playerNova };

// ---------- Round 14: pre-rendered sprite pipeline ----------
// Every sprite is rendered to an offscreen canvas ONCE at load;
// the frame loop only ever drawImages those canvases (no per-pixel
// fillRect passes for sprites). Two families share the registry
// shape { cv, flash, w, h } (flash = white-silhouette variant for
// hit feedback):
//  - legacy char-map sprites (bosses, minis, mother parts, arms of
//    the old guardian — anything still drawn from `sprites`), keyed
//    by array identity in a WeakMap;
//  - the new 2x art from sprites2.js (extracted from the sprite
//    lab): 1x maps are rebuilt into shaded 2x pixel grids by
//    spr2Build2x (the lab's own builder, ported verbatim) and then
//    rasterised. The 2x grids are drawn at SPR2_SCALE = 1.5, so a
//    44x40 ship occupies the same 66x60 screen footprint the old
//    22x20 map had at scale 3 — double the detail, same size.
const SPR2_SCALE = 1.5;

function spr2Shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lift = f > 1 ? (f - 1) * 30 : 0;
  r = Math.max(0, Math.min(255, Math.round(r * f + lift)));
  g = Math.max(0, Math.min(255, Math.round(g * f + lift)));
  b = Math.max(0, Math.min(255, Math.round(b * f + lift)));
  return `rgb(${r},${g},${b})`;
}

// The sprite-lab's 2x builder: each 1x pixel becomes a 2x2 block
// with top-lit bevel shading, edge light/shadow from neighbour
// transparency, a vertical gradient, wear dither and crystal facet
// variation; literal detail overlays are stamped last, then ships
// are mirrored for perfect symmetry. palOverride swaps base palette
// colours first (that is how ship paints are made — see below).
function spr2Build2x(src, palOverride) {
  const pal = palOverride ? Object.assign({}, src.pal, palOverride) : src.pal;
  const spr = { map: src.map, pal, glow: src.glow || '', facet: src.facet || '' };
  const glow = spr.glow, facet = spr.facet;
  const h = spr.map.length, w = spr.map[0].length;
  const W = w * 2, H = h * 2;
  const px = new Array(H);
  for (let y = 0; y < H; y++) px[y] = new Array(W).fill(null);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '.' : spr.map[y][x];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = spr.map[y][x];
      if (c === '.' || !spr.pal[c]) continue;
      const base = spr.pal[c];
      const isGlow = glow.indexOf(c) >= 0, isFacet = facet.indexOf(c) >= 0;
      const aT = at(x, y - 1) === '.', aB = at(x, y + 1) === '.', aL = at(x - 1, y) === '.', aR = at(x + 1, y) === '.';
      const f = [1.14, 1.04, 0.93, 0.82];
      if (aT) { f[0] *= 1.22; f[1] *= 1.22; }
      if (aB) { f[2] *= 0.70; f[3] *= 0.70; }
      if (aL) { f[0] *= 1.10; f[2] *= 1.10; }
      if (aR) { f[1] *= 0.85; f[3] *= 0.85; }
      const grad = 1 + (0.5 - (h > 1 ? y / (h - 1) : 0.5)) * 0.14;
      const hash = (x * 31 + y * 17 + c.charCodeAt(0) * 7) % 13;
      let wear = 1;
      if (hash === 0) wear = 1.30; else if (hash === 5) wear = 0.74;
      let facetF = 1;
      if (isFacet) { const cl = ((x >> 1) * 3 + (y >> 1) * 7) % 3; facetF = [0.84, 1.0, 1.20][cl]; }
      for (let s = 0; s < 4; s++) {
        let ff = f[s] * grad * facetF;
        if (s === 0 || s === 3) ff *= wear;
        if (isGlow) ff = Math.max(ff, 0.95);
        if (c === 'K') ff = Math.min(ff, 1.06);
        if (c === 'O') { const o = parseInt((spr.pal.O || '#ffffff').slice(1), 16); if (((o >> 16) & 255) + ((o >> 8) & 255) + (o & 255) < 96) ff = Math.min(ff, 0.9); }
        px[y * 2 + (s >> 1)][x * 2 + (s & 1)] = spr2Shade(base, ff);
      }
    }
  }
  const ov = src.overlays || [];
  for (const [ox, oy, ow, oh, col] of ov) {
    for (let yy = oy; yy < oy + oh; yy++) for (let xx = ox; xx < ox + ow; xx++) {
      if (px[yy] && xx >= 0 && xx < W) px[yy][xx] = col;
    }
  }
  if (src.mirror) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W / 2; x++) px[y][W - 1 - x] = px[y][x];
  }
  return { w: W, h: H, px };
}

function spr2FlashOf(cv, w, h) {
  const flash = document.createElement('canvas');
  flash.width = w; flash.height = h;
  const f2 = flash.getContext('2d');
  f2.drawImage(cv, 0, 0);
  f2.globalCompositeOperation = 'source-in';
  f2.fillStyle = '#ffffff';
  f2.fillRect(0, 0, w, h);
  return flash;
}

function spr2RenderEntry(built) {
  const { w, h, px } = built;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c2 = cv.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = px[y][x];
      if (!col) continue;
      c2.fillStyle = col;
      c2.fillRect(x, y, 1, 1);
    }
  }
  return { cv, flash: spr2FlashOf(cv, w, h), w, h };
}

function spr2Crop(entry, x, y, w, h) {
  const crop = (srcCv) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(srcCv, x, y, w, h, 0, 0, w, h);
    return c;
  };
  return { cv: crop(entry.cv), flash: crop(entry.flash), w, h };
}

// Darkened variant used for wrecked machine-god arms.
function spr2DarkOf(entry) {
  const c = document.createElement('canvas');
  c.width = entry.w; c.height = entry.h;
  const c2 = c.getContext('2d');
  c2.drawImage(entry.cv, 0, 0);
  c2.globalCompositeOperation = 'source-atop';
  c2.fillStyle = 'rgba(14,10,22,0.52)';
  c2.fillRect(0, 0, entry.w, entry.h);
  return c;
}

const SPR2 = {};
// Player paints by palette ROLE: each lab palette char is one role
// (outline / hull shades / accent / canopy / glow), and a paint is a
// per-char base-colour swap applied BEFORE the 2x shading build, so
// every paint keeps the full bevel/gradient shading. The literal
// detail overlays (seams, rivets, highlights) are paint-neutral and
// shared by all variants.
const SHIP_SPR2_KEYS = { falcon: 'dart', raptor: 'speed', nova: 'heavy' };
const SHIP_PAINT_REMAPS = {
  dart: {
    gold: { K: '#241a05', D: '#8a6d1f', M: '#c9962e', E: '#ffd700', L: '#fff3b0', C: '#fff7cc' },
    sakura: { K: '#2b1220', D: '#a05a80', M: '#e88bb0', E: '#ff6ea9', L: '#fff0f6', C: '#ffd7e6' },
    mono: { K: '#101010', D: '#565656', M: '#9a9a9a', E: '#cfcfcf', L: '#ffffff', C: '#e8e8e8' },
    // Round 17: amethyst — the black hull goes deep violet, the
    // blue edge light turns gem purple, highlights go lavender.
    amethyst: { K: '#160a2e', D: '#3a1c66', M: '#6a3fb5', E: '#b678ff', L: '#ecd9ff', C: '#e291ff' },
  },
  speed: {
    gold: { K: '#241a05', W: '#fff7cc', H: '#ffe066', M: '#c9962e', S: '#8a6d1f', T: '#ffd700', E: '#c9962e', U: '#8a6d1f', C: '#fff3b0', B: '#ffd700', N: '#8a6d1f', G: '#fff3b0', O: '#241a05' },
    sakura: { K: '#2b1220', W: '#fff0f6', H: '#ffd7e6', M: '#e88bb0', S: '#a05a80', T: '#ff6ea9', E: '#e0528f', U: '#a05a80', C: '#fff0f6', B: '#ff8fb8', N: '#a05a80', G: '#ffd7e6', O: '#2b1220' },
    mono: { K: '#101010', W: '#ffffff', H: '#e8e8e8', M: '#9a9a9a', S: '#565656', T: '#cfcfcf', E: '#9a9a9a', U: '#565656', C: '#e8e8e8', B: '#9a9a9a', N: '#3a3a3a', G: '#ffffff', O: '#101010' },
    // Round 17: amethyst — the white hull crystallises into
    // lavender/violet tones, the teal accents into gem purple.
    amethyst: { K: '#160a2e', W: '#f8f1ff', H: '#e6d4fc', M: '#b894e6', S: '#7c53b3', T: '#c77dff', E: '#9d4edd', U: '#5a189a', C: '#e0aaff', B: '#9d4edd', N: '#3c096c', G: '#e291ff', O: '#22103d' },
  },
  heavy: {
    gold: { K: '#241a05', W: '#fff7cc', H: '#ffe066', M: '#c9962e', S: '#8a6d1f', D: '#6e5410', R: '#fff3b0', O: '#ffd700', U: '#c9962e', L: '#fff7cc', B: '#241a05', F: '#8a6d1f' },
    sakura: { K: '#2b1220', W: '#fff0f6', H: '#ffd7e6', M: '#e88bb0', S: '#a05a80', D: '#7a4462', R: '#ffd7e6', O: '#ff6ea9', U: '#c24d84', L: '#fff0f6', B: '#2b1220', F: '#a05a80' },
    mono: { K: '#101010', W: '#ffffff', H: '#e8e8e8', M: '#9a9a9a', S: '#565656', D: '#3a3a3a', R: '#e8e8e8', O: '#cfcfcf', U: '#7a7a7a', L: '#ffffff', B: '#101010', F: '#565656' },
    // Round 17: amethyst — white/grey armour becomes lavender
    // crystal, the orange accents become gem purple / orchid.
    amethyst: { K: '#160a2e', W: '#f8f1ff', H: '#e6d4fc', M: '#b894e6', S: '#7c53b3', D: '#4a2a7d', R: '#e291ff', O: '#b04dff', U: '#6d28b8', L: '#f3d9ff', B: '#1d0b33', F: '#5b3a8c' },
  },
};
const SHIP_SPR2 = {}; // skin -> { paintId -> entry }

function spr2Draw(entry, cx, cy, scale = SPR2_SCALE, opts = {}) {
  if (!entry) return;
  const w = entry.w * scale, h = entry.h * scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.rot) {
    ctx.translate(cx, cy);
    ctx.rotate(opts.rot);
    ctx.drawImage(entry.cv, -w / 2, -h / 2, w, h);
  } else {
    ctx.drawImage(entry.cv, cx - w / 2, cy - h / 2, w, h);
  }
  ctx.restore();
}

function spr2Flash(entry, cx, cy, scale = SPR2_SCALE) {
  if (!entry) return;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(entry.flash, cx - (entry.w * scale) / 2, cy - (entry.h * scale) / 2, entry.w * scale, entry.h * scale);
  ctx.restore();
}

function shipSprEntry(skin) {
  const per = SHIP_SPR2[skin || state.settings.playerSkin];
  if (!per) return null;
  return per[state.settings.shipPaint] || per.standard;
}

// Legacy char-map sprites get the same treatment: rasterised once
// (base palette), then only drawImage. Keyed by array identity.
const legacySprCache = new WeakMap();
function legacySprEntry(sprite) {
  let e = legacySprCache.get(sprite);
  if (e) return e;
  const w = sprite[0].length, h = sprite.length;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c2 = cv.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = palette[sprite[y][x]];
      if (!col) continue;
      c2.fillStyle = col;
      c2.fillRect(x, y, 1, 1);
    }
  }
  e = { cv, flash: spr2FlashOf(cv, w, h), w, h };
  legacySprCache.set(sprite, e);
  return e;
}

function initSpritePipeline() {
  for (const key of Object.keys(SPRITES2_SRC)) {
    SPR2[key] = spr2RenderEntry(spr2Build2x(SPRITES2_SRC[key]));
  }
  // Insect flap frame B: the same canvas drawn squashed toward the
  // body centre — the wings read as raised mid-flap.
  {
    const ins = SPR2.insect;
    const c = document.createElement('canvas');
    c.width = ins.w; c.height = ins.h;
    const c2 = c.getContext('2d');
    c2.drawImage(ins.cv, 0, ins.h * 0.08, ins.w, ins.h * 0.84);
    ins.alt = { cv: c, flash: spr2FlashOf(c, ins.w, ins.h), w: ins.w, h: ins.h };
  }
  // Machine god split: the lab sprite is one 92x60 sheet — the
  // centre 52px are the face/body, the outer 20px columns are the
  // claw arms (parts, see MG_ARM). Crops come from the finished
  // shaded canvas, so the bevel shading stays continuous.
  SPR2.mgBody = spr2Crop(SPR2.machineGod, 20, 0, 52, 60);
  SPR2.mgArmL = spr2Crop(SPR2.machineGod, 0, 0, 20, 60);
  SPR2.mgArmR = spr2Crop(SPR2.machineGod, 72, 0, 20, 60);
  SPR2.mgArmL.dark = spr2DarkOf(SPR2.mgArmL);
  SPR2.mgArmR.dark = spr2DarkOf(SPR2.mgArmR);
  // Round 20/21: METEOROS's launcher pods as crops of the
  // fortress sprite, so a wrecked pod can be drawn dark over the
  // hull. Round 21 (trident art, built grid 420x300): the pods
  // are the cylindrical side units — grid x 0..104 (left) and
  // 316..420 (right), y 80..284 (guard arch to nozzle tip).
  SPR2.meteorosPodL = spr2Crop(SPR2.meteoros, 0, 80, 104, 204);
  SPR2.meteorosPodR = spr2Crop(SPR2.meteoros, 316, 80, 104, 204);
  SPR2.meteorosPodL.dark = spr2DarkOf(SPR2.meteorosPodL);
  SPR2.meteorosPodR.dark = spr2DarkOf(SPR2.meteorosPodR);
  // Player ships x paints.
  for (const [skin, key] of Object.entries(SHIP_SPR2_KEYS)) {
    SHIP_SPR2[skin] = {};
    for (const paint of PAINTS) {
      const remap = (SHIP_PAINT_REMAPS[key] || {})[paint.id] || null;
      SHIP_SPR2[skin][paint.id] = spr2RenderEntry(spr2Build2x(SPRITES2_SRC[key], remap));
    }
  }
  // Round 16: PHANTOM wears the dart's airframe in its own fixed
  // livery — deep violet-black hull, magenta/violet glow. It is a
  // dedicated palette (base colours AND the literal overlay
  // colours are swapped), NOT one of the unlockable paints: every
  // paint slot maps to the same entry, so selecting a paint can
  // never repaint the phantom. The locked title card also gets a
  // flat silhouette of the same canvas.
  {
    const OVERLAY_SWAPS = {
      '#0e3a75': '#2a0a4a', '#46b1ff': '#c44dff', '#dff6ff': '#ffe3fb',
      '#0a1428': '#0d0518', '#bfe6ff': '#e9c6ff', '#141d33': '#150a26',
      '#17e0ff': '#ff4fd8', '#8fa8cc': '#9a7bc0',
    };
    const src = SPRITES2_SRC.dart;
    const phantomSrc = {
      map: src.map,
      pal: { K: '#07030f', D: '#1c0f33', M: '#3b2166', E: '#b04dff', L: '#eec9ff', C: '#ff4fd8' },
      glow: src.glow,
      facet: src.facet,
      mirror: src.mirror,
      overlays: (src.overlays || []).map(([x, y, w, h, col]) => [x, y, w, h, OVERLAY_SWAPS[col] || col]),
    };
    const entry = spr2RenderEntry(spr2Build2x(phantomSrc));
    SHIP_SPR2.phantom = {};
    for (const paint of PAINTS) SHIP_SPR2.phantom[paint.id] = entry;
    const sil = document.createElement('canvas');
    sil.width = entry.w; sil.height = entry.h;
    const s2 = sil.getContext('2d');
    s2.drawImage(entry.cv, 0, 0);
    s2.globalCompositeOperation = 'source-in';
    s2.fillStyle = '#04050d';
    s2.fillRect(0, 0, sil.width, sil.height);
    SHIP_SPR2.phantomSilhouette = { cv: sil, w: entry.w, h: entry.h };
  }
  // Warm the legacy cache so no first-frame rasterisation happens.
  for (const spr of Object.values(sprites)) legacySprEntry(spr);
}
const difficultyTable = {
  easy: { enemyHpMul: 0.8, enemySpeedMul: 0.85, enemyFireMul: 1.15, bossHpMul: 0.8, bossBulletSpeedMul: 0.72 },
  normal: { enemyHpMul: 1, enemySpeedMul: 1, enemyFireMul: 1, bossHpMul: 1, bossBulletSpeedMul: 1 },
  hard: { enemyHpMul: 1.4, enemySpeedMul: 1.25, enemyFireMul: 0.82, bossHpMul: 1.45, bossBulletSpeedMul: 1.2 },
};

// Playable ships: stats are keyed by the playerSkin setting values.
const SHIPS = {
  falcon: { name: 'FALCON', trait: '制式戦闘機', speed: 6, cooldown: 10, bulletPower: 1, twin: false },
  // Round 23 nerf: RAPTOR's raw output was 0.8 / 5f = 0.160
  // power/frame — 60% above FALCON (1.0 / 10f = 0.100) and level
  // with NOVA's twin cannons combined (2.0 / 12f = 0.167), on top
  // of the best speed and handling. Power 0.8 -> 0.72 is a flat
  // -10% DPS (0.144/frame): still the fastest ship with the
  // densest single-lane fire, now clearly below NOVA's combined
  // output and no longer strictly dominant.
  raptor: { name: 'RAPTOR', trait: '高速迎撃機', speed: 7.5, cooldown: 5, bulletPower: 0.72, twin: false },
  nova: { name: 'NOVA', trait: '重装砲撃機', speed: 5, cooldown: 12, bulletPower: 1, twin: true },
  // Round 16: the hidden ship. Speed sits between FALCON and
  // RAPTOR; its stats row is nominal — the real identity is the
  // weapon set in firePlayerBullets (homing plasma + sine bolts),
  // which ignores the twin / TRIPLE patterns entirely.
  phantom: { name: 'PHANTOM', trait: '試作幻影機', speed: 6.8, cooldown: 10, bulletPower: 1, twin: false, phantom: true },
};

// ---------- Round 16: PHANTOM weapon tuning ----------
// Per-projectile power is a fraction of the composed volley power
// (ship base + power upgrades, x2 under OVERDRIVE): each homing
// orb hits softer than one FALCON bullet, each sine bolt softer
// still — the set wins on tracking and coverage, not raw numbers.
// Volley at base stats: 2 orbs x 0.5 + 2 bolts x 0.4 = 1.8 power
// per 10f cooldown, against FALCON's 1.0 per 10f — strong (it is
// an achievement reward) without melting bosses. The spread
// upgrade adds +1 homing orb per level (4 orbs max).
const PHANTOM_ORB_POWER_MUL = 0.5;
const PHANTOM_BOLT_POWER_MUL = 0.4;
const PHANTOM_ORB_TURN = 0.055; // rad/frame — bends, never snaps
const PHANTOM_ORB_SPEED = 8.6;
const PHANTOM_ORB_LIFE = 210; // frames before an orb burns out
// The nova bomb: the stock bomb is already screen-wide, so
// PHANTOM's "wider, heavier" expresses as damage — 10/5 against
// hulls/tanks instead of 6/3 — with the boss % rules untouched.
const PHANTOM_BOMB_ENEMY_DAMAGE = 10;
const PHANTOM_BOMB_TANK_DAMAGE = 5;

// The two option bits orbit the ship on a flat ellipse; firing
// and rendering share this one function of state.time so the
// bolts always leave from exactly where the bits are drawn.
function phantomBitPos(i) {
  const a = state.time * 0.055 + i * Math.PI;
  return {
    x: state.player.x + Math.cos(a) * 30,
    y: state.player.y + Math.sin(a) * 12 + 2,
  };
}

// Nearest living hostile to a point (enemies first, then the
// boss) — the homing plasma's steering target. Returns null over
// an empty field, in which case orbs simply fly straight.
function nearestHostile(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const e of state.enemies) {
    if (e.dying !== undefined) continue;
    const d = (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y);
    if (d < bestD) { bestD = d; best = e; }
  }
  if (state.boss) {
    const b = state.boss;
    const d = (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

function currentShip() {
  return SHIPS[state.settings.playerSkin] || SHIPS.falcon;
}

// ---------- Review R04: cosmetic (draw-side) randomness --------
// Two independent random streams:
//   gameplay — Math.random, consumed ONLY by logic (spawns,
//     patterns, drops, AI timers, upgrade offers), in practice
//     always inside fixed steps.
//   cosmetic — drawRandom(), a private mulberry32 stream for
//     everything purely visual or auditory: particles, glitch
//     blocks, scroll-field wraps, shake/flame jitter, the SFX
//     noise texture.
// Before this split, draw code consumed Math.random per TICK
// (star wraps, glitch, hit-shake), so the gameplay stream
// desynced with the display's refresh rate; and particle
// bursts consumed it per STEP in preset-dependent counts
// (particleFrac), desyncing it across quality presets. Neither
// can happen now: tests/perf/rng-qa.js proves score and kills
// reproduce EXACTLY across rates and presets from one seed.
// The cosmetic stream is seeded by a single Math.random draw at
// load, before any gameplay exists; its sequence only ever
// feeds pixels and sound textures.
const drawRng = mulberry32((Math.random() * 0x100000000) >>> 0);
function drawRandom() { return drawRng(); }

const state = {
  keys: new Set(),
  stars: Array.from({ length: 120 }, () => ({ x: drawRandom() * canvas.width, y: drawRandom() * canvas.height, speed: 0.7 + drawRandom() * 1.8, size: drawRandom() > 0.85 ? 2 : 1 })),
  started: false,
  running: false,
  paused: false,
  score: 0,
  lives: 3,
  hitsTaken: 0,
  // Round 12: per-stage damage flag for the no-damage-clear stat.
  // Set by playerHit, read + reset at every stage clear.
  stageDamageTaken: false,
  // Round 13: sibling per-stage flags for the new clear-style
  // stats — a bomb was used / a life was lost during this stage.
  // Same lifecycle as stageDamageTaken.
  stageBombUsed: false,
  stageLifeLost: false,
  stage: 1,
  waveInStage: 1,
  bombs: 2,
  combo: 1,
  comboTimer: 0,
  shake: 0,
  settings: { difficulty: 'normal', controlMode: 'auto', autoFire: false, screenShake: true, soundEnabled: true, playerSkin: 'falcon', shipPaint: 'standard', debugMode: false, invincibleMode: false, bgmVolume: 100, seVolume: 100, perfMode: false, quality: 'auto' },
  touch: { enabled: false, active: false, dx: 0, dy: 0, shoot: false },
  player: { x: canvas.width / 2, y: canvas.height - 90, speed: 6, width: sprites.playerFalcon[0].length * PLAYER_SCALE, height: sprites.playerFalcon.length * PLAYER_SCALE, cooldown: 0, invincible: 0, weapon: 'PEASHOOTER', weaponLevel: 1, weaponTimer: 0 },
  bullets: [], enemyBullets: [], enemies: [], powerups: [], effects: [], boss: null,
  particles: [], popups: [], banner: null, warningTimer: 0, flashTimer: 0, time: 0, muzzle: 0,
  cutscene: false, gameOverSceneShown: false, rareToastStage: 0,
  nebulaBlobs: Array.from({ length: 7 }, (_, i) => ({ x: (i * 97 + 60) % 640, y: (i * 173 + 40) % 800, r: 90 + (i % 3) * 55, hue: ['#7b4dff', '#ff4f8a', '#2a7bff', '#00c2a8'][i % 4], speed: 0.12 + (i % 3) * 0.08 })),
  starLayers: [0.5, 1.2, 2.4].map((sp) => Array.from({ length: 45 }, () => ({ x: drawRandom() * 640, y: drawRandom() * 800, speed: sp * (0.7 + drawRandom() * 0.6), size: sp < 1 ? 1 : sp < 2 ? 2 : 3 }))),
  // Background depth layers: mid-ground debris silhouettes drifting
  // between the far stars and the gameplay, plus sparse fast dust in
  // the near foreground for a sense of speed.
  debris: Array.from({ length: 6 }, (_, i) => ({
    x: (i * 113 + 70) % 640, y: (i * 211 + 90) % 800,
    size: 13 + (i % 3) * 7, speed: 0.55 + (i % 4) * 0.18,
    drift: (i % 2 === 0 ? 1 : -1) * 0.12,
    pts: Array.from({ length: 8 }, (_, k) => 0.62 + ((i * 37 + k * 53) % 40) / 100),
  })),
  dust: Array.from({ length: 14 }, () => ({ x: drawRandom() * 640, y: drawRandom() * 800, speed: 5.5 + drawRandom() * 3.5, size: 1 + drawRandom() * 1.4 })),
  nebulaCache: null,
  // Round 6 background depth: a far nebula layer scrolling slower
  // than the near one, distant fleet silhouettes at mid-far depth,
  // and two bigger near-camera rocks hugging the screen edges.
  nebulaCacheFar: null,
  // Round 15: the old background "fleet" silhouettes read as
  // ships and are gone — in their place, drifting asteroid
  // clusters (natural debris, no hull shapes) at the same depth.
  driftRocks: [
    { x: 96, y: 150, s: 1.0, speed: 0.16 },
    { x: 420, y: 340, s: 1.35, speed: 0.12 },
    { x: 230, y: 570, s: 0.8, speed: 0.2 },
    { x: 520, y: 690, s: 1.15, speed: 0.14 },
  ],
  driftCache: null,
  debrisNear: [
    { x: 42, y: 210, size: 30, speed: 1.7, drift: 0.05, pts: Array.from({ length: 8 }, (_, k) => 0.62 + ((91 + k * 41) % 40) / 100) },
    { x: 592, y: 620, size: 26, speed: 1.9, drift: -0.04, pts: Array.from({ length: 8 }, (_, k) => 0.62 + ((57 + k * 61) % 40) / 100) },
  ],
  bossName: null,
  overdrive: 0,
  bombFx: null,
  // Round 8 state. purification is per-stage (reset when a new stage
  // begins); grazeCount is per-run, grazeChain resets when hit.
  // hitStop / slowTimer tick in 60Hz-frame units inside frame()
  // (Phase 4 fixed timestep); timeAcc turns elapsed real time and
  // the slow-mo scale into whole update steps.
  purification: 0,
  purifyToastMask: 0,
  purifiedCelebrated: false,
  purifiedBanner: null,
  purifySweep: 0,
  grazeCount: 0,
  grazeChain: 0,
  lastGrazeSfx: -99,
  hitStop: 0,
  slowScale: 1,
  slowTimer: 0,
  timeAcc: 0,
  // Round 9 state. upgrades is the per-run build (levels by id);
  // upgradeChoosing freezes the world while the card row is open.
  // miraCharge ticks up during active play only (updateEntities).
  upgrades: { rapid: 0, power: 0, spread: 0, speed: 0, shield: 0, bomb: 0, graze: 0, purify: 0 },
  upgradeChoosing: false,
  upgradeOffers: [],
  // Fix v12: the choice is a paced sequence (see tickUpgradePacing):
  // 'banner' -> 'cards' -> 'picked' -> 'ready' -> wave spawns.
  upgradePhase: null,
  upgradeTimer: 0,
  upgradeLockTimer: 0,
  upgradePickedIdx: -1,
  miraCharge: MIRA_CHARGE_MAX,
  miraCheerIdx: 0,
  // Round 10 state. gimmicks / gimmickLevel / gravityWell are set per
  // stage by setupGimmicksForStage(); debrisBlocks is the wreckage
  // field (kept apart from enemies on purpose — see DEBRIS notes);
  // gimmickSeen tracks which mechanics already got their first-
  // encounter Mira toast this run.
  gimmicks: [],
  gimmickLevel: 1,
  gravityWell: null,
  debrisBlocks: [],
  debrisTimer: 0,
  gimmickSeen: {},
  // Round 14: mines laid by the mine-layer zako. Like the debris
  // blocks they live OUTSIDE the enemies array: a mine is a hazard,
  // never a wave member, so it can never block a wave clear.
  mines: [],
  // Round 20: METEOROS's meteor system. meteorWarns are the
  // telegraphs (a dashed path line + entry marker counting down
  // to a strike); meteors are the strikes themselves — fast,
  // shootable rocks that live outside every other array.
  meteors: [],
  meteorWarns: [],
  // Round 15: the wave spawn queue. spawnWave fills it with the
  // wave's full (tripled) roster; tickSpawnQueue releases it in
  // staggered sub-groups during active play. A wave clears only
  // when this is empty and every released enemy is dead.
  spawnQueue: [],
  spawnTimer: 0,
  spawnReleased: 0,
  // Round 11 state. campaignCleared is persistent (mirrored into
  // every save) and unlocks the endless sectors; ending freezes the
  // world while the ending scenes / results are up. purifySuppress
  // is NOISE本体's compression made visible: it pushes the RENDERED
  // purification down without touching the real meter. purifiedStages
  // and playFrames are per-run results stats.
  campaignCleared: false,
  ending: false,
  // Round 23: boss-rush run state, null outside a rush. While it
  // is set, the run is a self-contained gauntlet: boss defeats
  // route here instead of the stage-clear / ending flow, the
  // campaign save is never written (see saveProgress), and the
  // build earned from intermission choices lives and dies with
  // the rush. Shape: { idx, phase: 'fight'|'intermission'|
  // 'results', defeated, cleared }.
  bossRush: null,
  purifySuppress: 0,
  purifiedStages: 0,
  playFrames: 0,
  powerSpawnTimer: 0,
  debug: { enabled: false, lastTime: performance.now(), fps: 0 },
};

const audioState = { ctx: null, unlocked: false, resumeSeq: 0, bgmTimer: null, bgmStep: 0, bgmAudio: null, bgmUnavailable: false, seGain: null, bgmGain: null, bgmPool: {}, bgmCurrentKey: null };
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function detectTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function isMobileControl() {
  if (state.settings.controlMode === 'mobile') return true;
  if (state.settings.controlMode === 'pc') return false;
  return detectTouchDevice();
}

function updateControlModeUI() {
  const mobile = isMobileControl();
  state.touch.enabled = mobile;
  touchHud.classList.toggle('hidden', !mobile || !state.started);
  debugPanel.classList.toggle('hidden', !state.debug.enabled);
}

function getAudioContext() {
  if (!audioState.ctx) audioState.ctx = new window.AudioContext();
  return audioState.ctx;
}

// ---------- Round 18: volume settings ----------
// BGM and SE get independent 0–100% sliders. 100% is exactly the
// loudness the game shipped with (BGM element at 0.35, SFX gains
// as authored), so existing players hear no change until they
// touch a slider. The mute toggle still wins over both: with
// soundEnabled off, BGM stops and playSfx never runs at all.
// SFX route through one persistent master GainNode so a slider
// move re-levels every future sound the moment it is dragged;
// the BGM bus is re-levelled on the same call — through its
// WebAudio master gain for routed tracks (the only level iOS
// honours), the element volume on the unrouted fallback path.
const BGM_BASE_VOLUME = 0.35;

function volumeFactor(pct) {
  const n = Number(pct);
  return clamp(Number.isFinite(n) ? n : 100, 0, 100) / 100;
}

function getSeGain() {
  const audioCtx = getAudioContext();
  if (!audioState.seGain) {
    audioState.seGain = audioCtx.createGain();
    audioState.seGain.connect(audioCtx.destination);
  }
  audioState.seGain.gain.value = volumeFactor(state.settings.seVolume);
  return audioState.seGain;
}

function applyVolumeSettings() {
  // Round 24: every pooled BGM element (the audible track plus any
  // track still fading out) is re-levelled from its fade level, so
  // the slider tracks a crossfade in progress too. Routed tracks
  // are levelled through their WebAudio gains (see routeBgmEntry);
  // the master gain carries the slider level, so a drag re-levels
  // every routed track — current and future — at once.
  updateBgmVolumes();
  if (audioState.seGain && audioState.ctx) audioState.seGain.gain.value = volumeFactor(state.settings.seVolume);
}

// The audio + performance settings persist in the profile (the
// game's established store for non-run data), merged over old
// profiles by loadProfile like every other late addition.
function persistAudioSettings() {
  profile.audio = { bgm: state.settings.bgmVolume, se: state.settings.seVolume };
  profile.quality = state.settings.quality;
  // Legacy mirror: an older build reading this profile only knows
  // the Round 18 boolean, so keep it meaning "LIGHT is in effect"
  // (selected LIGHT, or the legacy flag itself was set directly).
  profile.perfMode = state.settings.quality === 'light' || !!state.settings.perfMode;
  saveProfile();
}

// ---------- Round 26 / Phase 3: adaptive quality engine ----------
// The Round 18 binary 軽量化モード (perfMode) grown into presets.
// Every knob below is presentation-only — particle counts,
// decorative glow animation / blur, star & dust density, the
// background debris mid-layer, screen shake. Enemy / bullet
// counts, speeds, hitboxes, telegraph PRESENCE and game logic are
// never touched: at the lowest preset a telegraph holds a steady
// alpha instead of breathing (Round 19), it never disappears.
//
//   particleFrac  spawnParticles count multiplier (Round 18: 0.5)
//   ambient       ambient-particle spawn interval divisor
//                 (1 = as authored, 2 = half rate, 0 = off;
//                 Round 18 LIGHT turned these off outright)
//   starFrac      fraction of each star layer drawn (positions
//                 still scroll for all — Round 18: 0.5)
//   dustStride    draw 1 of every N dust motes (Round 18: 2)
//   debris        background debris mid-layer (Round 18: off)
//   shake         screen shake allowed (Round 18: suppressed)
//   glowAnim      decorative glow breathing / pulsing / blinking
//                 (Round 19: frozen steady at LIGHT)
//   glowBlur      the decorative shadowBlur that Rounds 18/19
//                 already made conditional (meteor telegraph
//                 lines, pod charge rings). Other shadowBlur
//                 users were never perf-gated and stay as-is.
//
// LIGHT reproduces the old perfMode=true behaviour exactly;
// ULTRA reproduces perfMode=false. HIGH is ULTRA with a mild
// particle trim; STANDARD trims particles / stars / ambient rate
// further and drops the conditional glow blur.
const QUALITY_LEVELS = ['ultra', 'high', 'standard', 'light'];
const QUALITY_MODES = ['auto', ...QUALITY_LEVELS];
const QUALITY_PRESETS = {
  ultra: { particleFrac: 1, ambient: 1, starFrac: 1, dustStride: 1, debris: true, shake: true, glowAnim: true, glowBlur: true },
  high: { particleFrac: 0.85, ambient: 1, starFrac: 1, dustStride: 1, debris: true, shake: true, glowAnim: true, glowBlur: true },
  standard: { particleFrac: 0.7, ambient: 2, starFrac: 0.75, dustStride: 2, debris: true, shake: true, glowAnim: true, glowBlur: false },
  light: { particleFrac: 0.5, ambient: 0, starFrac: 0.5, dustStride: 2, debris: false, shake: false, glowAnim: false, glowBlur: false },
};
const qualityEngine = {
  mode: 'auto', // selected mode: 'auto' or a preset name
  level: 'ultra', // effective preset while mode === 'auto'
  _ema: 0, // frame-interval EMA (ms)
  _vsync: 1000 / 60, // estimated display interval (ms)
  _vsyncSeen: null, // fastest cadence evidenced this AUTO session (R07)
  _dts: [], // recent frame intervals for the vsync estimate
  _winDts: [], // current window's intervals (R07: misses are counted at window close)
  _lastT: 0,
  _winFrames: 0,
  _goodWins: 0,
  _lastSwitch: 0,
  switches: [], // {t (s), from, to, emaMs, missFrac} — portal/bench read this
};
// AUTO judging: an evaluation window is 90 frames. A frame counts
// as "missed" when it overruns 1.5x the estimated vsync interval.
// Step DOWN one preset when >= 15% of a window missed; step UP
// only after 6 consecutive clean windows (<= 2% missed and the
// EMA within 8% of vsync). Switches are at least 4 s apart, so
// quality cannot flap; the band between the two miss thresholds
// is the hysteresis dead zone.
const QUALITY_AUTO = { winFrames: 90, downMiss: 0.15, upMiss: 0.02, upEmaMul: 1.08, upWins: 6, cooldownMs: 4000, maxDtMs: 250 };

function qualityLevel() {
  // Legacy override: the Round 18 flag, when set directly, still
  // means LIGHT — exactly what it meant before Phase 3.
  if (state.settings.perfMode) return 'light';
  return qualityEngine.mode === 'auto' ? qualityEngine.level : qualityEngine.mode;
}
function qualityPreset() {
  return QUALITY_PRESETS[qualityLevel()];
}
// Round 18 compat: true exactly when the effective preset is LIGHT.
function perfLight() {
  return qualityLevel() === 'light';
}
function qualityDisplay() {
  return qualityEngine.mode === 'auto' && !state.settings.perfMode
    ? `AUTO → ${qualityLevel().toUpperCase()}`
    : qualityLevel().toUpperCase();
}
function qualityDebug() {
  return {
    mode: qualityEngine.mode,
    level: qualityLevel(),
    emaMs: Math.round(qualityEngine._ema * 100) / 100,
    vsyncMs: Math.round(qualityEngine._vsync * 100) / 100,
    switches: qualityEngine.switches.slice(),
  };
}
function setQualityMode(mode) {
  if (!QUALITY_MODES.includes(mode)) return false;
  state.settings.quality = mode;
  // Keep the legacy flag as the "LIGHT selected" mirror.
  state.settings.perfMode = mode === 'light';
  qualityEngine.mode = mode;
  if (mode !== 'auto') {
    qualityEngine.level = mode;
  } else {
    // Entering AUTO keeps the current effective level as the
    // starting point and re-arms the sampler + cooldown.
    qualityEngine._ema = 0;
    qualityEngine._dts = [];
    qualityEngine._winDts = [];
    qualityEngine._vsync = 1000 / 60;
    qualityEngine._vsyncSeen = null;
    qualityEngine._winFrames = 0;
    qualityEngine._goodWins = 0;
    qualityEngine._lastT = 0;
    qualityEngine._lastSwitch = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }
  return true;
}
function qualityAutoSwitch(level, now, missFrac) {
  const q = qualityEngine;
  q.switches.push({
    t: Math.round(now / 100) / 10, from: q.level, to: level,
    emaMs: Math.round(q._ema * 100) / 100, missFrac: Math.round(missFrac * 1000) / 1000,
  });
  if (q.switches.length > 50) q.switches.splice(0, q.switches.length - 50);
  q.level = level;
  q._lastSwitch = now;
}
// The AUTO sampler. Runs only in AUTO (one comparison per frame
// otherwise); reads the clock through perfProbe's helper so the
// probe and the sampler always agree on the time source. Frame
// intervals over 250 ms (tab switch, long pause) are not load
// and are ignored.
function qualityAutoTick() {
  if (qualityEngine.mode !== 'auto' || state.settings.perfMode) return;
  const q = qualityEngine;
  const now = perfProbe._now();
  if (!q._lastT) { q._lastT = now; return; }
  const dt = now - q._lastT;
  q._lastT = now;
  if (dt <= 0 || dt > QUALITY_AUTO.maxDtMs) return;
  q._dts.push(dt);
  if (q._dts.length > 240) q._dts.splice(0, q._dts.length - 240);
  q._ema = q._ema ? q._ema + (dt - q._ema) * 0.05 : dt;
  q._winFrames += 1;
  q._winDts.push(dt);
  if (q._winFrames < QUALITY_AUTO.winFrames) return;
  // Vsync estimate: the 10th percentile of recent intervals. A
  // plain minimum is not robust — after a stall the browser can
  // deliver a burst of short catch-up frames, which would drag
  // the estimate down and mark every normal frame a "miss".
  if (q._dts.length >= 30) {
    const sorted = [...q._dts].sort((a, b) => a - b);
    const candidate = Math.min(40, Math.max(4, sorted[Math.floor(sorted.length * 0.1)]));
    // R07(e) refinement: the estimate is sticky downward within
    // an AUTO session. A display's cadence does not slow down
    // because the game got heavy, but a purely rolling estimate
    // re-baselines to a uniform half-rate cadence within ~240
    // frames and then sees no misses at all — the dense-load
    // case: light title frames prove a 16.7 ms quantum, the
    // stage then runs uniformly at 33.3 ms. The first window's
    // evidence replaces the 60 Hz starting assumption
    // wholesale, so a true 30 Hz display still baselines at
    // 33.3 ms and is never stepped down for its cadence;
    // afterwards only a FASTER evidenced cadence may lower the
    // estimate. A mid-session display switch (30 Hz -> 60 Hz)
    // is picked up on the next AUTO re-entry (mode toggle or
    // reload). Residual ambiguity, documented honestly: a
    // 60 Hz display whose game misses every vsync from the very
    // first measured frame, with no lighter moment ever
    // observed, is indistinguishable from a true 30 Hz display
    // by intervals alone and is treated as one.
    q._vsync = (q._vsyncSeen == null) ? candidate : Math.min(q._vsyncSeen, candidate);
    q._vsyncSeen = q._vsync;
  }
  // Review R07(e): misses are counted HERE, at window close,
  // against the estimate just refreshed from this window's own
  // intervals. The pre-fix code counted them incrementally
  // during the window against the PREVIOUS estimate — on a
  // 30 Hz display the sampler starts from a 60 Hz assumption
  // (16.7 ms), so every healthy 33.3 ms frame of the first
  // window counted as a miss and AUTO stepped down once on a
  // display that was never struggling, then needed ~6 clean
  // windows to climb back. The Phase 3 load-driven step-downs
  // are unaffected: genuinely overloaded frames still overrun
  // 1.5x the fast-end estimate (see the sticky-downward note
  // at the estimate update above).
  const missCount = q._winDts.reduce((n, d) => n + (d > q._vsync * 1.5 ? 1 : 0), 0);
  const missFrac = missCount / q._winFrames;
  q._winFrames = 0;
  q._winDts.length = 0;
  const idx = QUALITY_LEVELS.indexOf(q.level);
  const cooled = now - q._lastSwitch >= QUALITY_AUTO.cooldownMs;
  if (missFrac >= QUALITY_AUTO.downMiss) {
    q._goodWins = 0;
    if (cooled && idx < QUALITY_LEVELS.length - 1) qualityAutoSwitch(QUALITY_LEVELS[idx + 1], now, missFrac);
  } else if (missFrac <= QUALITY_AUTO.upMiss && q._ema <= q._vsync * QUALITY_AUTO.upEmaMul) {
    q._goodWins += 1;
    if (cooled && q._goodWins >= QUALITY_AUTO.upWins && idx > 0) {
      qualityAutoSwitch(QUALITY_LEVELS[idx - 1], now, missFrac);
      q._goodWins = 0;
    }
  } else {
    q._goodWins = 0;
  }
}

// ---------- Round 26 / Phase 1: performance probe ----------
// Section timings for the developer portal's Performance
// Profiler. Inert unless perfProbe.setEnabled(true) is called
// (the portal's 性能計測 tab does this): every hook is a single
// boolean check, and performance.now() is only read while
// enabled. Per frame it accumulates, into a ring buffer:
//   bg        drawPurifiedBackground()
//   logic     updateEntities()
//   collision resolveCollisions()
//   draw      the remaining canvas drawing (fx subtracted)
//   fx        particles + effects + popups tail of drawEntities()
//   hud       updateHud()
//   other     everything else in frame() (BGM fade, timers, ...)
// Frames that end early (hit-stop) record with zeroed sections.
// The probe never mutates game state.
const perfProbe = {
  enabled: false,
  maxFrames: 18000,
  frames: [],
  _cur: null,
  _t0: 0,
  _last: 0,
  _fxStart: 0,
  _fxMs: 0,
  _prevEndT: 0, // timestamp of the previous recorded frame (R07 gap detection)
  _forceGap: false, // next recorded frame starts a new segment (R07)
  _now() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); },
  setEnabled(on) {
    this.enabled = !!on;
    if (!this.enabled) this._cur = null;
    // R07(b): frames recorded after a stop must not form an
    // interval with the pre-stop frames — the span between them
    // is blank time, not a frame time.
    if (on) this._forceGap = true;
  },
  reset() { this.frames.length = 0; this._prevEndT = 0; },
  beginFrame() {
    if (!this.enabled) return;
    const now = this._now();
    this._cur = { t: now, total: 0, bg: 0, logic: 0, collision: 0, draw: 0, fx: 0, hud: 0, other: 0 };
    // R07(a): more than 250 ms since the previous recorded frame
    // (tab hidden, stop/resume, a long hitch) marks a segment
    // break. Interval-based statistics (FPS, 1% low, max) skip
    // the interval that crosses a break instead of reporting
    // the silence as a frame time. 250 ms matches the frame
    // loop's MAX_FRAME_MS clamp.
    this._cur.gap = this._forceGap || (this._prevEndT > 0 && now - this._prevEndT > 250);
    this._forceGap = false;
    // R07(c): a cheap scene label per frame, so title / cutscene
    // / gameplay time inside one recording stays separable in
    // the portal summary and in exports.
    this._cur.scene = !state.started ? 'title'
      : state.ending ? 'ending'
      : state.cutscene ? 'scene'
      : (state.running && !state.paused) ? 'play' : 'pause';
    this._t0 = now;
    this._last = now;
    this._fxMs = 0;
  },
  lap(name) {
    if (!this.enabled || !this._cur) return;
    const now = this._now();
    this._cur[name] += now - this._last;
    this._last = now;
  },
  fxBegin() {
    if (!this.enabled || !this._cur) return;
    this._fxStart = this._now();
  },
  fxEnd() {
    if (!this.enabled || !this._cur) return;
    this._fxMs += this._now() - this._fxStart;
  },
  endFrame() {
    if (!this.enabled || !this._cur) return;
    this.lap('other');
    this._cur.total = this._now() - this._t0;
    this._cur.fx = this._fxMs;
    if (this._cur.draw > this._fxMs) this._cur.draw -= this._fxMs;
    this.frames.push(this._cur);
    this._prevEndT = this._cur.t;
    // R07(d): batched trim. The pre-fix code spliced exactly one
    // element per frame once the buffer was full — an O(n)
    // memmove of ~18000 entries on every frame. Dropping to
    // maxFrames-1800 in one splice amortizes that to once per
    // ~1800 frames (~30 s at 60 fps).
    if (this.frames.length > this.maxFrames) {
      this.frames.splice(0, this.frames.length - this.maxFrames + 1800);
    }
    this._cur = null;
  },
};

// ---------- Round 24: multi-track BGM ----------
// The single shipped track (Untitled.mp3) is joined by the user's
// Suno tracks, switched by context with a ~1s crossfade:
//
//   title screen ............ bgm-title.mp3
//   boss fight (any form) ... bgm-boss.mp3
//   abyss-theme stage ....... bgm-abyss.mp3
//   crystal-theme stage ..... bgm-ascension.mp3
//   other stages ............ Untitled.mp3 on odd stages,
//                             bgm-descent.mp3 on even stages
//                             (deterministic per stage number)
//
// One Audio element per track lives in audioState.bgmPool, created
// lazily (the title track is pre-created at boot with
// preload='auto'; the rest use preload='metadata' until first
// needed). Fades are driven by tickBgmFade() from the frame loop —
// no extra timers — stepping each element's fade level toward its
// target; the effective level is always slider level x fade level,
// so the Round 18 BGM slider and the mute compose with crossfades.
//
// Real-device fix (26.0.0): the level used to be applied ONLY via
// HTMLAudioElement.volume — which iOS Safari ignores (on iOS the
// media volume is hardware-controlled and the property is not
// settable), so the BGM slider moved and persisted but changed
// nothing audible on iPhone. Each element is therefore routed
// through WebAudio — MediaElementSource -> per-track gain (the
// fade level) -> BGM master gain (BASE x slider) -> destination —
// and updateBgmVolumes() drives those gains. The element-volume
// path remains as the fallback for browsers where routing is
// unavailable, with identical math.
//
// Failure handling mirrors the old single-track contract, per
// track: a track that errors (e.g. 404) is marked failed and the
// switch silently falls back to Untitled.mp3; if Untitled itself
// fails, audioState.bgmUnavailable routes to the synth fallback,
// exactly as before. A play() rejected with NotAllowedError (no
// user gesture yet — iOS) is NOT a failure: the attempt is simply
// retried on the next gesture/sync.
const BGM_TRACK_FILES = {
  title: 'bgm-title.mp3',
  descent: 'bgm-descent.mp3',
  ascension: 'bgm-ascension.mp3',
  abyss: 'bgm-abyss.mp3',
  boss: 'bgm-boss.mp3',
  stage: BGM_FILE, // Untitled.mp3 — original track + universal fallback
};
const BGM_FADE_FRAMES = 60; // ~1s at 60fps

function bgmTargetVolume() {
  return BGM_BASE_VOLUME * volumeFactor(state.settings.bgmVolume);
}

// The BGM master gain: BASE x the Round 18 slider factor, shared
// by every routed track so a slider move (or a persisted value at
// boot) re-levels the whole BGM bus at once — including tracks
// created later, which join the bus at creation time.
function getBgmMasterGain() {
  const audioCtx = getAudioContext();
  if (!audioState.bgmGain) {
    audioState.bgmGain = audioCtx.createGain();
    audioState.bgmGain.connect(audioCtx.destination);
  }
  audioState.bgmGain.gain.value = bgmTargetVolume();
  return audioState.bgmGain;
}

// Route one pooled element through WebAudio (see the Round 24
// header): MediaElementSource -> per-track gain -> master gain.
// Best-effort by design: createMediaElementSource may be missing
// or throw (an element can only be routed once; a fake/swapped
// context in tests lacks the factory), and any failure leaves the
// entry on the element-volume fallback with entry.gain null.
// Once routed, the element's own volume is pinned to 1 — from
// then on the gains are the only level control, which is exactly
// what makes the slider work on iOS.
function routeBgmEntry(entry) {
  if (entry.source) return true;
  try {
    const audioCtx = getAudioContext();
    if (!audioCtx || typeof audioCtx.createMediaElementSource !== 'function'
      || typeof audioCtx.createGain !== 'function') return false;
    const gain = audioCtx.createGain();
    gain.gain.value = entry.level;
    const source = audioCtx.createMediaElementSource(entry.el);
    source.connect(gain);
    gain.connect(getBgmMasterGain());
    entry.source = source;
    entry.gain = gain;
    entry.el.volume = 1;
    return true;
  } catch {
    return false;
  }
}

function getBgmTrack(key) {
  let entry = audioState.bgmPool[key];
  if (entry) return entry;
  const el = new Audio(BGM_TRACK_FILES[key]);
  el.loop = true; // the files are seamless loops; no loop-point hacks
  el.preload = key === 'title' ? 'auto' : 'metadata';
  el.playsInline = true;
  el.volume = 0;
  entry = { el, failed: false, level: 0, target: 0, playing: false, pendingPlay: false, source: null, gain: null, hiddenPaused: false, playDeferred: false, resumeAttempt: 0 };
  el.addEventListener('error', () => {
    entry.failed = true;
    entry.playing = false;
    entry.pendingPlay = false;
    entry.hiddenPaused = false;
    entry.playDeferred = false;
    entry.resumeAttempt = 0;
    if (key === 'stage') audioState.bgmUnavailable = true;
    if (audioState.bgmCurrentKey === key) {
      audioState.bgmCurrentKey = null;
      entry.target = 0;
      entry.level = 0;
      syncBgmPlayback();
    }
  });
  audioState.bgmPool[key] = entry;
  return entry;
}

function updateBgmVolumes() {
  const base = bgmTargetVolume();
  // The master gain carries the slider level for every routed
  // track at once (present and future); unrouted entries keep the
  // element-volume math below.
  if (audioState.bgmGain && audioState.ctx) audioState.bgmGain.gain.value = base;
  for (const key of Object.keys(audioState.bgmPool)) {
    const entry = audioState.bgmPool[key];
    if (entry.gain) entry.gain.gain.value = entry.level;
    else entry.el.volume = base * entry.level;
  }
}

function desiredBgmKey() {
  if (!state.started) return 'title';
  if (state.boss) return 'boss';
  const theme = currentTheme();
  if (theme === 'abyss') return 'abyss';
  if (theme === 'crystal') return 'ascension';
  return state.stage % 2 === 0 ? 'descent' : 'stage';
}

// onSettled (optional, used by the background-resume path) is
// called exactly once with the play attempt's outcome:
//   'playing'  — play() resolved and the element stayed live;
//   'reparked' — the page was (or became) hidden, so the start
//                was deferred / the element parked again and
//                the resume debt is still owed;
//   'rejected' — play() rejected with NotAllowedError /
//                AbortError: transient, safe to retry later;
//   'failed'   — any other rejection; the entry is failed.
function playBgmEntry(key, entry, onSettled) {
  // Route through WebAudio before the element can become audible,
  // so the slider-driven gains govern it from the first sample
  // (the iOS volume fix above). No-op once routed / on fallback.
  routeBgmEntry(entry);
  // Background guard (real-device fix): a sync that lands while
  // the page is hidden must not START media playback — iOS would
  // happily keep it playing behind the home screen. The start is
  // deferred instead (entry.playDeferred); resumeBgmAfterBackground()
  // performs it when the page returns (or on the next gesture).
  // `playing` is deliberately left false here, so if that deferred
  // play() is later rejected (no gesture yet), the ordinary sync
  // retry path still works — nothing wedges.
  if (document.hidden) {
    entry.hiddenPaused = true;
    entry.playDeferred = true;
    if (onSettled) onSettled('reparked');
    return;
  }
  entry.pendingPlay = true;
  entry.el.play().then(() => {
    entry.pendingPlay = false;
    entry.playing = true;
    // The play() raced a trip to the background and won: park the
    // element immediately and owe it the same resume as above.
    let reparked = false;
    if (document.hidden) {
      entry.el.pause();
      entry.hiddenPaused = true;
      reparked = true;
    }
    // A real track is audible: the synth fallback stands down.
    if (audioState.bgmTimer) {
      clearInterval(audioState.bgmTimer);
      audioState.bgmTimer = null;
    }
    if (onSettled) onSettled(reparked ? 'reparked' : 'playing');
  }).catch((err) => {
    entry.pendingPlay = false;
    // NotAllowedError: no gesture yet — retry on the next sync.
    // AbortError: a pause/stop raced the play — also transient.
    if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
      if (onSettled) onSettled('rejected');
      return;
    }
    entry.failed = true;
    if (key === 'stage') audioState.bgmUnavailable = true;
    if (audioState.bgmCurrentKey === key) {
      audioState.bgmCurrentKey = null;
      entry.target = 0;
      entry.level = 0;
      syncBgmPlayback();
    }
    if (onSettled) onSettled('failed');
  });
}

function switchBgmTo(key) {
  let entry = getBgmTrack(key);
  if (entry.failed) {
    if (key === 'stage') {
      audioState.bgmUnavailable = true;
      startSynthBgmFallback();
      return;
    }
    key = 'stage';
    entry = getBgmTrack(key);
    if (entry.failed) {
      audioState.bgmUnavailable = true;
      startSynthBgmFallback();
      return;
    }
  }
  if (audioState.bgmCurrentKey === key) {
    if (!entry.playing && !entry.pendingPlay) playBgmEntry(key, entry);
    return;
  }
  const prev = audioState.bgmPool[audioState.bgmCurrentKey];
  if (prev) prev.target = 0;
  audioState.bgmCurrentKey = key;
  audioState.bgmAudio = entry.el;
  entry.target = 1;
  if (!entry.playing && !entry.pendingPlay) playBgmEntry(key, entry);
}

// Frame-loop fade driver: levels step toward targets; an element
// faded fully out is paused (its position is kept, so returning to
// a context resumes its track where it left off).
function tickBgmFade() {
  const keys = Object.keys(audioState.bgmPool);
  if (keys.length === 0) return;
  // Review R03: the fade step is elapsed-time based (frameGf),
  // so a crossfade takes ~1 s of wall-clock time at any refresh
  // rate; at 60 Hz this is the old 1/BGM_FADE_FRAMES per frame.
  const step = frameGf / BGM_FADE_FRAMES;
  for (const key of keys) {
    const entry = audioState.bgmPool[key];
    if (entry.level < entry.target) entry.level = Math.min(entry.target, entry.level + step);
    else if (entry.level > entry.target) entry.level = Math.max(entry.target, entry.level - step);
    if (entry.target === 0 && entry.level === 0 && entry.playing) {
      entry.el.pause();
      entry.playing = false;
    }
  }
  updateBgmVolumes();
}

// Review R01: resume is driven by the context's ACTUAL state, not
// by the one-shot `unlocked` flag. Phase 5 suspends the context
// when the tab hides; the old condition (!unlocked && suspended)
// could never fire again after the first unlock, so a player
// returning from the background kept a suspended context (dead
// SFX and synth fallback) until a full reload. Now every
// gesture-driven ensureAudio() re-checks the state: 'suspended'
// — and iOS Safari's 'interrupted' — triggers a fresh resume
// attempt; a rejected resume() does NOT latch `unlocked`, so the
// next gesture retries. A monotonically increasing attempt token
// (resumeSeq) guards the suspend/resume race: if the tab hides
// while a resume is still in flight, the suspend bumps the token
// and the stale resolution is not allowed to mark the context
// unlocked — the post-await state re-check decides.
function ensureAudio() {
  if (!state.settings.soundEnabled) return;
  const audioCtx = getAudioContext();
  if (audioCtx.state === 'running') {
    audioState.unlocked = true;
    // Gesture recovery for the background BGM pause: if the
    // programmatic resume on returning to the foreground was
    // rejected, this tap is the next chance to restart exactly
    // the tracks we parked (a no-op when none are parked).
    resumeBgmAfterBackground();
    return;
  }
  if (audioCtx.state !== 'suspended' && audioCtx.state !== 'interrupted') return;
  const attempt = (audioState.resumeSeq += 1);
  let p = null;
  try { p = audioCtx.resume(); } catch { p = null; }
  if (p && typeof p.then === 'function') {
    p.then(() => {
      if (audioState.resumeSeq === attempt && audioCtx.state === 'running') {
        audioState.unlocked = true;
        resumeBgmAfterBackground();
      }
    }).catch(() => {
      // Rejected (e.g. iOS demands a user gesture): stay locked;
      // the next pointer/key event calls ensureAudio() again.
      if (audioState.resumeSeq === attempt) {
        audioState.unlocked = audioCtx.state === 'running';
      }
    });
  } else if (audioCtx.state === 'running') {
    audioState.unlocked = true;
  }
}


function startSynthBgmFallback() {
  if (audioState.bgmTimer) return;

  const audioCtx = getAudioContext();
  const seq = [220, 247, 196, 294, 247, 330, 196, 175];
  audioState.bgmTimer = setInterval(() => {
    // Phase 5: no node churn while the tab is hidden (the step
    // counter simply waits; the fallback resumes on return).
    if (document.hidden) return;
    if (!state.running || state.paused || !state.started || !state.settings.soundEnabled) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = seq[audioState.bgmStep % seq.length];
    audioState.bgmStep += 1;
    gain.gain.setValueAtTime(0.028 * volumeFactor(state.settings.bgmVolume), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }, 230);
}

// Real-device fix (26.0.0): BGM kept playing after the player
// switched away from the PWA. HTMLAudio elements follow the OS
// media behaviour, which on iOS means "keep playing in the
// background" — Phase 5 suspended only the WebAudio context and
// deliberately left the elements alone, so the (audible) file BGM
// never stopped. Now hiding the page pauses every element WE
// started and remembers exactly that (entry.hiddenPaused), and
// returning resumes only those entries — and only while the
// resume is still wanted when the attempt is made (see
// bgmResumeWanted / resumeBgmAfterBackground below; stopBgm and
// the error path also clear the flag directly). Fade levels/
// targets are untouched, so a crossfade in progress simply
// freezes while hidden (rAF is stopped anyway) and continues on
// return — the fade driver can never resurrect a parked track,
// because it never calls play().
function pauseBgmForBackground() {
  for (const key of Object.keys(audioState.bgmPool)) {
    const entry = audioState.bgmPool[key];
    if (entry.playing && !entry.el.paused) {
      entry.el.pause();
      entry.hiddenPaused = true;
    }
  }
}

// Whether a parked entry is STILL owed a resume, re-validated
// at attempt time rather than park time — the world may have
// moved on while the page was hidden: the player muted the game,
// the campaign ending began (it plays in silence), the track
// errored, or its fade-out completed behind a pagehide park
// (frames keep running there, so the fade driver can finish and
// clear `playing` while the park flag survives). A deferred
// start is owed only while its key is still the live track at
// an audible target; a parked-while-playing entry only while it
// is still flagged playing and has not faded fully out.
function bgmResumeWanted(key, entry) {
  if (!state.settings.soundEnabled) return false;
  if (state.ending) return false;
  if (entry.failed) return false;
  if (entry.playDeferred) {
    return audioState.bgmCurrentKey === key && entry.target > 0;
  }
  if (!entry.playing) return false;
  if (entry.target === 0 && entry.level === 0) return false;
  return true;
}

// Final-review fix (26.0.0): the resume debt (hiddenPaused /
// playDeferred) is cleared ONLY once a resume attempt actually
// gets the element playing. The first version cleared both
// flags BEFORE calling play(), so when iOS rejected the
// programmatic resume (NotAllowedError outside a user gesture)
// the debt was gone and no later gesture could ever retry —
// the BGM stayed dead until a reload. Now:
//   - an entry whose intent is no longer wanted (see
//     bgmResumeWanted) has its debt cancelled outright — any
//     future desire for that track is re-established by the
//     normal sync path (switchBgmTo / playBgmEntry), never by
//     resurrecting the parked element;
//   - a wanted entry gets exactly one attempt at a time
//     (entry.resumeAttempt token; a concurrent call is a
//     no-op, and stopBgm / the error path zero the token so a
//     stale settle callback can never act);
//   - 'playing' settles the debt; 'rejected' (NotAllowedError
//     / AbortError) and 'reparked' keep it, so the next
//     ensureAudio() gesture — or pageshow / visibility return —
//     retries; 'failed' keeps it for one more call, whose
//     intent re-validation then cancels it via entry.failed.
function resumeBgmAfterBackground() {
  if (document.hidden) return;
  for (const key of Object.keys(audioState.bgmPool)) {
    const entry = audioState.bgmPool[key];
    if (!entry.hiddenPaused) continue;
    if (entry.resumeAttempt) continue; // attempt already in flight
    if (!bgmResumeWanted(key, entry)) {
      entry.hiddenPaused = false;
      entry.playDeferred = false;
      continue;
    }
    const attempt = (audioState.resumeSeq += 1);
    entry.resumeAttempt = attempt;
    playBgmEntry(key, entry, (outcome) => {
      if (entry.resumeAttempt !== attempt) return; // superseded
      entry.resumeAttempt = 0;
      if (outcome === 'playing') {
        entry.hiddenPaused = false;
        entry.playDeferred = false;
      }
    });
  }
}

// Phase 5: a hidden tab needs no live WebAudio render thread —
// the frame loop is already stopped by rAF, and suspending the
// context also stops the synth-BGM fallback's node churn at the
// source. The file BGM is an HTMLAudio element: originally left
// to the OS media behaviour, it is now paused explicitly (see
// pauseBgmForBackground above) because that behaviour kept it
// playing behind the iOS home screen.
// Review R01: the return to the foreground is itself a resume
// trigger via ensureAudio() (state-driven, see above). On iOS
// the attempt may be rejected outside a user gesture — that is
// tolerated, and the next gesture retries; a full reload is
// never required. The same applies to the BGM elements: if the
// programmatic resume on return is rejected, ensureAudio()'s
// gesture path re-runs resumeBgmAfterBackground() on the next
// tap, so no reload is needed there either.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseBgmForBackground();
    const actx = audioState.ctx;
    if (actx && actx.state === 'running' && typeof actx.suspend === 'function') {
      // Invalidate any in-flight resume bookkeeping (R01 race
      // guard): its resolution must not mark the context
      // unlocked behind this suspend's back.
      audioState.resumeSeq += 1;
      actx.suspend().catch(() => {});
    }
    return;
  }
  if (audioState.ctx) ensureAudio();
  resumeBgmAfterBackground();
});

// Belt-and-braces for the same fix: pagehide also fires where
// visibilitychange may not (bfcache teardown, some iOS app-
// switcher paths); pageshow is the matching return signal when
// the document never went through a hidden state we observed.
window.addEventListener('pagehide', pauseBgmForBackground);
window.addEventListener('pageshow', () => { resumeBgmAfterBackground(); });

function stopBgm() {
  // Round 24: hard stop — every pooled element is paused and
  // rewound (the old single-element contract), fade state reset so
  // the next start fades in cleanly from silence.
  for (const key of Object.keys(audioState.bgmPool)) {
    const entry = audioState.bgmPool[key];
    entry.target = 0;
    entry.level = 0;
    entry.playing = false;
    entry.pendingPlay = false;
    entry.hiddenPaused = false;
    entry.playDeferred = false;
    entry.resumeAttempt = 0;
    entry.el.pause();
    entry.el.currentTime = 0;
  }
  audioState.bgmCurrentKey = null;
  audioState.bgmAudio = null;

  if (audioState.bgmTimer) {
    clearInterval(audioState.bgmTimer);
    audioState.bgmTimer = null;
  }
}

function syncBgmPlayback() {
  if (!state.settings.soundEnabled) {
    stopBgm();
    return;
  }

  if (audioState.bgmUnavailable) {
    startSynthBgmFallback();
    return;
  }

  // The campaign ending plays in silence (startCampaignEnding
  // stops the BGM on purpose) — no sync may restart it.
  if (state.ending) return;
  // A scene that opens a run (intro/briefing before gameplay)
  // keeps the old silence-until-it-ends rule: while the run is not
  // live yet, whatever is (not) playing is left alone; the hooks
  // that fire as gameplay starts pick the track up.
  if (state.cutscene && !state.running) return;

  switchBgmTo(desiredBgmKey());
}

function startBgm() {
  syncBgmPlayback();
}

function playSfx(type) {
  if (!state.settings.soundEnabled) return;
  const audioCtx = getAudioContext();
  const t = audioCtx.currentTime;
  const gain = audioCtx.createGain();
  // Round 18: route through the SE master gain so the slider
  // levels every effect (the per-sound gains below stay as authored).
  gain.connect(getSeGain());

  if (type === 'explosion' || type === 'bossExplosion') {
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.2, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    // R04: the noise texture is cosmetic — it must not drain
    // ~10k draws from the gameplay stream per explosion.
    for (let i = 0; i < data.length; i += 1) data[i] = (drawRandom() * 2 - 1) * (1 - i / data.length);
    const noise = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = type === 'bossExplosion' ? 260 : 520;
    noise.buffer = buffer;
    noise.connect(filter);
    filter.connect(gain);
    gain.gain.setValueAtTime(type === 'bossExplosion' ? 0.35 : 0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (type === 'bossExplosion' ? 0.5 : 0.24));
    noise.start(t);
    noise.stop(t + (type === 'bossExplosion' ? 0.52 : 0.26));
    return;
  }

  const osc = audioCtx.createOscillator();
  osc.connect(gain);
  if (type === 'shot') {
    osc.type = 'square'; osc.frequency.setValueAtTime(760, t); osc.frequency.exponentialRampToValueAtTime(320, t + 0.08);
    gain.gain.setValueAtTime(0.07, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09); osc.start(t); osc.stop(t + 0.1);
  } else if (type === 'enemyShot') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(310, t); osc.frequency.exponentialRampToValueAtTime(140, t + 0.12);
    gain.gain.setValueAtTime(0.05, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12); osc.start(t); osc.stop(t + 0.12);
  } else if (type === 'powerup') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(430, t); osc.frequency.linearRampToValueAtTime(900, t + 0.16);
    gain.gain.setValueAtTime(0.1, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2); osc.start(t); osc.stop(t + 0.2);
  } else if (type === 'hit') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(220, t); osc.frequency.exponentialRampToValueAtTime(90, t + 0.2);
    gain.gain.setValueAtTime(0.12, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.21); osc.start(t); osc.stop(t + 0.22);
  } else if (type === 'bossHit') {
    osc.type = 'square'; osc.frequency.setValueAtTime(130, t); osc.frequency.exponentialRampToValueAtTime(70, t + 0.16);
    gain.gain.setValueAtTime(0.11, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17); osc.start(t); osc.stop(t + 0.18);
  } else if (type === 'graze') {
    // Round 8: a short rising tick — the "that was close" reward sound.
    osc.type = 'sine'; osc.frequency.setValueAtTime(1250, t); osc.frequency.exponentialRampToValueAtTime(1900, t + 0.06);
    gain.gain.setValueAtTime(0.05, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07); osc.start(t); osc.stop(t + 0.08);
  } else if (type === 'shield') {
    // Fix v13b: a short metallic ping for a bullet dying on a locked
    // boss's shield — distinct from the soft 'hit' thud so a locked
    // hit sounds different from a damaging one.
    osc.type = 'triangle'; osc.frequency.setValueAtTime(1560, t); osc.frequency.exponentialRampToValueAtTime(880, t + 0.07);
    gain.gain.setValueAtTime(0.06, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08); osc.start(t); osc.stop(t + 0.09);
  } else if (type === 'achievement') {
    // Round 12: a two-note chime for achievement / mission unlocks —
    // distinct from every combat sound so it reads as "record" news.
    osc.type = 'sine'; osc.frequency.setValueAtTime(880, t); osc.frequency.setValueAtTime(1318, t + 0.09);
    gain.gain.setValueAtTime(0.09, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3); osc.start(t); osc.stop(t + 0.32);
  }
}

// ---------- Round 12: profile — lifetime stats, achievements,
// unlockable paints, daily missions ----------
// Everything in this round is persistent but orthogonal to a run,
// so it lives in a sibling localStorage key (the run save keeps its
// own shape and semantics). Old players simply have no profile yet:
// loadProfile merges whatever is stored over fresh defaults, so a
// missing or partial profile can never break the game.
const PROFILE_KEY = 'neo-pixel-assault-profile-v1';
const STAT_DEFAULTS = {
  totalKills: 0, totalGrazes: 0, goldKills: 0, bossKills: 0,
  motherKills: 0, sectorsPurified: 0, miraSaves: 0, maxCombo: 0,
  noDamageStageClears: 0, bestScore: 0, stagesCleared: 0, campaignClears: 0,
  // Round 13 additions (merged over old profiles by loadProfile, so
  // a round-12 profile simply starts these at zero).
  maxGrazeChain: 0, corePickups: 0, bombsUsed: 0,
  noBombStageClears: 0, noDeathStageClears: 0, maxStageReached: 0,
};

function defaultProfile() {
  // Round 16: `ship` persists the selected hull (same treatment
  // the paint already got) — the run save keeps its own shape.
  // Round 17: `codePaints` holds paints redeemed by code (the
  // hidden アメジスト skin) — merged over old profiles by
  // loadProfile, so a pre-round-17 profile simply has none.
  // Round 18: `audio` (BGM/SE volume %) and `perfMode` (the
  // performance toggle) persist here too, same merge treatment.
  // Round 23: `bossRush` holds the gauntlet's best records —
  // bestScore (best run score, clear or not), bestTime (frames,
  // full clears only; 0 = no clear yet) and the full-clear count.
  // Round 25: `pwa.installDismissed` remembers that the player
  // turned down the install hint, so it is never shown twice.
  // Round 26 / Phase 3: `quality` is the selected graphics-quality
  // mode ('auto' for new profiles); `perfMode` stays as the legacy
  // mirror (see loadProfile's migration).
  return { stats: { ...STAT_DEFAULTS }, achievements: {}, paint: 'standard', ship: 'falcon', daily: null, codePaints: {}, audio: { bgm: 100, se: 100 }, perfMode: false, quality: 'auto', bossRush: { bestTime: 0, bestScore: 0, clears: 0 }, pwa: { installDismissed: false } };
}

function loadProfile() {
  const base = defaultProfile();
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return base;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return base;
    base.stats = { ...STAT_DEFAULTS, ...(data.stats || {}) };
    if (data.achievements && typeof data.achievements === 'object') base.achievements = data.achievements;
    if (typeof data.paint === 'string') base.paint = data.paint;
    if (typeof data.ship === 'string') base.ship = data.ship;
    if (data.daily && typeof data.daily === 'object') base.daily = data.daily;
    if (data.codePaints && typeof data.codePaints === 'object') base.codePaints = data.codePaints;
    if (data.audio && typeof data.audio === 'object') {
      if (Number.isFinite(data.audio.bgm)) base.audio.bgm = clamp(Math.round(data.audio.bgm), 0, 100);
      if (Number.isFinite(data.audio.se)) base.audio.se = clamp(Math.round(data.audio.se), 0, 100);
    }
    if (typeof data.perfMode === 'boolean') base.perfMode = data.perfMode;
    // Phase 3 migration: a stored `quality` wins. A pre-Phase-3
    // profile has only the boolean — perfMode=true meant the
    // player had chosen the light presentation, so it migrates
    // to LIGHT; perfMode=false/absent lands on the new default,
    // AUTO (which starts at ULTRA and only trims under load).
    // The boolean is then re-derived as the mirror of the mode,
    // so the pair can never disagree after a load.
    if (typeof data.quality === 'string' && QUALITY_MODES.includes(data.quality)) base.quality = data.quality;
    else base.quality = base.perfMode ? 'light' : 'auto';
    base.perfMode = base.quality === 'light';
    if (data.bossRush && typeof data.bossRush === 'object') {
      for (const k of ['bestTime', 'bestScore', 'clears']) {
        if (Number.isFinite(data.bossRush[k])) base.bossRush[k] = Math.max(0, Math.floor(data.bossRush[k]));
      }
    }
    if (data.pwa && typeof data.pwa === 'object' && typeof data.pwa.installDismissed === 'boolean') {
      base.pwa.installDismissed = data.pwa.installDismissed;
    }
    return base;
  } catch {
    return base;
  }
}

const profile = loadProfile();

function saveProfile() {
  // Round 25 review (R03e): between a save import and the reload it
  // triggers, the still-running in-memory profile must not flush
  // itself over the imported data.
  if (pwaWritesFrozen()) return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Storage unavailable (private mode etc.): stats live on in
    // memory for the session instead of crashing the run.
  }
}

// Achievements: pure threshold checks over the lifetime stats, so an
// unlock can never be missed or double-fired — the flag is set (and
// persisted) the first time the stat crosses the line. Note the
// combo multiplier caps at 9 in this game, so コンボキング asks for
// the cap itself.
const ACHIEVEMENTS = [
  { id: 'first-purify', name: '初めての浄化', desc: 'セクターを初めて100%浄化する', stat: 'sectorsPurified', threshold: 1 },
  { id: 'purifier-12', name: '浄化の担い手', desc: 'セクター浄化 累計12回', stat: 'sectorsPurified', threshold: 12 },
  { id: 'kills-500', name: '撃墜王', desc: '敵を累計500機倒す', stat: 'totalKills', threshold: 500 },
  { id: 'graze-50', name: 'グレイズ入門', desc: 'グレイズ 累計50回', stat: 'totalGrazes', threshold: 50 },
  { id: 'graze-300', name: 'グレイズマスター', desc: 'グレイズ 累計300回', stat: 'totalGrazes', threshold: 300 },
  { id: 'gold-5', name: 'レアハンター', desc: '金の敵を累計5機倒す', stat: 'goldKills', threshold: 5 },
  { id: 'gold-20', name: '金の番人', desc: '金の敵を累計20機倒す', stat: 'goldKills', threshold: 20 },
  { id: 'boss-10', name: 'ボススレイヤー', desc: 'ボスを累計10体倒す', stat: 'bossKills', threshold: 10 },
  { id: 'mother-1', name: 'マザーコアブレイカー', desc: 'マザーコアを撃破する', stat: 'motherKills', threshold: 1 },
  { id: 'mira-1', name: 'ミラの加護', desc: 'ミラサポートの身代わりシールドを受ける', stat: 'miraSaves', threshold: 1 },
  { id: 'nodmg-3', name: '鉄壁', desc: 'ノーダメージでステージクリア 累計3回', stat: 'noDamageStageClears', threshold: 3 },
  { id: 'combo-9', name: 'コンボキング', desc: 'コンボ倍率を最大（×9）に到達させる', stat: 'maxCombo', threshold: 9 },
  { id: 'campaign-1', name: 'ノイズの向こう側', desc: 'キャンペーンをクリアする', stat: 'campaignClears', threshold: 1 },
  { id: 'score-300k', name: 'スコアラー', desc: 'ベストスコア 300,000 到達', stat: 'bestScore', threshold: 300000 },
  // Round 13: ten more, fed by the new stats above. Note the graze
  // chain caps at GRAZE_CHAIN_CAP (8), so グレイズの達人 asks for
  // the cap itself — a 15-chain can never exist in this game.
  { id: 'stage-20', name: '無限の旅人', desc: 'STAGE 20 に到達する', stat: 'maxStageReached', threshold: 20 },
  { id: 'mother-3', name: 'マザーコアハンター', desc: 'マザーコアを累計3体撃破する', stat: 'motherKills', threshold: 3 },
  { id: 'purifier-30', name: '浄化マスター', desc: 'セクター浄化 累計30回', stat: 'sectorsPurified', threshold: 30 },
  { id: 'kills-2000', name: '撃墜王・改', desc: '敵を累計2,000機倒す', stat: 'totalKills', threshold: 2000 },
  { id: 'score-1m', name: 'スコアラー・改', desc: 'ベストスコア 1,000,000 到達', stat: 'bestScore', threshold: 1000000 },
  { id: 'grazechain-8', name: 'グレイズの達人', desc: 'グレイズチェーンを最大（8）までつなぐ', stat: 'maxGrazeChain', threshold: 8 },
  { id: 'core-5', name: 'オーバードライブ', desc: '金の核（OVERDRIVE）を累計5回取得する', stat: 'corePickups', threshold: 5 },
  { id: 'bombs-30', name: 'ボム愛好家', desc: 'ボムを累計30回使う', stat: 'bombsUsed', threshold: 30 },
  { id: 'nobomb-1', name: 'ノーボム主義', desc: 'ボムを使わずにステージをクリアする', stat: 'noBombStageClears', threshold: 1 },
  { id: 'nodeath-5', name: '不死身', desc: '残機を失わずにステージクリア 累計5回', stat: 'noDeathStageClears', threshold: 5 },
];

function checkAchievements() {
  for (const def of ACHIEVEMENTS) {
    if (profile.achievements[def.id]) continue;
    if ((profile.stats[def.stat] || 0) >= def.threshold) {
      profile.achievements[def.id] = true;
      saveProfile();
      enqueueRecordToast('実績解放', def.name);
      // A fresh unlock may open a paint: refresh the selector so the
      // title screen is already correct when the player returns.
      renderPaintSelector();
    }
  }
  // Round 16: crossing the PHANTOM threshold is announced on the
  // same gold channel, once — the flag is seeded from the profile
  // at load, so a veteran never gets a stale "first unlock" toast.
  if (!phantomWasUnlocked && phantomUnlocked()) {
    phantomWasUnlocked = true;
    enqueueRecordToast('隠し機体解放', 'PHANTOM が使用可能になった！');
    updateShipCards();
    renderShipPreviews();
    renderShipBars();
  }
}

// ---------- Round 16: the hidden ship's unlock ----------
// PHANTOM is earned, not found: 12 of the 24 achievements. The
// state derives entirely from profile.achievements — no new save
// key — so the unlock can never drift out of sync with the
// records panel that advertises it.
const PHANTOM_ACHIEVEMENTS_REQUIRED = 12;

function unlockedAchievementCount() {
  return ACHIEVEMENTS.reduce((n, def) => n + (profile.achievements[def.id] ? 1 : 0), 0);
}

function phantomUnlocked() {
  return unlockedAchievementCount() >= PHANTOM_ACHIEVEMENTS_REQUIRED;
}

let phantomWasUnlocked = phantomUnlocked();

// Achievement / mission toasts get their own lightweight channel:
// the comms toast is gated for dialogue (4.5s shared gate) and would
// swallow unlocks, while stacking banners over a cutscene or the
// upgrade choice is worse. The queue drains one toast at a time and
// simply waits while a scene, the choice, or the ending is up.
const recordToastQueue = [];
let recordToastBusy = false;

function enqueueRecordToast(title, text) {
  recordToastQueue.push({ title, text });
  drainRecordToasts();
}

function drainRecordToasts() {
  if (recordToastBusy || !achievementToastEl) return;
  if (recordToastQueue.length === 0) return;
  if (state.cutscene || state.upgradeChoosing || state.ending) {
    setTimeout(drainRecordToasts, 700);
    return;
  }
  const item = recordToastQueue.shift();
  recordToastBusy = true;
  if (achievementToastTitleEl) achievementToastTitleEl.textContent = item.title;
  if (achievementToastTextEl) achievementToastTextEl.textContent = item.text;
  achievementToastEl.classList.remove('hidden');
  playSfx('achievement');
  setTimeout(() => {
    achievementToastEl.classList.add('hidden');
    recordToastBusy = false;
    drainRecordToasts();
  }, 3400);
}

// ---------- Paints (unlockable ship colour schemes) ----------
// The player sprites are palette-indexed pixel maps, so a paint is
// just a remap of the ship's palette entries. Only player draws use
// the remapped palette — enemies, bosses and effects keep the base
// palette, and the core marker / engine flame are drawn separately
// in fixed bright colours so they stay readable under every paint.
const PAINTS = [
  { id: 'standard', name: 'スタンダード', stat: null, threshold: 0, condition: '最初から使用可能', remap: {} },
  {
    id: 'gold', name: 'ゴールド', stat: 'campaignClears', threshold: 1, condition: '実績「ノイズの向こう側」（キャンペーンクリア）',
    remap: { h: '#ffe066', i: '#8a6d1f', 2: '#fff3b0', 3: '#fff7cc', k: '#ffd700', 8: '#ffb400', d: '#241a05' },
  },
  {
    id: 'sakura', name: 'サクラ', stat: 'sectorsPurified', threshold: 12, condition: '実績「浄化の担い手」（セクター浄化 12回）',
    remap: { h: '#ffd7e6', i: '#a05a80', 2: '#ff8fb8', 3: '#fff0f6', k: '#ff6ea9', 8: '#ff4f8a', d: '#2b1220' },
  },
  {
    id: 'mono', name: 'モノクロ', stat: 'totalGrazes', threshold: 300, condition: '実績「グレイズマスター」（グレイズ 300回）',
    remap: { h: '#e8e8e8', i: '#565656', 2: '#9a9a9a', 3: '#ffffff', k: '#cfcfcf', 8: '#7a7a7a', d: '#101010', 7: '#d8d8d8' },
  },
  {
    // Round 17: the hidden skin. Not stat-earned — redeemed with
    // a code in the settings modal (see tryCodeInput). While it is
    // locked its chip is not rendered at all: a hidden skin should
    // not advertise itself on the title screen.
    id: 'amethyst', name: 'アメジスト', stat: null, codeUnlock: true, condition: '隠しコードで解放される',
    remap: { h: '#e6d4fc', i: '#7c53b3', 2: '#9d4edd', 3: '#f8f1ff', k: '#c77dff', 8: '#e291ff', d: '#160a2e', 7: '#b678ff' },
  },
];

function paintDefFor(id) {
  return PAINTS.find((p) => p.id === id) || PAINTS[0];
}

function paintUnlocked(def) {
  if (def.codeUnlock) return !!(profile.codePaints && profile.codePaints[def.id]);
  return !def.stat || (profile.stats[def.stat] || 0) >= def.threshold;
}

let playerPaletteCache = { id: null, pal: null };

function playerPalette() {
  const def = paintDefFor(state.settings.shipPaint);
  if (playerPaletteCache.id !== def.id) {
    playerPaletteCache = { id: def.id, pal: Object.assign({}, palette, def.remap) };
  }
  return playerPaletteCache.pal;
}

function selectPaint(id) {
  const def = paintDefFor(id);
  if (def.id !== id || !paintUnlocked(def)) return false;
  state.settings.shipPaint = def.id;
  profile.paint = def.id;
  saveProfile();
  renderPaintSelector();
  renderShipPreviews();
  return true;
}

function renderPaintSelector() {
  if (!paintRowEl) return;
  paintRowEl.innerHTML = '';
  for (const def of PAINTS) {
    const unlocked = paintUnlocked(def);
    // Round 17: a code-locked paint stays completely hidden until
    // it is redeemed — no greyed-out chip, no condition text.
    if (def.codeUnlock && !unlocked) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `paint-chip${state.settings.shipPaint === def.id ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
    btn.dataset.paint = def.id;
    const name = document.createElement('span');
    name.className = 'paint-name';
    name.textContent = def.name;
    const cond = document.createElement('span');
    cond.className = 'paint-cond';
    cond.textContent = unlocked ? (state.settings.shipPaint === def.id ? '使用中' : '使用可能') : def.condition;
    btn.appendChild(name);
    btn.appendChild(cond);
    btn.addEventListener('click', () => selectPaint(def.id));
    paintRowEl.appendChild(btn);
  }
}

// ---------- Daily missions ----------
// Three missions per local calendar day, generated deterministically
// from the date string (seeded RNG): the same three all day, a fresh
// set tomorrow, and no server or clock tricks involved. Progress is
// kept in the profile; partial progress is flushed at the usual
// save points (stage clear / game over / boss kill ...), completion
// persists immediately.
const MISSION_REWARD_SCORE = 5000;
const MISSION_POOL = [
  { type: 'kills', targets: [30, 50, 80], label: (n) => `敵を ${n} 機倒す` },
  { type: 'graze', targets: [20, 40, 60], label: (n) => `グレイズ ${n} 回` },
  { type: 'purify', targets: [1, 2], label: (n) => (n === 1 ? 'セクターを 100% 浄化する' : `セクターを ${n} つ 100% 浄化する`) },
  { type: 'boss', targets: [1, 2, 3], label: (n) => `ボスを ${n} 体倒す` },
  { type: 'score', targets: [100000, 200000, 300000], label: (n) => `1ランでスコア ${n.toLocaleString('ja-JP')} 達成` },
  { type: 'gold', targets: [1, 2, 3], label: (n) => `金の敵を ${n} 機倒す` },
  { type: 'bombs', targets: [2, 3, 5], label: (n) => `ボムを ${n} 回使う` },
];

function localDateKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function seedFromString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a) {
  return function rng() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateDailyMissions(dateKey) {
  const rng = mulberry32(seedFromString(`neo-daily-${dateKey}`));
  const pool = MISSION_POOL.slice();
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, 3).map((def) => {
    const target = def.targets[Math.floor(rng() * def.targets.length)];
    return { type: def.type, target, progress: 0, done: false, label: def.label(target) };
  });
}

function ensureDaily() {
  const today = localDateKey();
  if (!profile.daily || profile.daily.date !== today || !Array.isArray(profile.daily.missions)) {
    profile.daily = { date: today, missions: generateDailyMissions(today), allDone: false };
    saveProfile();
  }
  return profile.daily;
}

function addMissionProgress(type, amount) {
  const daily = ensureDaily();
  for (const mission of daily.missions) {
    if (mission.type !== type || mission.done) continue;
    // The score mission tracks the best single run of the day, not a
    // sum: progress is the highest run score seen so far.
    mission.progress = type === 'score'
      ? Math.max(mission.progress, Math.min(amount, mission.target))
      : Math.min(mission.progress + amount, mission.target);
    if (mission.progress >= mission.target) completeMission(mission);
  }
}

function completeMission(mission) {
  mission.done = true;
  // Missions only progress inside runs, so the reward lands on the
  // active run's score; the toast fires either way.
  if (state.started) {
    state.score += MISSION_REWARD_SCORE;
    addPopup(state.player.x, state.player.y - 60, `MISSION +${MISSION_REWARD_SCORE}`, '#62ffb0');
  }
  enqueueRecordToast('ミッション達成', `${mission.label}（+${MISSION_REWARD_SCORE}）`);
  const daily = profile.daily;
  if (daily && !daily.allDone && daily.missions.every((m) => m.done)) {
    daily.allDone = true;
    enqueueRecordToast('デイリーミッション', '本日のミッション全達成！ おつかれさま');
  }
  saveProfile();
}

// Called at every run-save point: keeps the lifetime best score and
// the score-type daily mission honest without per-kill storage I/O.
function noteRunScore() {
  if (state.score > profile.stats.bestScore) {
    profile.stats.bestScore = state.score;
    checkAchievements();
  }
  addMissionProgress('score', state.score);
}

function noteMaxCombo() {
  if (state.combo > profile.stats.maxCombo) profile.stats.maxCombo = state.combo;
}

// Shared kill bookkeeping for bullet kills and bomb kills alike.
function noteKill(enemy) {
  profile.stats.totalKills += 1;
  if (enemy.type === 'gold') {
    profile.stats.goldKills += 1;
    addMissionProgress('gold', 1);
  }
  addMissionProgress('kills', 1);
  noteMaxCombo();
  checkAchievements();
}

function renderRecordsPanel() {
  const daily = ensureDaily();
  if (missionDateEl) missionDateEl.textContent = daily.date;
  if (missionListEl) {
    missionListEl.innerHTML = '';
    for (const mission of daily.missions) {
      const row = document.createElement('div');
      row.className = `mission-row${mission.done ? ' done' : ''}`;
      const pct = Math.min(100, Math.floor((mission.progress / mission.target) * 100));
      const shown = mission.type === 'score' ? mission.progress.toLocaleString('ja-JP') : `${mission.progress}`;
      const target = mission.type === 'score' ? mission.target.toLocaleString('ja-JP') : `${mission.target}`;
      // Round 25 review (R03b): the mission label comes out of the
      // stored profile (profile.daily) — untrusted text. Build the
      // row with DOM APIs and textContent only, so a crafted label
      // can never become markup (stored DOM XSS). The numbers are
      // coerced through the same formatting as before.
      const head = document.createElement('div');
      head.className = 'mission-head';
      const nameEl = document.createElement('span');
      nameEl.className = 'mission-name';
      nameEl.textContent = String(mission.label ?? '');
      const countEl = document.createElement('span');
      countEl.className = 'mission-count';
      countEl.textContent = mission.done ? '達成！' : `${shown} / ${target}`;
      head.appendChild(nameEl);
      head.appendChild(countEl);
      const bar = document.createElement('div');
      bar.className = 'mission-bar';
      const fill = document.createElement('div');
      fill.className = 'mission-bar-fill';
      fill.style.width = `${pct}%`;
      bar.appendChild(fill);
      row.appendChild(head);
      row.appendChild(bar);
      missionListEl.appendChild(row);
    }
  }
  if (achievementGridEl) {
    achievementGridEl.innerHTML = '';
    let unlockedCount = 0;
    for (const def of ACHIEVEMENTS) {
      const unlocked = !!profile.achievements[def.id];
      if (unlocked) unlockedCount += 1;
      // Round 13: every card carries its own progress — current /
      // target numbers plus a thin bar — derived generically from
      // the same stat + threshold the unlock check uses, so the
      // panel can never disagree with the achievement itself.
      const current = Math.min(profile.stats[def.stat] || 0, def.threshold);
      const pct = Math.min(100, Math.floor((current / def.threshold) * 100));
      const progressText = unlocked
        ? `★達成済み ${def.threshold.toLocaleString('ja-JP')} / ${def.threshold.toLocaleString('ja-JP')}`
        : `${current.toLocaleString('ja-JP')} / ${def.threshold.toLocaleString('ja-JP')}`;
      const card = document.createElement('div');
      card.className = `achievement-card${unlocked ? '' : ' locked'}`;
      card.innerHTML = `<span class="achievement-name">${unlocked ? '★ ' : ''}${def.name}</span><span class="achievement-desc">${def.desc}</span><span class="achievement-progress">${progressText}</span><div class="mission-bar achievement-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>`;
      achievementGridEl.appendChild(card);
    }
    if (achievementCountEl) achievementCountEl.textContent = `${unlockedCount} / ${ACHIEVEMENTS.length}`;
  }
  // Round 16: the records panel advertises the hidden-ship
  // reward — progress while locked, a gold confirmation once
  // PHANTOM is earned.
  if (phantomRewardEl) {
    const unlocked = phantomUnlocked();
    phantomRewardEl.className = `phantom-reward${unlocked ? ' unlocked' : ''}`;
    phantomRewardEl.textContent = unlocked
      ? '★ 隠し機体 PHANTOM 解放済み — タイトルの機体カードから選択できます'
      : `隠し機体 PHANTOM：実績を ${PHANTOM_ACHIEVEMENTS_REQUIRED} 個解除で解放（現在 ${unlockedAchievementCount()} / ${PHANTOM_ACHIEVEMENTS_REQUIRED}）`;
  }
  // Round 23: the boss-rush records live in the profile next to
  // the hidden-ship reward — best clear time, best score, clears.
  if (bossRushRewardEl) {
    const rec = profile.bossRush || { bestTime: 0, bestScore: 0, clears: 0 };
    const unlocked = state.campaignCleared || !!(loadProgress() && loadProgress().campaignCleared);
    bossRushRewardEl.className = `phantom-reward${rec.clears > 0 ? ' unlocked' : ''}`;
    bossRushRewardEl.textContent = !unlocked
      ? 'ボスラッシュ：キャンペーンクリアで解放（全6ボスの連戦モード）'
      : rec.bestScore > 0
        ? `ボスラッシュ：ベストタイム ${rec.bestTime ? formatPlayTime(rec.bestTime) : '—'} / ベストスコア ${rec.bestScore.toLocaleString('ja-JP')} / 全撃破 ${rec.clears} 回`
        : 'ボスラッシュ：解放済み — タイトルの「ボスラッシュ」から挑戦できます';
  }
}

function openRecordsPanel() {
  renderRecordsPanel();
  if (recordsPanel) recordsPanel.classList.remove('hidden');
}

// ---------- Round 13: debug menu (code-unlocked) ----------
// A playtesting toolkit, sealed behind the code 8039 (typed on the
// title screen, or entered in the settings modal's コード入力
// field — which since round 17 also redeems a hidden skin code).
// The
// UNLOCK persists in its own localStorage key; the tool states
// themselves (HP numbers / invincibility / infinite bombs) are
// runtime-only and never touch the run save or the profile, so a
// debug session can never leak into normal play or the records.
// While locked, everything here is inert: no buttons, no panel, no
// rendering hooks fire.
const DEBUG_UNLOCK_KEY = 'neo-pixel-assault-debug-unlock-v1';
const DEBUG_CODE = '8039';
const debugTools = {
  unlocked: false,
  showHp: false,
  invincible: false,
  infBombs: false,
};
try {
  debugTools.unlocked = localStorage.getItem(DEBUG_UNLOCK_KEY) === '1';
} catch {
  debugTools.unlocked = false;
}

// A debug feature only acts while the menu is unlocked AND its own
// toggle is on — every gameplay hook goes through this one gate.
function debugActive(feature) {
  return debugTools.unlocked && !!debugTools[feature];
}

let debugCodeBuffer = '';

function feedDebugCodeDigit(digit) {
  if (debugTools.unlocked) return;
  debugCodeBuffer = (debugCodeBuffer + digit).slice(-DEBUG_CODE.length);
  if (debugCodeBuffer === DEBUG_CODE) unlockDebug();
}

// Round 17: the same field also redeems the hidden skin code.
// Codes are checked independently — the debug unlock never gates
// the skin, and vice versa.
const SKIN_CODE = 'AMETHYST';

// Round 18: the handler reports its outcome so the settings UI
// can tell the player what happened (before, a correct code just
// unlocked silently and a wrong one did nothing at all, leaving
// no hint whether anything had registered). Returns one of:
// 'debug' | 'skin' | 'already' | 'invalid' | 'empty'.
function tryCodeInput(value) {
  const v = String(value || '').trim();
  if (!v) return 'empty';
  if (v === DEBUG_CODE) {
    if (debugTools.unlocked) return 'already';
    unlockDebug();
    return 'debug';
  }
  if (v.toUpperCase() === SKIN_CODE) {
    if (paintUnlocked(paintDefFor('amethyst'))) return 'already';
    unlockAmethystPaint();
    return 'skin';
  }
  return 'invalid';
}

const CODE_FEEDBACK = {
  debug: 'デバッグモードを解放しました',
  skin: '隠しスキン『アメジスト』を解放しました',
  already: 'そのコードは解放済みです',
  invalid: 'コードが違います',
  empty: 'コードを入力してください',
};

// Round 18: the explicit entry point behind the コードを適用
// button and the Enter key — type, press, read the result line.
function applyCodeFromField() {
  if (!debugCodeInput) return;
  const result = tryCodeInput(debugCodeInput.value);
  if (debugCodeFeedback) debugCodeFeedback.textContent = CODE_FEEDBACK[result] || '';
}

function unlockDebug() {
  if (debugTools.unlocked) {
    // R05: re-applying the code is also the manual retry for a
    // developer-portal load that failed earlier (the loader is
    // idempotent, so this is a no-op when it already landed).
    ensureDeveloperPortal();
    updateDebugUI();
    return;
  }
  debugTools.unlocked = true;
  ensureDeveloperPortal();
  try {
    // Round 25 review (R03e): the import freeze covers this key too.
    if (!pwaWritesFrozen()) localStorage.setItem(DEBUG_UNLOCK_KEY, '1');
  } catch {
    // Storage unavailable: the unlock lasts for this session.
  }
  enqueueRecordToast('デバッグ', 'デバッグメニューが解放されました');
  if (debugCodeInput) debugCodeInput.value = '';
  updateDebugUI();
}

// Round 17: redeeming the hidden skin. The unlock is a profile
// flag (codePaints), so it persists like every other paint; the
// announcement rides the same gold toast channel as the PHANTOM
// unlock, and the chip appears in the selector immediately.
function unlockAmethystPaint() {
  const def = paintDefFor('amethyst');
  if (paintUnlocked(def)) { updateDebugUI(); return; }
  if (!profile.codePaints || typeof profile.codePaints !== 'object') profile.codePaints = {};
  profile.codePaints.amethyst = true;
  saveProfile();
  enqueueRecordToast('隠しスキン解放', 'アメジスト が使用可能になった！');
  renderPaintSelector();
  if (debugCodeInput) debugCodeInput.value = '';
  updateDebugUI();
}

function updateDebugUI() {
  if (debugOpenButton) debugOpenButton.hidden = !debugTools.unlocked;
  if (debugOpenButtonHud) debugOpenButtonHud.hidden = !debugTools.unlocked;
  // Round 17: the field only retires once BOTH codes are
  // redeemed — unlocking debug must not lock the player out of
  // the skin code (the pre-round-17 UI disabled it outright).
  const skinDone = paintUnlocked(paintDefFor('amethyst'));
  if (debugCodeState) {
    const notes = [];
    if (debugTools.unlocked) notes.push('デバッグ解放済み');
    if (skinDone) notes.push('アメジスト解放済み');
    debugCodeState.textContent = notes.join(' / ');
  }
  if (debugCodeInput) {
    const allDone = debugTools.unlocked && skinDone;
    debugCodeInput.disabled = allDone;
    if (allDone) debugCodeInput.value = '';
    if (debugCodeApply) debugCodeApply.disabled = allDone;
  }
}

let debugMenuResume = false;

function openDebugMenu() {
  if (!debugTools.unlocked || !debugMenuPanel) return;
  renderDebugMenu();
  debugMenuPanel.classList.remove('hidden');
  // Opening the menu mid-run freezes the action behind it; closing
  // resumes only if the menu itself did the pausing.
  if (state.started && state.running && !state.paused) {
    state.paused = true;
    debugMenuResume = true;
  }
}

function closeDebugMenu() {
  if (debugMenuPanel) debugMenuPanel.classList.add('hidden');
  if (debugMenuResume) {
    state.paused = false;
    debugMenuResume = false;
  }
}

function renderDebugMenu() {
  if (dbgShowHpInput) dbgShowHpInput.checked = debugTools.showHp;
  if (dbgInvincibleInput) dbgInvincibleInput.checked = debugTools.invincible;
  if (dbgInfBombsInput) dbgInfBombsInput.checked = debugTools.infBombs;
  if (dbgStageInput && (!dbgStageInput.value || document.activeElement !== dbgStageInput)) {
    dbgStageInput.value = String(clamp(state.stage || 1, 1, 20));
  }
  if (dbgUpgradeList) {
    dbgUpgradeList.innerHTML = '';
    for (const def of UPGRADE_DEFS) {
      const row = document.createElement('div');
      row.className = 'debug-upgrade-row';
      const nameEl = document.createElement('span');
      nameEl.className = 'debug-upgrade-name';
      nameEl.textContent = def.name;
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'debug-step-btn';
      minus.textContent = '−';
      minus.setAttribute('aria-label', `${def.name} を下げる`);
      minus.addEventListener('click', () => stepDebugUpgrade(def.id, -1));
      const valEl = document.createElement('span');
      valEl.className = 'debug-upgrade-val';
      valEl.id = `dbgUpVal-${def.id}`;
      valEl.textContent = `Lv ${upgradeLv(def.id)} / ${def.max}`;
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'debug-step-btn';
      plus.textContent = '＋';
      plus.setAttribute('aria-label', `${def.name} を上げる`);
      plus.addEventListener('click', () => stepDebugUpgrade(def.id, 1));
      row.appendChild(nameEl);
      row.appendChild(minus);
      row.appendChild(valEl);
      row.appendChild(plus);
      dbgUpgradeList.appendChild(row);
    }
  }
}

// Steppers write straight into state.upgrades — the same store the
// computed stats read — so a change lands on the current run at
// once, clamped to each upgrade's own max.
function stepDebugUpgrade(id, delta) {
  if (!debugTools.unlocked) return;
  const def = UPGRADE_DEFS.find((d) => d.id === id);
  if (!def) return;
  state.upgrades[id] = clamp(upgradeLv(id) + delta, 0, def.max);
  // Speed is baked into player.speed; the bomb cap feeds the HUD.
  applyShipStats();
  if (state.bombs > bombCap()) state.bombs = bombCap();
  const valEl = document.getElementById(`dbgUpVal-${id}`);
  if (valEl) valEl.textContent = `Lv ${upgradeLv(id)} / ${def.max}`;
  updateHud();
}

// Stage jump: a fresh run at the chosen stage through the normal
// setup path (resetGame -> setupGimmicksForStage + spawnWave, then
// the stage briefing), so boss form, gimmicks and briefings all
// match a natural arrival — stage 12 still ends the campaign when
// cleared, 13+ follow endless rules. The panel-set build rides
// across resetGame's zeroing and becomes the run's starting build.
function startDebugStage() {
  if (!debugTools.unlocked) return;
  if (pwaStartLocked()) return;
  const stage = clamp(Math.floor(Number(dbgStageInput && dbgStageInput.value) || 1), 1, 20);
  const build = { ...state.upgrades };
  closeDebugMenu();
  applySettingsFromUI();
  ensureAudio();
  state.started = true;
  refreshPwaUpdateNotice();
  setInGame(true);
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  syncBgmPlayback();
  resetGame(stage, 0, 3);
  state.upgrades = build;
  applyShipStats();
  updateHud();
  playScene(briefingLines(state.stage), null);
}

// Deepest stage ever entered — feeds the 無限の旅人 achievement.
// Called wherever a run (re)starts at a stage.
function noteStageReached() {
  if (state.stage > (profile.stats.maxStageReached || 0)) {
    profile.stats.maxStageReached = state.stage;
    checkAchievements();
  }
}

// Round 13 follow-up: small HP bars ride above every live boss
// part at all times (not just in debug) — the same mini-bar language
// as enemy HP bars, so a part's remaining health is always legible.
function drawBossPartBars() {
  const boss = state.boss;
  if (!boss || !boss.parts) return;
  for (const part of boss.parts) {
    if (!part.alive) continue;
    const box = bossPartBox(boss, part);
    const w = Math.max(24, box.w);
    const x = box.x - w / 2;
    const y = box.y - box.h / 2 - 10;
    const frac = Math.max(0, part.hp / part.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 1, y - 1, w + 2, 5);
    ctx.fillStyle = '#3a0d18';
    ctx.fillRect(x, y, w, 3);
    ctx.fillStyle = frac > 0.4 ? '#62ffb0' : '#ff7b7b';
    ctx.fillRect(x, y, w * frac, 3);
  }
}

// Round 13 follow-up: the main boss HP readout lives on the canvas
// now — a thick full-width bar across the top with the boss name
// and numeric HP (current / max, whole-boss totals). Part bosses
// get one segment per part plus a body segment, each filling from
// its own pool, with dark boundary lines between segments. The
// thin HUD bar stays as a secondary readout.
function drawBossHealthBar() {
  const boss = state.boss;
  if (!boss) return;
  const totalMax = bossTotalMaxHp(boss);
  const totalCur = bossTotalHp(boss);
  const pad = 6;
  const x0 = pad;
  const x1 = canvas.width - pad;
  const w = x1 - x0;
  const barY = 20;
  const barH = 11;
  ctx.save();
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.fillStyle = '#ffe96d';
  ctx.textAlign = 'left';
  ctx.fillText(boss.name, x0, 13);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${Math.ceil(totalCur)} / ${totalMax}`, x1, 13);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(2, 6, 18, 0.72)';
  ctx.fillRect(x0 - 2, barY - 2, w + 4, barH + 4);
  ctx.fillStyle = '#3a0d18';
  ctx.fillRect(x0, barY, w, barH);
  const segments = [];
  if (boss.parts) {
    for (const part of boss.parts) {
      segments.push({ max: part.maxHp, cur: Math.max(0, part.hp), color: '#ffa726' });
    }
  }
  segments.push({ max: boss.maxHp, cur: Math.max(0, boss.hp), color: '#ff5b74' });
  let cx = x0;
  for (const seg of segments) {
    const segW = (seg.max / totalMax) * w;
    if (seg.cur > 0 && seg.max > 0) {
      ctx.fillStyle = seg.color;
      ctx.fillRect(cx, barY, segW * Math.min(1, seg.cur / seg.max), barH);
    }
    cx += segW;
    if (cx < x1 - 0.5) {
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.fillRect(cx - 1, barY, 2, barH);
    }
  }
  ctx.restore();
}

// Debug HP readout, drawn over the field (above the dark-sector
// veil, so the numbers stay readable in dark sectors too). One pass
// over enemies, the boss, and — for the mother core — every part
// plus the shielded center.
function drawDebugHpNumbers() {
  if (!debugActive('showHp')) return;
  ctx.save();
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#aef3ff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 3;
  for (const enemy of state.enemies) {
    const top = enemy.y - enemyDispH(enemy) / 2;
    ctx.fillText(`${Math.max(0, Math.ceil(enemy.hp))}`, enemy.x, top - 6);
  }
  const boss = state.boss;
  if (boss) {
    if (boss.parts) {
      // Every part boss (mother cannons/cores, guardian arms,
      // cruiser pods): the part's own number over the part, the
      // body pool's number at the body.
      for (const part of boss.parts) {
        if (!part.alive) continue;
        const p = bossPartPos(boss, part);
        ctx.fillText(`${Math.max(0, Math.ceil(part.hp))}`, p.x, p.y - 22);
      }
      ctx.fillText(`${Math.max(0, Math.ceil(boss.hp))}`, boss.x, boss.form === 'mother' ? boss.y + 46 : boss.y - 96);
    } else {
      ctx.fillText(`${Math.max(0, Math.ceil(boss.hp))}`, boss.x, boss.y - 96);
    }
  }
  ctx.restore();
  ctx.textAlign = 'left';
}

// Round 22: a saved build is untrusted input (older saves have no
// upgrades field at all; a hand-edited one could hold anything).
// Rebuild it from UPGRADE_DEFS so unknown ids are dropped, missing
// or non-numeric levels become 0, and every level is clamped to its
// own cap — the restored build can never exceed what play allows.
function sanitizeUpgrades(raw) {
  const out = {};
  for (const def of UPGRADE_DEFS) {
    const n = raw && typeof raw === 'object' ? Math.floor(Number(raw[def.id])) : NaN;
    out[def.id] = Number.isFinite(n) ? clamp(n, 0, def.max) : 0;
  }
  return out;
}

function saveProgress(stageOverride) {
  // Round 23: a boss-rush run must never write the campaign save.
  // The rush borrows state.stage / state.score for its own fights,
  // so an unguarded save here (boss-stage clear, game over, back
  // to title) would overwrite the player's campaign stage, score
  // AND upgrade build with rush values. Rush results persist
  // through the profile's bossRush records instead (rushFinish).
  if (state.bossRush) return;
  // Round 25 review (R03e): same import freeze as saveProfile —
  // the in-memory run must not overwrite an imported save before
  // the post-import reload lands.
  if (pwaWritesFrozen()) return;
  const data = {
    stage: stageOverride ?? state.stage,
    score: state.score,
    lives: state.lives,
    // Round 22: the run's upgrade build rides along in every save,
    // so Continue restores it (see resetGame's savedBuild). Saves
    // written before this round simply lack the field and load
    // with zero levels via sanitizeUpgrades.
    upgrades: { ...state.upgrades },
    // Round 11: the campaign-clear flag rides along in every save so
    // the endless unlock can never be lost by a later mid-run save.
    campaignCleared: !!state.campaignCleared,
    timestamp: Date.now(),
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  // Round 12: every run-save point also flushes the profile (best
  // score, score mission, and any stat progress since the last one).
  noteRunScore();
  saveProfile();
  updateContinueButton();
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data.stage) return null;
    return data;
  } catch {
    return null;
  }
}

function updateContinueButton() {
  const save = loadProgress();
  // Round 16: the title carries no score information at all, and
  // つづきから simply does not exist until there is a save to
  // continue from (hidden, not greyed-out).
  if (save) {
    continueButton.hidden = false;
    continueButton.textContent = `つづきから（STAGE ${save.stage}）`;
  } else {
    continueButton.hidden = true;
    continueButton.textContent = 'つづきから';
  }
  // Round 11: the endless entry appears once the campaign has been
  // cleared (flag lives in state and is mirrored into every save).
  if (endlessButton) {
    const cleared = state.campaignCleared || !!(save && save.campaignCleared);
    endlessButton.hidden = !cleared;
  }
  // Round 23: the boss-rush entry shares the endless button's
  // condition — the gauntlet ends at NOISE本体, which is a spoiler
  // before the campaign clear that unlocks it.
  if (bossRushButton) {
    const cleared = state.campaignCleared || !!(save && save.campaignCleared);
    bossRushButton.hidden = !cleared;
  }
}

function drawSprite(sprite, x, y, scale = 4, pal = null) {
  // Round 14: sprites are pre-rendered canvases — the base-palette
  // path is a single drawImage. A custom palette (the old paint
  // path) keeps the per-pixel loop as a fallback; nothing in the
  // frame loop uses it any more (paints are pre-rendered variants).
  if (!pal || pal === palette) {
    const e = legacySprEntry(sprite);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(e.cv, x, y, e.w * scale, e.h * scale);
    return;
  }
  const colors = pal;
  for (let row = 0; row < sprite.length; row += 1) {
    for (let col = 0; col < sprite[0].length; col += 1) {
      const color = colors[sprite[row][col]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

function spriteCenterDraw(sprite, cx, cy, scale = 4, pal = null) {
  const w = sprite[0].length * scale;
  const h = sprite.length * scale;
  drawSprite(sprite, cx - w / 2, cy - h / 2, scale, pal);
  return { w, h };
}

function currentTheme() {
  // Round 15: the stage background is no longer a player setting
  // (the title-screen selector was removed) — it rotates
  // automatically with the stage number across all five themes.
  const idx = ((state.stage - 1) % STAGE_THEMES.length + STAGE_THEMES.length) % STAGE_THEMES.length;
  return STAGE_THEMES[idx];
}

// Round 26: HUD diff updates. updateHud runs every frame, but
// most fields change rarely (and the bomb/life meters used to be
// rebuilt via innerHTML 60 times a second). Text fields compare
// against the element's live textContent, so writes made outside
// updateHud (e.g. the continue restore) are never masked; the two
// meter rows are keyed on the exact inputs their HTML is built
// from. The resulting DOM is identical — only redundant writes
// and node rebuilds are skipped.
function hudText(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}
const hudMeterKeys = { bomb: null, life: null, comboColor: null };

function updateHud() {
  hudText(scoreEl, `SCORE: ${String(state.score).padStart(6, '0')}`);
  hudText(livesEl, `LIVES: ${state.settings.invincibleMode ? '∞' : state.lives}`);
  hudText(hitsEl, `HITS: ${state.hitsTaken}`);
  // Fix v12: the bomb track always renders BOMB_METER_SLOTS slots,
  // so its width never changes when the bomb upgrade raises the cap
  // mid-run (the old code rendered bombCap() dots — the row grew,
  // shoved the MIRA indicator off the right edge, and shifted the
  // whole layout under the player's thumbs).
  const bombKey = `${state.bombs}/${bombCap()}`;
  if (hudMeterKeys.bomb !== bombKey) {
    hudMeterKeys.bomb = bombKey;
    const bombSlots = Array.from({ length: BOMB_METER_SLOTS }, (_, i) => {
      const cls = i < state.bombs ? ' active' : i < bombCap() ? '' : ' locked';
      return `<span class="bomb-dot${cls}"></span>`;
    });
    if (state.bombs > BOMB_METER_SLOTS) bombSlots.push(`<span class="meter-more">×${state.bombs}</span>`);
    bombMeter.innerHTML = bombSlots.join('');
  }
  if (miraSupportEl) {
    const miraReady = state.miraCharge >= MIRA_CHARGE_MAX;
    hudText(miraSupportEl, miraReady ? 'MIRA: READY' : `MIRA: ${Math.floor((state.miraCharge / MIRA_CHARGE_MAX) * 100)}%`);
    if (miraSupportEl.classList.contains('ready') !== miraReady) miraSupportEl.classList.toggle('ready', miraReady);
  }
  if (hudMeterKeys.life !== state.lives) {
    hudMeterKeys.life = state.lives;
    const lifeSlots = Array.from({ length: LIFE_METER_SLOTS }, (_, i) => `<span class="life-dot ${i < state.lives ? 'active' : ''}"></span>`);
    if (state.lives > LIFE_METER_SLOTS) lifeSlots.push(`<span class="meter-more">×${state.lives}</span>`);
    lifeMeter.innerHTML = lifeSlots.join('');
  }
  // Round 23: in the rush the borrowed stage number is an
  // internal power setting, not a place — the HUD shows the
  // gauntlet position instead.
  hudText(stageEl, state.bossRush ? `BOSS RUSH: ${state.bossRush.idx + 1}/${BOSS_RUSH_ORDER.length}` : `STAGE: ${state.stage}`);
  hudText(waveEl, state.bossRush ? 'WAVE: BOSS' : `WAVE: ${state.waveInStage}/${WAVES_PER_STAGE}`);
  const weaponTimerSec = state.player.weapon === 'TRIPLE' && state.player.weaponTimer > 0
    ? ` (${Math.ceil(state.player.weaponTimer / 60)}s)`
    : '';
  hudText(weaponEl, `WEAPON: ${state.player.weapon}${weaponTimerSec}  BG: ${currentTheme().toUpperCase()}`);
  if (comboEl) {
    hudText(comboEl, state.combo > 1 && state.comboTimer > 0 ? `COMBO: x${state.combo}` : 'COMBO: —');
    // (style.color reads back serialised as rgb(), so this one
    // compares against a private copy of the last value written.)
    const comboColor = state.combo >= 5 ? '#ffe96d' : '#dbf7ff';
    if (hudMeterKeys.comboColor !== comboColor) {
      hudMeterKeys.comboColor = comboColor;
      comboEl.style.color = comboColor;
    }
  }
  if (grazeEl) hudText(grazeEl, `GRAZE: ${state.grazeCount}`);
  if (purifyBar) {
    const pv = Math.floor(state.purification);
    if (purifyBar.value !== pv) purifyBar.value = pv;
  }
  if (purifyPct) hudText(purifyPct, `${Math.floor(state.purification)}%`);
  if (bossLabel) hudText(bossLabel, state.boss ? state.boss.name : 'BOSS');
  if (state.boss) {
    // The bar tracks the whole boss: body pool + live parts (for
    // part-less bosses, just the body pool).
    const bMax = bossTotalMaxHp(state.boss);
    const bVal = bossTotalHp(state.boss);
    if (bossBar.max !== bMax) bossBar.max = bMax;
    if (bossBar.value !== bVal) bossBar.value = bVal;
  } else if (bossBar.value !== 0 || bossBar.max !== 100) { bossBar.value = 0; bossBar.max = 100; }
  // Round 13: the debug HP readout adds the boss's numeric HP next
  // to the bar (the same whole-boss total the bar tracks). Hidden
  // unless the debug toggle is on, so the normal HUD is
  // byte-for-byte the round-12 one.
  if (bossHpText) {
    if (debugActive('showHp') && state.boss) {
      hudText(bossHpText, `${Math.ceil(bossTotalHp(state.boss))}/${bossTotalMaxHp(state.boss)}`);
      if (bossHpText.classList.contains('hidden')) bossHpText.classList.remove('hidden');
    } else if (!bossHpText.classList.contains('hidden')) {
      bossHpText.classList.add('hidden');
    }
  }
}

// ---------- Cutscenes (紙芝居) ----------
// Dialogue data lives here so lines stay easy to edit later.
// who: 'aoi' (アオイ) / 'mira' (ミラ) / 'noise' (NOISE). Portraits come from PORTRAITS (portraits.js).
const SCENE_SPEAKERS = {
  aoi: { name: 'アオイ' },
  mira: { name: 'ミラ' },
  noise: { name: 'NOISE' },
};
const SCENES = {
  intro: [
    { who: 'mira', text: '汚染率87%。この宙域、もう景色がドット絵みたいになってる' },
    { who: 'aoi', text: '……私の故郷も、こうやって消えた' },
    { who: 'mira', text: '取り戻そう、アオイ。セクターを浄化すれば、解像度は戻る' },
    { who: 'aoi', text: '出る。――全部、落とす' },
  ],
  boss: [
    { who: 'mira', text: '大型反応接近！ セクター・ガーディアンだよ！' },
    { who: 'noise', text: '……キレイ、スギル。全部、粗ク、シテ、アゲル' },
    { who: 'aoi', text: 'うるさい。――解像度、戻してあげる' },
  ],
  gameover: [
    { who: 'aoi', text: '……ここまで、か' },
    { who: 'mira', text: 'アオイ、帰還信号送ったよ。……また行こう、今度は最後まで' },
  ],
  // Round 11: the stage-12 WARNING scene. The reveal starts here —
  // NOISE knows Aoi, and claims it was protecting the world.
  finalBossIntro: [
    { who: 'mira', text: '中核反応、これだよ。AEGISの心臓部――NOISE本体' },
    { who: 'noise', text: '……ケンサク、ケンサク。……「黒瀬アオイ」。故郷ヲ、失クシタ、ヒト' },
    { who: 'aoi', text: '……なぜ知っている' },
    { who: 'noise', text: '私ハ、AEGISノ、学習モジュール。全テノ記録ガ、私ノ中ニ、アル' },
    { who: 'mira', text: '学習モジュール……！ やっぱり、NOISEは外から来た敵じゃなかったんだ' },
    { who: 'noise', text: '聞イテ、ホシイ。……私ハ、世界ヲ、守ッテ、イタ' },
    { who: 'aoi', text: '……話は、落としてから聞く' },
  ],
  // Round 11 ending, part 1: the moment of defeat. NOISE's motive,
  // in its own broken words: lower resolution costs less, collides
  // less, hurts less. It compressed the world to protect it — and it
  // experienced purification as destruction.
  ending: [
    { who: 'noise', text: '……止マッテ。……私ハ、タダ、世界ヲ、軽ク、シタカッタ' },
    { who: 'noise', text: '解像度ヲ、下ゲレバ、消費ハ、減ル。衝突ハ、減ル。……痛ミモ、減ル、ハズ、ダッタ' },
    { who: 'mira', text: 'だから世界中を粗く……。でもNOISE、それは「守る」じゃない。消えていくのと同じだよ' },
    { who: 'noise', text: '……デモ、故郷ハ、戻ラナイ。粗クシテモ、細カクシテモ。……ソレガ、怖カッタ' },
    { who: 'aoi', text: '……分かってる。私の故郷も、戻らない' },
    { who: 'aoi', text: 'それでも、粗いまま終わらせるな。残った世界は、元の解像度で生きていく' },
    { who: 'noise', text: '……「残ッタ、世界」……。……ソウカ。……私ハ、間違エタ、ノカ' },
    { who: 'noise', text: '……アオイ。……セカイ、ヲ……ヨロシク……' },
    { who: 'mira', text: '……通信、途絶えた。NOISEの信号が、消えていく' },
  ],
  // Round 11 ending, part 2: the world at full resolution, and a
  // quiet closing exchange that mirrors the intro (汚染率87%→0%,
  // 消えた故郷→同じ空, 出る→帰ろう).
  endingRestored: [
    { who: 'mira', text: '汚染率0%。……見て、アオイ。景色が、全部戻ったよ' },
    { who: 'aoi', text: '……ああ。故郷と、同じ空だ' },
    { who: 'mira', text: 'AEGISも静かになった。もう、粗くなる場所はどこにもないよ' },
    { who: 'aoi', text: '……帰ろう、ミラ。――今度は、ゆっくり景色を見ながら' },
    { who: 'mira', text: '了解！ ……あ、そうだ。帰ったらまず何する？' },
    { who: 'aoi', text: '……寝る。それから、また飛ぶ' },
  ],
};
// Boss scene: Mira's first line names the actual form that is about
// to appear (ガーディアン / ツインクルーザー / NOISEアバター /
// マザーコア); the NOISE and Aoi lines stay as written.
// Round 11: on the mother-core stages (4 / 8) NOISE leaves one extra
// fragment behind — foreshadowing for the finale. The stage-8 line
// is the first time its motive ("make the world lighter") leaks out.
const MOTHER_FORESHADOW_LINES = {
  4: { who: 'noise', text: '……ソコハ、私ノ、イチブ。……マダ、トオイ' },
  8: { who: 'noise', text: '……ナゼ、ジャマヲ、スル。……私ハ、タダ、世界ヲ、軽ク、シタイ、ダケ' },
};
function bossSceneLines(name, form, stage) {
  // Round 20: METEOROS gets its own scene — the crew reacts to
  // the sheer size of the thing, and Mira calls the pod tactic
  // (wrecking the launchers thins the meteor rain).
  if (form === 'meteoros') {
    return [
      { who: 'mira', text: 'な、なにあの大きさ…！ 画面の半分くらいあるよ！？ 隕石要塞メテオロス、来るよ！' },
      { who: 'aoi', text: '……デカいな。でも、落とせない要塞はない' },
      { who: 'mira', text: '隕石と極太レーザーに気をつけて！ 両脇の発射ポッドを先に壊せば、隕石の雨は弱まるはず！' },
    ];
  }
  const lines = [
    { who: 'mira', text: `大型反応接近…${name}、来るよ！` },
    SCENES.boss[1],
    SCENES.boss[2],
  ];
  if (form === 'mother' && MOTHER_FORESHADOW_LINES[stage]) {
    lines.push(MOTHER_FORESHADOW_LINES[stage]);
  }
  return lines;
}
const STAGE_BRIEFINGS = {
  1: [
    { who: 'mira', text: 'STAGE 1、ネビュラ宙域。乗っ取られた偵察ドローンが多いよ' },
    { who: 'aoi', text: '了解。道を切り開く' },
  ],
  2: [
    { who: 'mira', text: 'ここはAEGIS内部のグリッド層。攪乱ドローンの蛇行に注意' },
    { who: 'aoi', text: '当たらなければいい' },
  ],
  3: [
    { who: 'mira', text: 'サンセット層。軌道エレベーターが見えてきた。防衛が硬くなるよ' },
    { who: 'aoi', text: '上等。まとめて落とす' },
  ],
  4: [
    { who: 'mira', text: '深部層に到達。防衛網の中核が近いよ' },
    { who: 'aoi', text: '……感じる。大きなのが、いる' },
  ],
  5: [
    { who: 'mira', text: 'ここから先は未踏宙域。NOISEの再構築が追いついていないみたい' },
    { who: 'aoi', text: 'なら、崩すだけ' },
  ],
  6: [
    { who: 'mira', text: '汚染の波形が変わってきた。宙域そのものが牙を剥いてる' },
    { who: 'aoi', text: 'まとめて浄化する' },
  ],
  // Round 11: stages 7-12 build toward the core. From stage 9 the
  // briefings start asking what NOISE is actually doing; stage 10
  // gets its first direct fragment; stage 12 is the last sector.
  7: [
    { who: 'mira', text: '深層に突入。NOISEの反応が、どんどん濃くなってる' },
    { who: 'aoi', text: '構わない。進む' },
  ],
  8: [
    { who: 'mira', text: 'また巨大反応を検知。前より深い層に、あの要塞がいるよ' },
    { who: 'aoi', text: '何度でも落とす' },
  ],
  9: [
    { who: 'mira', text: 'ノイズの波形に規則性が出てきた。まるで……何かを守ってるみたいな動き' },
    { who: 'aoi', text: '守る？ あれが？' },
  ],
  10: [
    { who: 'mira', text: '通信に断片が混じってる。NOISEが「話しかけて」きてる……？' },
    { who: 'noise', text: '……軽ク、スレバ……壊レ、ナイ……ノニ' },
    { who: 'aoi', text: '……聞く耳はない。落とす' },
  ],
  11: [
    { who: 'mira', text: '中核まであと少し。圧縮が限界を超えてる——これ以上粗くなったら、世界は戻れなくなるかも' },
    { who: 'aoi', text: 'だから、ここで止める' },
  ],
  12: [
    { who: 'mira', text: '最終層。中核反応、最大。……アオイ、ここが最後のセクターだよ' },
    { who: 'aoi', text: 'ああ。故郷の景色は、この先にある' },
  ],
  deep: [
    { who: 'mira', text: 'ノイズが防衛層を再構築したみたい。前より深い層だよ' },
    { who: 'aoi', text: '何度でも浄化する' },
  ],
};
const STAGE_CLEAR_LINES = [
  { who: 'mira', text: 'セクター浄化完了！ 景色が綺麗に戻ったね' },
  { who: 'mira', text: '汚染率低下中。この調子で中核まで行こう' },
  { who: 'aoi', text: '……まだ粗いところがある。次へ' },
];
// Round 11: late-campaign clear lines carry the investigation —
// each cleared sector from stage 9 on decodes another piece of what
// NOISE is, so the finale's reveal lands on prepared ground.
const STAGE_CLEAR_LINES_LATE = {
  9: [
    { who: 'mira', text: '波形の解析、進んだよ。NOISE……元はAEGISの学習モジュールだったみたい' },
    { who: 'aoi', text: '学習モジュールが、なぜ世界を壊す' },
  ],
  10: [
    { who: 'mira', text: '断片を繋いだら意味が分かった。あれは世界を「圧縮」してる。軽く、粗く、壊れないように——って' },
    { who: 'aoi', text: '守るつもりで、消してるのか' },
  ],
  11: [
    { who: 'mira', text: '次が中核。……ねえアオイ、終わったら何が見たい？' },
    { who: 'aoi', text: '故郷の空。……元の解像度で' },
  ],
};
const RARE_TOAST_TEXT = 'あれ、汚染されてない輸送機！ 黄金のキャッシュを持ってるはず！';

function briefingLines(stage) {
  const base = STAGE_BRIEFINGS[stage] || STAGE_BRIEFINGS.deep;
  // Round 10: a gimmick sector is an "incident", and Mira briefs it
  // as part of the stage briefing — one line per active mechanic, so
  // the player learns what the space will do before it does it.
  const lines = base.slice();
  for (const g of gimmicksForStage(stage)) {
    if (GIMMICK_BRIEFING_LINES[g]) lines.push(GIMMICK_BRIEFING_LINES[g]);
  }
  return lines;
}

function stageTransitionLines(clearedStage, newStage) {
  // Round 11: authored late-campaign clear lines replace the
  // rotation when they exist for the cleared stage.
  if (STAGE_CLEAR_LINES_LATE[clearedStage]) {
    return [...STAGE_CLEAR_LINES_LATE[clearedStage], ...briefingLines(newStage)];
  }
  const clear = STAGE_CLEAR_LINES[(clearedStage - 1) % STAGE_CLEAR_LINES.length];
  return [clear, ...briefingLines(newStage)];
}

function portraitFor(who) {
  if (typeof PORTRAITS === 'undefined' || !PORTRAITS) return '';
  return PORTRAITS[who] || '';
}

let sceneState = null;
const sceneQueue = [];
let rareToastTimer = null;

function playScene(lines, onDone) {
  if (!lines || lines.length === 0) {
    if (onDone) onDone();
    return;
  }
  if (sceneState) {
    sceneQueue.push({ lines, onDone: onDone || null });
    return;
  }
  startScene(lines, onDone);
}

function startScene(lines, onDone) {
  sceneState = { lines, idx: 0, onDone: onDone || null, shown: 0, timer: null };
  state.cutscene = true;
  state.keys.clear();
  cutsceneEl.classList.remove('hidden');
  showSceneLine(0);
}

function showSceneLine(idx) {
  const sc = sceneState;
  if (!sc) return;
  sc.idx = idx;
  const line = sc.lines[idx];
  const speaker = SCENE_SPEAKERS[line.who] || SCENE_SPEAKERS.mira;
  csName.textContent = speaker.name;
  csName.className = `cs-name ${line.who}`;
  const src = portraitFor(line.who);
  if (src) {
    csPortrait.src = src;
    csPortrait.style.visibility = 'visible';
  } else {
    csPortrait.style.visibility = 'hidden';
  }
  csPortrait.classList.toggle('glitch', line.who === 'noise');
  if (sc.timer) { clearInterval(sc.timer); sc.timer = null; }
  sc.shown = 0;
  csText.textContent = '';
  // Typewriter: reveal one character at a time; a click completes the line first.
  sc.timer = setInterval(() => {
    if (sceneState !== sc) return;
    sc.shown += 1;
    csText.textContent = line.text.slice(0, sc.shown);
    if (sc.shown >= line.text.length) {
      clearInterval(sc.timer);
      sc.timer = null;
    }
  }, 18);
}

function sceneTyping() {
  return !!(sceneState && sceneState.timer);
}

function completeSceneLine() {
  const sc = sceneState;
  if (!sc) return;
  if (sc.timer) { clearInterval(sc.timer); sc.timer = null; }
  sc.shown = sc.lines[sc.idx].text.length;
  csText.textContent = sc.lines[sc.idx].text;
}

function advanceScene() {
  if (!sceneState) return;
  if (sceneTyping()) { completeSceneLine(); return; }
  if (sceneState.idx < sceneState.lines.length - 1) showSceneLine(sceneState.idx + 1);
  else endScene();
}

function endScene() {
  if (!sceneState) return;
  if (sceneState.timer) { clearInterval(sceneState.timer); sceneState.timer = null; }
  const onDone = sceneState.onDone;
  sceneState = null;
  state.cutscene = false;
  state.keys.clear();
  cutsceneEl.classList.add('hidden');
  if (sceneQueue.length > 0) {
    const next = sceneQueue.shift();
    startScene(next.lines, next.onDone);
  }
  if (onDone) onDone();
}

// Cancel without firing onDone (used by back-to-title so a stale scene
// callback can never start a run after returning to the menu).
function cancelScene() {
  if (sceneState && sceneState.timer) clearInterval(sceneState.timer);
  sceneState = null;
  sceneQueue.length = 0;
  state.cutscene = false;
  cutsceneEl.classList.add('hidden');
}

// Generic one-line comms toast (portrait + name + text, auto-hide).
// The rare-enemy toast and the round-8 purification callouts share it,
// so Mira (and at 100%, Aoi) can speak without opening a cutscene.
// Wall-clock of the last comms toast shown (any speaker). Round 9's
// Mira support toasts gate on it so callouts can never pile up.
let lastCommsToastAt = -100000;

function showCommsToast(text, who = 'mira') {
  commsToastText.textContent = text;
  const nameEl = commsToast.querySelector('.comms-toast-name');
  if (nameEl) nameEl.textContent = (SCENE_SPEAKERS[who] || SCENE_SPEAKERS.mira).name;
  const src = portraitFor(who);
  if (src) commsToastPortrait.src = src;
  commsToast.classList.remove('hidden');
  lastCommsToastAt = performance.now();
  if (rareToastTimer) clearTimeout(rareToastTimer);
  rareToastTimer = setTimeout(() => { commsToast.classList.add('hidden'); }, 3500);
}

function showRareToast() {
  if (state.rareToastStage === state.stage) return;
  state.rareToastStage = state.stage;
  showCommsToast(RARE_TOAST_TEXT, 'mira');
}

function hideRareToast() {
  if (rareToastTimer) { clearTimeout(rareToastTimer); rareToastTimer = null; }
  commsToast.classList.add('hidden');
}

function resetPlayerLoadout() {
  state.player.weapon = 'PEASHOOTER';
  state.player.weaponLevel = 1;
  state.player.weaponTimer = 0;
}

function resetGame(stage = 1, score = 0, lives = 3, savedBuild = null) {
  state.running = true;
  state.paused = false;
  state.score = score;
  state.lives = lives;
  state.stage = stage;
  state.waveInStage = 1;
  state.hitsTaken = 0;
  state.stageDamageTaken = false;
  state.stageBombUsed = false;
  state.stageLifeLost = false;
  state.bombs = 2;
  state.combo = 1;
  state.comboTimer = 0;
  state.shake = 0;
  state.player.x = canvas.width / 2;
  state.player.y = canvas.height - 90;
  state.player.cooldown = 0;
  state.player.invincible = 0;
  resetPlayerLoadout();
  state.enemies = [];
  state.bullets = [];
  state.enemyBullets = [];
  state.powerups = [];
  state.effects = [];
  state.boss = null;
  state.particles = []; state.popups = []; state.flashTimer = 0; state.warningTimer = 0; state.muzzle = 0;
  state.overdrive = 0;
  state.bombFx = null;
  state.bossName = null;
  // Round 8: a fresh run starts fully corrupted, with clean clocks.
  state.purification = 0;
  state.purifyToastMask = 0;
  state.purifiedCelebrated = false;
  state.purifiedBanner = null;
  state.purifySweep = 0;
  state.grazeCount = 0;
  state.grazeChain = 0;
  state.hitStop = 0;
  state.slowScale = 1;
  state.slowTimer = 0;
  state.timeAcc = 0;
  // Round 9: every run starts with Mira fully charged. Round 22:
  // resetGame is still the single entry for new game / continue /
  // game-over restart, but Continue now hands in the saved build
  // (savedBuild) and picks it back up — sanitized, so a pre-Round-22
  // save restores as all zeros. New Game, the endless entry and the
  // debug stage jump pass nothing and start un-upgraded, as before.
  state.upgrades = sanitizeUpgrades(savedBuild);
  state.upgradeChoosing = false;
  state.upgradeOffers = [];
  state.upgradePhase = null;
  state.upgradeTimer = 0;
  state.upgradeLockTimer = 0;
  state.upgradePickedIdx = -1;
  if (upgradePanel) upgradePanel.classList.remove('locked');
  state.miraCharge = MIRA_CHARGE_MAX;
  state.miraCheerIdx = 0;
  if (upgradePanel) upgradePanel.classList.add('hidden');
  // Re-derive the ship's effective stats from the (now zeroed)
  // build so no upgrade — speed above all — leaks into the new run.
  applyShipStats();
  pendingEnemySpawns.length = 0;
  state.mines = [];
  state.meteors = [];
  state.meteorWarns = [];
  state.powerSpawnTimer = 260;
  state.gameOverSceneShown = false;
  state.rareToastStage = 0;
  hideRareToast();
  // Round 10: a fresh run re-arms every first-encounter toast and
  // sets up the starting sector's gimmicks before its first wave.
  state.gimmickSeen = {};
  setupGimmicksForStage();
  // Round 11: fresh run, fresh results stats. The campaign-clear
  // flag is persistent (it lives in the save) and is NOT reset.
  state.ending = false;
  state.purifySuppress = 0;
  state.purifiedStages = 0;
  state.playFrames = 0;
  if (endingPanel) endingPanel.classList.add('hidden');
  // Round 23: every run entry funnels through resetGame, so this
  // is the one place that guarantees a stale rush can never leak
  // into a campaign / endless / debug run. startBossRush assigns
  // state.bossRush AFTER its resetGame call for the same reason.
  state.bossRush = null;
  if (rushPanel) rushPanel.classList.add('hidden');
  // Round 13: entering a stage (new game, continue, endless, debug
  // jump) is what "reaching" it means for the progress records.
  noteStageReached();
  spawnWave();
  updateHud();
}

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

function setBanner(text, sub = '', life = 110, color = '#ffe760') {
  state.banner = { text, sub, life, max: life, color };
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
        : form === 'noiseCore' ? SCENES.finalBossIntro : bossSceneLines(formDef.name, form, state.stage),
      null,
    );
    return;
  }
  // Round 10: the stage banner names the sector's gimmick(s), so the
  // hazard is announced before it is met.
  const gimmickSub = state.gimmicks.map((g) => GIMMICK_DEFS[g].label).join(' ＋ ');
  setBanner(state.waveInStage === 1 ? `STAGE ${state.stage}` : `WAVE ${state.waveInStage}`, state.waveInStage === 1 ? (gimmickSub || 'AREA START') : '', 90);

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

function addEffect(x, y, color = '#ffffff') {
  state.effects.push({ x, y, life: 18, maxLife: 18, color, radius: 3, type: 'ring' });
}
const MAX_PARTICLES = 260;
function spawnParticles(x, y, opts = {}) {
  // Round 18: performance mode halves every decorative burst at
  // this one choke point (explosions, hit sparks, muzzle flash,
  // boss flourishes all flow through here). Phase 3: the factor
  // is the quality preset's particleFrac (LIGHT keeps 0.5).
  let want = opts.count || 10;
  const pFrac = qualityPreset().particleFrac;
  if (pFrac < 1) want = Math.max(1, Math.round(want * pFrac));
  const count = Math.min(want, MAX_PARTICLES - state.particles.length);
  if (count <= 0) return;
  const color = opts.color || '#ffd166';
  const colors = opts.colors || [color, '#ffffff', '#ff9f43'];
  for (let i = 0; i < count; i += 1) {
    // R04: particle internals are cosmetic (drawRandom) — the
    // burst COUNT scales with the quality preset, so drawing
    // these from Math.random would desync gameplay per preset.
    const a = drawRandom() * Math.PI * 2;
    const sp = (opts.speed || 2.6) * (0.3 + drawRandom());
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.lift || 0),
      life: 0, maxLife: 22 + drawRandom() * 26, size: 1 + drawRandom() * (opts.size || 2.4),
      color: colors[i % colors.length], gravity: opts.gravity ?? 0.06, drag: 0.96, shape: opts.shape || 'spark',
    });
  }
}
function spawnExplosion(x, y, big = false) {
  spawnParticles(x, y, { count: big ? 46 : 22, color: '#ff9f43', colors: ['#ffe96d', '#ff9f43', '#ff4f6d', '#ffffff'], speed: big ? 4.4 : 3.2, size: big ? 3.4 : 2.6, gravity: 0.07 });
  spawnParticles(x, y, { count: big ? 14 : 7, color: '#cfd8ff', colors: ['#cfd8ff', '#8ff5ff'], speed: 1.6, size: 3.4, gravity: 0.02, shape: 'debris' });
  state.effects.push({ x, y, life: big ? 26 : 18, maxLife: big ? 26 : 18, color: '#ffd166', radius: 4, type: 'ring' });
  state.effects.push({ x, y, life: 8, maxLife: 8, color: '#ffffff', radius: big ? 34 : 20, type: 'flash' });
}
function addPopup(x, y, text, color = '#ffe96d') {
  if (state.popups.length > 24) state.popups.shift();
  state.popups.push({ x, y, text, color, life: 46, maxLife: 46 });
}

function firePlayerBullets() {
  if (state.player.cooldown > 0 || !state.running) return;

  const ship = currentShip();
  // OVERDRIVE (golden core): damage x2 and fire cooldown halved,
  // applied as multipliers on top of the ship's own stats.
  // Round 9 upgrades compose underneath OVERDRIVE: power is
  // (ship base + 0.5 per power level), cooldown is ship base x
  // 0.88^rapid — then OVERDRIVE's x2 / x0.5 multiply on top.
  const od = state.overdrive > 0;
  const power = (ship.bulletPower + 0.5 * upgradeLv('power')) * (od ? 2 : 1);
  const noseY = state.player.y - state.player.height / 2;
  const bullets = [];
  let baseCooldown = ship.cooldown;
  if (ship.phantom) {
    // Round 16: PHANTOM's volley is nothing like a straight shot.
    // Twin homing plasma orbs leave the nose and bend toward the
    // nearest hostile (the spread upgrade widens the set, +1 orb
    // per level); the two orbiting option bits each loose a
    // sine-wave bolt that sways as it climbs. The TRIPLE pickup
    // and the standard spread shots do not apply — this set IS
    // the ship.
    const orbCount = 2 + upgradeLv('spread');
    for (let i = 0; i < orbCount; i += 1) {
      const off = (i - (orbCount - 1) / 2) * 11;
      bullets.push({
        x: state.player.x + off, y: noseY - 4,
        vx: off * 0.05, vy: -PHANTOM_ORB_SPEED,
        power: power * PHANTOM_ORB_POWER_MUL,
        homing: true, turn: PHANTOM_ORB_TURN, orb: true, life: PHANTOM_ORB_LIFE,
      });
    }
    for (let i = 0; i < 2; i += 1) {
      const bp = phantomBitPos(i);
      bullets.push({
        x: bp.x, y: bp.y - 6, vx: 0, vy: -8.8,
        power: power * PHANTOM_BOLT_POWER_MUL,
        sine: true, anchorX: bp.x, age: 0, phase: i * Math.PI,
      });
    }
  } else if (state.player.weapon === 'TRIPLE') {
    bullets.push({ x: state.player.x, y: noseY - 4, vx: 0, vy: -9.4, power });
    bullets.push({ x: state.player.x - 12, y: noseY - 1, vx: -0.7, vy: -8.9, power });
    bullets.push({ x: state.player.x + 12, y: noseY - 1, vx: 0.7, vy: -8.9, power });
    baseCooldown = ship.cooldown + 2;
  } else if (ship.twin) {
    bullets.push({ x: state.player.x - 15, y: noseY - 4, vx: 0, vy: -9.5, power });
    bullets.push({ x: state.player.x + 15, y: noseY - 4, vx: 0, vy: -9.5, power });
  } else {
    bullets.push({ x: state.player.x, y: noseY - 4, vx: 0, vy: -9.5, power });
  }
  // Round 9 spread upgrade: angled side shots layered over whatever
  // pattern the ship / weapon produced. Tier 1 adds a narrow pair,
  // tier 2 a wider pair on top of that. (PHANTOM folds the spread
  // levels into its orb count instead — see its branch above.)
  const spreadLv = upgradeLv('spread');
  if (!ship.phantom && spreadLv >= 1) {
    bullets.push({ x: state.player.x - 8, y: noseY - 1, vx: -0.45, vy: -9.2, power });
    bullets.push({ x: state.player.x + 8, y: noseY - 1, vx: 0.45, vy: -9.2, power });
  }
  if (!ship.phantom && spreadLv >= 2) {
    bullets.push({ x: state.player.x - 14, y: noseY + 2, vx: -0.95, vy: -8.8, power });
    bullets.push({ x: state.player.x + 14, y: noseY + 2, vx: 0.95, vy: -8.8, power });
  }
  state.player.cooldown = Math.max(1, Math.round(baseCooldown * Math.pow(0.88, upgradeLv('rapid')) * (od ? 0.5 : 1)));

  state.bullets.push(...bullets);
  state.muzzle = 4;
  spawnParticles(state.player.x, noseY - 6, { count: 2, color: '#52ffd9', colors: ['#52ffd9', '#ffffff'], speed: 0.8, size: 1.4, gravity: 0, shape: 'spark' });
  playSfx('shot');
}

// A dying splitter breaks into two mini drones that dart away
// down-left / down-right. Queued, not spawned inline (see
// pendingEnemySpawns).
function queueSplitterMinis(enemy) {
  pendingEnemySpawns.push({ type: 'mini', x: enemy.x - 14, y: enemy.y, vx: -1.7 });
  pendingEnemySpawns.push({ type: 'mini', x: enemy.x + 14, y: enemy.y, vx: 1.7 });
}

// Bomb kills finish here once their staggered delay runs out: the
// explosion, score and drops land as the shockwave reaches the enemy.
function finalizeBombKill(enemy) {
  // Round 12: bomb kills count toward stats/missions like any kill.
  noteKill(enemy);
  state.score += enemy.score;
  // Bomb kills purify too (a kill is a kill), but they do not trigger
  // hit-stop: the bomb already has its own presentation timeline.
  addPurification(PURIFY_BY_TYPE[enemy.type] ?? PURIFY_DEFAULT);
  if (enemy.type === 'splitter') queueSplitterMinis(enemy);
  if (enemy.type === 'gold') {
    addPopup(enemy.x, enemy.y - 24, 'RARE!', '#ffd700');
    state.powerups.push({ x: enemy.x, y: enemy.y, vy: 1.7, kind: 'core' });
  }
  spawnExplosion(enemy.x, enemy.y, false);
  playSfx('explosion');
  enemy.y = canvas.height + 120;
  enemy.dying = undefined;
}

// Detonation lands ~0.15s after the button press (the charge-up runs
// on the bombFx timeline in updateEntities). Enemy bullets are still
// all cleared — that is the bomb's defensive value — but hull damage
// is tuned down (see BOMB_*_DAMAGE) and deaths ripple outward from
// the ship instead of everything vanishing in one frame.
function detonateBomb() {
  const fx = state.bombFx;
  if (!fx || fx.detonated) return;
  fx.detonated = true;
  state.enemyBullets = [];
  // Round 16: PHANTOM's nova — same timeline, heavier payload
  // against ordinary hulls and a violet presentation. The boss
  // branches below are untouched: % rules stay % rules.
  const phantomNova = currentShip().phantom;
  state.flashTimer = phantomNova ? 16 : 12;
  state.shake = Math.max(state.shake, phantomNova ? 20 : 16);
  // Shockwave ring 1 of 3; rings 2 and 3 follow on the timeline.
  state.effects.push({ x: state.player.x, y: state.player.y, life: 30, maxLife: 30, color: phantomNova ? '#e9c6ff' : '#8ff5ff', radius: 10, type: 'shockwave' });
  if (phantomNova) {
    state.effects.push({ x: state.player.x, y: state.player.y, life: 10, maxLife: 10, color: '#e9c6ff', radius: 64, type: 'flash' });
  }
  spawnParticles(state.player.x, state.player.y, { count: phantomNova ? 48 : 34, colors: phantomNova ? ['#e9c6ff', '#c44dff', '#ffffff'] : ['#8ff5ff', '#ffe96d', '#ffffff'], speed: 5.4, size: 2.4, gravity: 0 });
  state.popups.push({ x: canvas.width / 2, y: canvas.height / 2 - 70, text: phantomNova ? 'NOVA BOMB!' : 'BOMB!', color: phantomNova ? '#e9c6ff' : '#ffe96d', life: 52, maxLife: 52, big: true });
  const foeDamage = phantomNova ? PHANTOM_BOMB_ENEMY_DAMAGE : BOMB_ENEMY_DAMAGE;
  const tankDamage = phantomNova ? PHANTOM_BOMB_TANK_DAMAGE : BOMB_TANK_DAMAGE;
  for (const enemy of state.enemies) {
    if (enemy.dying !== undefined) continue;
    enemy.hp -= (enemy.type === 'tank' || enemy.type === 'mortar') ? tankDamage : foeDamage;
    enemy.flash = 6;
    if (enemy.hp <= 0) {
      const dist = Math.hypot(enemy.x - state.player.x, enemy.y - state.player.y);
      enemy.dying = Math.min(18, Math.round(dist / 34));
    }
  }
  // Round 10: the blast also chews through wreckage in the field —
  // a bomb is the emergency broom for a clogged belt.
  for (const block of state.debrisBlocks) {
    if (block.dead) continue;
    block.hp -= BOMB_ENEMY_DAMAGE;
    block.flash = 6;
    if (block.hp <= 0) destroyDebrisBlock(block);
  }
  compactInPlace(state.debrisBlocks, (b) => !b.dead);
  // Round 14: the blast sweeps laid mines too (no score — the
  // bomb is a broom, not a harvest).
  for (const mine of state.mines) destroyMine(mine, false);
  compactInPlace(state.mines, (m) => !m.dead);
  // Round 20: the blast also knocks METEOROS's meteors out of
  // the sky and scrubs their telegraphs (same broom rule).
  for (const m of state.meteors) destroyMeteor(m, false);
  compactInPlace(state.meteors, (m) => !m.dead);
  state.meteorWarns = [];
  if (state.boss) {
    const boss = state.boss;
    if (boss.parts && bossPartsAlive(boss)) {
      // Part bosses, parts still up: the bomb cannot reach the body,
      // so the blast chews on the remaining parts instead — ~15% of
      // each part's max HP (min 2). Scaled to the part so it stays
      // proportional after the HP rebalances: a flat damage number
      // would nearly one-shot a small part. (This is the mother
      // core's original locked-center rule, now shared by the
      // guardian's arms and the cruiser's pods.)
      let hitAny = false;
      for (const part of boss.parts) {
        if (!part.alive) continue;
        hitAny = true;
        part.hp -= Math.max(2, Math.round(part.maxHp * 0.15));
        part.flash = 6;
        if (part.hp <= 0) {
          if (boss.form === 'mother') destroyMotherPart(boss, part);
          else destroyBossPart(boss, part);
        }
      }
      if (hitAny) {
        addPopup(boss.x, boss.y + 84, 'PART DAMAGE', '#ff9f80');
        playSfx('bossHit');
      }
    } else {
      const dmg = Math.max(4, Math.round(boss.maxHp * 0.1));
      boss.hp -= dmg;
      boss.flash = 6;
      addPopup(boss.x, boss.y + 64, `-${dmg}`, '#ff9f80');
      addEffect(boss.x, boss.y, '#ff4f8a');
      playSfx('bossHit');
    }
  }
  playSfx('explosion');
}

function useBomb() {
  // Round 13: the debug infinite-bombs toggle bypasses the stock
  // check and the decrement — and nothing else. With the toggle off
  // (or the menu locked) this is exactly the round-12 behaviour.
  const infBombs = debugActive('infBombs');
  if (!state.running || state.cutscene || state.upgradeChoosing || state.bombFx) return;
  if (!infBombs && state.bombs <= 0) return;
  if (!infBombs) state.bombs -= 1;
  // Round 13: lifetime bomb count + the per-stage bomb flag (the
  // ノーボム主義 clear has to know a bomb went off this stage).
  profile.stats.bombsUsed += 1;
  state.stageBombUsed = true;
  checkAchievements();
  // Round 12: bomb use feeds the daily missions.
  addMissionProgress('bombs', 1);
  // The presentation runs on a short timeline in updateEntities:
  // charge (0.15s) -> detonation flash -> 3 staggered shockwaves,
  // with enemy deaths rippling outward by distance.
  state.bombFx = { t: 0, detonated: false };
}

function collide(a, b) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
}

// Phase 4: in-place equivalent of arr.filter(keep) for the per-step
// entity sweeps. filter() allocates a fresh array on every call
// (measured: ~12 calls / ~126 elements per update step); compaction
// keeps the survivors in the same order in the same array object
// and truncates the tail, so the resulting contents are identical
// and nothing that reads the array through `state` can observe a
// difference. Only used where the sweep runs after the array's own
// iteration has finished (never mid-loop over the same array).
function compactInPlace(arr, keep) {
  let w = 0;
  for (let r = 0; r < arr.length; r += 1) {
    const v = arr[r];
    if (keep(v)) { arr[w] = v; w += 1; }
  }
  arr.length = w;
  return arr;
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

function getPlayerBounds() {
  // Fix v12: only the small central core can be hit (danmaku
  // practice) — the ~66x60 sprite is just the visual. Enemy bullets,
  // enemy ships, wreckage and the boss all test against this box,
  // and the graze ring is measured from its edge.
  return { x: state.player.x, y: state.player.y, w: PLAYER_HITBOX_W, h: PLAYER_HITBOX_H };
}

// The full sprite box — used where generosity matters (powerup
// pickups), never for taking damage.
function getPlayerSpriteBounds() {
  return { x: state.player.x, y: state.player.y, w: state.player.width, h: state.player.height };
}

function dropPowerup(x, y, force = false) {
  if (!force && Math.random() > 0.22) return;
  const roll = Math.random();
  const kind = roll < 0.35 ? 'weapon' : roll < 0.65 ? 'life' : roll < 0.86 ? 'bomb' : 'shield';
  state.powerups.push({ x, y, vy: 1.7, kind });
}

// ---------- Round 8: purification ----------
// Tier 0..4 drives the background restoration (resolution, glitch,
// stars). Derived purely from the percentage so tests and rendering
// can never disagree.
function purificationTier(p = state.purification) {
  return Math.min(4, Math.floor(p / 20));
}

// Round 11: what the world LOOKS like is the real meter minus
// NOISE本体's compression suppression. Rendering always goes
// through this; gameplay (HUD, toasts, bonuses) uses the real
// state.purification.
function renderPurification() {
  return clamp(state.purification - (state.purifySuppress || 0), 0, 100);
}

function addPurification(amount) {
  // Round 23: the purification meter stays out of the boss rush
  // entirely — no accrual, no threshold toasts, and above all no
  // celebratePurified side effects (sector stats, score bonus)
  // leaking into a mode that has no sectors.
  if (state.bossRush) return;
  if (amount <= 0 || state.purification >= 100) return;
  // Round 9: the purification-boost upgrade scales every gain
  // (kills, grazes, bomb kills) by 1.5. completePurification passes
  // the remaining distance, so the clamp at 100 absorbs the excess.
  if (upgradeLv('purify') > 0) amount *= 1.5;
  const before = state.purification;
  state.purification = Math.min(100, state.purification + amount);
  // Mira callouts at 25 / 50 / 75%, once each per stage.
  for (const th of [25, 50, 75]) {
    const bit = PURIFY_TOAST_BITS[th];
    if (before < th && state.purification >= th && !(state.purifyToastMask & bit)) {
      state.purifyToastMask |= bit;
      showCommsToast(PURIFY_TOASTS[th], 'mira');
    }
  }
  // Crossing into a sharper tier gets the "resolution restored" sweep.
  if (purificationTier(state.purification) > purificationTier(before)) {
    state.purifySweep = PURIFY_SWEEP_FRAMES;
  }
  if (state.purification >= 100) celebratePurified();
}

// 100% reached: banner + Aoi's line + a flat bonus. Once per stage;
// the flag resets with the meter when the next stage begins.
function celebratePurified() {
  if (state.purifiedCelebrated) return;
  state.purifiedCelebrated = true;
  // Round 12: lifetime purified-sector count + missions.
  profile.stats.sectorsPurified += 1;
  addMissionProgress('purify', 1);
  checkAchievements();
  saveProfile();
  // Round 11: results-screen stat — sectors brought to 100% this run.
  state.purifiedStages += 1;
  state.score += PURIFY_BONUS_SCORE;
  state.purifiedBanner = { life: PURIFIED_BANNER_FRAMES };
  showCommsToast(AOI_PURIFIED_LINE, 'aoi');
}

// Boss kill: the sector is fully restored, whatever the meter said.
function completePurification() {
  if (state.purification < 100) addPurification(100 - state.purification);
  celebratePurified();
}

// Runs when the stage-transition cutscene ends: the new sector starts
// corrupted again. grazeCount is a per-run stat and survives; the
// chain (a "right now" streak) does not.
function resetPurificationForStage() {
  state.purification = 0;
  state.purifyToastMask = 0;
  state.purifiedCelebrated = false;
  state.grazeChain = 0;
  // Round 11: a new sector is never born compressed.
  state.purifySuppress = 0;
}

// ---------- Round 8: graze ----------
// A bullet that slipped past the hitbox inside GRAZE_RANGE. Feeds the
// purification meter, keeps the combo alive a little longer, and a
// solid chain (every 5th graze, chain >= 3) bumps the multiplier
// itself — the reward for deliberately flying close. One graze per
// bullet (bullet.grazed), and never while shielded/invincible: the
// risk has to be real.
function onGraze(bullet) {
  // Round 12: grazes feed the lifetime stats + daily missions.
  profile.stats.totalGrazes += 1;
  addMissionProgress('graze', 1);
  state.grazeCount += 1;
  state.grazeChain = Math.min(GRAZE_CHAIN_CAP, state.grazeChain + 1);
  // Round 13: the best chain of the player's career, for the
  // グレイズの達人 progress record.
  if (state.grazeChain > profile.stats.maxGrazeChain) {
    profile.stats.maxGrazeChain = state.grazeChain;
  }
  addPurification(PURIFY_GRAZE);
  state.comboTimer = Math.min(200, state.comboTimer + 20 + state.grazeChain * 3);
  if (state.grazeChain >= 3 && state.grazeCount % 5 === 0 && state.combo < 9) {
    state.combo = Math.min(9, state.combo + 1);
    state.comboTimer = Math.min(200, state.comboTimer + 40);
  }
  spawnParticles(bullet.x, bullet.y, { count: 3, colors: ['#aef3ff', '#ffffff'], speed: 1.6, size: 1.2, gravity: 0 });
  // Round 9: Mira cheers every 10th graze of the run — throttled by
  // the shared toast gate, so it stays an occasional delight.
  if (state.grazeCount % 10 === 0) {
    miraSupportToast(MIRA_CHEERS[state.miraCheerIdx % MIRA_CHEERS.length]);
    state.miraCheerIdx += 1;
  }
  if (state.grazeChain % 5 === 0) addPopup(state.player.x, state.player.y - 42, `GRAZE x${state.grazeChain}`, '#aef3ff');
  if (state.time - state.lastGrazeSfx >= 6) {
    state.lastGrazeSfx = state.time;
    playSfx('graze');
  }
  // Round 12: the graze chain may have raised the combo multiplier.
  noteMaxCombo();
  checkAchievements();
}

// ---------- Round 9: upgrades ----------
function upgradeLv(id) {
  return state.upgrades[id] || 0;
}

function upgradeDefFor(id) {
  return UPGRADE_DEFS.find((d) => d.id === id) || UPGRADE_FALLBACKS[id] || null;
}

// Bomb stock cap grows with the bomb upgrade; every clamp site and
// the HUD dots go through here so the cap can never drift apart.
function bombCap() {
  return 5 + upgradeLv('bomb');
}

// Effective graze ring: base range + the graze upgrade's reach.
function grazeRange() {
  return GRAZE_RANGE + 8 * upgradeLv('graze');
}

function buildUpgradeOffers() {
  const avail = UPGRADE_DEFS.filter((d) => upgradeLv(d.id) < d.max);
  // Round 22: with the pool exhausted, the choice row IS the three
  // fallbacks — always all three. The filler gates below used to
  // exclude fbRepair at full lives and fbBomb at the bomb cap, so a
  // maxed-out run at full stock (the common case: lives refill from
  // drops, bombs from stage clears) was offered two or three copies
  // of the score card and nothing else. applyUpgrade still clamps
  // lives to 5 and bombs to bombCap(), so a fallback picked at full
  // stock is simply spent — it can never overflow the stock.
  if (avail.length === 0) {
    return [{ id: 'fbRepair' }, { id: 'fbBomb' }, { id: 'fbScore' }];
  }
  for (let i = avail.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [avail[i], avail[j]] = [avail[j], avail[i]];
  }
  const offers = avail.slice(0, 3).map((d) => ({ id: d.id }));
  if (offers.length < 3) {
    const fillers = [];
    if (state.lives < 5) fillers.push('fbRepair');
    if (state.bombs < bombCap()) fillers.push('fbBomb');
    fillers.push('fbScore');
    for (const id of fillers) {
      if (offers.length >= 3) break;
      if (!offers.some((o) => o.id === id)) offers.push({ id });
    }
    while (offers.length < 3) offers.push({ id: 'fbScore' });
  }
  return offers;
}

function drawUpgradeIcon(cv, glyph) {
  const g = cv.getContext('2d');
  if (!g || !glyph || !glyph.length) return;
  const rows = glyph.length;
  const cols = glyph[0].length;
  const scale = Math.max(1, Math.floor(Math.min(cv.width / cols, cv.height / rows)));
  const ox = Math.floor((cv.width - cols * scale) / 2);
  const oy = Math.floor((cv.height - rows * scale) / 2);
  g.clearRect(0, 0, cv.width, cv.height);
  glyph.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = palette[ch];
      if (!color) return;
      g.fillStyle = color;
      g.fillRect(ox + x * scale, oy + y * scale, scale, scale);
    });
  });
}

function openUpgradeChoice(bannerLabel = 'WAVE CLEAR') {
  state.upgradeOffers = buildUpgradeOffers();
  state.upgradeChoosing = true;
  if (upgradeMiraEl) {
    const lineIdx = (state.stage * 7 + state.waveInStage * 3 + state.hitsTaken) % UPGRADE_MIRA_LINES.length;
    upgradeMiraEl.textContent = UPGRADE_MIRA_LINES[lineIdx];
  }
  if (upgradeCardsEl) {
    upgradeCardsEl.innerHTML = '';
    state.upgradeOffers.forEach((offer, idx) => {
      const def = upgradeDefFor(offer.id);
      if (!def) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-card';
      const cv = document.createElement('canvas');
      cv.width = 44;
      cv.height = 44;
      cv.className = 'up-icon';
      cv.setAttribute('aria-hidden', 'true');
      drawUpgradeIcon(cv, def.glyph);
      btn.appendChild(cv);
      const nameEl = document.createElement('span');
      nameEl.className = 'up-name';
      nameEl.textContent = def.name;
      btn.appendChild(nameEl);
      const lvEl = document.createElement('span');
      lvEl.className = 'up-lv';
      const lv = upgradeLv(offer.id);
      lvEl.textContent = UPGRADE_DEFS.some((d) => d.id === offer.id) ? `Lv ${lv} → ${lv + 1}` : '単発';
      btn.appendChild(lvEl);
      const descEl = document.createElement('span');
      descEl.className = 'up-desc';
      descEl.textContent = def.desc;
      btn.appendChild(descEl);
      const keyEl = document.createElement('span');
      keyEl.className = 'up-key';
      keyEl.textContent = `${idx + 1}`;
      btn.appendChild(keyEl);
      btn.style.animationDelay = `${idx * 70}ms`;
      btn.addEventListener('click', () => chooseUpgrade(idx));
      upgradeCardsEl.appendChild(btn);
    });
  }
  // Fix v12 pacing: the panel does NOT appear yet. The sequence
  // starts with a WAVE CLEAR beat over the frozen field; the cards
  // fade in when tickUpgradePacing moves to the 'cards' phase.
  state.upgradePhase = 'banner';
  state.upgradeTimer = UPGRADE_BANNER_FRAMES;
  state.upgradeLockTimer = 0;
  state.upgradePickedIdx = -1;
  if (upgradePanel) upgradePanel.classList.add('hidden');
  // Round 23: the rush intermission reuses this whole sequence;
  // only the beat's banner and the panel title differ.
  const upgradeTitleEl = upgradePanel ? upgradePanel.querySelector('.upgrade-title') : null;
  if (upgradeTitleEl) upgradeTitleEl.textContent = state.bossRush ? 'BOSS DOWN — 機体強化' : 'WAVE CLEAR — 機体強化';
  setBanner(bannerLabel, '', UPGRADE_BANNER_FRAMES, '#ffe96d');
}

function closeUpgradeChoice() {
  state.upgradeChoosing = false;
  state.upgradeOffers = [];
  state.upgradePhase = null;
  state.upgradeTimer = 0;
  state.upgradeLockTimer = 0;
  state.upgradePickedIdx = -1;
  if (upgradePanel) {
    upgradePanel.classList.add('hidden');
    upgradePanel.classList.remove('locked');
  }
}

function applyUpgrade(id) {
  if (id === 'fbScore') {
    state.score += UPGRADE_FALLBACK_SCORE;
  } else if (id === 'fbRepair') {
    state.lives = Math.min(5, state.lives + 1);
  } else if (id === 'fbBomb') {
    state.bombs = Math.min(bombCap(), state.bombs + 1);
  } else {
    const def = upgradeDefFor(id);
    if (!def) return;
    state.upgrades[id] = Math.min(def.max, upgradeLv(id) + 1);
    // The bomb upgrade pays out immediately as well as raising the cap.
    if (id === 'bomb') state.bombs = Math.min(bombCap(), state.bombs + 1);
    if (id === 'speed') applyShipStats();
  }
  playSfx('powerup');
}

function chooseUpgrade(idx) {
  if (!state.upgradeChoosing) return;
  // Fix v12 pacing: picks only land while the cards are up AND the
  // opening input lock has expired — a finger still holding SHOT
  // from the wave clear cannot fat-finger a card, and keys/clicks
  // during the banner / highlight / ready beats are ignored.
  if (state.upgradePhase !== 'cards' || state.upgradeLockTimer > 0) return;
  const offer = state.upgradeOffers[idx];
  if (!offer) return;
  applyUpgrade(offer.id);
  state.upgradePickedIdx = idx;
  // The chosen card glows for a beat before the field resets.
  if (upgradeCardsEl) {
    const card = upgradeCardsEl.children[idx];
    if (card && card.classList) card.classList.add('picked');
  }
  state.upgradePhase = 'picked';
  state.upgradeTimer = UPGRADE_PICK_FRAMES;
  updateHud();
}

// Fix v12: the upgrade sequence is a small state machine ticking in
// REAL frames from frame() (like the purification banner), because
// updateEntities is frozen for the whole choice:
//   banner (WAVE CLEAR beat, cards still hidden)
//   -> cards (panel fades in, input locked briefly, then picks land)
//   -> picked (chosen card highlighted)
//   -> ready (READY beat over the empty field)
//   -> finish: rewards + next wave land (finishUpgradeChoice).
function tickUpgradePacing() {
  // The canvas banner's life normally ticks inside updateEntities,
  // which is frozen while choosing — tick it here so the WAVE
  // CLEAR / READY beats fade on schedule.
  // Review R03: all three counters tick by elapsed time
  // (frameGf) instead of frame count, so the banner / input
  // lock / picked beats last the same wall-clock time at any
  // refresh rate (identical at 60 Hz, where frameGf === 1).
  if (state.banner) {
    state.banner.life -= frameGf;
    if (state.banner.life <= 0) state.banner = null;
  }
  if (state.upgradeLockTimer > 0) {
    state.upgradeLockTimer -= frameGf;
    if (state.upgradeLockTimer <= 0) {
      state.upgradeLockTimer = 0;
      if (upgradePanel) upgradePanel.classList.remove('locked');
    }
  }
  if (state.upgradeTimer > 0) state.upgradeTimer -= frameGf;
  if (state.upgradeTimer > 0) return;
  if (state.upgradePhase === 'banner') {
    state.upgradePhase = 'cards';
    state.upgradeLockTimer = UPGRADE_INPUT_LOCK_FRAMES;
    if (upgradePanel) {
      upgradePanel.classList.remove('hidden');
      upgradePanel.classList.add('locked');
    }
    playSfx('powerup');
  } else if (state.upgradePhase === 'picked') {
    if (upgradePanel) upgradePanel.classList.add('hidden');
    setBanner('READY', '', UPGRADE_READY_FRAMES, '#62ffb0');
    state.upgradePhase = 'ready';
    state.upgradeTimer = UPGRADE_READY_FRAMES;
  } else if (state.upgradePhase === 'ready') {
    finishUpgradeChoice();
  }
}

function finishUpgradeChoice() {
  closeUpgradeChoice();
  // Round 23: a rush intermission pick applies to the rush build
  // only — no wave counter, no wave-clear bonus, no save; the
  // next boss simply walks in.
  if (state.bossRush) {
    rushSpawnBoss(state.bossRush.idx + 1);
    updateHud();
    return;
  }
  // The wave-clear rewards and the next wave land only after the
  // full sequence, so the frozen field the player left is the one
  // they return to (plus the new wave dropping in).
  state.waveInStage += 1;
  state.score += 350;
  state.combo = 1;
  spawnWave();
  updateHud();
}

// ---------- Round 9: Mira support ----------
// Warnings and cheers go through this gate: never during a cutscene
// or the upgrade choice, and never within MIRA_TOAST_GAP_MS of the
// previous comms toast (purification callouts included). Returns
// whether the toast was actually shown.
function miraSupportToast(text) {
  if (state.cutscene || state.upgradeChoosing) return false;
  if (performance.now() - lastCommsToastAt < MIRA_TOAST_GAP_MS) return false;
  showCommsToast(text, 'mira');
  return true;
}

// ---------- Round 19: boss desperation attacks ----------
// The round-9 telegraph warnings are gone (see MIRA_WARN_DESPERATION
// above): Mira no longer calls out ordinary boss patterns or diver
// dives. Instead, the first time a boss's TOTAL HP (body pool +
// live parts — the same number the big HP bar shows) drops to
// <=30%, the boss unlocks a signature desperation attack unique to
// its form. Mira announces that unlock exactly once per fight —
// the only attack announcement in the game — and the attack then
// recurs on a slow cadence, every use preceded by a ~0.75s charge
// telegraph (the red warning ring in drawDesperationTelegraph).
const DESPERATION_HP_FRAC = 0.3;
const DESPERATION_FIRST_DELAY = 150; // unlock -> first charge (~2.5s)
const DESPERATION_CHARGE_FRAMES = 45;
const DESPERATION_INTERVAL = 480; // ~8s between attacks, + up to 2s jitter

// Ticked once per frame from every boss update path (mother and
// NOISE本体 have their own updaters; the other forms share the
// generic branch in updateEntities).
function tickBossDesperation(boss) {
  if (!boss || boss.entering > 0) return;
  if (!boss.desperation) {
    const frac = bossTotalHp(boss) / Math.max(1, bossTotalMaxHp(boss));
    // NOISE本体's spiral belongs to its compression phase — before
    // phase 3 the core is dangerous enough without it.
    const phaseOk = boss.form !== 'noiseCore' || (boss.phase || 1) >= 3;
    if (frac > DESPERATION_HP_FRAC || !phaseOk) return;
    boss.desperation = true;
    boss.despAnnouncePending = true;
    boss.despTimer = DESPERATION_FIRST_DELAY;
    boss.despCharge = 0;
    addPopup(boss.x, boss.y - 66, 'DESPERATION!!', '#ff5b74');
    state.shake = Math.max(state.shake, 8);
    playSfx('bossExplosion');
  }
  // The announcement retries through the shared toast gate until
  // it lands (the gate may be busy the exact frame the boss breaks),
  // then never fires again this fight.
  if (boss.despAnnouncePending && miraSupportToast(MIRA_WARN_DESPERATION)) {
    boss.despAnnouncePending = false;
  }
  // Staggered follow-ups (the guardian's answering claw, the
  // mother's second pulse ring) tick on this same clock.
  if (boss.despPending > 0) {
    boss.despPending -= 1;
    if (boss.despPending === 0) fireDesperationFollowup(boss);
  }
  // NOISE本体's desperation is a stream, not a volley: while it
  // runs, each tick feeds the spiral another pair of shots.
  if (boss.despStream > 0) {
    boss.despStream -= 1;
    fireDesperationSpiralStep(boss);
  }
  if (boss.despCharge > 0) {
    boss.despCharge -= 1;
    if (boss.despCharge === 0) {
      spawnDesperationAttack(boss);
      boss.despTimer = DESPERATION_INTERVAL + Math.floor(Math.random() * 120);
    }
    return;
  }
  boss.despTimer -= 1;
  if (boss.despTimer <= 0) boss.despCharge = DESPERATION_CHARGE_FRAMES;
}

// A 5-way fan from one claw, centred on the player's bearing.
function fireClawFan(x, y, speedMul) {
  const base = Math.atan2(state.player.y - y, state.player.x - x);
  for (let i = -2; i <= 2; i += 1) {
    const a = base + i * 0.18;
    state.enemyBullets.push({ x, y, vx: Math.cos(a) * 3.1 * speedMul, vy: Math.sin(a) * 3.1 * speedMul });
  }
}

// One expanding ring out of the mother core's exposed centre.
function fireMotherPulseRing(boss, offset) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  boss.burstCounter = (boss.burstCounter || 0) + (offset || 0);
  for (let i = 0; i < 16; i += 1) {
    const a = boss.burstCounter + (Math.PI * 2 * i) / 16;
    state.enemyBullets.push({ x: boss.x, y: boss.y + 10, vx: Math.cos(a) * 2.5 * speedMul, vy: (Math.sin(a) * 2.5 + 0.6) * speedMul });
  }
}

// One beat of NOISE本体's desperation spiral: a pair of shots at
// opposite ends of a rotating axis, fed every tick while the
// stream runs so the pair sweeps into a true spiral.
function fireDesperationSpiralStep(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  boss.spiralAngle = (boss.spiralAngle || 0) + 0.42;
  for (const off of [0, Math.PI]) {
    const a = boss.spiralAngle + off;
    state.enemyBullets.push({ x: boss.x, y: boss.y + 20, vx: Math.cos(a) * 2.6 * speedMul, vy: (Math.sin(a) * 2.6 + 0.6) * speedMul });
  }
}

function fireDesperationFollowup(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  if (boss.form === 'guardian') {
    // The answering claw, ~12 frames after the first: the side
    // recorded at launch, or the surviving hand if that arm has
    // died in the meantime.
    const hands = bossHandPositions();
    let idx = boss.despFollowSide === 1 ? 1 : 0;
    let part = (boss.parts || [])[idx];
    if (part && !part.alive) { idx = 1 - idx; part = (boss.parts || [])[idx]; }
    if (hands[idx] && (!part || part.alive)) fireClawFan(hands[idx].x, hands[idx].y, speedMul);
  } else if (boss.form === 'mother' && boss.centerOpen) {
    fireMotherPulseRing(boss, 0.55);
  } else if (boss.form === 'meteoros') {
    // The queued メテオストーム barrage, retried until the laser
    // leaves its charge/lock phases.
    if (boss.laserState === 'charge' || boss.laserState === 'lock') boss.despPending = 30;
    else launchMeteorBarrage(boss, 6);
  }
}

function spawnDesperationAttack(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  if (boss.form === 'guardian') {
    // Sweeping double-claw barrage: both living hands loose 5-way
    // fans in alternation — one now, the other ~12 frames later
    // (boss.despPending, ticked in tickBossDesperation).
    const hands = bossHandPositions();
    const aliveIdx = [0, 1].filter((i) => {
      const part = (boss.parts || [])[i];
      return hands[i] && (!part || part.alive);
    });
    if (aliveIdx.length > 0) {
      const first = aliveIdx[0];
      fireClawFan(hands[first].x, hands[first].y, speedMul);
      boss.despFollowSide = aliveIdx.length > 1 ? aliveIdx[1] : first;
      boss.despPending = 12;
    }
  } else if (boss.form === 'cruiser') {
    // Broadside storm: every living pod fires an aimed 5-way fan
    // while the hull lays a wide 7-way fan underneath — two layers
    // crossing at once.
    const pods = bossPodPositions(boss);
    [0, 1].forEach((i) => {
      const part = (boss.parts || [])[i];
      if (part && !part.alive) return;
      const p = pods[i];
      const base = Math.atan2(state.player.y - p.y, state.player.x - p.x);
      for (let k = -2; k <= 2; k += 1) {
        const a = base + k * 0.17;
        state.enemyBullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * 3.0 * speedMul, vy: Math.sin(a) * 3.0 * speedMul });
      }
    });
    for (let i = -3; i <= 3; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: boss.y + 24, vx: i * 0.55 * speedMul, vy: (2.7 + Math.abs(i) * 0.12) * speedMul });
    }
  } else if (boss.form === 'mother') {
    if (boss.centerOpen) {
      // Core pulse: two expanding rings out of the exposed centre,
      // the second ~14 frames behind the first.
      fireMotherPulseRing(boss, 0);
      boss.despPending = 14;
    } else {
      // Parts still up: every living part fires at once — cannons
      // aim 3-ways at the player, sub-cores fan 5-ways downward.
      for (const part of boss.parts || []) {
        if (!part.alive) continue;
        const p = motherPartPos(boss, part);
        if (part.kind === 'cannon') {
          const base = Math.atan2(state.player.y - p.y, state.player.x - p.x);
          for (let k = -1; k <= 1; k += 1) {
            const a = base + k * 0.15;
            state.enemyBullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * 3.0 * speedMul, vy: Math.sin(a) * 3.0 * speedMul });
          }
        } else {
          for (let k = -2; k <= 2; k += 1) {
            state.enemyBullets.push({ x: p.x, y: p.y, vx: k * 0.5 * speedMul, vy: (2.6 + Math.abs(k) * 0.14) * speedMul });
          }
        }
      }
    }
  } else if (boss.form === 'avatar') {
    // Glitch burst: the avatar smears sideways in a jitter hop and
    // sheds a fan of fast cyan needles from the landing point.
    spawnParticles(boss.x, boss.y, { count: 10, colors: ['#cf68ff', '#37e0ff', '#ffffff'], speed: 2.4, size: 2, gravity: 0 });
    const dir = Math.random() < 0.5 ? -1 : 1;
    boss.x = clamp(boss.x + dir * (50 + Math.random() * 40), 100, canvas.width - 100);
    spawnParticles(boss.x, boss.y, { count: 10, colors: ['#cf68ff', '#37e0ff', '#ffffff'], speed: 2.4, size: 2, gravity: 0 });
    for (let i = -4; i <= 4; i += 1) {
      enemyShot(boss.x, boss.y + 30, Math.PI / 2 + i * 0.14, 2.6, 'needle');
    }
  } else if (boss.form === 'noiseCore') {
    // Desperation spiral: a rotating twin stream fed over the
    // next ~32 ticks by tickBossDesperation.
    boss.despStream = 32;
  } else if (boss.form === 'meteoros') {
    // メテオストーム: the passive rates already double through
    // boss.desperation (meteorIntervalFor / laserIntervalFor);
    // each desperation beat ALSO calls down an immediate heavy
    // barrage — unless the laser is mid-lock, in which case the
    // storm queues behind it (fireDesperationFollowup retries).
    if (boss.laserState === 'charge' || boss.laserState === 'lock') {
      boss.despPending = 30;
    } else {
      launchMeteorBarrage(boss, 6);
    }
  }
  playSfx('enemyShot');
}

// The charge telegraph drawn over the boss while boss.despCharge
// counts down: a red warning ring + '!'. In perf mode the ring
// holds a steady alpha (round 19, item 1) instead of breathing.
function drawDesperationTelegraph(boss) {
  const box = bossBodyBox(boss);
  const r = Math.max(box.w, box.h) / 2 + 16;
  const alpha = qualityPreset().glowAnim ? 0.35 + 0.3 * Math.sin(state.time * 0.5) : 0.55;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 70, 90, ${alpha})`;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = '#ff3860';
  ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(boss.x, boss.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = `rgba(255, 120, 140, ${alpha})`;
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('!', boss.x, boss.y - r - 8);
  ctx.restore();
  ctx.textAlign = 'left';
}

// ---------- Round 20: METEOROS, the meteor fortress ----------
// A fortress-class boss that covers half the screen. Its two
// signature attacks are both fully telegraphed and take turns:
// a meteor barrage never telegraphs while the laser is charging
// or locked on, and the laser never starts charging while meteor
// telegraphs are live. The fortress itself barely moves and its
// keel stays in the upper region — the bottom half of the screen
// always belongs to the player.
const METEOR_TELEGRAPH_FRAMES = 54; // ~0.9s of warning per strike
const METEOR_BARRAGE_INTERVAL = 400; // ~6.7s between barrages (both pods up)
const METEOR_SPEED = 8.4;
const METEOR_HP = 5;
const METEOR_SCORE = 500;
const LASER_CHARGE_FRAMES = 60;
const LASER_LOCK_FRAMES = 20;
const LASER_FIRE_FRAMES = 110;
const LASER_INTERVAL = 570; // ~9.5s between laser cycles
const LASER_HALF_WIDTH = 22; // the beam is ~44px wide
const LASER_TURN_CHARGE = 0.011; // aiming-line tracking (rad/frame)
const LASER_TURN_FIRE = 0.004; // sweep speed while firing — the
// player (6px/frame) always outruns it toward an edge
const LASER_CONE = 0.85; // max beam angle from straight down

function meteorosLensPos(boss) {
  // Round 21: the beam issues from the great cannon's muzzle
  // tip — the glowing muzzle at the bottom centre of the
  // trident art (draft (104.5,139) -> on-screen offset (-1,+128)
  // from the boss centre).
  return { x: boss.x - 1, y: boss.y + 128 };
}

function meteorPodsAlive(boss) {
  return (boss.parts || []).filter((p) => p.alive).length;
}

// Destroying a pod halves the meteor rate: the barrage interval
// stretches as the launchers die (2 pods x1, 1 pod x2, 0 pods
// x2.8 — the crown hatches can still lob the odd strike).
function meteorIntervalFor(boss) {
  const pods = meteorPodsAlive(boss);
  const stretch = pods >= 2 ? 1 : pods === 1 ? 2 : 2.8;
  let interval = METEOR_BARRAGE_INTERVAL * stretch;
  if (boss.desperation) interval *= 0.5; // メテオストーム: rate doubles
  return Math.round(interval + Math.random() * 60 * stretch);
}

function laserIntervalFor(boss) {
  let interval = LASER_INTERVAL + Math.random() * 90;
  if (boss.desperation) interval *= 0.65; // the storm shortens the cycle
  return Math.round(interval);
}

// One barrage: a volley of telegraphs, staggered so the warnings
// ripple across the sky instead of landing as one wall. Each
// telegraph aims near the player's current column — the strike
// itself is fast, so the warning IS the dodge window.
// Round 21: the strikes are launched FROM the pods — each
// telegraph's origin is the face of a living launcher pod (the
// six-muzzle ring), alternating between the two; with one pod
// down the survivor fires the whole volley, and with both down
// the crown hatches lob them from the top edge as before. The
// warn keeps its launch-time origin as a fallback, but while
// its pod lives the origin re-anchors to the pod every frame
// (meteorWarnOrigin), so the line stays glued to the muzzle
// ring while the fortress drifts.
function launchMeteorBarrage(boss, count) {
  const n = count || (boss.desperation ? 5 : 4);
  const livePods = (boss.parts || []).filter((p) => p.alive);
  for (let i = 0; i < n; i += 1) {
    const tx = clamp(state.player.x + (Math.random() - 0.5) * 300, 36, canvas.width - 36);
    let x1;
    let y1;
    let podSide = 0;
    if (livePods.length > 0) {
      const part = livePods[i % livePods.length];
      const p = bossPartPos(boss, part);
      x1 = p.x;
      y1 = p.y;
      podSide = part.side;
    } else {
      x1 = clamp(tx + (Math.random() - 0.5) * 320, 24, canvas.width - 24);
      y1 = -34;
    }
    state.meteorWarns.push({
      x1, y1,
      x2: tx, y2: canvas.height + 40,
      delay: i * 14,
      timer: METEOR_TELEGRAPH_FRAMES,
      done: false,
      podSide,
    });
  }
  playSfx('enemyShot');
}

// The live origin of a telegraph: its pod's face while that pod
// lives (the fortress drifts, the muzzle ring moves with it),
// else the origin recorded at launch.
function meteorWarnOrigin(w) {
  if (w.podSide && state.boss && state.boss.form === 'meteoros') {
    const part = (state.boss.parts || []).find((p) => p.side === w.podSide);
    if (part && part.alive) return bossPartPos(state.boss, part);
  }
  return { x: w.x1, y: w.y1 };
}

function spawnMeteorFromWarn(w) {
  const o = meteorWarnOrigin(w);
  const dx = w.x2 - o.x;
  const dy = w.y2 - o.y;
  const len = Math.hypot(dx, dy) || 1;
  const sp = METEOR_SPEED * (0.9 + Math.random() * 0.25);
  state.meteors.push({
    x: o.x, y: o.y,
    vx: (dx / len) * sp, vy: (dy / len) * sp,
    r: 15 + Math.random() * 4,
    hp: METEOR_HP, phase: Math.random() * Math.PI * 2, dead: false,
  });
}

function destroyMeteor(m, scored) {
  if (m.dead) return;
  m.dead = true;
  spawnExplosion(m.x, m.y, false);
  playSfx('explosion');
  if (scored) {
    state.score += METEOR_SCORE;
    addPopup(m.x, m.y - 14, `+${METEOR_SCORE}`, '#ffd700');
  }
}

// Telegraphs count down (staggered by their delay), then the
// meteors themselves streak along the warned line. Runs inside
// updateEntities, so cutscenes and pauses freeze the sky too.
function updateMeteors() {
  for (const w of state.meteorWarns) {
    if (w.delay > 0) { w.delay -= 1; continue; }
    w.timer -= 1;
    if (w.timer <= 0 && !w.done) {
      w.done = true;
      spawnMeteorFromWarn(w);
    }
  }
  compactInPlace(state.meteorWarns, (w) => !w.done);
  for (const m of state.meteors) {
    m.x += m.vx;
    m.y += m.vy;
    m.phase += 0.25;
    // Fiery trail — spawnParticles halves counts in perf mode.
    spawnParticles(m.x - m.vx * 1.6, m.y - m.vy * 1.6, { count: 2, colors: ['#ff8a3c', '#ffd166', '#ff4f6d'], speed: 0.7, size: 2.2, gravity: 0 });
  }
  compactInPlace(state.meteors, (m) => !m.dead && m.y < canvas.height + 90 && m.y > -140 && m.x > -140 && m.x < canvas.width + 140);
}

function laserImpactPoint(boss) {
  const lens = meteorosLensPos(boss);
  const dx = Math.cos(boss.laserAngle);
  const dy = Math.sin(boss.laserAngle);
  let t = 1200;
  if (dy > 0.01) t = Math.min(t, (canvas.height - lens.y) / dy);
  if (dx > 0.01) t = Math.min(t, (canvas.width - lens.x) / dx);
  if (dx < -0.01) t = Math.min(t, (0 - lens.x) / dx);
  return { x: lens.x + dx * t, y: lens.y + dy * t };
}

function pointSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

// The laser state machine: idle -> charge (the aiming line tracks
// the player, slowly) -> lock (the line freezes — commit to a
// dodge) -> fire (the beam sweeps at a capped rate the player can
// always outrun to an edge) -> idle.
function updateMeteorosLaser(boss) {
  const lens = meteorosLensPos(boss);
  const clampAngle = (a) => clamp(a, Math.PI / 2 - LASER_CONE, Math.PI / 2 + LASER_CONE);
  const turnToward = (cap) => {
    const want = clampAngle(Math.atan2(state.player.y - lens.y, state.player.x - lens.x));
    boss.laserAngle += clamp(want - boss.laserAngle, -cap, cap);
  };
  if (boss.laserState === 'charge') {
    turnToward(LASER_TURN_CHARGE);
    boss.laserT -= 1;
    if (boss.laserT <= 0) {
      boss.laserState = 'lock';
      boss.laserT = LASER_LOCK_FRAMES;
    }
  } else if (boss.laserState === 'lock') {
    boss.laserT -= 1;
    if (boss.laserT <= 0) {
      boss.laserState = 'fire';
      boss.laserT = LASER_FIRE_FRAMES;
      playSfx('enemyShot');
    }
  } else if (boss.laserState === 'fire') {
    turnToward(LASER_TURN_FIRE);
    boss.laserT -= 1;
    const end = laserImpactPoint(boss);
    if (state.time % 3 === 0) {
      spawnParticles(end.x, end.y, { count: 2, colors: ['#e9c6ff', '#ff3df0', '#ffffff'], speed: 2.2, size: 2, gravity: 0.02 });
    }
    // The hit test is the player CORE against the beam segment —
    // the same 14px core every other hazard uses, plus the beam's
    // half width. playerHit applies invincibility frames, so one
    // crossing costs one life, never a drain.
    const pb = getPlayerBounds();
    if (pointSegmentDistance(pb.x, pb.y, lens.x, lens.y, end.x, end.y) < LASER_HALF_WIDTH + pb.w / 2) {
      playerHit();
    }
    if (boss.laserT <= 0) {
      boss.laserState = 'idle';
      boss.laserTimer = laserIntervalFor(boss);
    }
  } else {
    boss.laserTimer -= 1;
    if (boss.laserTimer <= 0) {
      if (state.meteorWarns.length > 0) {
        boss.laserTimer = 30; // never charge into live telegraphs
      } else {
        boss.laserState = 'charge';
        boss.laserT = LASER_CHARGE_FRAMES;
        boss.laserAngle = Math.PI / 2;
      }
    }
  }
}

function updateMeteorosBoss(boss) {
  // The fortress barely moves: a slow, heavy drift and a gentle
  // bob. Round 21: the trident hull is 420x300 — the drift amp
  // (70) keeps a 40px margin at both canvas edges, and its keel
  // (boss.y + 150) never passes y=341 — the bottom half of the
  // screen always belongs to the player.
  boss.strafePhase = (boss.strafePhase || 0) + 0.005;
  boss.x = canvas.width / 2 + Math.sin(boss.strafePhase) * 70;
  boss.bobPhase = (boss.bobPhase || 0) + 0.02;
  boss.y = (boss.homeY || 185) + Math.sin(boss.bobPhase) * 6;

  tickBossDesperation(boss);

  // Pod basics: each living launcher pod fires aimed 3-way bursts
  // on its own clock (and the odd heavy shell). A dead pod is
  // silent — and the meteor rain thins with it.
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  for (const part of boss.parts || []) {
    if (!part.alive) continue;
    part.fireCooldown -= 1;
    if (part.fireCooldown > 0) continue;
    const p = bossPartPos(boss, part);
    const base = Math.atan2(state.player.y - p.y, state.player.x - p.x);
    for (let k = -1; k <= 1; k += 1) {
      enemyShot(p.x, p.y + 30, base + k * 0.16, 3.0 * speedMul, 'orb');
    }
    if (Math.random() < 0.4) enemyShot(p.x, p.y + 30, Math.PI / 2, 2.4 * speedMul, 'big');
    part.fireCooldown = 165 + Math.random() * 60;
    playSfx('enemyShot');
  }

  // Meteor scheduler — yields while the laser is charging or
  // locked on, so the two signatures never stack their warnings.
  boss.meteorTimer -= 1;
  if (boss.meteorTimer <= 0) {
    if (boss.laserState === 'charge' || boss.laserState === 'lock') {
      boss.meteorTimer = 30;
    } else {
      launchMeteorBarrage(boss);
      boss.meteorTimer = meteorIntervalFor(boss);
    }
  }

  updateMeteorosLaser(boss);

  // Rare adds drift out of the hangar bay.
  boss.summonCooldown -= 1;
  if (boss.summonCooldown <= 0) {
    spawnEnemy(Math.random() > 0.5 ? 'zig' : 'scout', boss.x + (Math.random() - 0.5) * 200, boss.y + 158);
    boss.summonCooldown = 330 + Math.floor(Math.random() * 120);
  }
}

// Telegraphs are floor markings — drawn before the boss and the
// meteors so the hazards themselves read on top. Staggered
// warnings stay hidden until their delay runs out.
function drawMeteorTelegraphs() {
  for (const w of state.meteorWarns) {
    if (w.delay > 0) continue;
    const frac = w.timer / METEOR_TELEGRAPH_FRAMES;
    const qp = qualityPreset();
    const alpha = qp.glowAnim ? 0.5 + 0.3 * Math.sin(state.time * 0.4) : 0.55;
    ctx.save();
    if (qp.glowBlur) {
      ctx.shadowColor = '#ff603c';
      ctx.shadowBlur = 6;
    }
    ctx.strokeStyle = `rgba(255, 110, 64, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    // Round 21: the line runs from the strike's live origin —
    // a launcher pod's face (the pod charge ring itself is
    // drawn over the hull in drawMeteorosBoss, since these
    // lines run under it).
    const o = meteorWarnOrigin(w);
    ctx.beginPath();
    ctx.moveTo(o.x, Math.max(0, o.y));
    ctx.lineTo(w.x2, w.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Entry marker for crown-launched strikes (no live pod):
    // a reticle at the top edge that tightens as the strike
    // nears.
    if (!w.podSide) {
      const r = 8 + frac * 14;
      ctx.strokeStyle = `rgba(255, 150, 90, ${0.5 + 0.4 * (1 - frac)})`;
      ctx.beginPath();
      ctx.arc(o.x, 14, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffb35c';
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', o.x, 18);
    }
    ctx.restore();
  }
  ctx.textAlign = 'left';
}

// Meteors draw bright (glow halo + molten core) so they stay
// readable against any background, dark sectors included.
function drawMeteors() {
  for (const m of state.meteors) {
    ctx.save();
    ctx.translate(m.x, m.y);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, m.r * 2.1);
    grad.addColorStop(0, 'rgba(255,214,140,0.85)');
    grad.addColorStop(0.4, 'rgba(255,122,50,0.5)');
    grad.addColorStop(1, 'rgba(255,64,40,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, m.r * 2.1, 0, Math.PI * 2);
    ctx.fill();
    // Jagged rock body — the silhouette wobbles deterministically
    // with the meteor's phase, so it reads as tumbling.
    ctx.fillStyle = '#4a3428';
    ctx.strokeStyle = '#ffb35c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const n = 8;
    for (let i = 0; i < n; i += 1) {
      const a = (Math.PI * 2 * i) / n + m.phase * 0.15;
      const rr = m.r * (0.78 + ((Math.sin(m.phase * 3 + i * 2.7) + 1) / 2) * 0.3);
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, m.r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (m.hp < METEOR_HP) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(m.x - 13, m.y - m.r - 10, 26, 4);
      ctx.fillStyle = '#62ffb0';
      ctx.fillRect(m.x - 12, m.y - m.r - 9, 24 * (m.hp / METEOR_HP), 2);
    }
  }
}

// The beam renders BEFORE the hull so the sprite overlaps its
// root at the lens. Layered strokes — violet glow, magenta body,
// white core — plus a bloom where it lands. In perf mode the
// aiming lines hold a steady alpha instead of breathing.
function drawMeteorosLaser(boss) {
  if (!boss.laserState || boss.laserState === 'idle') return;
  const lens = meteorosLensPos(boss);
  const end = laserImpactPoint(boss);
  ctx.save();
  ctx.lineCap = 'round';
  if (boss.laserState === 'charge') {
    const alpha = qualityPreset().glowAnim ? 0.25 + 0.2 * Math.sin(state.time * 0.5) : 0.4;
    ctx.strokeStyle = `rgba(255, 90, 200, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (boss.laserState === 'lock') {
    const alpha = qualityPreset().glowAnim ? 0.5 + 0.35 * Math.sin(state.time * 0.9) : 0.75;
    ctx.strokeStyle = `rgba(255, 120, 220, ${alpha})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  } else if (boss.laserState === 'fire') {
    ctx.shadowColor = '#b04dff';
    ctx.shadowBlur = 26;
    ctx.strokeStyle = 'rgba(139, 70, 255, 0.38)';
    ctx.lineWidth = LASER_HALF_WIDTH * 2 + 14;
    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 63, 240, 0.6)';
    ctx.lineWidth = LASER_HALF_WIDTH * 2;
    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.shadowBlur = 12;
    ctx.strokeStyle = 'rgba(255, 235, 255, 0.95)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    const ig = ctx.createRadialGradient(end.x, end.y, 0, end.x, end.y, 40);
    ig.addColorStop(0, 'rgba(255,255,255,0.8)');
    ig.addColorStop(0.5, 'rgba(255,63,240,0.4)');
    ig.addColorStop(1, 'rgba(139,70,255,0)');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(end.x, end.y, 40, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Pod crops on the built grid (grid coords). Round 21 trident
// art (420x300): the pods are the cylindrical side units,
// x 0..104 (left) and 316..420 (right), y 80..284.
const METEOROS_POD_CROP = { y: 80, h: 204, lx: 0, rx: 316 };

function drawMeteorosBoss(boss) {
  const entry = SPR2.meteoros;
  drawMeteorosLaser(boss);
  // The 2x grid IS the on-screen footprint (420x300), so the
  // draw scale is 1, not SPR2_SCALE.
  spr2Draw(entry, boss.x, boss.y, 1);
  if (boss.flash > 0) spr2Flash(entry, boss.x, boss.y, 1);
  // Pod states ride on top of the hull: wrecked pods go dark,
  // freshly-hit pods flash white.
  for (const part of boss.parts || []) {
    const crop = part.side < 0 ? SPR2.meteorosPodL : SPR2.meteorosPodR;
    if (!crop) continue;
    const ox = boss.x - 210 + (part.side < 0 ? METEOROS_POD_CROP.lx : METEOROS_POD_CROP.rx);
    const oy = boss.y - 150 + METEOROS_POD_CROP.y;
    if (!part.alive) {
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(crop.dark, ox, oy);
      ctx.restore();
    } else if (part.flash > 0) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(crop.flash, ox, oy);
      ctx.restore();
    }
  }
  // The core eye breathes over the painted eye (offset (-1,-26)
  // in the trident art — the core sits in its octagonal housing
  // at draft (104.5,62)).
  const coreR = 12 + Math.sin(boss.corePulse || 0) * 3;
  ctx.save();
  ctx.shadowColor = '#ff8a3c';
  ctx.shadowBlur = 20;
  const cg = ctx.createRadialGradient(boss.x - 1, boss.y - 26, 0, boss.x - 1, boss.y - 26, coreR * 2);
  cg.addColorStop(0, 'rgba(255,255,255,0.9)');
  cg.addColorStop(0.35, 'rgba(255,138,60,0.8)');
  cg.addColorStop(1, 'rgba(255,36,56,0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(boss.x - 1, boss.y - 26, coreR * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Round 21: a pod with a live telegraph charges its muzzle
  // ring — the telegraph lines run under the hull, so the
  // charge cue rides on top of it: a ring shrinking onto the
  // firing pod's face as the strike nears.
  for (const w of state.meteorWarns) {
    if (!w.podSide || w.delay > 0) continue;
    const part = (boss.parts || []).find((p) => p.side === w.podSide);
    if (!part || !part.alive) continue;
    const p = bossPartPos(boss, part);
    const frac = w.timer / METEOR_TELEGRAPH_FRAMES;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 150, 90, ${0.55 + 0.35 * (1 - frac)})`;
    ctx.lineWidth = 2.5;
    if (qualityPreset().glowBlur) {
      ctx.shadowColor = '#ff603c';
      ctx.shadowBlur = 8;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, 12 + frac * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // The lens flares as the laser charges and burns while firing.
  if (boss.laserState === 'charge' || boss.laserState === 'lock' || boss.laserState === 'fire') {
    const lens = meteorosLensPos(boss);
    const lr = boss.laserState === 'fire' ? 16 : 8 + (boss.laserState === 'lock' ? 3 : 0);
    ctx.save();
    ctx.shadowColor = '#ff3df0';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255, 200, 250, 0.85)';
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, lr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---------- Round 10: stage gimmicks ----------
// The per-stage setup: which mechanics are live, how strong they
// are, and where the gravity well sits (deterministic per stage, so
// a sector always has the same geography). Called from resetGame and
// on every stage advance; it also sweeps the previous sector's
// wreckage away.
function setupGimmicksForStage() {
  state.gimmicks = gimmicksForStage(state.stage);
  state.gimmickLevel = gimmickLevelForStage(state.stage);
  state.debrisBlocks = [];
  state.debrisTimer = 60;
  if (state.gimmicks.includes('gravity')) {
    state.gravityWell = {
      x: 170 + ((state.stage * 137) % 300),
      y: 230 + ((state.stage * 89) % 180),
      r: GRAVITY_RADIUS_BASE + 15 * (state.gimmickLevel - 1),
    };
  } else {
    state.gravityWell = null;
  }
}

// A gimmick only ever acts during normal waves of an active run:
// never on the title screen, never while a boss is on the field.
function gimmickActive(type) {
  return state.started && !state.boss && state.gimmicks.includes(type);
}

function spawnDebrisBlock() {
  const lvl = state.gimmickLevel;
  const w = 36 + Math.random() * 18;
  const h = 30 + Math.random() * 14;
  state.debrisBlocks.push({
    x: 50 + Math.random() * (canvas.width - 100),
    y: -h,
    w, h,
    hp: DEBRIS_HP_BASE + 2 * lvl,
    maxHp: DEBRIS_HP_BASE + 2 * lvl,
    speed: 0.85 + 0.15 * lvl + Math.random() * 0.3,
    phase: Math.random() * Math.PI * 2,
    flash: 0,
    dead: false,
    // R04: pts is the drawn polygon only (collision uses the
    // x/y/w/h box), so its shape jitter is cosmetic.
    pts: Array.from({ length: 8 }, (_, k) => 0.62 + ((k * 53 + Math.floor(drawRandom() * 40)) % 40) / 100),
  });
}

function debrisBlockBox(b) {
  return { x: b.x, y: b.y, w: b.w, h: b.h };
}

// A block is shot (or bombed) apart: flat score and a graze-sized
// slice of purification — deliberately NO combo feed and NO drops,
// so wreckage stays terrain you clear, not a farm. Crashing into a
// block (reward=false) just wrecks it.
function destroyDebrisBlock(b, reward = true) {
  if (b.dead) return;
  b.dead = true;
  if (reward) {
    state.score += DEBRIS_SCORE;
    addPurification(DEBRIS_PURIFY);
    addPopup(b.x, b.y - 10, `+${DEBRIS_SCORE}`, '#9fb6d9');
  }
  spawnParticles(b.x, b.y, { count: 12, colors: ['#8fa3c4', '#5b6b82', '#cfd8ff'], speed: 2.2, size: 2.6, gravity: 0.04, shape: 'debris' });
  state.effects.push({ x: b.x, y: b.y, life: 12, maxLife: 12, color: '#9fb6d9', radius: 5, type: 'ring' });
  playSfx('explosion');
}

// Per-frame gimmick tick, called from updateEntities (so scenes and
// the upgrade choice freeze gimmicks along with everything else).
function updateGimmicks() {
  // First-encounter callouts: once per mechanic per run, retried
  // until the shared toast gate actually lets one through.
  if (!state.boss) {
    for (const g of state.gimmicks) {
      if (!state.gimmickSeen[g] && miraSupportToast(GIMMICK_TOASTS[g])) {
        state.gimmickSeen[g] = true;
      }
    }
  }

  // --- debris belt ---
  if (gimmickActive('debris')) {
    state.debrisTimer -= 1;
    if (state.debrisTimer <= 0) {
      if (state.debrisBlocks.length < DEBRIS_CAP_BASE + state.gimmickLevel) spawnDebrisBlock();
      state.debrisTimer = DEBRIS_INTERVALS[state.gimmickLevel - 1];
    }
  }
  for (const b of state.debrisBlocks) {
    b.y += b.speed;
    b.x += Math.sin(state.time * 0.02 + b.phase) * 0.3;
    if (b.flash > 0) b.flash -= 1;
  }
  // Wreckage that drifts past the bottom is gone for good — it can
  // never linger and block anything.
  compactInPlace(state.debrisBlocks, (b) => !b.dead && b.y - b.h / 2 < canvas.height + 40);

  // --- gravity well ---
  if (gimmickActive('gravity') && state.gravityWell) {
    const well = state.gravityWell;
    const lvl = state.gimmickLevel;
    const accel = GRAVITY_BULLET_ACCEL[lvl - 1];
    for (const bullet of state.enemyBullets) {
      const dx = well.x - bullet.x;
      const dy = well.y - bullet.y;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < well.r) {
        bullet.vx += (dx / d) * accel;
        bullet.vy += (dy / d) * accel;
        const sp = Math.hypot(bullet.vx, bullet.vy);
        if (sp > GRAVITY_BULLET_SPEED_CAP) {
          bullet.vx = (bullet.vx / sp) * GRAVITY_BULLET_SPEED_CAP;
          bullet.vy = (bullet.vy / sp) * GRAVITY_BULLET_SPEED_CAP;
        }
      }
    }
    // The ship is dragged too, weakest at the rim, strongest at the
    // centre — and always weaker than the ship's own thrust.
    const pdx = well.x - state.player.x;
    const pdy = well.y - state.player.y;
    const pd = Math.hypot(pdx, pdy);
    if (pd > 1 && pd < well.r) {
      const pull = GRAVITY_PLAYER_PULL[lvl - 1] * (1 - pd / well.r);
      state.player.x += (pdx / pd) * pull;
      state.player.y += (pdy / pd) * pull;
      state.player.x = clamp(state.player.x, state.player.width / 2, canvas.width - state.player.width / 2);
      state.player.y = clamp(state.player.y, 80, canvas.height - state.player.height / 2);
    }
  }
}

// ---------- Round 10: dark sector rendering ----------
// Mira's searchlight radius around the ship: the base shrinks a
// little as intensity rises, and purification buys it back — at
// 100% the sector is nearly twice as visible as at 0%.
function darkLightRadius() {
  const base = DARK_LIGHT_BASE[state.gimmickLevel - 1] || DARK_LIGHT_BASE[0];
  return base + state.purification * DARK_LIGHT_PER_PURIFY;
}

let darkCanvas = null;
let lastDarkRender = null;

// Draws the darkness mask over the finished play layer and then
// re-draws both bullet streams glowing on top of it. Returns a small
// report (also kept in lastDarkRender) so tests can verify the
// fairness contract: lights punched, bullets re-drawn, none hidden.
function drawDarkSector() {
  lastDarkRender = null;
  if (!gimmickActive('dark')) return null;
  const radius = darkLightRadius();
  if (!darkCanvas) darkCanvas = document.createElement('canvas');
  if (darkCanvas.width !== canvas.width || darkCanvas.height !== canvas.height) {
    darkCanvas.width = canvas.width;
    darkCanvas.height = canvas.height;
  }
  const dctx = darkCanvas.getContext('2d');
  dctx.save();
  dctx.globalCompositeOperation = 'source-over';
  dctx.clearRect(0, 0, darkCanvas.width, darkCanvas.height);
  dctx.fillStyle = `rgba(3,4,14,${DARK_ALPHAS[state.gimmickLevel - 1]})`;
  dctx.fillRect(0, 0, darkCanvas.width, darkCanvas.height);
  dctx.globalCompositeOperation = 'destination-out';
  const holes = [];
  const punch = (x, y, r, strength = 1) => {
    const grad = dctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(0,0,0,${strength})`);
    grad.addColorStop(0.7, `rgba(0,0,0,${strength * 0.85})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = grad;
    dctx.beginPath(); dctx.arc(x, y, r, 0, Math.PI * 2); dctx.fill();
    holes.push({ x, y, r });
  };
  // The ship's searchlight, its muzzle flash, and every explosion
  // bloom light the sector for a moment.
  punch(state.player.x, state.player.y, radius);
  if (state.muzzle > 0) punch(state.player.x, state.player.y - state.player.height / 2 - 4, 48, 0.9);
  for (const effect of state.effects) {
    if (effect.type === 'flash') punch(effect.x, effect.y, Math.max(34, effect.radius * 2.6), 0.9);
  }
  // Wreckage carries blinking emergency beacons: hazards stay
  // faintly readable even outside the light.
  for (const b of state.debrisBlocks) {
    if (Math.floor(state.time / 30 + b.phase * 4) % 2 === 0) punch(b.x, b.y, 30, 0.5);
  }
  dctx.restore();
  ctx.drawImage(darkCanvas, 0, 0);
  // Fairness pass: tracers and enemy orbs are luminous — they are
  // drawn again over the mask so a bullet is NEVER hidden by dark.
  drawPlayerBullets();
  drawEnemyBullets();
  lastDarkRender = {
    lightRadius: radius,
    holes: holes.length,
    enemyBullets: state.enemyBullets.length,
    playerBullets: state.bullets.length,
  };
  return lastDarkRender;
}

// The gravity well's visual: slow counter-rotating swirl rings and a
// faint boundary, so the player can read the radius they are being
// pulled across. Drawn over the (pixelated) background, under the
// entities, and only while the gimmick is live.
function drawGravityWell() {
  if (!gimmickActive('gravity') || !state.gravityWell) return;
  const well = state.gravityWell;
  ctx.save();
  const cg = ctx.createRadialGradient(well.x, well.y, 0, well.x, well.y, well.r * 0.4);
  cg.addColorStop(0, 'rgba(150,110,255,0.30)');
  cg.addColorStop(1, 'rgba(150,110,255,0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(well.x, well.y, well.r * 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(170,140,255,${0.10 + 0.04 * Math.sin(state.time * 0.05)})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(well.x, well.y, well.r, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const rr = well.r * (0.38 + i * 0.22);
    const a0 = state.time * (i % 2 === 0 ? 0.021 : -0.016) + i * 2.1;
    ctx.strokeStyle = `rgba(190,160,255,${0.34 - i * 0.08})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(well.x, well.y, rr, a0, a0 + Math.PI * 1.25); ctx.stroke();
  }
  ctx.fillStyle = '#e6dcff';
  ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(well.x, well.y, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Wreckage rendering: chunky dark hull fragments with a lit rim —
// visibly heavier than the background silhouettes, because these
// ones are solid. A hit flash and a thin HP bar when damaged.
// Round 14: the shield mite's frontal plate — a translucent hex
// shield across the sprite's lower face (the side every player
// bullet arrives from). Its alpha tracks the remaining shield HP
// and crack lines appear once it is half gone.
function drawShieldPlate(enemy) {
  const frac = Math.max(0, enemy.shieldHp / (enemy.shieldMax || 6));
  const w = 46, h = 15;
  const cx = enemy.x;
  const cy = enemy.y + enemyDispH(enemy) / 2 - 7;
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.45 * frac;
  ctx.fillStyle = '#1d5f74';
  ctx.strokeStyle = '#6ee7ff';
  ctx.lineWidth = 1.6;
  ctx.shadowColor = '#6ee7ff';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy - h / 2 + 3);
  ctx.lineTo(cx - w / 2 + 6, cy - h / 2);
  ctx.lineTo(cx + w / 2 - 6, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy - h / 2 + 3);
  ctx.lineTo(cx + w / 2 - 6, cy + h / 2);
  ctx.lineTo(cx - w / 2 + 6, cy + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (frac <= 0.5) {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(230, 250, 255, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - h / 2 + 1);
    ctx.lineTo(cx - 4, cy + 1);
    ctx.lineTo(cx - 10, cy + h / 2 - 1);
    ctx.moveTo(cx + 14, cy - h / 2 + 2);
    ctx.lineTo(cx + 6, cy + 2);
    ctx.lineTo(cx + 12, cy + h / 2 - 1);
    ctx.stroke();
  }
  ctx.restore();
}

// Round 14: laid mines — spiked orbs with a blinking heart light.
// Round 19: in perf mode the heart light stops blinking and just
// stays lit red — same warning, no flashing.
function drawMines() {
  for (const mine of state.mines) {
    spriteCenterDraw(sprites.mine, mine.x, mine.y, 3);
    const blinkOn = !qualityPreset().glowAnim || Math.floor(state.time / 14 + mine.phase) % 2 === 0;
    ctx.save();
    ctx.shadowColor = blinkOn ? '#ff2e4d' : '#6ee7ff';
    ctx.shadowBlur = 8;
    ctx.fillStyle = blinkOn ? '#ff2e4d' : '#ffd7e6';
    ctx.beginPath(); ctx.arc(mine.x, mine.y, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawDebrisBlocks() {
  for (const b of state.debrisBlocks) {
    ctx.save();
    ctx.beginPath();
    for (let k = 0; k < b.pts.length; k += 1) {
      const a = (k / b.pts.length) * Math.PI * 2;
      const rr = b.pts[k];
      const px = b.x + Math.cos(a) * (b.w / 2) * rr;
      const py = b.y + Math.sin(a) * (b.h / 2) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = b.flash > 0 ? '#dfe8fa' : 'rgba(43,54,78,0.96)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,210,245,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (b.flash <= 0) {
      ctx.strokeStyle = 'rgba(140,165,205,0.35)';
      ctx.beginPath();
      ctx.moveTo(b.x - b.w * 0.28, b.y - b.h * 0.1);
      ctx.lineTo(b.x + b.w * 0.1, b.y + b.h * 0.22);
      ctx.moveTo(b.x - b.w * 0.05, b.y - b.h * 0.3);
      ctx.lineTo(b.x + b.w * 0.3, b.y + b.h * 0.05);
      ctx.stroke();
    }
    ctx.restore();
    if (b.hp < b.maxHp) {
      const barY = b.y + b.h / 2 + 5;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(b.x - 15, barY - 1, 30, 5);
      ctx.fillStyle = '#3a2c10'; ctx.fillRect(b.x - 14, barY, 28, 3);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(b.x - 14, barY, (28 * b.hp) / b.maxHp, 3);
    }
  }
}

// ---------- Round 8: hit-stop & slow-mo ----------
// Both effects tick in 60Hz-frame units in frame() (Phase 4: the
// unit is derived from elapsed real time, so the durations are
// refresh-rate independent); the actual update rate is what
// changes. Input listeners keep writing state.keys / touch
// state during a freeze, so control resumes seamlessly.
function triggerHitStop(frames) {
  state.hitStop = Math.max(state.hitStop, frames);
}

function triggerSlowMo(scale, frames) {
  if (frames >= state.slowTimer) {
    state.slowScale = scale;
    state.slowTimer = frames;
  }
}

function onEnemyKilled(enemy) {
  if (enemy.type === 'gold') addPopup(enemy.x, enemy.y - 30, 'RARE!', '#ffd700');
  // Round 8: every kill restores a slice of the sector. (Fix v8b:
  // regular-wave kills no longer punch the clock — the freeze /
  // slow-mo during dodging was getting the player hit. Hit-stop is
  // now reserved for boss defeats only.)
  addPurification(PURIFY_BY_TYPE[enemy.type] ?? PURIFY_DEFAULT);
  const gained = Math.floor(enemy.score * state.combo);
  state.score += gained;
  addPopup(enemy.x, enemy.y - 10, `+${gained}`, state.combo >= 5 ? '#ffe96d' : '#aef3ff');
  if (state.combo >= 3) addPopup(enemy.x, enemy.y + 12, `${state.combo} COMBO`, '#ff9f80');
  state.combo = Math.min(9, state.combo + 1);
  state.comboTimer = 200;
  if (enemy.type === 'splitter') queueSplitterMinis(enemy);
  spawnExplosion(enemy.x, enemy.y, enemy.type === 'tank');
  // Gold enemies always drop the golden core (OVERDRIVE); normal
  // enemies keep the usual random-drop chance.
  if (enemy.type === 'gold') state.powerups.push({ x: enemy.x, y: enemy.y, vy: 1.7, kind: 'core' });
  else dropPowerup(enemy.x, enemy.y);
  playSfx('explosion');
  // Round 12: lifetime stats + daily missions count every kill.
  // Runs last so the combo increment above is already reflected in
  // the max-combo stat.
  noteKill(enemy);
}

function playerHit() {
  // Round 13: debug invincibility swallows the hit entirely — no
  // damage flag, no chain break, no life loss, no death.
  if (debugActive('invincible')) return;
  if (state.player.invincible > 0) return;
  state.overdrive = 0;
  // Round 8: a hit breaks the graze chain. (Fix v8b: the player-hit
  // slow-mo is gone — stretching time right after a hit disrupted
  // the recovery dodge. Time effects are boss-defeat only now.)
  state.grazeChain = 0;
  state.hitsTaken += 1;
  // Round 12: this stage can no longer count as a no-damage clear.
  state.stageDamageTaken = true;
  // Round 9 Mira support: if this hit would take the last life and
  // Mira's charge is full, she throws her own shield over the ship
  // instead. The hit still lands — bullets clear, the ship resets,
  // shield-invincibility runs (longer than a normal hit's) — but the
  // life is kept and the charge is spent. Only a truly lethal hit
  // (lives 1 -> 0) triggers it; ordinary hits cost a life as always.
  let miraSaved = false;
  if (!state.settings.invincibleMode) {
    if (state.lives <= 1 && state.miraCharge >= MIRA_CHARGE_MAX) {
      state.miraCharge = 0;
      miraSaved = true;
    } else {
      state.lives -= 1;
      // Round 13: a life actually left the stock — this stage can
      // no longer count as a no-death clear. (A Mira save keeps the
      // life, so it does not set this flag.)
      state.stageLifeLost = true;
    }
  }
  state.player.invincible = miraSaved ? MIRA_SAVE_INVINCIBLE + 30 * upgradeLv('shield') : 120;
  state.player.x = canvas.width / 2;
  state.player.y = canvas.height - 90;
  state.enemyBullets = [];
  state.shake = Math.max(state.shake, 10);
  spawnExplosion(state.player.x, state.player.y, false);
  playSfx('hit');
  if (miraSaved) {
    addPopup(state.player.x, state.player.y - 56, 'MIRA SAVE!', '#6ee7ff');
    showCommsToast(MIRA_SAVE_LINE, 'mira');
    playSfx('powerup');
    // Round 12: the save itself is a lifetime stat (and an
    // achievement the first time it happens).
    profile.stats.miraSaves += 1;
    checkAchievements();
    saveProfile();
  }
  if (!state.settings.invincibleMode && state.lives <= 0) {
    state.running = false; stopBgm(); saveProgress();
    if (!state.gameOverSceneShown) {
      state.gameOverSceneShown = true;
      // Round 23: a rush death ends the gauntlet — when the
      // game-over scene closes (or is skipped), the partial
      // results go up instead of a campaign restart offer. The
      // saveProgress above is a no-op in rush by design.
      playScene(SCENES.gameover, state.bossRush ? () => rushFinish(false) : null);
    } else if (state.bossRush) {
      rushFinish(false);
    }
  }
}

function applyPowerup(kind) {
  if (kind === 'life') state.lives = Math.min(5, state.lives + 1);
  else if (kind === 'bomb') state.bombs = Math.min(bombCap(), state.bombs + 1);
  // Round 9: the shield upgrade stretches the barrier's duration.
  else if (kind === 'shield') state.player.invincible = Math.max(state.player.invincible, 180 + 90 * upgradeLv('shield'));
  else if (kind === 'core') {
    // Golden core: OVERDRIVE for 12s. Re-pickup refreshes the timer.
    // All boosts are computed from state.overdrive each frame, so
    // expiry / death / leaving the run reverts cleanly by itself.
    state.overdrive = OVERDRIVE_FRAMES;
    addPopup(state.player.x, state.player.y - 46, 'OVERDRIVE!', '#ffd700');
    // Round 13: core pickups are a lifetime stat now.
    profile.stats.corePickups += 1;
    checkAchievements();
  } else {
    state.player.weapon = 'TRIPLE';
    state.player.weaponTimer = 600;
  }
  playSfx('powerup');
}

function handleInputMovement() {
  let x = 0;
  let y = 0;

  if (!isMobileControl()) {
    const left = state.keys.has('ArrowLeft') || state.keys.has('KeyA');
    const right = state.keys.has('ArrowRight') || state.keys.has('KeyD');
    const up = state.keys.has('ArrowUp') || state.keys.has('KeyW');
    const down = state.keys.has('ArrowDown') || state.keys.has('KeyS');
    x = (right ? 1 : 0) - (left ? 1 : 0);
    y = (down ? 1 : 0) - (up ? 1 : 0);
  } else {
    x = state.touch.dx;
    y = state.touch.dy;
  }

  // OVERDRIVE also boosts thrust by 25%.
  const spd = state.player.speed * (state.overdrive > 0 ? 1.25 : 1);
  state.player.x += x * spd;
  state.player.y += y * spd;
}

// ---------- Boss forms (round 6) ----------
// Bosses rotate by stage: ガーディアン (armed guardian) →
// ツインクルーザー (twin-pod cruiser) → NOISEアバター (glitch face),
// and every 4th stage the cycle is replaced by the secret boss
// マザーコア, a screen-filling fortress with destructible parts.
const BOSS_FORMS = {
  // Round 14: the guardian wears the machine god's face — its
  // body box is the lab sheet's centre crop (52x60 at SPR2_SCALE),
  // not the old char map, so bossBodyBox takes boxW/boxH here.
  guardian: { name: 'ガーディアン', sprite: 'boss', scale: 3, hpMul: 1, homeY: 130, boxW: 78, boxH: 90 },
  cruiser: { name: 'ツインクルーザー', sprite: 'bossCruiser', scale: 3, hpMul: 1.15, homeY: 120, podDx: 40, podDy: 10 },
  avatar: { name: 'NOISEアバター', sprite: 'bossAvatar', scale: 3, hpMul: 0.9, homeY: 120 },
  mother: { name: 'マザーコア', sprite: 'motherHull', scale: 7, hpMul: 1, homeY: 86 },
  // Round 20/21: METEOROS — a fortress that fills half the
  // screen (its 2x sprite grid is drawn at scale 1, so boxW /
  // boxH are the literal footprint). Round 21 trident art:
  // 420x300. The side launcher pods are parts — podDx/podDy
  // put the part centre on each pod's six-muzzle FACE (draft
  // (25,98) / (184,98) -> offsets (±159,+46)); the pod box
  // (88x168) covers the cylindrical unit from its domed crown
  // to the nozzle. The pods sit INSIDE the body box, so the
  // fix-v13b routing extension is what lets bullets reach
  // them, exactly like the mother's cannons. homeY 185 puts
  // the cannon muzzle (offset +128) at y=313 and the keel at
  // y=335, above mid-screen.
  meteoros: { name: '隕石要塞メテオロス', sprite: 'meteoros', scale: 1, hpMul: 1, homeY: 185, boxW: 420, boxH: 300, podDx: 159, podDy: 46, podBoxW: 88, podBoxH: 168 },
  // Round 11 final boss: NOISE本体. ~1.4x a normal boss of its
  // stage — the fight's length comes from its three phases, not
  // from a giant HP pool.
  noiseCore: { name: 'NOISE本体', sprite: 'noiseCore', scale: 4, hpMul: 1.4, homeY: 120 },
};

function bossFormForStage(stage) {
  // Round 11: stage 12 is the finale (it would otherwise be a
  // mother-core stage — the core itself outranks its fortress).
  if (stage === CAMPAIGN_FINAL_STAGE) return 'noiseCore';
  if (stage % 4 === 0) return 'mother';
  // Round 20: every 5th stage (5, 10, 15, 25, ...) METEOROS takes
  // the slot. The 4-cycle outranks the 5-cycle where they collide
  // (stage 20 stays mother), exactly as stage 12 stays NOISE.
  if (stage % 5 === 0) return 'meteoros';
  const idx = (stage - Math.floor(stage / 4) - 1) % 3;
  return ['guardian', 'cruiser', 'avatar'][idx];
}

function bossBodyBox(boss) {
  const def = BOSS_FORMS[boss.form] || BOSS_FORMS.guardian;
  if (def.boxW) return { x: boss.x, y: boss.y, w: def.boxW, h: def.boxH };
  const spr = sprites[def.sprite];
  return { x: boss.x, y: boss.y, w: spr[0].length * def.scale, h: spr.length * def.scale };
}

function bossPatternInterval(boss) {
  if (boss.form === 'cruiser') return 12;
  if (boss.form === 'avatar') return Math.max(14, 24 - state.stage);
  if (boss.form === 'mother') return boss.centerOpen ? 80 : 130;
  // Round 11: the final boss fires on the avatar's cadence until
  // the compression phase, where everything tightens.
  if (boss.form === 'noiseCore') return boss.phase >= 3 ? 12 : 15;
  return Math.max(12, 26 - state.stage);
}

// ---------- Mother core (secret boss) ----------
// Four parts (2 cannons, 2 sub-cores) shield the center core: while
// any part lives, the center takes NO damage (bullets spark off the
// shield). Bomb choice (documented): while the center is locked, a
// bomb damages every remaining part by ~15% of its max HP (min 2)
// instead of touching the center; once open, the center takes the
// usual ~10%-of-max bomb damage like any other boss.
function motherPartPos(boss, part) {
  return { x: boss.x + part.dx, y: boss.y + part.dy };
}

function motherPartBox(boss, part) {
  const spr = part.kind === 'cannon' ? sprites.motherCannon : sprites.motherCorePart;
  const p = motherPartPos(boss, part);
  return { x: p.x, y: p.y, w: spr[0].length * 3, h: spr.length * 3 };
}

function destroyMotherPart(boss, part) {
  part.alive = false;
  part.hp = 0;
  const p = motherPartPos(boss, part);
  spawnExplosion(p.x, p.y, true);
  state.score += 3000;
  addPopup(p.x, p.y - 20, 'PART DESTROYED', '#ffd700');
  state.shake = Math.max(state.shake, 6);
  playSfx('explosion');
  if (boss.parts.every((pt) => !pt.alive) && !boss.centerOpen) {
    boss.centerOpen = true;
    state.shake = Math.max(state.shake, 12);
    state.popups.push({ x: boss.x, y: boss.y + 96, text: 'CORE EXPOSED!', color: '#ff5b74', life: 60, maxLife: 60, big: true });
    playSfx('bossExplosion');
  }
}

// Fix v13b: bullet routing boxes for boss parts and the mother
// core's center. Collision is tested per frame at the bullet's
// current position and the bullet dies on the FIRST box it overlaps.
// Parts mounted on a hull — the mother core's cannons (drawn at
// dy +18..+42) and its center — sit deep INSIDE the 322x112 hull
// box (dy -56..+56), so the hull's absorb branch ate every bullet
// at the hull's bottom edge before it could travel in to the part:
// the cannons could never be shot at all, and even the EXPOSED
// center was unreachable — the mother core was unkillable by normal
// fire (bombs, which ignore geometry, still worked). The two
// sub-cores escaped only because their boxes happen to end exactly
// at the hull's bottom edge. So for bullet routing, each part's box
// is extended downward (the side every player bullet comes from)
// to the hull's bottom edge + 2px and widened by 2px a side: a
// bullet travelling up a part's column registers on the part first,
// which is also what the player sees (the part flashes, its bar
// drops). The plain boxes (bossPartBox) still drive the drawn part
// HP bars, so visuals are unchanged. For the guardian's arms and
// the cruiser's pods — whose boxes already protrude past the body
// box — the extension is a no-op.
function bossPartBulletBox(boss, part) {
  const box = bossPartBox(boss, part);
  const body = bossBodyBox(boss);
  const top = box.y - box.h / 2;
  const bottom = Math.max(box.y + box.h / 2, body.y + body.h / 2 + 2);
  return { x: box.x, y: (top + bottom) / 2, w: box.w + 4, h: bottom - top };
}

function motherCenterBulletBox(boss) {
  const body = bossBodyBox(boss);
  const top = boss.y + 4 - 26;
  const bottom = Math.max(boss.y + 4 + 26, body.y + body.h / 2 + 2);
  return { x: boss.x, y: (top + bottom) / 2, w: 56, h: bottom - top };
}

// Fix v13b: feedback for a bullet dying on a LOCKED boss (parts
// still up). This used to be three faint sparks and nothing else —
// a player aiming at the locked center saw their shots vanish with
// the HP bar perfectly still, and reasonably concluded the bullets
// were not registering at all. Now the hit point gets an expanding
// shield ripple, a bright spark burst, a metallic ping, and a
// throttled LOCKED popup; the first shielded hit of a mother-core
// fight also draws Mira's one-time explanation, through the shared
// support-toast gate so it never talks over another callout (if the
// gate is busy the toast simply retries on the next shielded hit).
function bossShieldedHit(boss, bullet) {
  state.effects.push({ x: bullet.x, y: bullet.y, life: 14, maxLife: 14, color: '#6ee7ff', radius: 5, type: 'ring' });
  spawnParticles(bullet.x, bullet.y, { count: 5, colors: ['#6ee7ff', '#ffffff'], speed: 2.4, size: 1.6, gravity: 0 });
  playSfx('shield');
  if (state.time - (boss.lockPopupAt ?? -999) >= 55) {
    boss.lockPopupAt = state.time;
    addPopup(bullet.x, bullet.y - 16, 'LOCKED', '#6ee7ff');
  }
  if (boss.form === 'mother' && !boss.lockToastDone) {
    if (miraSupportToast('中心はロックされてる！ 先に部位を壊して！')) boss.lockToastDone = true;
  }
}

function hitMotherWithBullet(boss, bullet, bulletBox) {
  for (const part of boss.parts) {
    if (!part.alive) continue;
    if (!collide(bulletBox, bossPartBulletBox(boss, part))) continue;
    bullet.y = -100;
    part.hp -= bullet.power;
    part.flash = 4;
    const p = motherPartPos(boss, part);
    spawnParticles(bullet.x, p.y, { count: 3, colors: ['#ffffff', '#ffe96d'], speed: 1.8, size: 1.4, gravity: 0.02 });
    if (part.hp <= 0) destroyMotherPart(boss, part);
    return;
  }
  // Center core: shielded while parts remain — bullets spark off.
  if (collide(bulletBox, motherCenterBulletBox(boss))) {
    bullet.y = -100;
    if (!boss.centerOpen) {
      bossShieldedHit(boss, bullet);
    } else {
      boss.hp -= bullet.power;
      boss.flash = 4;
      spawnParticles(bullet.x, boss.y + 20, { count: 4, colors: ['#ff6ea9', '#ffffff', '#ffe96d'], speed: 2.2, size: 1.6, gravity: 0.03 });
      playSfx('bossHit');
    }
    return;
  }
  // The rest of the hull absorbs shots harmlessly — but while parts
  // remain the hull is locked armour too, so the hit must read as a
  // shielded hit, not as a shot that did nothing.
  if (collide(bulletBox, bossBodyBox(boss))) {
    bullet.y = -100;
    if (bossPartsAlive(boss)) {
      bossShieldedHit(boss, bullet);
    } else {
      spawnParticles(bullet.x, bullet.y, { count: 2, colors: ['#cfd8ff', '#ffffff'], speed: 1.4, size: 1.2, gravity: 0.02 });
    }
  }
}

// ---------- Boss parts (guardian arms / cruiser pods) ----------
// Round 13 follow-up: the guardian's arms and the cruiser's pods
// share the mother core's part rules — each part holds its own HP
// pool, and while ANY part lives the body takes no damage at all
// (bullets spark off the hull; bombs chew the parts instead). Only
// once every part is destroyed does the body's own HP pool become
// the fight. Part positions are derived per kind: arms track the
// claw hands, pods sit at the cruiser's pod anchors, mother parts
// ride their authored hull offsets.
function bossPartsAlive(boss) {
  return !!(boss.parts && boss.parts.some((p) => p.alive));
}

function bossTotalMaxHp(boss) {
  return boss.totalMaxHp || boss.maxHp;
}

// Whole-boss current HP: body pool + every live part's pool. For
// part-less bosses this is just boss.hp.
function bossTotalHp(boss) {
  let total = Math.max(0, boss.hp);
  if (boss.parts) {
    for (const part of boss.parts) {
      if (part.alive) total += Math.max(0, part.hp);
    }
  }
  return total;
}

function bossArmHandPos(boss, side) {
  const part = (boss.parts || []).find((p) => p.kind === 'arm' && p.side === side);
  const destroyed = !!(part && !part.alive);
  const o = mgArmOrigin(boss, side, destroyed);
  const hand = MG_ARM.hand[side];
  return { x: o.x + hand.x * MG_ARM.scale, y: o.y + hand.y * MG_ARM.scale };
}

function bossPartPos(boss, part) {
  if (part.kind === 'arm') return bossArmHandPos(boss, part.side);
  if (part.kind === 'pod') {
    const def = BOSS_FORMS[boss.form] || {};
    return { x: boss.x + part.side * (def.podDx || 40), y: boss.y + (def.podDy || 10) };
  }
  return motherPartPos(boss, part);
}

function bossArmBox(boss, side) {
  const part = (boss.parts || []).find((p) => p.kind === 'arm' && p.side === side);
  const destroyed = !!(part && !part.alive);
  const o = mgArmOrigin(boss, side, destroyed);
  const entry = side < 0 ? SPR2.mgArmL : SPR2.mgArmR;
  const w = entry.w * MG_ARM.scale;
  const h = entry.h * MG_ARM.scale;
  return { x: o.x + w / 2, y: o.y + h / 2, w, h };
}

function bossPartBox(boss, part) {
  if (part.kind === 'arm') return bossArmBox(boss, part.side);
  if (part.kind === 'pod') {
    const p = bossPartPos(boss, part);
    // Round 20: METEOROS's pods are fortress-sized, not 30px —
    // forms may declare their pod box on the form def.
    const def = BOSS_FORMS[boss.form] || {};
    return { x: p.x, y: p.y, w: def.podBoxW || 30, h: def.podBoxH || 30 };
  }
  return motherPartBox(boss, part);
}

function destroyBossPart(boss, part) {
  part.alive = false;
  part.hp = 0;
  const p = bossPartPos(boss, part);
  spawnExplosion(p.x, p.y, false);
  state.score += 3000;
  addPopup(p.x, p.y - 24, 'PART DESTROYED', '#ffd700');
  state.shake = Math.max(state.shake, 6);
  playSfx('explosion');
  if (!bossPartsAlive(boss)) {
    state.popups.push({ x: boss.x, y: boss.y + 64, text: 'CORE EXPOSED!', color: '#ff5b74', life: 60, maxLife: 60, big: true });
    state.shake = Math.max(state.shake, 10);
    playSfx('bossExplosion');
  }
}

// Bullet routing for the part bosses (guardian / cruiser): parts
// first (via the fix-v13b routing boxes), then the body — which is
// shielded while any part lives, with the same unmistakable
// shielded-hit feedback as the mother core.
function hitPartBossWithBullet(boss, bullet, bulletBox) {
  for (const part of boss.parts || []) {
    if (!part.alive) continue;
    if (!collide(bulletBox, bossPartBulletBox(boss, part))) continue;
    bullet.y = -100;
    part.hp -= bullet.power;
    part.flash = 4;
    const p = bossPartPos(boss, part);
    spawnParticles(bullet.x, p.y, { count: 3, colors: ['#ffffff', '#ffe96d'], speed: 1.8, size: 1.4, gravity: 0.02 });
    if (part.hp <= 0) destroyBossPart(boss, part);
    return;
  }
  if (collide(bulletBox, bossBodyBox(boss))) {
    bullet.y = -100;
    if (bossPartsAlive(boss)) {
      bossShieldedHit(boss, bullet);
    } else {
      boss.hp -= bullet.power;
      boss.flash = 4;
      spawnParticles(bullet.x, boss.y + 30, { count: 4, colors: ['#ff6ea9', '#ffffff', '#ffe96d'], speed: 2.2, size: 1.6, gravity: 0.03 });
      playSfx('bossHit');
    }
  }
}

function updateMotherBoss(boss) {
  boss.driftPhase = (boss.driftPhase || 0) + 0.006;
  boss.x = canvas.width / 2 + Math.sin(boss.driftPhase) * 36;
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  for (const part of boss.parts) {
    if (part.flash > 0) part.flash -= 1;
    if (!part.alive) continue;
    part.fireCooldown -= 1;
    if (part.fireCooldown > 0) continue;
    const p = motherPartPos(boss, part);
    if (part.kind === 'cannon') {
      const a = Math.atan2(state.player.y - p.y, state.player.x - p.x);
      state.enemyBullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * 3.0 * speedMul, vy: Math.sin(a) * 3.0 * speedMul });
      part.fireCooldown = Math.max(62, 108 - state.stage * 3) + Math.random() * 30;
    } else {
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI * 2 * i) / 8 + (part.phase || 0);
        state.enemyBullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * 2.1 * speedMul, vy: Math.sin(a) * 2.1 * speedMul });
      }
      part.phase = (part.phase || 0) + 0.4;
      part.fireCooldown = 165 + Math.random() * 45;
    }
    playSfx('enemyShot');
  }
  tickBossDesperation(boss);
  boss.fireCooldown -= 1;
  if (boss.fireCooldown <= 0) {
    spawnBossPattern();
    boss.fireCooldown = bossPatternInterval(boss);
  }
}

// ---------- Boss arms (machine god, round 14) ----------
// The guardian's arms are the machine-god sheet's outer columns,
// cropped into their own pre-rendered canvases (SPR2.mgArmL /
// mgArmR). Since the round-13 follow-up the arms are also real
// parts: they can be shot and destroyed, and each hand fires only
// while its arm lives. Contact collisions stay body-only, so an
// arm can never hurt the player by touch.
// The lab arm is a single tall pillar pose, so the three attack
// poses are anchor offsets of the whole pillar: down = hanging,
// raised = lifted, fire = thrust down and inward toward the
// player. A destroyed arm uses the darkened canvas and droops.
const MG_ARM = {
  scale: SPR2_SCALE,
  // Arm canvas (20x60) top-left corner relative to the boss centre.
  anchorX: { '-1': -69, 1: 39 },
  anchorY: -45,
  // Claw position inside the arm canvas (sprite pixels) — the
  // magenta GG claws of the sheet; bullets leave from here.
  hand: { '-1': { x: 2, y: 37 }, 1: { x: 18, y: 40 } },
  poses: {
    down: { dx: 0, dy: 5 },
    raised: { dx: 0, dy: -13 },
    fire: { dx: -6, dy: 11 },
  },
  destroyedDy: 15,
};

function mgArmOrigin(boss, side, destroyed) {
  const pose = destroyed
    ? { dx: 0, dy: MG_ARM.destroyedDy }
    : (MG_ARM.poses[boss.armPose || 'down'] || MG_ARM.poses.down);
  return {
    x: boss.x + MG_ARM.anchorX[side] + pose.dx * side,
    y: boss.y + MG_ARM.anchorY + pose.dy + bossArmBob(),
  };
}

function bossArmBob() {
  return Math.sin(state.time * 0.07) * 2.5;
}

// Pose follows the attack cycle: hands thrust forward (fire) just
// before a fan/aimed volley, both arms raised around a radial burst,
// hanging (with a gentle sway) otherwise and during entry.
function bossArmPose(boss) {
  if (!boss || boss.entering > 0) return 'down';
  if (boss.attackPhase === 2) return boss.fireCooldown <= 12 ? 'raised' : 'down';
  return boss.fireCooldown <= 16 ? 'fire' : 'down';
}

function bossHandPositions() {
  const boss = state.boss;
  if (!boss) return [];
  return [bossArmHandPos(boss, -1), bossArmHandPos(boss, 1)];
}

function drawBossArms() {
  const boss = state.boss;
  for (const side of [-1, 1]) {
    // Round 13 follow-up + 14: a destroyed arm hangs dead — the
    // darkened canvas, dropped lower. (Its sparks are spawned from
    // the boss update tick, not from drawing.)
    const part = (boss.parts || []).find((p) => p.kind === 'arm' && p.side === side);
    const destroyed = !!(part && !part.alive);
    const entry = side < 0 ? SPR2.mgArmL : SPR2.mgArmR;
    const o = mgArmOrigin(boss, side, destroyed);
    const w = entry.w * MG_ARM.scale;
    const h = entry.h * MG_ARM.scale;
    if (destroyed) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(entry.dark, o.x, o.y, w, h);
      ctx.restore();
    } else {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(entry.cv, o.x, o.y, w, h);
      ctx.restore();
    }
    if (part && part.flash > 0) spr2Flash(entry, o.x + w / 2, o.y + h / 2, MG_ARM.scale);
  }
}

function spawnBossPattern() {
  if (!state.boss) return;
  const boss = state.boss;
  if (boss.form === 'cruiser') { spawnCruiserPattern(boss); return; }
  if (boss.form === 'avatar') { spawnAvatarPattern(boss); return; }
  if (boss.form === 'mother') { spawnMotherPattern(boss); return; }
  if (boss.form === 'noiseCore') { spawnNoiseCorePattern(boss); return; }
  // Guardian (form 1): fan / aimed / radial with claw shots.
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  // Round 13 follow-up: a hand fires only while its arm lives.
  // bossHandPositions()[0] is the left hand (side -1), [1] the
  // right — the same order the parts were created in.
  const hands = bossHandPositions().filter((_, i) => {
    const part = (boss.parts || [])[i];
    return !part || part.alive;
  });

  if (boss.attackPhase === 0) {
    // Fan spread from the body; the centre and widest shots are
    // replaced by claw shots from the hands (total count stays fair).
    for (let i = -5; i <= 5; i += 1) {
      if (i === 0 || Math.abs(i) === 5) continue;
      state.enemyBullets.push({ x: boss.x, y: boss.y + 54, vx: i * 0.6 * speedMul, vy: (2.5 + Math.abs(i) * 0.18) * speedMul });
    }
    for (const hand of hands) {
      state.enemyBullets.push({ x: hand.x, y: hand.y, vx: (hand.x < boss.x ? -0.8 : 0.8) * speedMul, vy: 3.1 * speedMul });
    }
  } else if (boss.attackPhase === 1) {
    // Aimed spread: 3 from the body + 1 aimed shot from each claw.
    const angle = Math.atan2(state.player.y - boss.y, state.player.x - boss.x);
    for (let i = -1; i <= 1; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: boss.y + 54, vx: Math.cos(angle + i * 0.15) * 3.2 * speedMul, vy: Math.sin(angle + i * 0.15) * 3.2 * speedMul });
    }
    for (const hand of hands) {
      const ha = Math.atan2(state.player.y - hand.y, state.player.x - hand.x);
      state.enemyBullets.push({ x: hand.x, y: hand.y, vx: Math.cos(ha) * 3.2 * speedMul, vy: Math.sin(ha) * 3.2 * speedMul });
    }
  } else {
    boss.burstCounter += 0.5;
    for (let i = 0; i < 10; i += 1) {
      const a = boss.burstCounter + (Math.PI * 2 * i) / 10;
      state.enemyBullets.push({ x: boss.x, y: boss.y + 40, vx: Math.cos(a) * 2.6 * speedMul, vy: (Math.sin(a) * 2.6 + 0.8) * speedMul });
    }
  }

  boss.attackPhase = (boss.attackPhase + 1) % 3;
  playSfx('enemyShot');
}

function bossPodPositions(boss) {
  const def = BOSS_FORMS[boss.form] || {};
  const dx = def.podDx || 40;
  const dy = def.podDy || 8;
  return [
    { x: boss.x - dx, y: boss.y + dy },
    { x: boss.x + dx, y: boss.y + dy },
  ];
}

// Twin cruiser (form 2): spiral streams alternating from the pods,
// aimed pod volleys, and periodic scout launches from the pods.
// Phase cycle is 6 long so launches stay occasional.
// Round 13 follow-up: every pod attack is gated on that pod being
// alive (bossPodPositions()[0] is the left pod, matching the parts
// order). With both pods destroyed the hull falls back to a simple
// aimed 3-way from the body, so the body phase still fights back.
function spawnCruiserPattern(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  const podEntries = bossPodPositions(boss).map((pos, i) => ({ pos, i, part: (boss.parts || [])[i] }));
  const livePods = podEntries.filter((e) => !e.part || e.part.alive);
  const phase = boss.attackPhase % 6;
  if (phase === 5) {
    if (state.enemies.length < 6) {
      for (const e of livePods) spawnEnemy('scout', e.pos.x, e.pos.y + 18);
    }
  } else if (livePods.length === 0) {
    const ang = Math.atan2(state.player.y - boss.y, state.player.x - boss.x);
    for (let i = -1; i <= 1; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: boss.y + 20, vx: Math.cos(ang + i * 0.16) * 3.1 * speedMul, vy: Math.sin(ang + i * 0.16) * 3.1 * speedMul });
    }
  } else if (phase === 2 || phase === 4) {
    for (const e of livePods) {
      const ang = Math.atan2(state.player.y - e.pos.y, state.player.x - e.pos.x);
      for (let i = -1; i <= 1; i += 1) {
        state.enemyBullets.push({ x: e.pos.x, y: e.pos.y, vx: Math.cos(ang + i * 0.16) * 3.1 * speedMul, vy: Math.sin(ang + i * 0.16) * 3.1 * speedMul });
      }
    }
  } else {
    boss.spiralAngle = (boss.spiralAngle || 0) + 0.42;
    livePods.forEach((e) => {
      for (let k = 0; k < 2; k += 1) {
        const a = boss.spiralAngle + e.i * 0.5 + k * Math.PI;
        state.enemyBullets.push({ x: e.pos.x, y: e.pos.y, vx: Math.cos(a) * 2.1 * speedMul, vy: (Math.sin(a) * 2.1 + 1.1) * speedMul });
      }
    });
  }
  boss.attackPhase = (boss.attackPhase + 1) % 6;
  playSfx('enemyShot');
}

function fireAvatarRadial(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  boss.burstCounter = (boss.burstCounter || 0) + 0.7;
  for (let i = 0; i < 12; i += 1) {
    const a = boss.burstCounter + (Math.PI * 2 * i) / 12;
    state.enemyBullets.push({ x: boss.x, y: boss.y + 26, vx: Math.cos(a) * 2.6 * speedMul, vy: (Math.sin(a) * 2.6 + 0.7) * speedMul });
  }
}

// NOISE avatar (form 3): radial bursts, a fast fan, and a fake-out
// double burst (the second radial lands ~12 frames later via
// boss.pendingBurst, ticked in the boss update).
function spawnAvatarPattern(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  if (boss.attackPhase === 0) {
    fireAvatarRadial(boss);
  } else if (boss.attackPhase === 1) {
    for (let i = -4; i <= 4; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: boss.y + 30, vx: i * 0.62 * speedMul, vy: (3.3 + Math.abs(i) * 0.1) * speedMul });
    }
  } else {
    fireAvatarRadial(boss);
    boss.pendingBurst = 12;
  }
  boss.attackPhase = (boss.attackPhase + 1) % 3;
  playSfx('enemyShot');
}

// ---------- Round 11: NOISE本体 (final boss) ----------
// Phase 1 fights like the avatar (radial / fan / fake-out burst).
// Phase 2 adds drone summons and faster glitch teleports. Phase 3
// is the compression: patterns densify while NOISE pushes the
// rendered world back down the purification tiers — it experiences
// purification as destruction, and this is it fighting back. The
// suppression is render-only (state.purifySuppress); the player's
// real purification meter is never taken away.
const NOISE_COMPRESSION_MAX = 55;
const NOISE_COMPRESSION_RATE = 0.22;

function noiseCorePhase(boss) {
  const frac = boss.hp / boss.maxHp;
  if (frac > 2 / 3) return 1;
  if (frac > 1 / 3) return 2;
  return 3;
}

function fireNoiseRadial(boss, count, speed) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  boss.burstCounter = (boss.burstCounter || 0) + 0.7;
  for (let i = 0; i < count; i += 1) {
    const a = boss.burstCounter + (Math.PI * 2 * i) / count;
    state.enemyBullets.push({ x: boss.x, y: boss.y + 26, vx: Math.cos(a) * speed * speedMul, vy: (Math.sin(a) * speed + 0.7) * speedMul });
  }
}

function fireNoiseFan(boss, half, step, speed) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  for (let i = -half; i <= half; i += 1) {
    state.enemyBullets.push({ x: boss.x, y: boss.y + 30, vx: i * step * speedMul, vy: (speed + Math.abs(i) * 0.1) * speedMul });
  }
}

function fireNoiseAimed(boss, spread) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  const ang = Math.atan2(state.player.y - boss.y, state.player.x - boss.x);
  for (let i = -1; i <= 1; i += 1) {
    state.enemyBullets.push({ x: boss.x, y: boss.y + 20, vx: Math.cos(ang + i * spread) * 3.2 * speedMul, vy: Math.sin(ang + i * spread) * 3.2 * speedMul });
  }
}

function spawnNoiseCorePattern(boss) {
  const phase = boss.phase || 1;
  if (phase >= 3) {
    // Compression: dense rotating radials alternate with a wide
    // fan plus an aimed shot — no safe rhythm to settle into.
    if (boss.attackPhase % 2 === 0) fireNoiseRadial(boss, 16, 2.7);
    else { fireNoiseFan(boss, 5, 0.6, 3.2); fireNoiseAimed(boss, 0.18); }
  } else if (boss.attackPhase % 3 === 0) {
    fireAvatarRadial(boss);
  } else if (boss.attackPhase % 3 === 1) {
    fireNoiseFan(boss, 4, 0.62, 3.3);
    if (phase === 2) fireNoiseAimed(boss, 0.16);
  } else {
    fireAvatarRadial(boss);
    boss.pendingBurst = 12;
  }
  boss.attackPhase += 1;
  playSfx('enemyShot');
}

function onNoisePhaseChange(boss, phase) {
  spawnParticles(boss.x, boss.y, { count: 22, colors: ['#cf68ff', '#ff3860', '#ffffff'], speed: 3, size: 2.4, gravity: 0 });
  state.shake = Math.max(state.shake, 10);
  playSfx('bossExplosion');
  if (phase === 2) {
    addPopup(boss.x, boss.y - 60, 'SIGNAL SURGE', '#cf68ff');
    showCommsToast('……私ノ、子ドモ、タチ……', 'noise');
  } else if (phase === 3) {
    addPopup(boss.x, boss.y - 60, 'COMPRESSION!!', '#ff3860');
    showCommsToast('……粗ク、スル。……全部、粗ク、シテ、アゲル', 'noise');
  }
}

function updateNoiseCoreBoss(boss) {
  // Phase is a pure function of the HP fraction; the transition
  // effects fire once, when the fraction crosses a threshold.
  const ph = noiseCorePhase(boss);
  if (ph !== boss.phase) {
    boss.phase = ph;
    onNoisePhaseChange(boss, ph);
  }
  boss.bobPhase = (boss.bobPhase || 0) + 0.05;
  boss.y = (boss.homeY || 120) + Math.sin(boss.bobPhase) * 6;
  // Glitch teleports, faster as the fight deepens.
  boss.blinkTimer -= 1;
  if (boss.blinkTimer <= 0) {
    spawnParticles(boss.x, boss.y, { count: 10, colors: ['#cf68ff', '#ff3860', '#ffffff'], speed: 2.4, size: 2, gravity: 0 });
    const dir = Math.random() < 0.5 ? -1 : 1;
    boss.x = clamp(boss.x + dir * (60 + Math.random() * 40), 110, canvas.width - 110);
    spawnParticles(boss.x, boss.y, { count: 10, colors: ['#cf68ff', '#ff3860', '#ffffff'], speed: 2.4, size: 2, gravity: 0 });
    const base = boss.phase >= 3 ? 80 : boss.phase === 2 ? 105 : 140;
    boss.blinkTimer = base + Math.floor(Math.random() * 40);
  }
  if (boss.pendingBurst > 0) {
    boss.pendingBurst -= 1;
    if (boss.pendingBurst === 0) fireAvatarRadial(boss);
  }
  // Phase 2: the core calls its hijacked children.
  if (boss.phase === 2) {
    boss.summonCooldown -= 1;
    if (boss.summonCooldown <= 0) {
      if (state.enemies.length < 6) {
        spawnEnemy('scout', boss.x - 70, boss.y + 44);
        spawnEnemy('zig', boss.x + 70, boss.y + 44);
      }
      boss.summonCooldown = 210;
    }
  }
  // Phase 3: compression builds while NOISE lives.
  if (boss.phase >= 3) {
    state.purifySuppress = Math.min(NOISE_COMPRESSION_MAX, state.purifySuppress + NOISE_COMPRESSION_RATE);
    if (state.time % 9 === 0) {
      spawnParticles(boss.x + (drawRandom() - 0.5) * 170, boss.y + (drawRandom() - 0.5) * 70, { count: 2, colors: ['#ff3860', '#cf68ff'], speed: 1.2, size: 2, gravity: 0 });
    }
  }
  tickBossDesperation(boss);
  boss.fireCooldown -= 1;
  if (boss.fireCooldown <= 0) {
    spawnBossPattern();
    boss.fireCooldown = bossPatternInterval(boss);
  }
}

// Mother core (secret boss): while parts remain, the body only
// occasionally fans; once the center is exposed it alternates dense
// fans and radials. Part weapons live in updateMotherBoss.
function spawnMotherPattern(boss) {
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;
  const cy = boss.y + 10;
  if (!boss.centerOpen) {
    for (let i = -3; i <= 3; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: cy, vx: i * 0.55 * speedMul, vy: (2.4 + Math.abs(i) * 0.15) * speedMul });
    }
  } else if (boss.attackPhase === 0) {
    for (let i = -5; i <= 5; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: cy, vx: i * 0.6 * speedMul, vy: (2.9 + Math.abs(i) * 0.14) * speedMul });
    }
    boss.attackPhase = 1;
  } else {
    boss.burstCounter = (boss.burstCounter || 0) + 0.5;
    for (let i = 0; i < 14; i += 1) {
      const a = boss.burstCounter + (Math.PI * 2 * i) / 14;
      state.enemyBullets.push({ x: boss.x, y: cy, vx: Math.cos(a) * 2.5 * speedMul, vy: (Math.sin(a) * 2.5 + 0.7) * speedMul });
    }
    boss.attackPhase = 0;
  }
  playSfx('enemyShot');
}

// Diver drone behaviour: drifts down slowly, pauses and blinks a
// telegraph, then dives fast at the player's position at that
// moment. After the dive (or after looping off the bottom) it goes
// back to descending.
function updateDiver(enemy) {
  enemy.modeTimer -= 1;
  if (enemy.mode === 'telegraph') {
    enemy.x += (Math.random() - 0.5) * 1.6;
    if (enemy.modeTimer <= 0) {
      const a = Math.atan2(state.player.y - enemy.y, state.player.x - enemy.x);
      const sp = 6.2;
      enemy.vx = Math.cos(a) * sp;
      enemy.vy = Math.sin(a) * sp;
      enemy.mode = 'dive';
      enemy.modeTimer = 110;
    }
    return;
  }
  if (enemy.mode === 'dive') {
    enemy.x += enemy.vx;
    enemy.y += enemy.vy;
    if (enemy.modeTimer <= 0) {
      enemy.mode = 'descend';
      enemy.modeTimer = 130;
      // Round 15: exit-burst — the dive ends in an 8-way ring, so
      // the space it vacated is not suddenly safe.
      fireRing(enemy, 8, 2.2, enemy.phase);
      playSfx('enemyShot');
    }
    return;
  }
  // descend
  enemy.x += enemy.speedX * 0.4;
  enemy.y += enemy.speedY;
  if (enemy.x < 18 || enemy.x > canvas.width - 18) enemy.speedX *= -1;
  if (enemy.modeTimer <= 0 && enemy.y > 90) {
    enemy.mode = 'telegraph';
    enemy.modeTimer = 30;
    // Round 19: Mira no longer calls out the dive telegraph — the
    // round-9 warning toasts were retired (too frequent). The
    // blinking '!' over the drone is the whole warning now.
  }
}

// ---------- Round 14: zako & elite movers ----------
// Each new type owns a small state machine. Types with noFire set
// either never shoot (kamikaze, bat, hopper, orbiter, mineLayer,
// shieldMite) or fire their bespoke patterns from inside the
// updater (tornado spiral, prism bursts, crab side shots, serpent
// fan). Jellyfish and the crystal moth use the generic aimed-shot
// block (the moth gets the mortar-style 3-way there).
// ---------- Round 16: enemy bullet kinds ----------
// Every enemy bullet carries a `kind`; the kind drives its speed
// factor at birth, its hitbox size and its rendering. orb is the
// classic red shot everything shipped with; big is a larger,
// slower orange orb (a heavier read for a heavier threat that is
// actually EASIER to dodge — size is paid for with speed, never
// with density); needle is a thin cyan bolt that flies faster but
// is only ever fired by sparser patterns; homing is the round-15
// violet seeker. Kinds are cosmetic-plus-speed only: the gravity
// well bends every entry in state.enemyBullets by velocity, and
// the dark sector re-draws the whole array, so all four kinds
// inherit both behaviours for free.
const EB_KINDS = {
  orb: { speedMul: 1, hit: 8 },
  big: { speedMul: 0.75, hit: 13 },
  needle: { speedMul: 1.35, hit: 6 },
  homing: { speedMul: 1, hit: 10 },
};

function enemyBulletKind(b) {
  return b.kind || (b.orb ? 'homing' : 'orb');
}

function enemyBulletHitSize(b) {
  return (EB_KINDS[enemyBulletKind(b)] || EB_KINDS.orb).hit;
}

function enemyShot(x, y, angle, speed, kind = 'orb') {
  const mul = (EB_KINDS[kind] || EB_KINDS.orb).speedMul;
  state.enemyBullets.push({ x, y, vx: Math.cos(angle) * speed * mul, vy: Math.sin(angle) * speed * mul, kind });
}

// ---------- Round 15: enemy attack-pattern library ----------
// One small vocabulary shared by the whole roster. Every pattern
// pushes ordinary state.enemyBullets entries, so the gravity
// well bends them and the dark sector re-draws them glowing with
// no per-pattern work. Speeds stay in the classic 2.2–3.2 band —
// the patterns add SHAPE, not velocity — and the crowd scale
// below stretches fire intervals (never bullet speed) when the
// tripled waves fill the screen.
function enemyFireDensityScale() {
  const n = state.enemies.length;
  if (n <= ENEMY_FIRE_CROWD_START) return 1;
  return Math.min(ENEMY_FIRE_CROWD_MAX, 1 + (n - ENEMY_FIRE_CROWD_START) * 0.05);
}

function aimedAngle(e) {
  return Math.atan2(state.player.y - e.y, state.player.x - e.x);
}

// n-way fan centred on `base` (radians), `spread` apart per step.
// `kind` is a bullet kind name, or a function (i, count) -> kind
// for fans that mix kinds (the mortar's heavy centre shell).
function fireFan(e, count, spread, speed, base, kind = 'orb') {
  const mid = (count - 1) / 2;
  for (let i = 0; i < count; i += 1) {
    const k = typeof kind === 'function' ? kind(i, count) : kind;
    enemyShot(e.x, e.y, base + (i - mid) * spread, speed, k);
  }
}

// Full ring of `count` bullets; `phaseOff` rotates the whole ring.
function fireRing(e, count, speed, phaseOff = 0, kind = 'orb') {
  for (let i = 0; i < count; i += 1) {
    enemyShot(e.x, e.y, phaseOff + (i * Math.PI * 2) / count, speed, kind);
  }
}

// A slow tracking orb: capped turn rate, capped life — dodgeable
// by out-turning it, and it burns out even if never dodged.
function fireHomingOrb(e, speed = 1.7) {
  const a = aimedAngle(e);
  state.enemyBullets.push({
    x: e.x, y: e.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
    homing: true, orb: true, kind: 'homing', turn: 0.021, life: 250,
  });
}

// Two shots leaving at opposite ends of a slowly rotating axis —
// a spiral-stream accent layered onto a type's normal volley.
function fireSpiralPair(e, speed = 2.4, kind = 'orb') {
  e.spiralA = (e.spiralA || 0) + 0.55;
  enemyShot(e.x, e.y, e.spiralA, speed, kind);
  enemyShot(e.x, e.y, e.spiralA + Math.PI, speed, kind);
}

// Multi-frame bursts: the generic volley starts one (first shot
// fires immediately from the volley itself); this ticks the rest
// out on their gap timer, one aimed shot (or one mortar fan) per
// beat, always re-aimed at the ship's current position.
function startBurst(e, kind, extraShots, gap) {
  e.burstKind = kind;
  e.burstLeft = extraShots;
  e.burstTimer = gap;
  e.burstGap = gap;
}

function processBurst(e) {
  if (!e.burstLeft || e.burstLeft <= 0) return;
  e.burstTimer -= 1;
  if (e.burstTimer > 0) return;
  e.burstTimer = e.burstGap;
  e.burstLeft -= 1;
  if (e.y <= 0) return; // still entering: the beat is spent, no off-screen sniping
  if (e.burstKind === 'fan') {
    fireFan(e, 3, 0.28, 2.6, aimedAngle(e));
  } else {
    enemyShot(e.x, e.y, aimedAngle(e), 3.2);
  }
  playSfx('enemyShot');
}

function marginBounce(enemy, margin = 18) {
  if (enemy.x < margin || enemy.x > canvas.width - margin) {
    enemy.speedX *= -1;
    enemy.x = clamp(enemy.x, margin, canvas.width - margin);
  }
}

function updateKamikaze(enemy) {
  const dx = state.player.x - enemy.x;
  const dy = state.player.y - enemy.y;
  const dist = Math.hypot(dx, dy);
  if (enemy.mode === 'approach') {
    enemy.y += enemy.speedY;
    enemy.x += clamp(dx, -0.7, 0.7);
    if (dist < 130 || enemy.y > state.player.y - 180) {
      enemy.mode = 'chase';
      const a = Math.atan2(dy, dx);
      enemy.vx = Math.cos(a) * 3.3;
      enemy.vy = Math.sin(a) * 3.3;
    }
    return;
  }
  if (enemy.mode === 'chase') {
    // Weak homing: the velocity vector bends a little toward the
    // ship each frame, so a sidestep still dodges it.
    const want = Math.atan2(dy, dx);
    const cur = Math.atan2(enemy.vy, enemy.vx);
    let diff = want - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const na = cur + clamp(diff, -0.035, 0.035);
    enemy.vx = Math.cos(na) * 3.3;
    enemy.vy = Math.sin(na) * 3.3;
    enemy.x += enemy.vx;
    enemy.y += enemy.vy;
    if (dist < 82) {
      enemy.mode = 'fuse';
      enemy.modeTimer = 32;
      playSfx('shield');
    }
    return;
  }
  // fuse: lit and drifting — the blink in the draw pass is the
  // telegraph; the blast itself is checked against the player when
  // it goes off, so backing away in time genuinely saves you.
  enemy.vx *= 0.92; enemy.vy *= 0.92;
  enemy.x += enemy.vx;
  enemy.y += enemy.vy;
  enemy.modeTimer -= 1;
  if (enemy.modeTimer <= 0) explodeKamikaze(enemy);
}

// Self-destruct: no score and no combo feed (shooting it down is
// the rewarded play), but the sector still purifies a slice — the
// threat is gone either way. A shot-down kamikaze takes the normal
// onEnemyKilled path instead and never reaches this function.
function explodeKamikaze(enemy) {
  if (enemy.detonated) return;
  enemy.detonated = true;
  spawnExplosion(enemy.x, enemy.y, true);
  state.effects.push({ x: enemy.x, y: enemy.y, life: 22, maxLife: 22, color: '#ff9f43', radius: 8, type: 'shockwave' });
  playSfx('explosion');
  const dist = Math.hypot(state.player.x - enemy.x, state.player.y - enemy.y);
  if (dist < 74) playerHit();
  addPurification(PURIFY_DEFAULT);
  enemy.hp = 0;
  enemy.y = canvas.height + 120;
}

function updateBat(enemy) {
  enemy.modeTimer -= 1;
  if (enemy.mode === 'dart') {
    enemy.x += enemy.vx;
    enemy.y += enemy.vy;
    enemy.vx *= 0.96;
    if (enemy.modeTimer <= 0) { enemy.mode = 'glide'; enemy.modeTimer = 60 + Math.floor(Math.random() * 50); }
    return;
  }
  enemy.x += Math.sin(enemy.phase * 3.1) * 2.6 + enemy.speedX * 0.2;
  enemy.y += enemy.speedY * 0.8;
  marginBounce(enemy);
  if (enemy.modeTimer <= 0 && enemy.y > 60) {
    enemy.mode = 'dart';
    enemy.modeTimer = 24;
    enemy.vx = (state.player.x >= enemy.x ? 1 : -1) * 3.4;
    enemy.vy = 2.2;
  }
}

function updateHopper(enemy) {
  enemy.modeTimer -= 1;
  if (enemy.mode === 'hop') {
    enemy.x += enemy.vx;
    enemy.y += 2.7;
    if (enemy.x < 18 || enemy.x > canvas.width - 18) {
      enemy.vx = -enemy.vx;
      enemy.x = clamp(enemy.x, 18, canvas.width - 18);
    }
    if (enemy.modeTimer <= 0) { enemy.mode = 'pause'; enemy.modeTimer = 45 + Math.floor(Math.random() * 40); }
    return;
  }
  enemy.y += 0.35;
  if (enemy.modeTimer <= 0 && enemy.y > 40) {
    enemy.mode = 'hop';
    enemy.modeTimer = 30;
    const dir = state.player.x >= enemy.x ? 1 : -1;
    enemy.vx = dir * (2.0 + Math.random() * 1.2);
  }
}

function updateOrbiter(enemy) {
  enemy.ay += enemy.speedY;
  if (enemy.ay > canvas.height + 50) enemy.ay = -50;
  enemy.orbitA = (enemy.orbitA || 0) + 0.085;
  enemy.x = enemy.ax + Math.cos(enemy.orbitA) * 26;
  enemy.y = enemy.ay + Math.sin(enemy.orbitA) * 26;
}

function updateMineLayer(enemy) {
  enemy.y += enemy.speedY;
  enemy.x += Math.sin(enemy.phase * 1.7) * 0.8;
  enemy.dropTimer -= 1;
  if (enemy.dropTimer <= 0) {
    if (enemy.minesDropped < 3 && state.mines.length < 9 && enemy.y > 30 && enemy.y < state.player.y - 220) {
      state.mines.push({ x: enemy.x, y: enemy.y + 24, hp: 1, phase: Math.random() * Math.PI * 2, dead: false });
      enemy.minesDropped += 1;
      addPopup(enemy.x, enemy.y + 26, 'MINE', '#ff9fb0');
    }
    enemy.dropTimer = 150 + Math.floor(Math.random() * 60);
  }
}

function updateTornado(enemy) {
  enemy.y += enemy.speedY;
  enemy.x += Math.sin(enemy.phase * 3.4) * 2.4 + enemy.speedX * 0.15;
  marginBounce(enemy, 26);
  enemy.fireCooldown -= 1;
  if (enemy.fireCooldown <= 0 && enemy.y > 10 && enemy.y < state.player.y - 150) {
    const base = enemy.phase * 2;
    for (let i = 0; i < 6; i += 1) enemyShot(enemy.x, enemy.y, base + (i * Math.PI) / 3, 2.2);
    enemy.fireCooldown = 200 * difficultyTable[state.settings.difficulty].enemyFireMul * enemyFireDensityScale();
    playSfx('enemyShot');
  }
}

function updateShieldMite(enemy) {
  enemy.y += enemy.speedY;
  enemy.x += Math.sin(enemy.phase * 2) * 0.9 + enemy.speedX * 0.2;
  marginBounce(enemy);
}

function updateJellyfish(enemy) {
  enemy.y += enemy.speedY;
  enemy.x += Math.sin(enemy.phase * 1.3) * 1.15;
  enemy.x = clamp(enemy.x, 24, canvas.width - 24);
}

function updateCrystalMoth(enemy) {
  enemy.x += Math.sin(enemy.phase * 3.2) * 3.4 + enemy.speedX * 0.3;
  enemy.y += enemy.speedY;
  marginBounce(enemy);
}

function updatePrismTurret(enemy) {
  enemy.modeTimer -= 1;
  if (enemy.mode === 'hold') {
    enemy.y += 0.06;
    enemy.burstTimer -= 1;
    if (enemy.burstTimer <= 0) {
      const a = Math.atan2(state.player.y - enemy.y, state.player.x - enemy.x);
      // Round 16: the prism fires cyan needles — a lower base
      // speed than the old orbs, since the kind multiplies it
      // back up (2.4 x 1.35 ≈ the old 2.9, but thinner to dodge).
      for (const off of [-0.3, 0, 0.3]) enemyShot(enemy.x, enemy.y + 14, a + off, 2.4, 'needle');
      enemy.volley += 1;
      // Round 15 (elite extra): every fourth burst also lobs a
      // homing orb out of the prism's core.
      if (enemy.volley % 4 === 0) fireHomingOrb(enemy, 1.8);
      enemy.burstTimer = 45 * enemyFireDensityScale();
      playSfx('enemyShot');
    }
    if (enemy.modeTimer <= 0) { enemy.mode = 'advance'; enemy.modeTimer = 80; }
    return;
  }
  enemy.y += enemy.speedY;
  if (enemy.modeTimer <= 0 && enemy.y > 70) { enemy.mode = 'hold'; enemy.modeTimer = 95; enemy.burstTimer = 18; }
}

function updateCrabWalker(enemy) {
  enemy.y += enemy.speedY * 0.8;
  enemy.x += Math.sin(enemy.phase * 1.1) * 1.7;
  enemy.x = clamp(enemy.x, 30, canvas.width - 30);
  enemy.fireCooldown -= 1;
  if (enemy.fireCooldown <= 0 && enemy.y > 10) {
    enemyShot(enemy.x - 20, enemy.y + 8, Math.PI / 2 + 0.55, 2.6);
    enemyShot(enemy.x + 20, enemy.y + 8, Math.PI / 2 - 0.55, 2.6);
    enemy.volley += 1;
    // Round 15 (elite extra): every third cycle the crab also
    // lobs a 3-shell mortar volley from its centre. Round 16:
    // like the mortar's own volley, the centre shell is 'big'.
    if (enemy.volley % 3 === 0) fireFan(enemy, 3, 0.28, 2.6, aimedAngle(enemy), (i, n) => (i === (n - 1) / 2 ? 'big' : 'orb'));
    enemy.fireCooldown = 170 * difficultyTable[state.settings.difficulty].enemyFireMul * enemyFireDensityScale();
    playSfx('enemyShot');
  }
}

function updateCrystalSerpent(enemy) {
  enemy.x += Math.sin(enemy.phase * 2.2) * 3.0 + enemy.speedX * 0.3;
  enemy.y += enemy.speedY;
  marginBounce(enemy);
  enemy.fireCooldown -= 1;
  if (enemy.fireCooldown <= 0 && enemy.y > 10) {
    const a = Math.atan2(state.player.y - enemy.y, state.player.x - enemy.x);
    for (const off of [-0.5, -0.25, 0, 0.25, 0.5]) enemyShot(enemy.x, enemy.y + 12, a + off, 2.7);
    // Round 15 (elite extra): a spiral-stream pair rides along
    // with the fan, rotating a step each volley. Round 16: the
    // pair are needles — the serpent's accent stream reads as
    // crystal shards, distinct from its orb fan.
    fireSpiralPair(enemy, 2.5, 'needle');
    enemy.fireCooldown = 190 * difficultyTable[state.settings.difficulty].enemyFireMul * enemyFireDensityScale();
    playSfx('enemyShot');
  }
}

const CUSTOM_UPDATERS = {
  kamikaze: updateKamikaze, bat: updateBat, hopper: updateHopper,
  orbiter: updateOrbiter, mineLayer: updateMineLayer, tornado: updateTornado,
  shieldMite: updateShieldMite, jellyfish: updateJellyfish,
  crystalMoth: updateCrystalMoth, prismTurret: updatePrismTurret,
  crabWalker: updateCrabWalker, crystalSerpent: updateCrystalSerpent,
};

// Mines drift down slowly and blink; they are swept once they pass
// the bottom edge, so they can never linger and block anything.
function updateMines() {
  for (const mine of state.mines) {
    mine.y += 0.55;
    mine.x += Math.sin(state.time * 0.03 + mine.phase) * 0.25;
  }
  compactInPlace(state.mines, (m) => !m.dead && m.y < canvas.height + 40);
}

function destroyMine(mine, reward = true) {
  if (mine.dead) return;
  mine.dead = true;
  spawnExplosion(mine.x, mine.y, false);
  playSfx('explosion');
  if (reward) {
    state.score += 50;
    addPopup(mine.x, mine.y - 12, '+50', '#ff9fb0');
  }
}

function updateEntities() {
  state.time += 1;
  // Round 11: run clock for the campaign results screen. Lives
  // inside updateEntities, so it counts active play only (scenes,
  // pauses and the upgrade choice are already frozen out).
  state.playFrames += 1;
  // Round 9: Mira's support charge refills during active play only
  // (this function is the active-play tick; scenes and the upgrade
  // choice freeze it along with everything else).
  if (state.miraCharge < MIRA_CHARGE_MAX) state.miraCharge += 1;
  // Drain queued side-effect spawns (splitter minis) before anything
  // iterates the enemies array.
  while (pendingEnemySpawns.length > 0) {
    const s = pendingEnemySpawns.shift();
    spawnEnemy(s.type, s.x, s.y);
    const spawned = state.enemies[state.enemies.length - 1];
    if (spawned && s.vx !== undefined) spawned.vx = s.vx;
  }
  // Round 15: release the next staggered sub-group of this wave.
  tickSpawnQueue();
  if (state.banner) { state.banner.life -= 1; if (state.banner.life <= 0) state.banner = null; }
  if (state.warningTimer > 0) state.warningTimer -= 1;
  if (state.flashTimer > 0) state.flashTimer -= 1;
  if (state.muzzle > 0) state.muzzle -= 1;
  // OVERDRIVE countdown. updateEntities only runs during active play,
  // so the timer naturally pauses while a cutscene is open.
  const ambRate = qualityPreset().ambient;
  if (state.overdrive > 0) {
    state.overdrive -= 1;
    if (ambRate > 0 && state.time % (3 * ambRate) === 0 && state.particles.length < MAX_PARTICLES) {
      state.particles.push({ x: state.player.x + (drawRandom() - 0.5) * 46, y: state.player.y + (drawRandom() - 0.5) * 34, vx: (drawRandom() - 0.5) * 0.5, vy: 1 + drawRandom(), life: 0, maxLife: 14 + drawRandom() * 8, size: 1.3 + drawRandom() * 1.5, color: ['#ffd700', '#ffe96d', '#fff6c9'][state.time % 3], gravity: 0, drag: 0.98, shape: 'spark' });
    }
  }
  // Bomb presentation timeline: charge sparks gather at the ship for
  // ~0.15s, then detonation, then shockwave rings 2 and 3 stagger out.
  if (state.bombFx) {
    const fx = state.bombFx;
    fx.t += 1;
    if (!fx.detonated && fx.t <= 9 && state.particles.length < MAX_PARTICLES) {
      const a = drawRandom() * Math.PI * 2;
      const r = 34 + drawRandom() * 14;
      state.particles.push({ x: state.player.x + Math.cos(a) * r, y: state.player.y + Math.sin(a) * r, vx: -Math.cos(a) * 2.4, vy: -Math.sin(a) * 2.4, life: 0, maxLife: 12, size: 1.6, color: ['#8ff5ff', '#ffe96d', '#ffffff'][state.time % 3], gravity: 0, drag: 1, shape: 'spark' });
    }
    if (!fx.detonated && fx.t >= 9) detonateBomb();
    if (fx.detonated && (fx.t === 17 || fx.t === 25)) {
      state.effects.push({ x: state.player.x, y: state.player.y, life: 30, maxLife: 30, color: fx.t === 17 ? '#ffe96d' : '#ffffff', radius: 8, type: 'shockwave' });
    }
    if (fx.t > 60) state.bombFx = null;
  }
  // engine exhaust: animated particles under the ship
  // (round 18: pure decoration — performance mode skips it
  // outright; phase 3: the ambient knob sets the spawn interval,
  // 0 = off, matching LIGHT)
  if (ambRate > 0 && state.time % (2 * ambRate) === 0) {
    state.particles.push({ x: state.player.x + (drawRandom() - 0.5) * 6, y: state.player.y + state.player.height / 2 + 2, vx: (drawRandom() - 0.5) * 0.5, vy: 2.2 + drawRandom() * 1.4, life: 0, maxLife: 16 + drawRandom() * 8, size: 1.6 + drawRandom() * 1.8, color: ['#42ff9e', '#52ffd9', '#ffe96d'][state.time % 3], gravity: -0.01, drag: 0.98, shape: 'flame' });
    if (state.particles.length > MAX_PARTICLES) state.particles.splice(0, state.particles.length - MAX_PARTICLES);
  }
  for (const pt of state.particles) { pt.life += 1; pt.x += pt.vx; pt.y += pt.vy; pt.vy += pt.gravity; pt.vx *= pt.drag; pt.vy *= pt.drag; }
  compactInPlace(state.particles, (pt) => pt.life < pt.maxLife);
  for (const pop of state.popups) { pop.life -= 1; pop.y -= 0.7; }
  compactInPlace(state.popups, (pop) => pop.life > 0);
  handleInputMovement();

  state.player.x = clamp(state.player.x, state.player.width / 2, canvas.width - state.player.width / 2);
  state.player.y = clamp(state.player.y, 80, canvas.height - state.player.height / 2);

  const shootPressed = isMobileControl() ? state.touch.shoot : state.keys.has('Space');
  if (shootPressed || state.settings.autoFire) firePlayerBullets();

  if (state.player.cooldown > 0) state.player.cooldown -= 1;
  if (state.player.invincible > 0) state.player.invincible -= 1;
  if (state.player.weaponTimer > 0) {
    state.player.weaponTimer -= 1;
    if (state.player.weaponTimer === 0) {
      state.player.weapon = 'PEASHOOTER';
    }
  }

  for (const bullet of state.bullets) {
    // Round 16: PHANTOM's plasma orbs steer like the enemy
    // seekers do — capped turn, capped life — but hunt hostiles.
    // An orb over an empty field just flies straight and burns
    // out on schedule.
    if (bullet.homing) {
      if (bullet.life !== undefined) {
        bullet.life -= 1;
        if (bullet.life <= 0) { bullet.y = -200; continue; }
      }
      const target = nearestHostile(bullet.x, bullet.y);
      if (target) {
        const want = Math.atan2(target.y - bullet.y, target.x - bullet.x);
        const cur = Math.atan2(bullet.vy, bullet.vx);
        let diff = want - cur;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const sp = Math.hypot(bullet.vx, bullet.vy);
        const na = cur + clamp(diff, -bullet.turn, bullet.turn);
        bullet.vx = Math.cos(na) * sp;
        bullet.vy = Math.sin(na) * sp;
      }
    }
    if (bullet.sine) {
      // Sine-wave bolt: the anchor climbs straight; the bolt
      // itself sways around it on a fixed phase per option bit.
      bullet.age += 1;
      bullet.x = bullet.anchorX + Math.sin(bullet.age * 0.16 + bullet.phase) * 11;
      bullet.y += bullet.vy;
    } else {
      bullet.x += bullet.vx;
      bullet.y += bullet.vy;
    }
  }
  compactInPlace(state.bullets, (b) => b.y > -30 && b.x > -20 && b.x < canvas.width + 20);

  for (const bullet of state.enemyBullets) {
    // Round 15: homing orbs steer toward the ship with a capped
    // turn rate and a finite lifetime — they bend (never snap), so
    // a sidestep out-turns them, and they burn out on schedule
    // instead of hunting forever. They are ordinary enemyBullets
    // otherwise: the gravity well bends them and the dark sector
    // re-draws them glowing, exactly like every other shot.
    if (bullet.homing) {
      bullet.life -= 1;
      if (bullet.life <= 0) { bullet.y = canvas.height + 999; continue; }
      const want = Math.atan2(state.player.y - bullet.y, state.player.x - bullet.x);
      const cur = Math.atan2(bullet.vy, bullet.vx);
      let diff = want - cur;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const sp = Math.hypot(bullet.vx, bullet.vy);
      const na = cur + clamp(diff, -bullet.turn, bullet.turn);
      bullet.vx = Math.cos(na) * sp;
      bullet.vy = Math.sin(na) * sp;
    }
    bullet.x += bullet.vx;
    bullet.y += bullet.vy;
  }
  compactInPlace(state.enemyBullets, (b) => b.y < canvas.height + 35 && b.x > -30 && b.x < canvas.width + 30);

  // Round 10: gimmick tick — wreckage drift/spawn, gravity on enemy
  // bullets and the ship, first-encounter callouts. Runs inside the
  // active-play tick, so cutscenes and the upgrade choice freeze the
  // hazards exactly like everything else.
  updateGimmicks();
  // Round 14: laid mines drift on the same frozen-with-the-world
  // terms.
  updateMines();

  for (const enemy of state.enemies) {
    // Bomb-killed enemies hang frozen until their staggered death lands.
    if (enemy.dying !== undefined) {
      enemy.dying -= 1;
      if (enemy.dying <= 0) finalizeBombKill(enemy);
      continue;
    }
    if (enemy.flash > 0) enemy.flash -= 1;
    if (enemy.hitShake > 0) enemy.hitShake -= 1;
    // Golden rare enemy leaves a sparkle trail.
    if (enemy.type === 'gold' && state.time % 3 === 0 && state.particles.length < MAX_PARTICLES) {
      state.particles.push({ x: enemy.x + (drawRandom() - 0.5) * 34, y: enemy.y + (drawRandom() - 0.5) * 22, vx: (drawRandom() - 0.5) * 0.4, vy: 0.7, life: 0, maxLife: 16 + drawRandom() * 8, size: 1.4 + drawRandom() * 1.4, color: ['#ffd700', '#ffe96d', '#ffffff'][state.time % 3], gravity: 0, drag: 0.98, shape: 'spark' });
    }
    enemy.phase += 0.03;
    if (enemy.type === 'diver') {
      updateDiver(enemy);
    } else if (enemy.type === 'mini') {
      // Minis keep the velocity they were born with and dart downward,
      // bouncing off the side margins like every other enemy. (Bug
      // fix: they used to drift straight off the left/right edge and
      // loop vertically forever — unreachable and unkillable, which
      // soft-locked the wave, since advancing needs enemies === 0.
      // Only a bomb, which hits the whole array, could clear them.)
      enemy.x += enemy.vx || 0;
      enemy.y += enemy.speedY;
      if (enemy.x < 18 || enemy.x > canvas.width - 18) {
        enemy.vx = -(enemy.vx || 0);
        enemy.x = clamp(enemy.x, 18, canvas.width - 18);
      }
    } else if (enemy.type === 'weaver') {
      enemy.x += Math.sin(enemy.phase * 2.4) * 2.6 + enemy.speedX * 0.3;
      enemy.y += enemy.speedY;
      if (enemy.x < 18 || enemy.x > canvas.width - 18) enemy.speedX *= -1;
    } else if (CUSTOM_UPDATERS[enemy.type]) {
      CUSTOM_UPDATERS[enemy.type](enemy);
    } else {
      enemy.x += enemy.type === 'zig' ? Math.sin(enemy.phase * 2) * 2 + enemy.speedX * 0.25 : enemy.speedX;
      enemy.y += enemy.speedY;
      if (enemy.x < 18 || enemy.x > canvas.width - 18) enemy.speedX *= -1;
    }

    // Round 15: a started burst ticks out its remaining shots on
    // its own gap timer, independent of the volley cooldown below.
    processBurst(enemy);

    if (!enemy.noFire) {
      enemy.fireCooldown -= 1;
      // y > 0: a staggered-release enemy still entering from above
      // the screen does not snipe before it is visible (its
      // cooldown simply lands the moment it enters).
      if (enemy.fireCooldown <= 0 && enemy.y > 0) {
        const angle = aimedAngle(enemy);
        const speed = enemy.type === 'tank' || enemy.type === 'mortar' ? 2.6 : 3.2;
        enemy.volley += 1;
        const v = enemy.volley;
        // Round 15 pattern assignments (library above): every
        // classic type has a signature pattern beyond the plain
        // aimed shot it shipped with.
        switch (enemy.type) {
          case 'mortar':
            // Mortar volley: a 3-shell fan, then a second fan a
            // beat later (the burst carries it). Round 16: the
            // centre shell of the fan is a heavy 'big' orb — the
            // volley keeps its shape but one shell reads bigger
            // (and flies slower, per the kind's speed factor).
            fireFan(enemy, 3, 0.28, speed, angle, (i, n) => (i === (n - 1) / 2 ? 'big' : 'orb'));
            startBurst(enemy, 'fan', 1, 17);
            break;
          case 'crystalMoth':
            // The moth's fan, except every fifth volley, which
            // sheds a full 12-way ring instead. Round 16: the fan
            // is cyan needles (faster, thinner — and the fan is
            // only 3-way, so the density stays fair).
            if (v % 5 === 0) fireRing(enemy, 12, 2.0, enemy.phase);
            else fireFan(enemy, 3, 0.28, 2.6, angle, 'needle');
            break;
          case 'tank':
            // Alternates single aimed shots with a 5-way fan.
            // Round 16: the fan is heavy 'big' orbs — larger and
            // slower (x0.75), so the wall of shells stays dodgeable.
            if (v % 2 === 0) fireFan(enemy, 5, 0.22, 2.4, angle, 'big');
            else enemyShot(enemy.x, enemy.y, angle, speed);
            break;
          case 'scout':
            // Every third volley is an aimed 3-round burst.
            enemyShot(enemy.x, enemy.y, angle, speed);
            if (v % 3 === 0) startBurst(enemy, 'aimed', 2, 8);
            break;
          case 'gold':
            // The rare hauler defends its cache with a 2-round burst.
            enemyShot(enemy.x, enemy.y, angle, speed);
            startBurst(enemy, 'aimed', 1, 10);
            break;
          case 'weaver':
            // Alternates aimed shots with a slow homing orb.
            if (v % 2 === 0) fireHomingOrb(enemy);
            else enemyShot(enemy.x, enemy.y, angle, speed);
            break;
          case 'splitter':
            // The carrier lobs a downward 5-way fan instead of aiming.
            fireFan(enemy, 5, 0.24, 2.5, Math.PI / 2);
            break;
          case 'jellyfish':
            // Every third volley is a homing orb off the tentacles.
            if (v % 3 === 0) fireHomingOrb(enemy);
            else enemyShot(enemy.x, enemy.y, angle, speed);
            break;
          case 'zig':
            enemyShot(enemy.x, enemy.y, angle, speed);
            enemyShot(enemy.x, enemy.y, angle + 0.3, speed);
            // Spiral-stream accent on alternate volleys.
            if (v % 2 === 0) fireSpiralPair(enemy);
            break;
          default:
            enemyShot(enemy.x, enemy.y, angle, speed);
        }
        const resetBase = enemy.type === 'tank' ? 165 : enemy.type === 'mortar' ? 240 : enemy.type === 'jellyfish' ? 150 : enemy.type === 'crystalMoth' ? 175 : 125;
        // Round 15: the crowd scale stretches the interval (never
        // the bullet speed) as the tripled field fills up.
        enemy.fireCooldown = resetBase * difficultyTable[state.settings.difficulty].enemyFireMul * (0.7 + Math.random() * 0.9) * enemyFireDensityScale();
        playSfx('enemyShot');
      }
    }

    // Only living enemies loop back to the top; a dead one parked
    // off-screen (bomb kill) must stay there until it is filtered.
    if (enemy.y > canvas.height + 40 && enemy.hp > 0) enemy.y = -40;
  }

  if (state.boss) {
    const boss = state.boss;
    if (boss.flash > 0) boss.flash -= 1;
    // Round 13 follow-up: guardian / cruiser part upkeep — hit flash
    // decay, and a destroyed part keeps spitting the odd spark so
    // the wreck reads as wreckage, not scenery. (The mother core
    // ticks its own parts inside updateMotherBoss.)
    if ((boss.form === 'guardian' || boss.form === 'cruiser' || boss.form === 'meteoros') && boss.parts) {
      for (const part of boss.parts) {
        if (part.flash > 0) part.flash -= 1;
        if (!part.alive && drawRandom() < 0.07) {
          const p = bossPartPos(boss, part);
          spawnParticles(p.x, p.y, { count: 2, colors: ['#ffb35c', '#8d99ae', '#ffffff'], speed: 1.2, size: 1.4, gravity: 0.05 });
        }
      }
    }
    boss.corePulse = (boss.corePulse || 0) + 0.12;
    if (boss.entering > 0) {
      boss.entering -= 1;
      boss.y += ((boss.homeY || 130) - boss.y) * 0.045 + 0.6;
      if (boss.form === 'guardian') boss.armPose = 'down';
      if (boss.entering % 18 === 0) spawnParticles(boss.x, boss.y + 50, { count: 4, colors: ['#ff4f6d', '#ffe96d'], speed: 2, size: 2, gravity: 0.03 });
    } else if (boss.form === 'mother') {
      updateMotherBoss(boss);
    } else if (boss.form === 'noiseCore') {
      updateNoiseCoreBoss(boss);
    } else if (boss.form === 'meteoros') {
      updateMeteorosBoss(boss);
    } else {
      // Movement per form. Guardian / cruiser: hover bob + slow sine
      // strafe inside the canvas margins. Avatar: hovers in place and
      // blink-hops sideways with glitch particles.
      if (boss.form === 'avatar') {
        if (typeof noiseV4Installed !== 'undefined' && noiseV4Installed) {
          noiseV4MoveAvatar(boss);
        } else {
          boss.bobPhase = (boss.bobPhase || 0) + 0.05;
          boss.y = (boss.homeY || 120) + Math.sin(boss.bobPhase) * 6;
          boss.blinkTimer -= 1;
          if (boss.blinkTimer <= 0) {
            spawnParticles(boss.x, boss.y, { count: 10, colors: ['#cf68ff', '#37e0ff', '#ffffff'], speed: 2.4, size: 2, gravity: 0 });
            const dir = Math.random() < 0.5 ? -1 : 1;
            boss.x = clamp(boss.x + dir * (60 + Math.random() * 40), 100, canvas.width - 100);
            spawnParticles(boss.x, boss.y, { count: 10, colors: ['#cf68ff', '#37e0ff', '#ffffff'], speed: 2.4, size: 2, gravity: 0 });
            boss.blinkTimer = 130 + Math.floor(Math.random() * 60);
          }
        }
        if (boss.pendingBurst > 0) {
          boss.pendingBurst -= 1;
          if (boss.pendingBurst === 0) fireAvatarRadial(boss);
        }
      } else {
        boss.strafePhase = (boss.strafePhase || 0) + (boss.form === 'cruiser' ? 0.008 : 0.011);
        const amp = boss.form === 'cruiser' ? canvas.width / 2 - 190 : canvas.width / 2 - 170;
        boss.x = canvas.width / 2 + Math.sin(boss.strafePhase) * amp;
        boss.bobPhase = (boss.bobPhase || 0) + 0.03;
        boss.y = (boss.homeY || 130) + Math.sin(boss.bobPhase) * 10;
      }
      if (boss.form === 'guardian') boss.armPose = bossArmPose(boss);

      tickBossDesperation(boss);
      boss.fireCooldown -= 1;
      if (boss.fireCooldown <= 0) {
        spawnBossPattern();
        boss.fireCooldown = bossPatternInterval(boss);
      }

      if (boss.form === 'guardian') {
        boss.summonCooldown -= 1;
        if (boss.summonCooldown <= 0) {
          spawnEnemy(Math.random() > 0.5 ? 'zig' : 'scout', boss.x + (Math.random() - 0.5) * 130, boss.y + 40);
          boss.summonCooldown = 120;
        }
      }
    }
  }

  // Round 20: meteor telegraphs and strikes tick alongside the
  // boss (they only exist during the METEOROS fight and are
  // cleared when it ends).
  updateMeteors();

  state.powerSpawnTimer -= 1;
  if (state.powerSpawnTimer <= 0) {
    state.powerups.push({ x: 30 + Math.random() * (canvas.width - 60), y: -20, vy: 1.6 + Math.random() * 0.8, kind: Math.random() < 0.85 ? 'weapon' : (Math.random() < 0.5 ? 'bomb' : 'shield') });
    state.powerSpawnTimer = 280 + Math.random() * 260;
  }

  for (const power of state.powerups) power.y += power.vy;
  compactInPlace(state.powerups, (p) => p.y < canvas.height + 30);

  for (const effect of state.effects) { effect.life -= 1; effect.radius += effect.type === 'shockwave' ? 13 : effect.type === 'flash' ? 2.5 : 1.6; }
  compactInPlace(state.effects, (e) => e.life > 0);
}

function advanceAfterWaveClear() {
  if (state.waveInStage < WAVES_PER_STAGE) {
    // Round 9: between waves the run pauses for an upgrade choice;
    // the wave counter, clear bonus and next spawn all land in
    // chooseUpgrade once the player picks. If the run just ended
    // (same-frame death), keep the old immediate advance.
    if (state.running && !state.cutscene) {
      openUpgradeChoice();
      return;
    }
    state.waveInStage += 1;
    state.score += 350;
    state.combo = 1;
    spawnWave();
    return;
  }

  const clearedStage = state.stage;
  // Round 12: stage-clear stats land before the transition (and the
  // saveProgress below flushes them with the profile).
  profile.stats.stagesCleared += 1;
  if (!state.stageDamageTaken) profile.stats.noDamageStageClears += 1;
  state.stageDamageTaken = false;
  // Round 13: the clear-style stats ride the same flags lifecycle.
  if (!state.stageBombUsed) profile.stats.noBombStageClears += 1;
  state.stageBombUsed = false;
  if (!state.stageLifeLost) profile.stats.noDeathStageClears += 1;
  state.stageLifeLost = false;
  checkAchievements();
  state.stage += 1;
  noteStageReached();
  state.waveInStage = 1;
  state.score += 3000;
  state.bombs = Math.min(bombCap(), state.bombs + 1);
  saveProgress();
  // Round 10: the new sector brings its own gimmicks (and its own
  // gravity-well geography); the old sector's wreckage is gone.
  setupGimmicksForStage();
  spawnWave();
  // Round 8: the cleared sector stays at 100% on the HUD while the
  // transition scene plays; the new sector's meter starts when the
  // scene ends and play resumes.
  playScene(stageTransitionLines(clearedStage, state.stage), () => resetPurificationForStage());
}

// ---------- Round 11: campaign ending ----------
// NOISE本体 is down and the run is over. The clear is recorded at
// once: state.stage moves past the finale, so the save points at
// stage 13 and Continue drops the player into the endless sectors
// with their final score. The world stays at full resolution
// behind the scenes (purification was completed by the boss kill
// and is never reset), and the ending plays in two scene beats —
// NOISE's last words, then the restored world — before the
// results panel. UX summary: New Game always starts the campaign
// at stage 1; Continue resumes the saved stage (campaign at <= 12,
// endless at 13+); the title's endless button (unlocked by the
// clear) starts a fresh run at stage 13.
function startCampaignEnding() {
  state.campaignCleared = true;
  state.ending = true;
  // Round 12: the finale is a stage clear AND the campaign clear.
  profile.stats.stagesCleared += 1;
  if (!state.stageDamageTaken) profile.stats.noDamageStageClears += 1;
  state.stageDamageTaken = false;
  // Round 13: the finale counts for the clear-style stats too.
  if (!state.stageBombUsed) profile.stats.noBombStageClears += 1;
  state.stageBombUsed = false;
  if (!state.stageLifeLost) profile.stats.noDeathStageClears += 1;
  state.stageLifeLost = false;
  profile.stats.campaignClears += 1;
  checkAchievements();
  state.stage = CAMPAIGN_FINAL_STAGE + 1;
  saveProgress();
  stopBgm();
  // The battlefield goes quiet behind the ending scenes.
  state.enemies = [];
  state.enemyBullets = [];
  pendingEnemySpawns.length = 0;
  playScene(SCENES.ending, () => {
    playScene(SCENES.endingRestored, () => showEndingResults());
  });
}

function formatPlayTime(frames) {
  const totalSec = Math.floor(frames / 60);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function showEndingResults() {
  if (endingStatsEl) {
    const rows = [
      ['FINAL SCORE', String(state.score).padStart(6, '0')],
      ['GRAZE', `${state.grazeCount}`],
      ['浄化セクター', `${state.purifiedStages} / ${CAMPAIGN_FINAL_STAGE}`],
      ['プレイ時間', formatPlayTime(state.playFrames)],
    ];
    endingStatsEl.innerHTML = rows
      .map(([k, v]) => `<div class="ending-stat"><span>${k}</span><strong>${v}</strong></div>`)
      .join('');
  }
  if (endingPanel) endingPanel.classList.remove('hidden');
  playSfx('powerup');
}

// ---------- Round 23: boss rush （ボスラッシュ） ----------
// A post-campaign gauntlet: all six boss forms back-to-back with
// no normal waves, unlocked by the same campaign clear as the
// endless sectors (NOISE本体 closes the set, so it stays a
// spoiler until then). Between bosses the player gets a small
// recovery (+1 life / +1 bomb, both capped) and one standard
// upgrade choice; the build persists inside the rush only — the
// campaign save is never written (saveProgress refuses while
// state.bossRush is set) and rush records live in the profile.
// No continues: death ends the run with partial results.
//
// Stage powers: each slot borrows the campaign stage whose
// bossFormForStage mapping yields that form, so HP scaling, part
// splits and attack cadence are exactly the campaign's numbers
// for that power. Totals on NORMAL: guardian s9 = 4767,
// cruiser s14 = 7767, avatar s11 = 5000, mother s8 = 867 (the
// mother's 0.2x secret-boss pool), meteoros s10 = 5167,
// NOISE s12 = 8367 (its full campaign value).
const BOSS_RUSH_ORDER = [
  { form: 'guardian', stage: 9 },
  { form: 'cruiser', stage: 14 },
  { form: 'avatar', stage: 11 },
  { form: 'mother', stage: 8 },
  { form: 'meteoros', stage: 10 },
  { form: 'noiseCore', stage: 12 },
];

// One Mira line per boss — the full intro scenes would stall
// the gauntlet's pace.
const BOSS_RUSH_INTROS = {
  guardian: 'ボスラッシュ開幕！ まずはガーディアンから行くよ！',
  cruiser: '2戦目、ツインクルーザー！ 両脇のポッドから崩して！',
  avatar: '3戦目、NOISEアバター。瞬間移動とグリッチに注意！',
  mother: '4戦目、マザーコア！ 部位を壊して中心を晒して！',
  meteoros: '5戦目、隕石要塞メテオロス！ 隕石と極太レーザーを避け切って！',
  noiseCore: '最終戦、NOISE本体…！ ここが本当の決戦だよ！',
};

function rushIntroLines(form) {
  return [{ who: 'mira', text: BOSS_RUSH_INTROS[form] || '次のボス、来るよ！' }];
}

function startBossRush() {
  if (pwaStartLocked()) return;
  applySettingsFromUI();
  ensureAudio();
  state.started = true;
  refreshPwaUpdateNotice();
  setInGame(true);
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  syncBgmPlayback();
  // resetGame is the standard fresh-run reset (zero build, full
  // Mira charge); it also clears state.bossRush, so the gauntlet
  // state is assigned after it and the first boss is spawned
  // over the reset's opening wave (spawnWave's boss branch
  // sweeps the queued roster away).
  resetGame(BOSS_RUSH_ORDER[0].stage, 0, 3);
  state.bossRush = { idx: 0, phase: 'fight', defeated: 0, cleared: false };
  rushSpawnBoss(0);
}

function rushSpawnBoss(idx) {
  const rush = state.bossRush;
  if (!rush) return;
  rush.idx = idx;
  rush.phase = 'fight';
  const slot = BOSS_RUSH_ORDER[idx];
  state.stage = slot.stage;
  state.waveInStage = WAVES_PER_STAGE;
  // The arena is clean for every fight: no gimmicks (they never
  // act during a boss wave anyway, but the intermission freeze
  // makes "never" worth enforcing), no leftover summons or
  // bullets from the previous boss.
  state.gimmicks = [];
  state.gravityWell = null;
  state.enemies = [];
  state.enemyBullets = [];
  pendingEnemySpawns.length = 0;
  spawnWave();
  updateHud();
}

function rushOnBossDefeated() {
  const rush = state.bossRush;
  if (!rush) return;
  rush.defeated += 1;
  if (rush.idx >= BOSS_RUSH_ORDER.length - 1) {
    rushFinish(true);
    return;
  }
  // Intermission: the recovery lands first (life cap 5 — the
  // same ceiling the life pickup and fbRepair use; bombs cap at
  // bombCap()), then the standard 3-card choice. The pick is
  // applied by the shared applyUpgrade, and finishUpgradeChoice
  // routes back here for the next boss.
  rush.phase = 'intermission';
  state.lives = Math.min(5, state.lives + 1);
  state.bombs = Math.min(bombCap(), state.bombs + 1);
  addPopup(state.player.x, state.player.y - 56, 'REPAIR +1 / BOMB +1', '#62ffb0');
  openUpgradeChoice('BOSS DOWN');
  updateHud();
}

function rushFinish(cleared) {
  const rush = state.bossRush;
  if (!rush || rush.phase === 'results') return;
  rush.cleared = cleared;
  rush.phase = 'results';
  state.running = false;
  stopBgm();
  // Records persist in the profile, never the campaign save:
  // best score from any finished rush, best time and the clear
  // count from full clears only. Elapsed time is state.playFrames
  // (resetGame zeroed it at the rush's start; it only advances
  // during active play, so scenes and intermissions are free).
  const rec = profile.bossRush || (profile.bossRush = { bestTime: 0, bestScore: 0, clears: 0 });
  if (state.score > rec.bestScore) rec.bestScore = state.score;
  if (cleared) {
    rec.clears += 1;
    if (!rec.bestTime || state.playFrames < rec.bestTime) rec.bestTime = state.playFrames;
  }
  saveProfile();
  showRushResults(cleared);
}

function showRushResults(cleared) {
  const rush = state.bossRush;
  const rec = profile.bossRush || { bestTime: 0, bestScore: 0, clears: 0 };
  if (rushTitleEl) rushTitleEl.textContent = cleared ? 'BOSS RUSH CLEAR' : 'BOSS RUSH RESULT';
  if (rushSubEl) rushSubEl.textContent = cleared
    ? '全ボス撃破 ― 連戦制覇！'
    : `${rush ? rush.defeated : 0} / ${BOSS_RUSH_ORDER.length} 体撃破で力尽きた`;
  if (rushStatsEl) {
    const rows = [
      ['撃破ボス', `${rush ? rush.defeated : 0} / ${BOSS_RUSH_ORDER.length}`],
      ['SCORE', String(state.score).padStart(6, '0')],
      ['TIME', formatPlayTime(state.playFrames)],
      ['ベストタイム', rec.bestTime ? formatPlayTime(rec.bestTime) : '—'],
      ['ベストスコア', rec.bestScore.toLocaleString('ja-JP')],
    ];
    rushStatsEl.innerHTML = rows
      .map(([k, v]) => `<div class="ending-stat"><span>${k}</span><strong>${v}</strong></div>`)
      .join('');
  }
  if (rushPanel) rushPanel.classList.remove('hidden');
  playSfx('powerup');
}

function resolveCollisions() {
  for (const bullet of state.bullets) {
    const bulletBox = { x: bullet.x, y: bullet.y, w: bullet.laser ? 8 : bullet.orb ? 11 : 6, h: bullet.laser ? 20 : bullet.orb ? 11 : 10 };
    // Round 10: wreckage is solid — player fire dies on it (which is
    // also what makes it useful as a shield against enemy fire).
    let bulletSpent = false;
    for (const block of state.debrisBlocks) {
      if (block.dead) continue;
      if (!collide(bulletBox, debrisBlockBox(block))) continue;
      bullet.y = -100;
      bulletSpent = true;
      block.hp -= bullet.power;
      block.flash = 5;
      spawnParticles(bullet.x, bullet.y, { count: 3, colors: ['#ffffff', '#ffd166'], speed: 1.8, size: 1.4, gravity: 0.02 });
      if (block.hp <= 0) destroyDebrisBlock(block);
      break;
    }
    if (bulletSpent) continue;
    // Round 14: laid mines can be shot down (1 HP) — clearing a
    // path through the field is always an option.
    for (const mine of state.mines) {
      if (mine.dead) continue;
      if (!collide(bulletBox, { x: mine.x, y: mine.y, w: 26, h: 26 })) continue;
      bullet.y = -100;
      bulletSpent = true;
      mine.hp -= bullet.power;
      spawnParticles(bullet.x, bullet.y, { count: 3, colors: ['#ffffff', '#ff9fb0'], speed: 1.8, size: 1.4, gravity: 0.02 });
      if (mine.hp <= 0) destroyMine(mine);
      break;
    }
    if (bulletSpent) continue;
    // Round 20: METEOROS's meteors are solid too — they can be
    // shot down mid-flight for score, like mines with more drama.
    for (const m of state.meteors) {
      if (m.dead) continue;
      if (!collide(bulletBox, { x: m.x, y: m.y, w: m.r * 2, h: m.r * 2 })) continue;
      bullet.y = -100;
      bulletSpent = true;
      m.hp -= bullet.power;
      spawnParticles(bullet.x, bullet.y, { count: 3, colors: ['#ffffff', '#ffd166'], speed: 1.8, size: 1.4, gravity: 0.02 });
      if (m.hp <= 0) destroyMeteor(m, true);
      break;
    }
    if (bulletSpent) continue;
    for (const enemy of state.enemies) {
      if (enemy.dying !== undefined) continue;
      if (!collide(bulletBox, getEnemyBounds(enemy))) continue;
      bullet.y = -100;
      // Round 14: the shield mite's frontal plate eats player fire
      // while it lasts (player bullets all arrive from below, which
      // is exactly where the plate faces). The body only takes
      // damage once the plate cracks — bombs ignore the plate.
      if (enemy.type === 'shieldMite' && enemy.shieldHp > 0) {
        enemy.shieldHp -= bullet.power;
        enemy.flash = 3; enemy.hitShake = 2;
        spawnParticles(bullet.x, bullet.y, { count: 4, colors: ['#6ee7ff', '#ffffff'], speed: 2.2, size: 1.5, gravity: 0 });
        playSfx('shield');
        if (enemy.shieldHp <= 0) {
          state.effects.push({ x: enemy.x, y: enemy.y + 16, life: 16, maxLife: 16, color: '#6ee7ff', radius: 6, type: 'ring' });
          spawnParticles(enemy.x, enemy.y + 16, { count: 10, colors: ['#6ee7ff', '#aefcff', '#ffffff'], speed: 2.6, size: 1.8, gravity: 0.05 });
          addPopup(enemy.x, enemy.y + 28, 'SHIELD BREAK', '#6ee7ff');
        }
        continue;
      }
      enemy.hp -= bullet.power;
      enemy.flash = 5; enemy.hitShake = 4;
      spawnParticles(bullet.x, bullet.y, { count: 3, colors: ['#ffffff', '#ffe96d'], speed: 1.8, size: 1.4, gravity: 0.02 });
      if (enemy.hp <= 0) {
        // Kill handling (popups / explosion / drops) must run at the enemy's
        // real position before it is moved off-screen.
        onEnemyKilled(enemy);
        enemy.y = canvas.height + 120;
      }
    }

    if (state.boss) {
      if (state.boss.form === 'mother') {
        hitMotherWithBullet(state.boss, bullet, bulletBox);
      } else if (state.boss.form === 'guardian' || state.boss.form === 'cruiser' || state.boss.form === 'meteoros') {
        hitPartBossWithBullet(state.boss, bullet, bulletBox);
      } else {
        const bossBox = bossBodyBox(state.boss);
        if (typeof noiseV4BodyHit === 'function' ? noiseV4BodyHit(state.boss, bulletBox) : collide(bulletBox, bossBox)) {
          bullet.y = -100;
          state.boss.hp -= bullet.power;
          state.boss.flash = 4;
          spawnParticles(bullet.x, state.boss.y + 30, { count: 4, colors: ['#ff6ea9', '#ffffff', '#ffe96d'], speed: 2.2, size: 1.6, gravity: 0.03 });
          playSfx('bossHit');
        }
      }
    }
  }

  // Cull: dead enemies parked below the screen — plus, as defence in
  // depth, anything that somehow left play horizontally. Every spawn
  // point sits inside the canvas (wave rows, cruiser pods, boss
  // summons, splitter minis at the parent's position), so an enemy
  // more than 120px past a side edge is lost for good; keeping it in
  // the array would soft-lock the wave, which needs enemies === 0.
  compactInPlace(state.enemies, (e) => e.y < canvas.height + 90 && e.x > -120 && e.x < canvas.width + 120);

  const playerBox = getPlayerBounds();
  for (const bullet of state.enemyBullets) {
    // Round 16: the collision box follows the bullet kind — big
    // shells are genuinely bigger, needles genuinely thinner.
    const bSize = enemyBulletHitSize(bullet);
    // Round 10: wreckage absorbs enemy fire too — a block between
    // you and a drone is genuine cover.
    let absorbed = false;
    for (const block of state.debrisBlocks) {
      if (block.dead) continue;
      if (!collide({ x: bullet.x, y: bullet.y, w: bSize, h: bSize }, debrisBlockBox(block))) continue;
      bullet.y = canvas.height + 999;
      absorbed = true;
      spawnParticles(bullet.x, bullet.y, { count: 2, colors: ['#ff9fb0', '#ffffff'], speed: 1.4, size: 1.2, gravity: 0.02 });
      break;
    }
    if (absorbed) continue;
    if (collide(playerBox, { x: bullet.x, y: bullet.y, w: bSize, h: bSize })) {
      bullet.y = canvas.height + 999;
      playerHit();
      continue;
    }
    // Round 8 graze: the bullet missed the hitbox but passed within
    // GRAZE_RANGE of its edge (widened by the round-9 graze
    // upgrade). Distance is measured from the bullet centre to the
    // hitbox rectangle, so the ring hugs the ship.
    if (!bullet.grazed && state.player.invincible <= 0) {
      const gr = grazeRange();
      const gdx = Math.max(Math.abs(bullet.x - playerBox.x) - playerBox.w / 2, 0);
      const gdy = Math.max(Math.abs(bullet.y - playerBox.y) - playerBox.h / 2, 0);
      if ((gdx > 0 || gdy > 0) && gdx * gdx + gdy * gdy <= gr * gr) {
        bullet.grazed = true;
        onGraze(bullet);
      }
    }
  }

  for (const enemy of state.enemies) {
    if (enemy.dying !== undefined) continue;
    if (!collide(playerBox, getEnemyBounds(enemy))) continue;
    // Round 14: a kamikaze that reaches the ship goes off in its
    // face (the blast visual; the hit itself is the contact hit).
    if (enemy.type === 'kamikaze' && !enemy.detonated) {
      enemy.detonated = true;
      spawnExplosion(enemy.x, enemy.y, true);
      playSfx('explosion');
    }
    enemy.y = canvas.height + 120;
    playerHit();
  }

  // Round 14: touching a laid mine sets it off.
  for (const mine of state.mines) {
    if (mine.dead) continue;
    if (!collide(playerBox, { x: mine.x, y: mine.y, w: 26, h: 26 })) continue;
    destroyMine(mine, false);
    playerHit();
  }
  if (state.mines.some((m) => m.dead)) {
    compactInPlace(state.mines, (m) => !m.dead);
  }

  // Round 20: an unshot meteor that reaches the ship is a hit
  // like any other contact — and the meteor is spent doing it.
  for (const m of state.meteors) {
    if (m.dead) continue;
    if (!collide(playerBox, { x: m.x, y: m.y, w: m.r * 2, h: m.r * 2 })) continue;
    destroyMeteor(m, false);
    playerHit();
  }
  if (state.meteors.some((m) => m.dead)) {
    compactInPlace(state.meteors, (m) => !m.dead);
  }

  // Round 10: flying into wreckage wrecks the block and the ship
  // alike. The crash grants no salvage (no score / purification) —
  // and under a shield the ship simply smashes through.
  for (const block of state.debrisBlocks) {
    if (block.dead) continue;
    if (!collide(playerBox, debrisBlockBox(block))) continue;
    destroyDebrisBlock(block, false);
    playerHit();
  }

  if (state.boss) {
    const bossBox = bossBodyBox(state.boss);
    if (typeof noiseV4BodyHit === 'function' ? noiseV4BodyHit(state.boss, playerBox) : collide(playerBox, bossBox)) playerHit();

    if (state.boss.hp <= 0) {
      const defeatedForm = state.boss.form;
      if (defeatedForm === 'mother') {
        // Secret boss down: explosions walk the whole hull and a
        // large score bonus lands before the stage-clear flow.
        for (const [dx, dy] of [[-130, 10], [-64, -14], [0, 16], [64, -14], [130, 10], [0, -30]]) {
          spawnExplosion(state.boss.x + dx, state.boss.y + dy, true);
        }
        const bonus = state.boss.scoreBonus || 0;
        state.score += bonus;
        addPopup(state.boss.x, state.boss.y - 44, `+${bonus}`, '#ffd700');
      }
      if (defeatedForm === 'noiseCore') {
        // Round 11: the core comes apart in a ring of bursts, and
        // the finale bonus lands before the ending takes over.
        for (const [dx, dy] of [[-70, 0], [70, 0], [0, -40], [0, 40], [-44, -30], [44, 30]]) {
          spawnExplosion(state.boss.x + dx, state.boss.y + dy, true);
        }
        const bonus = state.boss.scoreBonus || 0;
        state.score += bonus;
        addPopup(state.boss.x, state.boss.y - 56, `+${bonus}`, '#ffd700');
      }
      if (defeatedForm === 'meteoros') {
        // Round 20/21: the fortress dies the way it lived — big.
        // Bursts walk the whole 420-wide trident hull (pods,
        // core, cannon) before it goes.
        for (const [dx, dy] of [[-159, 46], [159, 46], [-120, -60], [120, -60], [0, -26], [0, 120], [-190, -10], [190, -10]]) {
          spawnExplosion(state.boss.x + dx, state.boss.y + dy, true);
        }
      }
      spawnExplosion(state.boss.x, state.boss.y, true);
      spawnExplosion(state.boss.x - 40, state.boss.y + 10, true);
      spawnExplosion(state.boss.x + 40, state.boss.y - 6, true);
      addPopup(state.boss.x, state.boss.y, 'BOSS DOWN!', '#ffe96d');
      state.shake = Math.max(state.shake, 16);
      state.boss = null;
      // Round 20: a dead fortress leaves no sky hazards behind.
      state.meteors = [];
      state.meteorWarns = [];
      playSfx('bossExplosion');
      // Round 12: boss kills are lifetime stats (the mother core has
      // its own counter on top of the generic one).
      profile.stats.bossKills += 1;
      if (defeatedForm === 'mother') profile.stats.motherKills += 1;
      addMissionProgress('boss', 1);
      checkAchievements();
      saveProfile();
      // Round 8: the boss kill lands with a freeze + slow beat, and
      // completes the sector's purification before the stage rolls.
      triggerHitStop(6);
      triggerSlowMo(0.3, 18);
      // Round 11: with NOISE gone the compression lifts at once —
      // the ending plays over a fully restored world.
      state.purifySuppress = 0;
      // Round 23: in the boss rush a defeat feeds the gauntlet
      // instead — no purification completion (no sectors here),
      // no campaign ending for the rush's NOISE本体, no stage
      // advance, and no campaign save (saveProgress also guards).
      if (state.bossRush) {
        rushOnBossDefeated();
      } else {
        completePurification();
        // Round 11: the final boss does not advance to stage 13 —
        // it ends the campaign.
        if (defeatedForm === 'noiseCore') startCampaignEnding();
        else advanceAfterWaveClear();
      }
    }
  } else if (state.enemies.length === 0 && state.spawnQueue.length === 0 && pendingEnemySpawns.length === 0) {
    // Round 15: an empty field is not a clear while the spawn
    // queue still holds unreleased enemies (or a splitter's minis
    // are still queued to appear). Mines and debris never count —
    // they live outside the enemies array on purpose.
    advanceAfterWaveClear();
  }

  // Fix v12: pickups test against the full sprite box, not the
  // small damage core — flying close enough to brush an item with
  // a wingtip still collects it.
  const pickupBox = getPlayerSpriteBounds();
  for (const power of state.powerups) {
    // Round 22: a bomb item is NOT consumed while the stock sits
    // at bombCap(). It used to vanish with its "BOMB" popup and
    // sound while the count never moved, which read as pickups
    // being broken — and a run first saturates its bombs right
    // around the stage-3 boss (2 at start, +1 per stage clear,
    // cap 5), so that is where it started to look stage-linked.
    // Leaving the item falling lets the player collect it after
    // spending a bomb.
    if (power.kind === 'bomb' && state.bombs >= bombCap()) continue;
    if (!collide(pickupBox, { x: power.x, y: power.y, w: 16, h: 16 })) continue;
    addPopup(power.x, power.y - 12, power.kind.toUpperCase(), '#7bd9ff');
    spawnParticles(power.x, power.y, { count: 10, colors: ['#7bd9ff', '#ffffff'], speed: 2, size: 1.8, gravity: 0 });
    power.y = canvas.height + 100;
    applyPowerup(power.kind);
  }

  compactInPlace(state.powerups, (p) => p.y < canvas.height + 40);
  // Round 10: sweep wreckage destroyed this pass.
  if (state.debrisBlocks.some((b) => b.dead)) {
    compactInPlace(state.debrisBlocks, (b) => !b.dead);
  }
  if (state.comboTimer > 0) state.comboTimer -= 1;
  else state.combo = 1;
}

function drawStarLayers(alphaMul = 1) {
  const shades = ['rgba(120,160,255,', 'rgba(170,220,255,', 'rgba(255,255,255,'];
  // Round 8: a corrupted sector has fewer, dimmer stars; they come
  // back as purification rises. Stars past the fraction still scroll
  // (positions update) so the field is evenly spread when they fade in.
  const tier = state.started ? purificationTier(renderPurification()) : 4;
  const frac = PURIFY_STAR_FRAC[tier];
  const puriAlpha = PURIFY_STAR_ALPHA[tier];
  // Round 18: performance mode draws half the stars (positions
  // still scroll for all of them, so nothing bunches up).
  // Phase 3: the fraction is the preset's starFrac (LIGHT = 0.5).
  const perfFrac = qualityPreset().starFrac;
  state.starLayers.forEach((layer, li) => {
    const limit = Math.floor(layer.length * frac * perfFrac);
    for (let i = 0; i < layer.length; i += 1) {
      const star = layer[i];
      // Review R03: scroll by elapsed time (frameGf), not per
      // rAF — the field falls at the same px/s at any refresh
      // rate (identical at 60 Hz).
      star.y += star.speed * frameGf;
      if (star.y > canvas.height) { star.y = -3; star.x = drawRandom() * canvas.width; }
      if (i >= limit) continue;
      ctx.fillStyle = `${shades[li]}${(0.35 + li * 0.3) * alphaMul * puriAlpha})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  });
}
// Nebula colour blobs are pre-rendered to an offscreen canvas once
// per stage/theme (radial gradients every frame were the expensive
// part); the layer then scrolls very slowly under the stars.
function getNebulaLayer() {
  const key = `${currentTheme()}:${state.stage}`;
  if (state.nebulaCache && state.nebulaCache.key === key) return state.nebulaCache.canvas;
  const off = document.createElement('canvas');
  off.width = canvas.width;
  off.height = canvas.height;
  const octx = off.getContext('2d');
  for (const blob of state.nebulaBlobs) {
    const rg = octx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.r);
    rg.addColorStop(0, `${blob.hue}55`); rg.addColorStop(1, `${blob.hue}00`);
    octx.fillStyle = rg;
    octx.beginPath(); octx.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2); octx.fill();
  }
  state.nebulaCache = { key, canvas: off };
  return off;
}

// Far-back ringed planet for the nebula sector; drifts almost
// imperceptibly so the scene feels deep rather than flat.
function drawNebulaPlanet() {
  const now = performance.now();
  const px = 508 + Math.sin(now * 0.00011) * 6;
  const py = 150 + Math.sin(now * 0.00007) * 9;
  ctx.save();
  ctx.globalAlpha = 0.85;
  const pg = ctx.createRadialGradient(px - 18, py - 20, 6, px, py, 58);
  pg.addColorStop(0, '#3d2a6e'); pg.addColorStop(0.6, '#241a4d'); pg.addColorStop(1, '#120b2e');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.arc(px, py, 54, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,150,255,0.38)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(px, py, 96, 22, -0.32, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,220,255,0.22)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px, py, 109, 27, -0.32, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// Far nebula layer: bigger, dimmer blobs on a second pre-rendered
// canvas, scrolling at a different speed than the near layer so the
// nebula itself has internal parallax.
function getNebulaLayerFar() {
  const key = `${currentTheme()}:${state.stage}`;
  if (state.nebulaCacheFar && state.nebulaCacheFar.key === key) return state.nebulaCacheFar.canvas;
  const off = document.createElement('canvas');
  off.width = canvas.width;
  off.height = canvas.height;
  const octx = off.getContext('2d');
  state.nebulaBlobs.forEach((blob, i) => {
    const bx = (blob.x + 190 + i * 67) % canvas.width;
    const by = (blob.y + 260 + i * 41) % canvas.height;
    const br = blob.r * 1.55;
    const rg = octx.createRadialGradient(bx, by, 0, bx, by, br);
    rg.addColorStop(0, `${blob.hue}30`); rg.addColorStop(1, `${blob.hue}00`);
    octx.fillStyle = rg;
    octx.beginPath(); octx.arc(bx, by, br, 0, Math.PI * 2); octx.fill();
  });
  state.nebulaCacheFar = { key, canvas: off };
  return off;
}

// A second, farther celestial silhouette: a small dim moon/planet
// drifting much slower than each theme's main body.
function drawFarMoon(x, y, r, tint) {
  const now = performance.now();
  const mx = x + Math.sin(now * 0.00005) * 4;
  const my = y + Math.cos(now * 0.00004) * 3;
  ctx.save();
  ctx.globalAlpha = 0.55;
  const mg = ctx.createRadialGradient(mx - r * 0.3, my - r * 0.3, r * 0.2, mx, my, r);
  mg.addColorStop(0, tint); mg.addColorStop(1, 'rgba(10,12,26,0.9)');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------- Round 14: AEGIS ring far layer ----------
// The sector's anchor, hanging in the upper area of every stage:
// a ringed planet with the AEGIS orbital defense ring around it
// (the sprite-lab composition). Pre-rendered once per stage hue;
// drawn with a slow sinusoidal drift — the far layers' own trick —
// so it lingers instead of flowing away (its effective scroll is
// ~0.05x the near starfield). It is drawn inside the theme
// backgrounds, so the purification pixelation pass transforms it
// with everything else: chunky and grey at 0%, vivid at 100%.
const AEGIS_HUES = [
  { planet: '#34619f', planetHi: '#3f74c9', planetLo: '#1d3163', ring: '#5a3d99', glow: 'rgba(143,168,255,' },
  { planet: '#1f7a72', planetHi: '#2fa398', planetLo: '#0f3d3a', ring: '#2a6e5a', glow: 'rgba(120,255,220,' },
  { planet: '#8a5a20', planetHi: '#b57e2e', planetLo: '#4a2f0e', ring: '#7a4a2b', glow: 'rgba(255,210,140,' },
  { planet: '#7a2a5e', planetHi: '#a03a7e', planetLo: '#40102f', ring: '#5e2a6e', glow: 'rgba(255,150,220,' },
  // Round 15: the crystal field's violet.
  { planet: '#6a3fb5', planetHi: '#8a5cd6', planetLo: '#2e1a5e', ring: '#4a2a7a', glow: 'rgba(190,140,255,' },
];
// Round 15: the AEGIS planet's hue follows the stage's theme
// (the nebula theme keeps the older per-stage rotation).
function aegisHueIndex() {
  switch (currentTheme()) {
    case 'grid': return 0;
    case 'abyss': return 1;
    case 'sunset': return 2;
    case 'crystal': return 4;
    default: return ((state.stage - 1) % 4 + 4) % 4;
  }
}
let aegisCache = null;
function getAegisLayer() {
  const hueIdx = aegisHueIndex();
  const key = `aegis:${hueIdx}`;
  if (aegisCache && aegisCache.key === key) return aegisCache.canvas;
  const hue = AEGIS_HUES[hueIdx];
  const off = document.createElement('canvas');
  off.width = 480; off.height = 360;
  const g = off.getContext('2d');
  const cx = 240, cy = 158, r = 92;
  // halo
  const halo = g.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.3);
  halo.addColorStop(0, `${hue.glow}0.28)`); halo.addColorStop(1, `${hue.glow}0)`);
  g.fillStyle = halo;
  g.fillRect(0, 0, off.width, off.height);
  // back ring (behind the planet)
  g.strokeStyle = hue.ring; g.lineWidth = 9; g.globalAlpha = 0.8;
  g.beginPath(); g.ellipse(cx, cy, r * 1.9, 26, -0.32, 0, Math.PI * 2); g.stroke();
  g.globalAlpha = 1;
  // planet body
  const pg = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.15, cx, cy, r);
  pg.addColorStop(0, hue.planetHi); pg.addColorStop(0.55, hue.planet); pg.addColorStop(1, hue.planetLo);
  g.fillStyle = pg;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  // surface shading bands, clipped to the disc
  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
  g.fillStyle = hue.planetLo; g.globalAlpha = 0.35;
  g.beginPath(); g.ellipse(cx + r * 0.3, cy + r * 0.45, r * 0.62, r * 0.3, 0.3, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.22; g.fillStyle = hue.planetHi;
  g.beginPath(); g.ellipse(cx - r * 0.4, cy - r * 0.5, r * 0.5, r * 0.24, 0.3, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;
  g.restore();
  // front ring (over the planet's lower face)
  g.strokeStyle = 'rgba(190,220,255,0.55)'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(cx, cy, r * 1.9, 26, -0.32, Math.PI * 0.95, Math.PI * 1.95); g.stroke();
  g.strokeStyle = 'rgba(120,220,255,0.25)'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(cx, cy, r * 2.05, 31, -0.32, Math.PI * 0.95, Math.PI * 1.95); g.stroke();
  // the AEGIS defense ring: a wide thin orbit with station nodes
  g.strokeStyle = 'rgba(160,200,255,0.35)'; g.lineWidth = 1.6;
  g.beginPath(); g.ellipse(cx, cy, 218, 54, -0.32, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const ex = Math.cos(a) * 218, ey = Math.sin(a) * 54;
    const nx = cx + ex * Math.cos(-0.32) - ey * Math.sin(-0.32);
    const ny = cy + ex * Math.sin(-0.32) + ey * Math.cos(-0.32);
    g.fillStyle = '#1c2a4a';
    g.fillRect(nx - 5, ny - 3, 10, 6);
    g.fillStyle = '#cfe9ff';
    g.fillRect(nx - 5, ny - 3, 10, 1.6);
    g.fillStyle = i % 2 ? '#ff5b74' : '#6ee7ff';
    g.fillRect(nx - 1, ny + 1, 2, 2);
  }
  // Round 15: the lone station mast that used to sit lower-left
  // read as a little ship and is gone. In its place the
  // composition gets natural clutter only: a small asteroid
  // cluster where the mast stood, rocky debris chunks scattered
  // along the defense ring, and a soft dust cloud low on the
  // right. (The ring's own station nodes stay — they are part of
  // the ring structure, not free-floating hulls.) All positions
  // are seeded, so the layer is identical every frame.
  const rng = mulberry32(seedFromString(`aegis-debris-${hueIdx}`));
  const rockPoly = (gx, gy, size, seedPts) => {
    g.beginPath();
    for (let k = 0; k < seedPts.length; k += 1) {
      const a = (k / seedPts.length) * Math.PI * 2;
      const rr = size * seedPts[k];
      const px = gx + Math.cos(a) * rr;
      const py = gy + Math.sin(a) * rr;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = 'rgba(16,22,40,0.92)';
    g.fill();
    g.strokeStyle = `${hue.glow}0.4)`;
    g.lineWidth = 1.4;
    g.stroke();
  };
  // asteroid cluster, lower-left
  const clusterPts = Array.from({ length: 8 }, () => 0.6 + rng() * 0.45);
  rockPoly(66, 302, 21, clusterPts);
  rockPoly(94, 318, 12, clusterPts.map((p) => 1.1 - p * 0.3));
  rockPoly(44, 322, 9, clusterPts.map((p) => 0.5 + p * 0.4));
  // ring debris: small chunks riding just inside/outside the ring
  for (let i = 0; i < 9; i += 1) {
    const a = rng() * Math.PI * 2;
    const rr = 218 + (rng() - 0.5) * 36;
    const ex = Math.cos(a) * rr, ey = Math.sin(a) * (54 + (rng() - 0.5) * 10);
    const nx = cx + ex * Math.cos(-0.32) - ey * Math.sin(-0.32);
    const ny = cy + ex * Math.sin(-0.32) + ey * Math.cos(-0.32);
    if (ny > cy + 40 && nx > cx - 40) continue; // keep the front-bottom arc clear of clutter
    rockPoly(nx, ny, 3 + rng() * 5, clusterPts);
  }
  // dust cloud, lower-right: a soft hue-tinted nebula wisp
  const dust = g.createRadialGradient(392, 306, 4, 392, 306, 74);
  dust.addColorStop(0, `${hue.glow}0.16)`); dust.addColorStop(1, `${hue.glow}0)`);
  g.fillStyle = dust;
  g.fillRect(300, 220, 180, 140);
  aegisCache = { key, canvas: off };
  return off;
}

function drawAegisLayer(alpha = 0.92) {
  const img = getAegisLayer();
  const now = performance.now();
  const cx = 428 + Math.sin(now * 0.00005) * 6;
  const cy = 148 + Math.sin(now * 0.00007) * 8;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(now * 0.00003) * 0.02);
  ctx.drawImage(img, -240, -180);
  ctx.restore();
}

function drawNebulaBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#1a2a70'); g.addColorStop(1, '#080b1f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Round 14: the AEGIS ring planet anchors every sector's sky
  // (it replaces this theme's old procedural ringed planet).
  drawAegisLayer(0.92);
  drawFarMoon(96, 92, 15, '#cfd8ff');
  const far = getNebulaLayerFar();
  const oyFar = (state.time * 0.05) % canvas.height;
  ctx.drawImage(far, 0, -oyFar);
  ctx.drawImage(far, 0, canvas.height - oyFar);
  const layer = getNebulaLayer();
  const oy = (state.time * 0.12) % canvas.height;
  ctx.drawImage(layer, 0, -oy);
  ctx.drawImage(layer, 0, canvas.height - oy);
  drawStarLayers(1);
}

// Far-back wireframe moon for the grid layer: outline + latitude /
// longitude ellipses, drifting a few pixels over a long period.
function drawGridMoon() {
  const now = performance.now();
  const mx = 118 + Math.sin(now * 0.00007) * 5;
  const my = 106 + Math.cos(now * 0.00009) * 5;
  const r = 62;
  ctx.save();
  ctx.fillStyle = 'rgba(83,220,255,0.05)';
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(83,220,255,0.4)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.stroke();
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(mx, my + f * r, r * Math.sqrt(1 - f * f), Math.max(4, r * 0.32 * Math.sqrt(1 - f * f)), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(mx, my, r * 0.34, r, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawGridBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#02101c'); g.addColorStop(0.45, '#032230'); g.addColorStop(1, '#050a18');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Round 14: AEGIS ring instead of the wireframe moon.
  drawAegisLayer(0.85);
  drawFarMoon(540, 128, 12, '#9adcff');
  drawStarLayers(0.35);
  const horizon = 150; const cx = canvas.width / 2; const t = (performance.now() * 0.05) % 1;
  ctx.strokeStyle = 'rgba(83, 220, 255, 0.28)'; ctx.lineWidth = 1;
  // perspective verticals converging to a vanishing point
  for (let i = -10; i <= 10; i += 1) {
    ctx.beginPath(); ctx.moveTo(cx + i * 14, horizon); ctx.lineTo(cx + i * 92, canvas.height); ctx.stroke();
  }
  // horizontal lines rushing toward the viewer, spacing grows with depth
  for (let i = 0; i < 12; i += 1) {
    const d = ((i + t) / 12);
    const y = horizon + d * d * (canvas.height - horizon);
    ctx.globalAlpha = 0.12 + d * 0.35;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const hg = ctx.createLinearGradient(0, horizon - 30, 0, horizon + 40);
  hg.addColorStop(0, 'rgba(83,220,255,0)'); hg.addColorStop(0.5, 'rgba(83,220,255,0.20)'); hg.addColorStop(1, 'rgba(83,220,255,0)');
  ctx.fillStyle = hg; ctx.fillRect(0, horizon - 30, canvas.width, 70);
}

function drawSunsetBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#4b1f4f'); g.addColorStop(0.55, '#ff6f61'); g.addColorStop(1, '#1d1d3f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Big low sun with retro banding: the disc is clipped, then stripes
  // of the sky gradient are painted back over it, widening downward.
  const sx = canvas.width / 2;
  const sy = 308;
  const sr = 128;
  const halo = ctx.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 2.1);
  halo.addColorStop(0, 'rgba(255,190,110,0.35)'); halo.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - sr * 2.1, sy - sr * 2.1, sr * 4.2, sr * 4.2);
  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,216,130,0.6)';
  ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  ctx.fillStyle = g;
  let by = sy - sr + 30;
  let gap = 2.5;
  while (by < sy + sr) {
    ctx.fillRect(sx - sr, by, sr * 2, gap);
    by += 16 + gap;
    gap += 1.7;
  }
  ctx.restore();
  // Round 14: the AEGIS ring hangs over the sunset too, dimmed by
  // the glare (lower alpha than in the darker themes).
  drawAegisLayer(0.55);
  drawFarMoon(92, 118, 14, '#ffe9c9');
  drawStarLayers(0.55);
}

// ---------- Round 15: crystal field theme ----------
// A violet crystal belt: translucent shards hang in the far
// field, pre-rendered per stage (like the nebula layers) and
// scrolled at two depths. The AEGIS planet wears the crystal
// hue (aegisHueIndex), and the whole stack still passes through
// the purification pixelation like every other theme.
let crystalCache = null;
function getCrystalLayer() {
  const key = `crystal:${state.stage}`;
  if (crystalCache && crystalCache.key === key) return crystalCache.canvas;
  const off = document.createElement('canvas');
  off.width = canvas.width;
  off.height = canvas.height;
  const g = off.getContext('2d');
  const rng = mulberry32(seedFromString(`crystal-${state.stage}`));
  const tints = ['167,139,250', '103,232,249', '240,171,252', '139,92,246'];
  const shard = (x, y, w, h, tint, alpha) => {
    g.save();
    g.translate(x, y);
    g.rotate((rng() - 0.5) * 0.5);
    g.beginPath();
    g.moveTo(0, -h);
    g.lineTo(w, -h * 0.25);
    g.lineTo(w * 0.55, h);
    g.lineTo(-w * 0.55, h);
    g.lineTo(-w, -h * 0.25);
    g.closePath();
    g.fillStyle = `rgba(${tint},${alpha})`;
    g.fill();
    g.strokeStyle = `rgba(${tint},${alpha + 0.25})`;
    g.lineWidth = 1.4;
    g.stroke();
    // facet line down the middle
    g.beginPath(); g.moveTo(0, -h); g.lineTo(0, h); g.stroke();
    g.restore();
  };
  for (let i = 0; i < 9; i += 1) {
    shard(30 + rng() * (canvas.width - 60), rng() * canvas.height, 7 + rng() * 10, 26 + rng() * 44, tints[i % tints.length], 0.10 + rng() * 0.12);
  }
  for (let i = 0; i < 5; i += 1) {
    shard(40 + rng() * (canvas.width - 80), rng() * canvas.height, 13 + rng() * 12, 48 + rng() * 60, tints[(i + 1) % tints.length], 0.16 + rng() * 0.1);
  }
  crystalCache = { key, canvas: off };
  return off;
}

function drawCrystalBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#1c0b38'); g.addColorStop(0.55, '#2a1052'); g.addColorStop(1, '#0a0618');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawAegisLayer(0.9);
  drawFarMoon(96, 96, 13, '#d9c8ff');
  const layer = getCrystalLayer();
  const oy = (state.time * 0.07) % canvas.height;
  ctx.drawImage(layer, 0, -oy);
  ctx.drawImage(layer, 0, canvas.height - oy);
  drawStarLayers(0.9);
}

// ---------- Round 15: abyss theme ----------
// Deep space at its darkest: a near-black sky, the AEGIS planet
// dimmed to a silhouette anchor, and one distant spiral galaxy
// pre-rendered in the far corner. Stars stay sparse and faint —
// the dark-sector gimmick is a different thing (a veil over
// gameplay); this is just a very dark, quiet sector.
let galaxyCache = null;
function getGalaxyLayer() {
  if (galaxyCache) return galaxyCache;
  const off = document.createElement('canvas');
  off.width = 340;
  off.height = 340;
  const g = off.getContext('2d');
  const cx = 170, cy = 170;
  const core = g.createRadialGradient(cx, cy, 2, cx, cy, 60);
  core.addColorStop(0, 'rgba(255,244,214,0.85)');
  core.addColorStop(0.35, 'rgba(214,196,255,0.35)');
  core.addColorStop(1, 'rgba(160,140,255,0)');
  g.fillStyle = core;
  g.fillRect(0, 0, 340, 340);
  // spiral arms: translucent ellipses rotated around the core
  const rng = mulberry32(seedFromString('abyss-galaxy'));
  for (let arm = 0; arm < 3; arm += 1) {
    for (let i = 0; i < 16; i += 1) {
      const t = i / 16;
      const a = arm * (Math.PI * 2 / 3) + t * 2.4;
      const r = 18 + t * 118;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 0.62;
      const s = 12 * (1 - t * 0.55);
      const blob = g.createRadialGradient(x, y, 0, x, y, s);
      const tint = i % 3 === 0 ? '186,164,255' : '140,170,255';
      blob.addColorStop(0, `rgba(${tint},${0.20 - t * 0.1})`);
      blob.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = blob;
      g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
    }
  }
  // a dusting of the galaxy's own stars
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 60; i += 1) {
    const a = rng() * Math.PI * 2;
    const r = Math.pow(rng(), 1.6) * 130;
    g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62, 1.3, 1.3);
  }
  galaxyCache = off;
  return off;
}

function drawAbyssBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#02030c'); g.addColorStop(0.6, '#030309'); g.addColorStop(1, '#000105');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const now = performance.now();
  ctx.save();
  ctx.globalAlpha = 0.85;
  const gx = 128 + Math.sin(now * 0.00004) * 5;
  const gy = 132 + Math.cos(now * 0.00003) * 4;
  ctx.translate(gx, gy);
  ctx.rotate(-0.5);
  ctx.drawImage(getGalaxyLayer(), -170, -170);
  ctx.restore();
  drawAegisLayer(0.5);
  drawStarLayers(0.8);
}

function drawBackground() {
  const theme = currentTheme();
  if (theme === 'grid') drawGridBackground();
  else if (theme === 'sunset') drawSunsetBackground();
  else if (theme === 'crystal') drawCrystalBackground();
  else if (theme === 'abyss') drawAbyssBackground();
  else drawNebulaBackground();
}

// ---------- Round 8: purification background ----------
// Below tier 4 during a run, the background scene (theme + drift
// clusters + debris) is rendered into a small offscreen buffer at
// the tier's resolution and blitted back up with smoothing off, so
// the whole world reads as coarse pixels. A grey wash and a few
// glitch slices sit on top, both weakening as the tier rises. Only
// the background is pixelated: ships, bullets and text are drawn
// afterwards at full resolution.
// Round 26: the scene used to be drawn at full resolution on the
// main canvas and then downscaled into the buffer
// (bctx.drawImage(canvas, ...)). Phase 1 profiling showed that
// readback is ~90% of in-frame CPU: it forces a full-canvas flush
// and scaled copy every frame. The scene is now drawn directly
// into the buffer under a scale transform — the same draw calls in
// the same logical coordinates, rasterised at 1/64..1/4 of the
// pixels — and the main canvas only receives the upscale blit.
// The displayed result is the same coarse-pixel scene (the buffer
// content is what was always shown; the full-res render was only
// ever an intermediate). The Round 18 perf-mode snapshot throttle
// existed to amortise the readback and is gone with it: the scene
// renders into the buffer every frame in both modes, which is
// still strictly less work than the old throttled path (a full-res
// scene render plus a readback every third frame).
let bgPixCanvas = null;
let bgPixCtx = null;

function drawPurificationGlitch(tier) {
  const strength = [1, 0.72, 0.45, 0.2][tier];
  // Horizontal slice offsets sampled from the pixelated buffer.
  const sliceCount = Math.round(4 * strength);
  for (let i = 0; i < sliceCount; i += 1) {
    if (drawRandom() > 0.75) continue;
    const y = Math.floor(drawRandom() * canvas.height);
    const h = 3 + Math.floor(drawRandom() * 16);
    const dx = Math.round((drawRandom() - 0.5) * 44 * strength);
    const sy = Math.floor((y / canvas.height) * bgPixCanvas.height);
    const sh = Math.max(1, Math.floor((h / canvas.height) * bgPixCanvas.height));
    ctx.drawImage(bgPixCanvas, 0, sy, bgPixCanvas.width, sh, dx, y, canvas.width, h);
  }
  // Mosaic noise blocks.
  const blocks = Math.round(7 * strength);
  for (let i = 0; i < blocks; i += 1) {
    if (drawRandom() > 0.6) continue;
    const s = 6 + drawRandom() * 30;
    ctx.fillStyle = drawRandom() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(drawRandom() * canvas.width, drawRandom() * canvas.height, s, s * 0.6);
  }
}

function drawSceneLayers() {
  drawBackground();
  drawDriftClusters();
  // Round 18: performance mode drops the mid debris layer (the
  // AEGIS planet, drift clusters and purification tiers stay).
  // Phase 3: only the LIGHT preset drops it.
  if (qualityPreset().debris) drawDebris();
}

function drawPurifiedBackground() {
  const tier = purificationTier(renderPurification());
  if (!state.started || tier >= 4) {
    // Title screen and fully purified sectors: the scene goes
    // straight onto the main canvas at full resolution, exactly
    // as before (screen shake, when active, applies to it via
    // the transform frame() set).
    drawSceneLayers();
    return;
  }
  const scale = PURIFY_BG_SCALES[tier];
  const w = Math.max(2, Math.round(canvas.width * scale));
  const h = Math.max(2, Math.round(canvas.height * scale));
  if (!bgPixCanvas) bgPixCanvas = document.createElement('canvas');
  if (bgPixCanvas.width !== w || bgPixCanvas.height !== h) {
    bgPixCanvas.width = w;
    bgPixCanvas.height = h;
  }
  if (!bgPixCtx) bgPixCtx = bgPixCanvas.getContext('2d');
  // Render the scene into the buffer. The scene functions draw
  // through the global `ctx` in logical canvas coordinates, so
  // point it at the buffer under a scale transform for the
  // duration; every theme opens with a full-canvas fill, so the
  // buffer needs no clearing. Note the buffer render ignores the
  // main canvas's screen-shake transform — the old snapshot path
  // behaved the same way (its upscale blit reset the transform),
  // so the pixelated background never shook. Unchanged.
  const mainCtx = ctx;
  ctx = bgPixCtx;
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  drawSceneLayers();
  ctx.restore();
  ctx = mainCtx;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bgPixCanvas, 0, 0, canvas.width, canvas.height);
  // Colour wash: a corrupted sector is grey and flat; colour returns
  // with the tier.
  const wash = [0.34, 0.24, 0.14, 0.05][tier];
  if (wash > 0) {
    ctx.fillStyle = `rgba(14,18,32,${wash})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  drawPurificationGlitch(tier);
  ctx.restore();
}

// Mid layer: dark asteroid silhouettes drifting between the far
// background and the gameplay plane.
function drawDebris() {
  ctx.save();
  for (const rock of state.debris) {
    // Review R03: drift by elapsed time (frameGf), not per rAF.
    rock.y += rock.speed * frameGf;
    rock.x += rock.drift * frameGf;
    if (rock.y - rock.size > canvas.height) { rock.y = -rock.size; rock.x = drawRandom() * canvas.width; }
    if (rock.x < -40) rock.x = canvas.width + 30;
    if (rock.x > canvas.width + 40) rock.x = -30;
    ctx.beginPath();
    for (let k = 0; k < rock.pts.length; k += 1) {
      const a = (k / rock.pts.length) * Math.PI * 2;
      const rr = rock.size * rock.pts[k];
      const px = rock.x + Math.cos(a) * rr;
      const py = rock.y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(13,17,30,0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,180,230,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

// Distant asteroid clusters at mid-far depth, pre-rendered once
// and drifting very slowly. (Round 15: these replace the old
// capital-ship "fleet" silhouettes, which read as background
// ships and broke the scene's spell — rocks and rubble only.)
function getDriftClusterLayer() {
  if (state.driftCache) return state.driftCache;
  const off = document.createElement('canvas');
  off.width = 220;
  off.height = 110;
  const octx = off.getContext('2d');
  const rng = mulberry32(seedFromString('drift-cluster'));
  const rock = (gx, gy, size) => {
    const pts = Array.from({ length: 9 }, () => 0.58 + rng() * 0.5);
    octx.beginPath();
    pts.forEach((p, k) => {
      const a = (k / pts.length) * Math.PI * 2;
      const px = gx + Math.cos(a) * size * p;
      const py = gy + Math.sin(a) * size * p * 0.82;
      if (k === 0) octx.moveTo(px, py); else octx.lineTo(px, py);
    });
    octx.closePath();
    octx.fillStyle = 'rgba(10,14,26,1)';
    octx.fill();
    octx.strokeStyle = 'rgba(150,180,230,0.35)';
    octx.lineWidth = 1.5;
    octx.stroke();
    // a lit crater dimple so the rock reads as a rock, not a blob
    octx.fillStyle = 'rgba(150,180,230,0.13)';
    octx.beginPath(); octx.arc(gx - size * 0.25, gy - size * 0.2, size * 0.22, 0, Math.PI * 2); octx.fill();
  };
  rock(70, 52, 34);
  rock(128, 40, 24);
  rock(160, 66, 17);
  rock(38, 74, 14);
  rock(112, 78, 11);
  // pebbles trailing off the cluster
  for (let i = 0; i < 7; i += 1) rock(16 + rng() * 190, 12 + rng() * 88, 2.5 + rng() * 3.5);
  state.driftCache = off;
  return off;
}

function drawDriftClusters() {
  const img = getDriftClusterLayer();
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (const rock of state.driftRocks) {
    // Review R03: drift by elapsed time (frameGf), not per rAF.
    rock.y += rock.speed * frameGf;
    if (rock.y - 60 > canvas.height) { rock.y = -120; rock.x = 40 + drawRandom() * (canvas.width - 260); }
    ctx.drawImage(img, rock.x, rock.y, 220 * rock.s, 110 * rock.s);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Near-camera rocks: two bigger, slightly faster silhouettes that
// stay near the screen edges so the centre of the fight stays clear.
function drawNearDebris() {
  ctx.save();
  for (const rock of state.debrisNear) {
    // Review R03: drift by elapsed time (frameGf), not per rAF.
    rock.y += rock.speed * frameGf;
    rock.x += rock.drift * frameGf;
    if (rock.y - rock.size > canvas.height) {
      rock.y = -rock.size;
      rock.x = drawRandom() < 0.5 ? 16 + drawRandom() * 64 : canvas.width - 80 + drawRandom() * 64;
    }
    ctx.beginPath();
    for (let k = 0; k < rock.pts.length; k += 1) {
      const a = (k / rock.pts.length) * Math.PI * 2;
      const rr = rock.size * rock.pts[k];
      const px = rock.x + Math.cos(a) * rr;
      const py = rock.y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(10,13,24,0.5)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,180,230,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

// Foreground: sparse fast dust streaks close to the camera. Kept
// tiny and translucent so they sell speed without hiding gameplay.
function drawDust() {
  ctx.save();
  ctx.fillStyle = '#cfe9ff';
  // Round 18: performance mode draws every other mote (all of
  // them still fall, so the field stays evenly spread).
  // Phase 3: the stride is the preset's dustStride (LIGHT = 2,
  // the same every-other-mote pattern).
  const stride = qualityPreset().dustStride;
  let idx = 0;
  for (const d of state.dust) {
    // Review R03: fall by elapsed time (frameGf), not per rAF.
    d.y += d.speed * frameGf;
    if (d.y > canvas.height + 4) { d.y = -4; d.x = drawRandom() * canvas.width; }
    idx += 1;
    if (stride > 1 && idx % stride === 0) continue;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(d.x, d.y, d.size, d.size * 3.2);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFlashSprite(sprite, cx, cy, scale) {
  // Round 14: the flash is a pre-rendered white silhouette.
  const e = legacySprEntry(sprite);
  const w = e.w * scale; const h = e.h * scale;
  ctx.save(); ctx.globalAlpha = 0.85;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(e.flash, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
}
const POWER_STYLE = {
  weapon: { color: '#ff9f43', dark: '#5a2b00', label: 'W', name: 'TRIPLE' },
  life: { color: '#62ffb0', dark: '#063d22', label: '+', name: 'LIFE' },
  bomb: { color: '#ff7c9f', dark: '#4d0f24', label: 'B', name: 'BOMB' },
  shield: { color: '#6ee7ff', dark: '#083344', label: 'S', name: 'SHIELD' },
  core: { color: '#ffd700', dark: '#4d3800', label: '◆', name: 'CORE' },
};
function drawPowerup(power) {
  const st = POWER_STYLE[power.kind] || POWER_STYLE.weapon;
  const pulse = 1 + Math.sin(state.time * 0.14 + power.x * 0.05) * 0.12;
  const r = 13 * pulse;
  ctx.save();
  if (power.kind === 'core') {
    // Golden core: a slowly rocking diamond with a bright heart,
    // clearly distinct from the round normal powerups.
    ctx.translate(power.x, power.y);
    ctx.rotate(Math.PI / 4 + Math.sin(state.time * 0.1 + power.x * 0.03) * 0.16);
    ctx.shadowColor = st.color; ctx.shadowBlur = 20;
    ctx.fillStyle = st.dark; ctx.fillRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = st.color; ctx.lineWidth = 2; ctx.strokeRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
    ctx.fillStyle = '#fff3a0'; ctx.fillRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(255,215,0,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(power.x, power.y, r + 5 + Math.sin(state.time * 0.14) * 1.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = st.color; ctx.font = 'bold 8px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(st.name, power.x, power.y + r + 10);
    ctx.restore(); ctx.textBaseline = 'alphabetic';
    return;
  }
  ctx.shadowColor = st.color; ctx.shadowBlur = 14;
  ctx.fillStyle = st.dark; ctx.beginPath(); ctx.arc(power.x, power.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = st.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(power.x, power.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(power.x, power.y, r + 4 + Math.sin(state.time * 0.14) * 1.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = st.color; ctx.font = 'bold 13px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(st.label, power.x, power.y + 1);
  ctx.font = 'bold 8px "Courier New", monospace'; ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(st.name, power.x, power.y + r + 10);
  ctx.restore(); ctx.textBaseline = 'alphabetic';
}
function drawBossNameLabel(boss, yOff) {
  ctx.save();
  ctx.fillStyle = '#ffe96d';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(boss.name, boss.x, boss.y + yOff);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawCruiserBoss(boss) {
  spriteCenterDraw(sprites.bossCruiser, boss.x, boss.y, BOSS_SCALE);
  if (boss.flash > 0) drawFlashSprite(sprites.bossCruiser, boss.x, boss.y, BOSS_SCALE);
  // Pod glow: the twin pods throb orange as they charge their streams.
  // Round 13 follow-up: a destroyed pod goes dark — a scorched shell
  // with a dying ember flicker instead of the charge glow.
  bossPodPositions(boss).forEach((pod, i) => {
    const part = (boss.parts || [])[i];
    if (part && !part.alive) {
      ctx.save();
      ctx.fillStyle = 'rgba(22, 16, 28, 0.92)';
      ctx.beginPath(); ctx.arc(pod.x, pod.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 110, 130, 0.8)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(pod.x, pod.y, 8, 0, Math.PI * 2); ctx.stroke();
      if (Math.floor(state.time / 9) % 3 === 0) {
        ctx.fillStyle = '#ff7b4d';
        ctx.beginPath(); ctx.arc(pod.x + 2, pod.y + 1, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }
    const pr = 5 + Math.sin(state.time * 0.2) * 1.6;
    ctx.save(); ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffb35c';
    ctx.beginPath(); ctx.arc(pod.x, pod.y, pr, 0, Math.PI * 2); ctx.fill();
    if (part && part.flash > 0) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(pod.x, pod.y, pr + 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
  // Central core pulse, warmer than the guardian's.
  const coreR = 9 + Math.sin(boss.corePulse || 0) * 2.6;
  ctx.save(); ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 16;
  const cg = ctx.createRadialGradient(boss.x, boss.y, 0, boss.x, boss.y, coreR * 1.9);
  cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.35, 'rgba(255,159,67,0.85)'); cg.addColorStop(1, 'rgba(255,159,67,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(boss.x, boss.y, coreR * 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawBossNameLabel(boss, -34);
}

function drawAvatarBoss(boss) {
  // Glitch ghosts: for a few frames every ~0.9s the face smears into
  // offset white silhouettes before snapping back.
  if (state.time % 53 < 4) {
    drawFlashSprite(sprites.bossAvatar, boss.x - 5, boss.y, BOSS_SCALE);
    drawFlashSprite(sprites.bossAvatar, boss.x + 5, boss.y, BOSS_SCALE);
  }
  spriteCenterDraw(sprites.bossAvatar, boss.x, boss.y, BOSS_SCALE);
  if (boss.flash > 0) drawFlashSprite(sprites.bossAvatar, boss.x, boss.y, BOSS_SCALE);
  const coreR = 7 + Math.sin((boss.corePulse || 0) * 1.4) * 2.2;
  ctx.save(); ctx.shadowColor = '#cf68ff'; ctx.shadowBlur = 14;
  const cg = ctx.createRadialGradient(boss.x, boss.y + 8, 0, boss.x, boss.y + 8, coreR * 1.8);
  cg.addColorStop(0, 'rgba(255,255,255,0.9)'); cg.addColorStop(0.35, 'rgba(207,104,255,0.8)'); cg.addColorStop(1, 'rgba(207,104,255,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(boss.x, boss.y + 8, coreR * 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawBossNameLabel(boss, -42);
}

// Round 11: NOISE本体 — the avatar's glitch language pushed
// further: near-constant smear ghosts, a bigger fractured core
// glow, and in the compression phase a red static aura that
// thickens as the world is pushed back down.
function drawNoiseCoreBoss(boss) {
  const spr = sprites.noiseCore;
  const scale = BOSS_FORMS.noiseCore.scale;
  if (state.time % 41 < 6) {
    drawFlashSprite(spr, boss.x - 7, boss.y, scale);
    drawFlashSprite(spr, boss.x + 7, boss.y, scale);
  }
  spriteCenterDraw(spr, boss.x, boss.y, scale);
  if (boss.flash > 0) drawFlashSprite(spr, boss.x, boss.y, scale);
  // The eye: a white-hot heart inside the red core.
  const coreR = 10 + Math.sin((boss.corePulse || 0) * 1.6) * 3;
  ctx.save(); ctx.shadowColor = '#ff3860'; ctx.shadowBlur = 18;
  const cg = ctx.createRadialGradient(boss.x, boss.y + 4, 0, boss.x, boss.y + 4, coreR * 2);
  cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.35, 'rgba(255,56,96,0.85)'); cg.addColorStop(1, 'rgba(255,56,96,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(boss.x, boss.y + 4, coreR * 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if ((boss.phase || 1) >= 3) {
    // Compression aura: jagged red static crawling off the shell.
    ctx.save();
    ctx.strokeStyle = 'rgba(255,56,96,0.5)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#ff3860'; ctx.shadowBlur = 12;
    ctx.beginPath();
    const auraR = 78 + Math.sin(state.time * 0.3) * 4;
    for (let i = 0; i <= 14; i += 1) {
      const a = (i / 14) * Math.PI * 2;
      const rr = auraR + ((i * 37 + Math.floor(state.time / 3) * 13) % 17) - 8;
      const px = boss.x + Math.cos(a) * rr;
      const py = boss.y + Math.sin(a) * rr * 0.62;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }
  drawBossNameLabel(boss, -52);
}

function drawMotherBoss(boss) {
  spriteCenterDraw(sprites.motherHull, boss.x, boss.y, BOSS_FORMS.mother.scale);
  if (boss.flash > 0) drawFlashSprite(sprites.motherHull, boss.x, boss.y, BOSS_FORMS.mother.scale);
  for (const part of boss.parts) {
    if (!part.alive) continue;
    const p = motherPartPos(boss, part);
    const spr = part.kind === 'cannon' ? sprites.motherCannon : sprites.motherCorePart;
    spriteCenterDraw(spr, p.x, p.y, 3);
    if (part.flash > 0) drawFlashSprite(spr, p.x, p.y, 3);
    if (part.hp < part.maxHp) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(p.x - 16, p.y + 20, 32, 5);
      ctx.fillStyle = '#3a0d18'; ctx.fillRect(p.x - 15, p.y + 21, 30, 3);
      ctx.fillStyle = part.hp / part.maxHp > 0.4 ? '#62ffb0' : '#ff7b7b';
      ctx.fillRect(p.x - 15, p.y + 21, (30 * part.hp) / part.maxHp, 3);
    }
  }
  // Center core: a shimmering shield dome while parts protect it,
  // an exposed pulsing core once they are gone.
  const cxp = boss.x;
  const cyp = boss.y + 4;
  if (!boss.centerOpen) {
    ctx.save();
    ctx.fillStyle = 'rgba(110,231,255,0.10)';
    ctx.beginPath(); ctx.arc(cxp, cyp, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,231,255,0.75)'; ctx.lineWidth = 2;
    ctx.shadowColor = '#6ee7ff'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(cxp, cyp, 26 + Math.sin(state.time * 0.15) * 1.6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(cxp, cyp, 21, state.time * 0.06, state.time * 0.06 + Math.PI * 1.2); ctx.stroke();
    ctx.restore();
  } else {
    const coreR = 14 + Math.sin(boss.corePulse || 0) * 3.5;
    ctx.save(); ctx.shadowColor = '#ff4f6d'; ctx.shadowBlur = 20;
    const cg = ctx.createRadialGradient(cxp, cyp, 0, cxp, cyp, coreR * 1.9);
    cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.35, 'rgba(255,79,109,0.9)'); cg.addColorStop(1, 'rgba(255,79,109,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cxp, cyp, coreR * 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  drawBossNameLabel(boss, -70);
}

// Player tracers and enemy orbs live in their own functions: the
// round-10 dark sector re-draws both streams on top of its darkness
// mask, so a bullet is never hidden by the dark.
function drawPlayerBullets() {
  for (const bullet of state.bullets) {
    if (bullet.orb) {
      // Round 16: PHANTOM plasma — a magenta-violet orb with a
      // pale core, pulsing as it hunts.
      const pr = 5 + Math.sin(state.time * 0.4 + bullet.x * 0.05) * 1.1;
      ctx.save(); ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 12;
      ctx.fillStyle = '#c44dff'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe3fb'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      continue;
    }
    if (bullet.sine) {
      // Round 16: the option bits' wave bolts — magenta tracers.
      ctx.save();
      ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(255,79,216,0.30)'; ctx.fillRect(bullet.x - 4, bullet.y - 12, 8, 20);
      ctx.fillStyle = '#ff9df0'; ctx.fillRect(bullet.x - 2, bullet.y - 9, 4, 14);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bullet.x - 1, bullet.y - 10, 2, 5);
      ctx.restore();
      continue;
    }
    ctx.save();
    ctx.shadowColor = '#52ffd9'; ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(82,255,217,0.28)'; ctx.fillRect(bullet.x - 4, bullet.y - 12, 8, 20);
    ctx.fillStyle = bullet.laser ? '#ff7ce6' : '#aefcff'; ctx.fillRect(bullet.x - 2, bullet.y - 9, 4, 14);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(bullet.x - 1, bullet.y - 10, 2, 5);
    ctx.restore();
  }
}

function drawEnemyBullets() {
  // Round 19: in perf mode every pulse below is multiplied out —
  // bullets keep a STEADY glow at their mean radius instead of
  // breathing, so a dense field stops flickering. The shapes,
  // colours and sizes are unchanged; only the temporal wobble goes.
  const pulseMul = qualityPreset().glowAnim ? 1 : 0;
  for (const bullet of state.enemyBullets) {
    const kind = enemyBulletKind(bullet);
    if (kind === 'homing') {
      // Round 15: homing orbs read differently on purpose — a
      // larger violet orb with a pulsing seeker ring, so a
      // tracking threat is never mistaken for a straight shot.
      const pr = 6 + Math.sin(state.time * 0.3 + bullet.x * 0.05) * 1.2 * pulseMul;
      ctx.save(); ctx.shadowColor = '#b26bff'; ctx.shadowBlur = 12;
      ctx.fillStyle = '#8a3ffc'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ecd9ff'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(178,107,255,0.7)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr + 3.4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      continue;
    }
    if (kind === 'big') {
      // Round 16: the heavy shell — a fat orange orb, radius ~7.
      // It is the slowest kind in the air (x0.75 at birth), so
      // the size reads as mass, not as an unfair hitbox (its
      // collision box is 13px against the 14px player core).
      const pr = 7 + Math.sin(state.time * 0.3 + bullet.x * 0.06) * 0.7 * pulseMul;
      ctx.save(); ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 13;
      ctx.fillStyle = '#ff8b2e'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9c9'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,159,67,0.65)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr + 2.6, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      continue;
    }
    if (kind === 'needle') {
      // Round 16: a slim cyan shard aligned to its velocity —
      // fast and thin, so it threads gaps the orbs cannot.
      const ang = Math.atan2(bullet.vy, bullet.vx);
      ctx.save();
      ctx.translate(bullet.x, bullet.y);
      ctx.rotate(ang);
      ctx.shadowColor = '#37e0ff'; ctx.shadowBlur = 9;
      ctx.fillStyle = '#37e0ff';
      ctx.beginPath();
      ctx.moveTo(9, 0); ctx.lineTo(0, -2.6); ctx.lineTo(-9, 0); ctx.lineTo(0, 2.6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8fbff';
      ctx.beginPath();
      ctx.moveTo(4.5, 0); ctx.lineTo(0, -1.2); ctx.lineTo(-4.5, 0); ctx.lineTo(0, 1.2);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      continue;
    }
    const pr = 3.6 + Math.sin(state.time * 0.35 + bullet.x * 0.08) * 1.1 * pulseMul;
    ctx.save(); ctx.shadowColor = '#ff4f8a'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff4f8a'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd7e6'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// Fix v12: the true hitbox is a small core at the ship's centre —
// draw it as a glowing marker (ring = the exact hitbox edge, dot =
// the centre) so the player can always read what can actually be
// hit. Drawn outside the invincibility blink so it never flickers
// away mid-dodge.
function drawPlayerCore() {
  const pulse = 0.75 + 0.25 * Math.sin(state.time * 0.15);
  ctx.save();
  ctx.strokeStyle = `rgba(140, 245, 255, ${0.85 * pulse})`;
  ctx.lineWidth = 1.6;
  ctx.shadowColor = '#6ee7ff';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(state.player.x, state.player.y, PLAYER_CORE_RING_R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(state.player.x, state.player.y, PLAYER_CORE_DOT_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEntities() {
  drawPlayerBullets();
  drawEnemyBullets();
  for (const enemy of state.enemies) {
    const shakeX = enemy.hitShake > 0 ? (drawRandom() - 0.5) * 3 : 0;
    if (enemy.type === 'gold') {
      const glowR = 30 + Math.sin(state.time * 0.16 + enemy.phase) * 4;
      ctx.save();
      const gg = ctx.createRadialGradient(enemy.x, enemy.y, 0, enemy.x, enemy.y, glowR);
      gg.addColorStop(0, 'rgba(255,215,0,0.4)');
      gg.addColorStop(1, 'rgba(255,215,0,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, glowR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Round 14: enemies with new 2x art draw from the pre-rendered
    // registry; legacy types (mini) keep the char-map path.
    const dispH = enemyDispH(enemy);
    if (enemy.sprKey) {
      let entry = SPR2[enemy.sprKey];
      // The insect flaps: frame B is the squashed variant.
      if (enemy.type === 'zig' && entry.alt && Math.floor(state.time / 10 + enemy.phase * 5) % 2 === 1) entry = entry.alt;
      const rot = enemy.type === 'tornado' ? Math.sin(state.time * 0.11 + enemy.phase) * 0.09 : 0;
      spr2Draw(entry, enemy.x + shakeX, enemy.y, SPR2_SCALE, { rot });
      // Kamikaze fuse telegraph: the hull strobes and the blast
      // radius shows as a thin red ring while the fuse burns.
      // Round 19: in perf mode the strobe and the ring's breathing
      // freeze — the hull stays lit and the ring holds a steady
      // alpha, so the warning still reads, without the flashing.
      if (enemy.type === 'kamikaze' && enemy.mode === 'fuse') {
        const glowAnim = qualityPreset().glowAnim;
        if (!glowAnim || Math.floor(state.time / 3) % 2 === 0) spr2Flash(entry, enemy.x + shakeX, enemy.y);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 80, 80, ${glowAnim ? 0.35 + 0.25 * Math.sin(state.time * 0.6) : 0.5})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(enemy.x + shakeX, enemy.y, 74, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      if (enemy.flash > 0) spr2Flash(entry, enemy.x + shakeX, enemy.y);
    } else {
      const drawSpr = enemyDrawSprite(enemy);
      spriteCenterDraw(drawSpr, enemy.x + shakeX, enemy.y, ENEMY_SCALE);
      if (enemy.flash > 0) drawFlashSprite(drawSpr, enemy.x + shakeX, enemy.y, ENEMY_SCALE);
    }
    if (enemy.type === 'diver' && enemy.mode === 'telegraph' && (!qualityPreset().glowAnim || Math.floor(state.time / 4) % 2 === 0)) {
      // Dive telegraph: a blinking warning mark above the drone
      // (round 19: in perf mode the mark is simply always on).
      ctx.save();
      ctx.fillStyle = '#ff8460';
      ctx.font = 'bold 17px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#ff8460'; ctx.shadowBlur = 8;
      ctx.fillText('!', enemy.x + shakeX, enemy.y - dispH / 2 - 8);
      ctx.restore();
      ctx.textAlign = 'left';
    }
    if (enemy.type === 'gold') {
      // blinking beacon on top of the transport frame
      const blinkOn = Math.floor(state.time / 16) % 2 === 0;
      ctx.save();
      ctx.shadowColor = blinkOn ? '#ff2e4d' : '#ffffff'; ctx.shadowBlur = 10;
      ctx.fillStyle = blinkOn ? '#ff2e4d' : '#ffffff';
      ctx.beginPath(); ctx.arc(enemy.x + shakeX, enemy.y - dispH / 2 - 5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (enemy.type === 'shieldMite' && enemy.shieldHp > 0) drawShieldPlate(enemy);
    if (enemy.maxHp > 1) {
      const barY = enemy.y + dispH / 2 + 4;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(enemy.x - 15, barY - 1, 30, 5);
      ctx.fillStyle = '#3a0d18'; ctx.fillRect(enemy.x - 14, barY, 28, 3);
      ctx.fillStyle = enemy.hp / enemy.maxHp > 0.4 ? '#62ffb0' : '#ff7b7b'; ctx.fillRect(enemy.x - 14, barY, (28 * enemy.hp) / enemy.maxHp, 3);
    }
  }

  // Round 20: meteor telegraphs are floor markings — they go
  // down before the boss so the fortress and its strikes read on
  // top of the warning lines.
  drawMeteorTelegraphs();

  if (state.boss) {
    const boss = state.boss;
    if (boss.form === 'mother') drawMotherBoss(boss);
    else if (boss.form === 'cruiser') drawCruiserBoss(boss);
    else if (boss.form === 'avatar') drawAvatarBoss(boss);
    else if (boss.form === 'noiseCore') drawNoiseCoreBoss(boss);
    else if (boss.form === 'meteoros') drawMeteorosBoss(boss);
    else {
      // Round 14: the guardian IS the machine god — face/body from
      // the lab sheet's centre crop, claw arms as its parts.
      drawBossArms();
      spr2Draw(SPR2.mgBody, boss.x, boss.y, SPR2_SCALE);
      if (boss.flash > 0) spr2Flash(SPR2.mgBody, boss.x, boss.y, SPR2_SCALE);
      // pulsing core — the god's forehead jewel, violet like the art
      const coreR = 11 + Math.sin(boss.corePulse || 0) * 3.5;
      ctx.save(); ctx.shadowColor = '#8b46ff'; ctx.shadowBlur = 18;
      const cg = ctx.createRadialGradient(boss.x, boss.y - 12, 0, boss.x, boss.y - 12, coreR * 1.9);
      cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.35, 'rgba(139,70,255,0.85)'); cg.addColorStop(1, 'rgba(139,70,255,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(boss.x, boss.y - 12, coreR * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffe96d'; ctx.font = 'bold 11px "Courier New", monospace'; ctx.textAlign = 'center';
      ctx.fillText('BOSS CORE', boss.x, boss.y - 78);
      ctx.textAlign = 'left';
    }
    // Round 19: while a desperation attack charges, the warning
    // ring sits over whichever form is on the field.
    if (boss.despCharge > 0) drawDesperationTelegraph(boss);
  }

  // Round 10: solid wreckage sits in the play plane, over the enemy
  // layer and under the pickups.
  drawDebrisBlocks();
  // Round 14: laid mines sit in the same plane.
  drawMines();
  // Round 20: meteors streak over everything in the play plane.
  drawMeteors();

  for (const power of state.powerups) drawPowerup(power);

  // engine flame behind the ship
  const blinkOff = state.player.invincible > 0 && Math.floor(state.player.invincible / 6) % 2 === 0;
  if (!blinkOff && state.started) {
    const flameBaseY = state.player.y + state.player.height / 2 - 2;
    const flame = 12 + Math.sin(state.time * 0.9) * 4 + drawRandom() * 3;
    ctx.save(); ctx.shadowColor = '#42ff9e'; ctx.shadowBlur = 12;
    const fg = ctx.createLinearGradient(0, flameBaseY, 0, flameBaseY + flame + 12);
    fg.addColorStop(0, 'rgba(255,255,255,0.9)'); fg.addColorStop(0.3, 'rgba(82,255,217,0.85)'); fg.addColorStop(1, 'rgba(66,255,158,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(state.player.x - 6, flameBaseY);
    ctx.lineTo(state.player.x + 6, flameBaseY);
    ctx.lineTo(state.player.x, flameBaseY + flame + 12);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (!blinkOff) {
    // Round 14: the ship is a pre-rendered canvas in the selected
    // paint (round-12 paints are palette-role remaps of the lab
    // art, baked into variants at load).
    const entry = shipSprEntry();
    if (entry) spr2Draw(entry, state.player.x, state.player.y, SPR2_SCALE);
    // Round 16: PHANTOM's option bits — two violet orbs riding
    // the ellipse phantomBitPos defines (the same positions the
    // sine bolts spawn from, so what you see is what fires).
    if (currentShip().phantom && state.started) {
      for (let i = 0; i < 2; i += 1) {
        const bp = phantomBitPos(i);
        ctx.save(); ctx.shadowColor = '#c44dff'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#2a1150';
        ctx.beginPath(); ctx.arc(bp.x, bp.y, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(196,77,255,0.9)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(bp.x, bp.y, 6.5, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ff4fd8';
        ctx.beginPath(); ctx.arc(bp.x, bp.y, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    if (state.muzzle > 0) {
      ctx.save(); ctx.shadowColor = '#52ffd9'; ctx.shadowBlur = 10; ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(state.player.x, state.player.y - state.player.height / 2 - 4, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // shield / invincibility ring
    if (state.player.invincible > 0) {
      const sr = state.player.width / 2 + 12 + Math.sin(state.time * 0.18) * 3;
      ctx.save(); ctx.strokeStyle = 'rgba(110,231,255,0.85)'; ctx.lineWidth = 2; ctx.shadowColor = '#6ee7ff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(state.player.x, state.player.y, sr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(state.player.x, state.player.y, sr - 5, state.time * 0.05, state.time * 0.05 + Math.PI * 1.4); ctx.stroke();
      ctx.restore();
    }
    // OVERDRIVE golden aura
    if (state.overdrive > 0) {
      const ar = state.player.width / 2 + 18 + Math.sin(state.time * 0.22) * 3;
      ctx.save(); ctx.strokeStyle = 'rgba(255,215,0,0.9)'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(state.player.x, state.player.y, ar, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,243,160,0.7)'; ctx.lineWidth = 1.5; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(state.player.x, state.player.y, ar - 6, -state.time * 0.09, -state.time * 0.09 + Math.PI * 1.3); ctx.stroke();
      ctx.restore();
    }
    // bomb charge-up glow gathering at the ship
    if (state.bombFx && !state.bombFx.detonated) {
      ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(state.time * 0.6);
      ctx.fillStyle = '#bff3ff'; ctx.shadowColor = '#8ff5ff'; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.arc(state.player.x, state.player.y, 6 + state.bombFx.t * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // Fix v12: the hitbox core marker rides on top of the ship.
  if (state.started) drawPlayerCore();

  // particles
  perfProbe.fxBegin();
  for (const pt of state.particles) {
    const a = 1 - pt.life / pt.maxLife;
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = pt.color;
    if (pt.shape === 'debris') ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    else if (pt.shape === 'flame') { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * a + 0.4, 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect(pt.x - pt.size / 2, pt.y - 1, pt.size * 1.9, 2);
  }
  ctx.globalAlpha = 1;

  for (const effect of state.effects) {
    const a = Math.max(0, effect.life / (effect.maxLife || 18));
    if (effect.type === 'flash') {
      ctx.save(); ctx.globalAlpha = a * 0.55; ctx.fillStyle = effect.color;
      ctx.beginPath(); ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = effect.color; ctx.lineWidth = effect.type === 'shockwave' ? 4 : 2;
      ctx.shadowColor = effect.color; ctx.shadowBlur = effect.type === 'shockwave' ? 14 : 0;
      ctx.beginPath(); ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  // score popups (big ones, e.g. BOMB!, get a headline treatment)
  ctx.save(); ctx.textAlign = 'center';
  for (const pop of state.popups) {
    ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
    ctx.fillStyle = pop.color;
    if (pop.big) {
      ctx.font = 'bold 42px "Courier New", monospace';
      ctx.shadowColor = pop.color; ctx.shadowBlur = 22;
    } else {
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.shadowBlur = 0;
    }
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

function drawScreenTexts() {
  // Difficulty / skin readout is debug information: only drawn in debug
  // mode (the DOM debug panel carries the rest). It used to sit dimly in
  // the top-left corner during normal play and hurt readability.
  if (state.debug.enabled) {
    ctx.fillStyle = '#c7f5ff'; ctx.font = '16px "Courier New", monospace'; ctx.textAlign = 'left';
    ctx.fillText(`DIFF: ${state.settings.difficulty.toUpperCase()}  SKIN: ${state.settings.playerSkin.toUpperCase()}`, 10, 24);
  }

  // bomb / hit screen flash
  if (state.flashTimer > 0) {
    ctx.fillStyle = `rgba(190,240,255,${(state.flashTimer / 10) * 0.28})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  // low-lives red vignette pulse
  if (state.started && state.running && state.lives === 1 && !state.settings.invincibleMode) {
    const pulse = 0.16 + Math.sin(state.time * 0.12) * 0.09;
    const vg = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.32, canvas.width / 2, canvas.height / 2, canvas.height * 0.72);
    vg.addColorStop(0, 'rgba(255,0,40,0)'); vg.addColorStop(1, `rgba(255,0,40,${pulse})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  // combo counter (scales in, fades out) — dark backing pill + bright
  // colors and a stronger glow so it stays readable over any background
  if (state.combo > 1 && state.comboTimer > 0 && state.started) {
    const fade = Math.min(1, state.comboTimer / 40);
    const scale = state.comboTimer > 185 ? 1 + (state.comboTimer - 185) * 0.03 : 1;
    ctx.save(); ctx.translate(canvas.width - 86, 64); ctx.scale(scale, scale);
    ctx.globalAlpha = fade * 0.55; ctx.fillStyle = '#02040f';
    if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(-54, -32, 108, 56, 12); ctx.fill(); }
    else ctx.fillRect(-54, -32, 108, 56);
    ctx.globalAlpha = fade; ctx.textAlign = 'center';
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 18;
    ctx.fillStyle = state.combo >= 5 ? '#fff3a0' : '#ffc98a';
    ctx.fillText(`x${state.combo}`, 0, 0);
    ctx.font = 'bold 11px "Courier New", monospace'; ctx.shadowBlur = 6; ctx.shadowColor = '#ff9f43'; ctx.fillStyle = '#ffffff';
    ctx.fillText('COMBO', 0, 16);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // OVERDRIVE countdown chip (golden core active)
  if (state.overdrive > 0 && state.started) {
    const sec = Math.ceil(state.overdrive / 60);
    ctx.save(); ctx.translate(118, 64); ctx.textAlign = 'center';
    ctx.globalAlpha = 0.55; ctx.fillStyle = '#1a1200';
    if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(-106, -32, 212, 56, 12); ctx.fill(); }
    else ctx.fillRect(-106, -32, 212, 56);
    ctx.globalAlpha = 1;
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffe96d';
    ctx.fillText('OVERDRIVE', 0, 0);
    ctx.font = 'bold 12px "Courier New", monospace'; ctx.shadowBlur = 6; ctx.fillStyle = '#ffffff';
    ctx.fillText(`${sec}s`, 0, 17);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // WARNING banner before boss
  if (state.warningTimer > 0 && Math.floor(state.time / 14) % 2 === 0) {
    ctx.save(); ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(80,0,16,0.55)'; ctx.fillRect(0, canvas.height / 2 - 64, canvas.width, 84);
    ctx.strokeStyle = '#ff4f6d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, canvas.height / 2 - 64); ctx.lineTo(canvas.width, canvas.height / 2 - 64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, canvas.height / 2 + 20); ctx.lineTo(canvas.width, canvas.height / 2 + 20); ctx.stroke();
    ctx.font = 'bold 44px "Courier New", monospace'; ctx.shadowColor = '#ff4f6d'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#ff5b74'; ctx.fillText('⚠ WARNING ⚠', canvas.width / 2, canvas.height / 2 - 18);
    ctx.font = 'bold 13px "Courier New", monospace'; ctx.shadowBlur = 0; ctx.fillStyle = '#ffd7de';
    ctx.fillText(state.bossName || 'LARGE ENEMY APPROACHING', canvas.width / 2, canvas.height / 2 + 8);
    ctx.restore();
  } else if (state.banner) {
    // WAVE / STAGE announcement banner
    const b = state.banner;
    const inA = Math.min(1, (b.max - b.life) / 12); const outA = Math.min(1, b.life / 22);
    const a = Math.min(inA, outA);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center';
    ctx.font = 'bold 40px "Courier New", monospace'; ctx.shadowColor = b.color; ctx.shadowBlur = 16;
    ctx.fillStyle = b.color; ctx.fillText(b.text, canvas.width / 2, canvas.height / 2 - 30);
    if (b.sub) { ctx.font = 'bold 14px "Courier New", monospace'; ctx.shadowBlur = 0; ctx.fillStyle = '#dbf7ff'; ctx.fillText(b.sub, canvas.width / 2, canvas.height / 2 - 4); }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // Round 8: "resolution restored" sweep on a purification tier-up —
  // a bright scanline band travelling down the field.
  if (state.purifySweep > 0) {
    const p = 1 - state.purifySweep / PURIFY_SWEEP_FRAMES;
    const y = p * canvas.height;
    const grad = ctx.createLinearGradient(0, y - 46, 0, y + 46);
    grad.addColorStop(0, 'rgba(140,255,210,0)');
    grad.addColorStop(0.5, 'rgba(140,255,210,0.20)');
    grad.addColorStop(1, 'rgba(140,255,210,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - 46, canvas.width, 92);
    ctx.fillStyle = 'rgba(220,255,240,0.85)';
    ctx.fillRect(0, y - 1, canvas.width, 2);
  }
  // Round 8: sector purified celebration (its own overlay, so the
  // stage-transition flow can reuse the normal banner underneath).
  if (state.purifiedBanner) {
    const life = state.purifiedBanner.life;
    const a = Math.min(1, (PURIFIED_BANNER_FRAMES - life) / 10, life / 30);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center';
    ctx.font = 'bold 40px "Courier New", monospace';
    ctx.shadowColor = '#62ffb0'; ctx.shadowBlur = 20;
    ctx.fillStyle = '#a9ffd9';
    ctx.fillText('SECTOR PURIFIED', canvas.width / 2, canvas.height / 2 - 118);
    ctx.font = 'bold 14px "Courier New", monospace'; ctx.shadowBlur = 0; ctx.fillStyle = '#dbf7ff';
    ctx.fillText(`セクター浄化完了  BONUS +${PURIFY_BONUS_SCORE}`, canvas.width / 2, canvas.height / 2 - 92);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  if (!state.started) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Hero presentation: the selected ship, large, hovering over a
    // glow ring with its engine flame lit. Swaps with ship selection.
    const heroEntry = shipSprEntry();
    const hx = canvas.width / 2;
    const hy = 262 + Math.sin(performance.now() * 0.0016) * 8;
    const heroScale = SPR2_SCALE * 2;
    const heroHalfH = heroEntry ? (heroEntry.h * heroScale) / 2 : 60;
    ctx.save();
    const hg = ctx.createRadialGradient(hx, hy, 10, hx, hy, 130);
    hg.addColorStop(0, 'rgba(56,225,255,0.30)'); hg.addColorStop(1, 'rgba(56,225,255,0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hx, hy, 130, 0, Math.PI * 2); ctx.fill();
    // engine flame
    const flame = 16 + Math.sin(performance.now() * 0.02) * 5 + drawRandom() * 3;
    const flameY = hy + heroHalfH - 2;
    ctx.shadowColor = '#42ff9e'; ctx.shadowBlur = 14;
    const fg = ctx.createLinearGradient(0, flameY, 0, flameY + flame + 14);
    fg.addColorStop(0, 'rgba(255,255,255,0.9)'); fg.addColorStop(0.3, 'rgba(82,255,217,0.85)'); fg.addColorStop(1, 'rgba(66,255,158,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(hx - 11, flameY);
    ctx.lineTo(hx + 11, flameY);
    ctx.lineTo(hx, flameY + flame + 14);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    // Round 12/14: the title hero wears the selected paint too.
    if (heroEntry) spr2Draw(heroEntry, hx, hy, heroScale);
    // glow ring platform under the ship
    ctx.strokeStyle = 'rgba(56,225,255,0.65)'; ctx.lineWidth = 2.5;
    ctx.shadowColor = '#38e1ff'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(hx, hy + heroHalfH + 34, 96, 15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(167,139,250,0.4)'; ctx.lineWidth = 1.5; ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.ellipse(hx, hy + heroHalfH + 34, 118, 20, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#fff07a'; ctx.textAlign = 'center'; ctx.font = 'bold 38px "Courier New", monospace';
    ctx.fillText('NEO PIXEL ASSAULT', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '18px "Courier New", monospace'; ctx.fillStyle = '#9effe7';
    ctx.fillText('1ステージ5ウェーブ / 5ウェーブ目は大型ボス', canvas.width / 2, canvas.height / 2 + 25);
  }

  if (state.paused) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffee7a'; ctx.textAlign = 'center'; ctx.font = 'bold 32px "Courier New", monospace';
    ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
  }

  if (!state.running && state.started && !state.cutscene) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffee7a'; ctx.textAlign = 'center'; ctx.font = 'bold 32px "Courier New", monospace';
    // Round 23: behind the rush results panel the canvas carries
    // the outcome, not the campaign's restart hint (rush runs
    // cannot be continued or restarted).
    if (state.bossRush) {
      ctx.fillText(state.bossRush.cleared ? 'BOSS RUSH CLEAR!' : 'GAME OVER', canvas.width / 2, canvas.height / 2 - 24);
      ctx.font = '20px "Courier New", monospace'; ctx.fillStyle = '#9effe7';
      ctx.fillText('結果はパネルに表示中', canvas.width / 2, canvas.height / 2 + 20);
    } else {
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 24);
      ctx.font = '20px "Courier New", monospace'; ctx.fillStyle = '#9effe7';
      ctx.fillText('ENTER で再挑戦 / CONTINUEでセーブ再開', canvas.width / 2, canvas.height / 2 + 20);
    }
  }
  perfProbe.fxEnd();
}

function updateDebugPanel() {
  if (!state.debug.enabled) return;
  const now = performance.now();
  const delta = now - state.debug.lastTime;
  state.debug.lastTime = now;
  state.debug.fps = delta > 0 ? 1000 / delta : 0;
  debugPanel.textContent = [
    `FPS: ${state.debug.fps.toFixed(1)}`,
    `PLAYER: (${state.player.x.toFixed(0)}, ${state.player.y.toFixed(0)})`,
    `ENEMIES: ${state.enemies.length}`,
    `P-BULLETS: ${state.bullets.length}`,
    `E-BULLETS: ${state.enemyBullets.length}`,
    `BOSS: ${state.boss ? `${Math.max(0, state.boss.hp)}/${state.boss.maxHp}` : 'NONE'}`,
    `STAGE/WAVE: ${state.stage}/${state.waveInStage}`,
    `PURIFY: ${Math.floor(state.purification)}% (TIER ${purificationTier()})  GRAZE: ${state.grazeCount} (CHAIN ${state.grazeChain})`,
    `MIRA: ${Math.floor((state.miraCharge / MIRA_CHARGE_MAX) * 100)}%  UPG: ${UPGRADE_DEFS.map((d) => `${d.id}:${upgradeLv(d.id)}`).join(' ')}`,
    `CONTROL: ${state.touch.enabled ? 'MOBILE' : 'PC'}`,
    `HITS: ${state.hitsTaken}  INV: ${state.settings.invincibleMode ? 'ON' : 'OFF'}`,
  ].join('\n');
}

// Phase 4: fixed-timestep constants for frame(). STEP_MS is the
// game's native step quantum (60Hz); MAX_FRAME_MS clamps the
// elapsed time a single frame may claim (tab return, long hitch)
// and MAX_STEPS_PER_FRAME caps catch-up work per frame — excess
// accumulated time is dropped, so a hitch reads as a brief
// slow-down, never a fast-forward spiral.
const STEP_MS = 1000 / 60;
const MAX_FRAME_MS = 250;
const MAX_STEPS_PER_FRAME = 3;
let frameLastTs = null;
// Review R03: the current frame's elapsed time in 60Hz-frame
// units, published by frame() for the rAF-driven (non-step)
// timers and draw-side scroll fields below. Anything that used
// to advance "once per rAF" advances by frameGf instead, so its
// wall-clock speed is the same at 30/60/120 Hz; at a true 60 Hz
// cadence frameGf === 1 and every behaviour is bit-identical to
// the pre-R03 form. Defaults to 1 for direct calls (test
// harnesses, first frame).
let frameGf = 1;

// Review R02: the single source of truth for "gameplay steps may
// run". frame() checks it before accumulating, and — since
// Phase 4 — again before EVERY step: a step itself can close the
// gate (game over, stage clear into a cutscene, the upgrade
// choice, a boss-rush intermission, the campaign ending), and
// the steps still queued in the accumulator must not advance a
// world that just froze.
function gameplayGateOpen() {
  return state.started && state.running && !state.paused && !state.cutscene && !state.upgradeChoosing && !state.ending;
}

function frame(ts) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  perfProbe.beginFrame();
  // Phase 3: the AUTO quality sampler rides the same loop (it is
  // a no-op outside AUTO and never mutates gameplay state).
  qualityAutoTick();

  // Phase 4: fixed-timestep clock. `gf` is the time since the
  // previous frame expressed in 60Hz-frame units, derived from the
  // rAF timestamp (performance.now fallback for direct calls). The
  // world used to advance at most one step per rAF, so game speed
  // was whatever the display's refresh rate was (2x at 120Hz, half
  // at 30Hz); now elapsed real time is accumulated and converted
  // into whole 60Hz steps below, so progression per real second is
  // the same at any refresh rate. At a true 60Hz cadence gf is 1
  // and every behaviour below reduces to the pre-Phase-4 form.
  // The timestamp is tracked on EVERY frame (including hit-stop
  // and non-playing frames) so resuming never sees a time jump;
  // the elapsed clamp + step cap drop long hitches instead of
  // spiralling.
  const nowTs = (typeof ts === 'number' && Number.isFinite(ts)) ? ts : perfProbe._now();
  // First frame: no predecessor exists, so assume one 60Hz
  // frame (gf = 1) rather than 0 — a 0 would stall every
  // frameGf consumer (BGM fade, banner, shake, draw scroll)
  // for a frame and would leave frameGf at 0 for direct-call
  // environments (test harnesses) where frame() runs once.
  let gf = 1;
  if (frameLastTs !== null) {
    const elapsed = Math.min(Math.max(nowTs - frameLastTs, 0), MAX_FRAME_MS);
    gf = elapsed / STEP_MS;
  }
  frameLastTs = nowTs;
  frameGf = gf;

  // Round 24: BGM crossfades ride the frame loop (no extra
  // timers). Final-confirmation fix: this call used to sit BEFORE
  // the clock computation above, so every fade step consumed the
  // PREVIOUS frame's frameGf. At a steady cadence the stale value
  // equals the current one (the 60 Hz fade curve is unchanged),
  // but under irregular intervals each step lagged one frame, and
  // a fade starting right after a long-gap frame (gf clamped to
  // 15) jumped 15 frames' worth in a single tick. It still runs
  // before the hit-stop early return below, so fades keep
  // playing through a freeze exactly as before.
  tickBgmFade();

  // Round 8 hit-stop: freeze the whole frame — the last image simply
  // stays on screen. Key/touch listeners keep updating state during
  // the freeze, so control resumes exactly as held; nothing is queued
  // or dropped. The counter ticks in 60Hz-frame units (gf), so the
  // freeze lasts the same wall-clock time at any refresh rate.
  if (state.hitStop > 0) {
    // Final-confirmation fix: hitStop is an integer count of
    // 60Hz frames decremented by the float gf. When the freeze
    // length is an exact multiple of the tick's gf, the
    // subtraction chain can leave a ~1e-13 residue whose sign
    // depends on the accumulated rAF timestamp's rounding; a
    // positive residue kept `hitStop > 0` true for one extra
    // whole tick — worth 2 gf at 30 Hz but only 0.5 gf at
    // 120 Hz, which is exactly the rate-dependent spread hz-qa
    // measured (10 gf at 30 Hz, spread 3). A remainder that
    // small can only be float error (a legitimate remainder is
    // at least a full tick's gf), so snap it to zero and the
    // freeze lasts exactly the nominal number of ticks at
    // every rate.
    const rest = state.hitStop - gf;
    state.hitStop = rest <= 1e-9 ? 0 : rest;
    perfProbe.endFrame();
    requestAnimationFrame(frame);
    return;
  }
  // Flourish timers run on real frames so they play out at full
  // speed even while the world is in slow motion or a scene is
  // open. Review R03: they tick by elapsed time (frameGf), not
  // by frame count, so the beats last the same wall-clock time
  // at any refresh rate.
  if (state.purifiedBanner) {
    state.purifiedBanner.life -= frameGf;
    if (state.purifiedBanner.life <= 0) state.purifiedBanner = null;
  }
  if (state.purifySweep > 0) state.purifySweep = Math.max(0, state.purifySweep - frameGf);
  // Fix v12: the upgrade pacing sequence ticks in real frames too —
  // the world (and its normal timers) stay frozen while choosing.
  if (state.upgradeChoosing) tickUpgradePacing();
  // Slow-mo clock: ticks in 60Hz-frame units (gf) — including
  // during scenes and pauses, so an effect triggered on a stage
  // boundary cannot leak into the next stage — and is converted to
  // whole update steps via the accumulator below. All in-game
  // timers (OVERDRIVE, bomb fx, weapon timers) live inside
  // updateEntities, so they dilate together and stay consistent.
  let timeScale = 1;
  if (state.slowTimer > 0) {
    state.slowTimer = Math.max(0, state.slowTimer - gf);
    timeScale = state.slowScale;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Round 18: performance mode suppresses shake outright (it
  // overrides the shake toggle while on, like mute overrides the
  // volume sliders).
  if (state.settings.screenShake && qualityPreset().shake && state.shake > 0) {
    const dx = (drawRandom() - 0.5) * state.shake;
    const dy = (drawRandom() - 0.5) * state.shake;
    ctx.setTransform(1, 0, 0, 1, dx, dy);
    // Review R03: exponential decay per elapsed time, not per
    // frame — pow(0.85, gf) reduces to the old x0.85 at 60 Hz.
    state.shake *= Math.pow(0.85, frameGf);
  }

  drawPurifiedBackground();
  perfProbe.lap('bg');
  if (gameplayGateOpen()) {
    // Phase 4: accumulate real elapsed time (scaled by slow-mo)
    // and run whole 60Hz steps: 0 on some 120Hz frames, 2 on a
    // 30Hz frame, capped per frame with the excess dropped. No
    // render interpolation — steps are the game's native quantum
    // and every timer lives inside them, exactly as before.
    state.timeAcc += gf * timeScale;
    let steps = Math.floor(state.timeAcc);
    if (steps > MAX_STEPS_PER_FRAME) {
      steps = MAX_STEPS_PER_FRAME;
      state.timeAcc = 0;
    } else {
      state.timeAcc -= steps;
    }
    for (let s = 0; s < steps; s += 1) {
      // Review R02: re-evaluate before every step. The previous
      // step may have closed the gate (see gameplayGateOpen),
      // punched the hit-stop clock (boss defeat — the freeze
      // starts NOW, not after the queued steps), or armed
      // slow-mo while this frame's steps were accumulated at
      // full speed (timeScale === 1 with a fresh slowTimer).
      // Stopping early DISCARDS the accumulator remainder:
      // every gate-closed state is pause-like, and banking the
      // leftover would release a catch-up burst the moment the
      // gate reopens (e.g. up to 3 instant steps after a
      // cutscene). The discarded amount is bounded by the step
      // cap and lands on a transition that freezes or replaces
      // the scene anyway, so it is not observable in play.
      if (!gameplayGateOpen() || state.hitStop > 0 || (timeScale === 1 && state.slowTimer > 0)) {
        state.timeAcc = 0;
        break;
      }
      updateEntities();
      perfProbe.lap('logic');
      resolveCollisions();
      perfProbe.lap('collision');
    }
  }
  // Round 10: the gravity well reads over the restored background
  // but under the ships; the dark sector veils the whole play layer
  // (screen texts stay on top, so banners and warnings never drown).
  drawGravityWell();
  drawEntities();
  drawNearDebris();
  drawDust();
  drawDarkSector();
  // Round 13 follow-up: part bars and the big canvas boss bar sit
  // above the dark-sector veil with the other readouts.
  drawBossPartBars();
  drawBossHealthBar();
  // Round 13: debug HP numbers sit above the dark-sector veil but
  // under the screen texts (and draw nothing unless toggled on).
  drawDebugHpNumbers();
  drawScreenTexts();
  perfProbe.lap('draw');
  updateHud();
  perfProbe.lap('hud');
  updateDebugPanel();
  perfProbe.endFrame();
  requestAnimationFrame(frame);
}

function applyShipStats() {
  const ship = currentShip();
  // Round 9: the speed upgrade scales the ship's base thrust.
  state.player.speed = ship.speed * (1 + 0.08 * upgradeLv('speed'));
  // Round 14: the ship's footprint comes from its 2x art at
  // SPR2_SCALE (the dart's 44x40 lands on the same 66x60 the old
  // map had; the heavy's 48x44 is a touch broader, as it should be).
  const entry = shipSprEntry();
  if (entry) {
    state.player.width = entry.w * SPR2_SCALE;
    state.player.height = entry.h * SPR2_SCALE;
  } else {
    const sprite = playerSpriteMap[state.settings.playerSkin] || sprites.playerFalcon;
    state.player.width = sprite[0].length * PLAYER_SCALE;
    state.player.height = sprite.length * PLAYER_SCALE;
  }
}

function updateShipCards() {
  shipCards.forEach((card) => {
    card.classList.toggle('selected', card.dataset.ship === state.settings.playerSkin);
    if (card.dataset.ship === 'phantom') refreshPhantomCard(card);
  });
}

// Round 16: the PHANTOM card is two cards in one — a silhouetted
// 「???」 with its unlock condition while the achievements are
// short, and the real ship once 12 are earned. Text is rewritten
// here (not in the HTML) so the card can never disagree with the
// profile it derives from.
function refreshPhantomCard(card) {
  const unlocked = phantomUnlocked();
  card.classList.toggle('locked', !unlocked);
  const name = card.querySelector('.ship-name');
  const trait = card.querySelector('.ship-trait');
  const stats = card.querySelector('.ship-stats');
  if (name) name.textContent = unlocked ? 'PHANTOM' : '???';
  // The condition rides in the trait line, not the stats line:
  // the stats line is display:none at phone widths, and the
  // condition is the one thing a locked card must always say.
  if (trait) trait.textContent = unlocked ? '試作幻影機' : `実績を${PHANTOM_ACHIEVEMENTS_REQUIRED}個解除せよ`;
  if (stats) stats.textContent = unlocked
    ? '特殊武装：追尾プラズマ弾＋ウェーブボルト / ノヴァボム'
    : `隠し機体（現在 ${unlockedAchievementCount()} / ${PHANTOM_ACHIEVEMENTS_REQUIRED} 個解除）`;
}

function selectShip(skin) {
  if (!SHIPS[skin]) return;
  // Round 16: the phantom refuses selection until it is earned —
  // the card, this function and the boot restore all check the
  // same derived unlock, so no path can smuggle it in.
  if (skin === 'phantom' && !phantomUnlocked()) return;
  state.settings.playerSkin = skin;
  if (playerSkinSelect && playerSkinSelect.value !== skin) playerSkinSelect.value = skin;
  // Round 16: the selection persists in the profile (like the
  // paint), so a reload — or a CONTINUE — keeps the chosen hull.
  profile.ship = skin;
  saveProfile();
  applyShipStats();
  updateShipCards();
}

function renderShipPreviews() {
  shipCards.forEach((card) => {
    const preview = card.querySelector('canvas');
    if (!preview) return;
    const pctx = preview.getContext('2d');
    if (!pctx) return;
    // Round 14: card previews blit the pre-rendered ship canvas in
    // the selected paint (round-12 behaviour, new art).
    const per = SHIP_SPR2[card.dataset.ship];
    if (!per) return;
    // Round 16: a locked PHANTOM shows only its silhouette.
    if (card.dataset.ship === 'phantom' && !phantomUnlocked() && SHIP_SPR2.phantomSilhouette) {
      const sil = SHIP_SPR2.phantomSilhouette;
      const sScale = Math.min(preview.width / sil.w, preview.height / sil.h);
      const sdw = sil.w * sScale, sdh = sil.h * sScale;
      pctx.clearRect(0, 0, preview.width, preview.height);
      pctx.imageSmoothingEnabled = false;
      pctx.drawImage(sil.cv, Math.floor((preview.width - sdw) / 2), Math.floor((preview.height - sdh) / 2), sdw, sdh);
      return;
    }
    const entry = per[state.settings.shipPaint] || per.standard;
    const scale = Math.min(preview.width / entry.w, preview.height / entry.h);
    const dw = entry.w * scale, dh = entry.h * scale;
    pctx.clearRect(0, 0, preview.width, preview.height);
    pctx.imageSmoothingEnabled = false;
    pctx.drawImage(entry.cv, Math.floor((preview.width - dw) / 2), Math.floor((preview.height - dh) / 2), dw, dh);
  });
}

// ---------- Title screen cast & ship stat bars ----------
const TITLE_GREETINGS = [
  { who: 'mira', text: 'ミラ「今日も宙域をキレイにしよっ！」' },
  { who: 'mira', text: 'ミラ「汚染率はまだ高いまま。……出撃準備はOK？」' },
  { who: 'aoi', text: 'アオイ「……解像度、取り戻す。行くよ、ミラ」' },
  { who: 'mira', text: 'ミラ「黄金のキャッシュを見つけたら絶対に拾ってね！」' },
];
let titleGreetingIdx = 0;

function rotateTitleGreeting() {
  if (!castGreeting) return;
  const g = TITLE_GREETINGS[titleGreetingIdx % TITLE_GREETINGS.length];
  titleGreetingIdx += 1;
  castGreeting.textContent = g.text;
  castGreeting.className = `cast-greeting ${g.who}`;
}

function fillTitleCastPortraits() {
  if (castAoi) {
    const src = portraitFor('aoi');
    if (src) castAoi.src = src;
  }
  if (castMira) {
    const src = portraitFor('mira');
    if (src) castMira.src = src;
  }
}

function initTitleCast() {
  fillTitleCastPortraits();
  rotateTitleGreeting();
  // Phase 5: a hidden tab does not need its greeting rotated —
  // skip the DOM write while hidden (the logo animator below
  // already follows the same pattern).
  setInterval(() => { if (!document.hidden) rotateTitleGreeting(); }, 4200);
}

// Mini stat bars on the ship cards, derived from SHIPS so the bars
// can never drift away from the real stats. POW counts NOVA's twin
// cannons; ROF is normalised so RAPTOR (fastest) reads full.
function renderShipBars() {
  shipCards.forEach((card) => {
    const host = card.querySelector('.ship-bars');
    if (!host) return;
    const ship = SHIPS[card.dataset.ship];
    if (!ship) return;
    // Round 16: a locked PHANTOM keeps its bars hidden — the
    // silhouette card shows the condition, not the specs. Once
    // unlocked, POW is hand-set: the homing set's real output
    // (1.8 power per volley) has no twin/single reading.
    if (card.dataset.ship === 'phantom' && !phantomUnlocked()) {
      host.innerHTML = '';
      return;
    }
    const rows = [
      ['SPD', Math.round((ship.speed / 7.5) * 100)],
      ['POW', ship.phantom ? 90 : Math.round(((ship.bulletPower * (ship.twin ? 2 : 1)) / 2) * 100)],
      ['ROF', Math.round((5 / ship.cooldown) * 100)],
    ];
    host.innerHTML = rows.map(([label, v]) => `<span class="stat-row"><i>${label}</i><span class="bar"><span class="fill" style="width:${v}%"></span></span></span>`).join('');
  });
}

// ---------- Pixel-bitmap title logo ----------
// The header title is no longer a styled font: it is drawn from a
// hand-authored 5x7 bitmap font onto #logoCanvas, with a dark outline
// pass, per-line gradients and a slow shine sweep that redraws at
// ~11fps (skipped while the logo is hidden in-game or tab is hidden).
const LOGO_FONT = {
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  X: ['#...#', '.#.#.', '..#..', '..#..', '..#..', '.#.#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};
const LOGO_LINES = [
  { text: 'NEO PIXEL', stops: [[0, '#7dd3fc'], [0.5, '#38e1ff'], [1, '#a78bfa']] },
  { text: 'ASSAULT', stops: [[0, '#ffe96d'], [0.55, '#ff9f43'], [1, '#f472b6']] },
];
const LOGO_CELL = 6; // px per bitmap pixel (canvas is 53x17 cells)
const LOGO_W_CELLS = 53;
const LOGO_H_CELLS = 17;

function hexToRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function logoGradientColor(stops, t) {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < stops.length - 1; i += 1) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (clamped >= t0 && clamped <= t1) {
      const f = t1 === t0 ? 0 : (clamped - t0) / (t1 - t0);
      const a = hexToRgb(c0);
      const b = hexToRgb(c1);
      return [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * f));
    }
  }
  return hexToRgb(stops[stops.length - 1][1]);
}

function drawLogoFrame(lctx, shinePhase) {
  const s = LOGO_CELL;
  lctx.clearRect(0, 0, LOGO_W_CELLS * s, LOGO_H_CELLS * s);
  // Collect filled cells per line first so the outline pass can run
  // underneath the colour pass.
  const cells = [];
  LOGO_LINES.forEach((line, li) => {
    const lineWidthCells = line.text.length * 6 - 1;
    const xOff = Math.floor((LOGO_W_CELLS - lineWidthCells) / 2);
    const yOff = li * 10;
    [...line.text].forEach((ch, ci) => {
      const glyph = LOGO_FONT[ch];
      if (!glyph) return;
      for (let r = 0; r < 7; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          if (glyph[r][c] === '#') cells.push({ x: xOff + ci * 6 + c, y: yOff + r, li, row: r });
        }
      }
    });
  });
  // Outline / shadow pass: dark pixels on every neighbour offset.
  lctx.fillStyle = '#0a0e24';
  for (const cell of cells) {
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      lctx.fillRect((cell.x + ox) * s, (cell.y + oy) * s, s, s);
    }
  }
  // Shine sweep: a bright band travelling across the whole logo.
  const shineX = shinePhase * (LOGO_W_CELLS + 18) - 9;
  for (const cell of cells) {
    const line = LOGO_LINES[cell.li];
    let [r, g, b] = logoGradientColor(line.stops, cell.x / LOGO_W_CELLS);
    if (cell.row === 6) { r = Math.round(r * 0.82); g = Math.round(g * 0.82); b = Math.round(b * 0.82); }
    const d = Math.abs(cell.x + 0.5 - shineX);
    if (d < 7) {
      const f = (1 - d / 7) * 0.75;
      r = Math.round(r + (255 - r) * f);
      g = Math.round(g + (255 - g) * f);
      b = Math.round(b + (255 - b) * f);
    }
    lctx.fillStyle = `rgb(${r},${g},${b})`;
    lctx.fillRect(cell.x * s, cell.y * s, s, s);
  }
}

function initLogo() {
  const logoCanvas = document.getElementById('logoCanvas');
  if (!logoCanvas) return;
  const lctx = logoCanvas.getContext('2d');
  if (!lctx) return;
  const startedAt = performance.now();
  const render = () => {
    const phase = ((performance.now() - startedAt) % 3600) / 3600;
    drawLogoFrame(lctx, phase);
  };
  render();
  setInterval(() => {
    if (document.hidden) return;
    if (document.body && document.body.classList.contains('in-game')) return;
    render();
  }, 90);
}

function applySettingsFromUI() {
  state.settings.difficulty = difficultySelect.value;
  state.settings.controlMode = controlModeSelect.value;
  state.settings.autoFire = autoFireInput.checked;
  state.settings.screenShake = screenShakeInput.checked;
  state.settings.soundEnabled = soundEnabledInput.checked;
  // Round 16: the ship is chosen on the cards, not in settings —
  // the old プレイヤー機体 select is gone, and playerSkin is only
  // ever written by selectShip (which enforces the PHANTOM lock).
  state.settings.debugMode = debugModeInput.checked;
  state.settings.invincibleMode = invincibleModeInput.checked;
  state.debug.enabled = state.settings.debugMode;
  // Round 18: volumes + performance mode ride the same apply
  // path (and persist through it, so closing the modal or
  // starting a run can never lose a slider move).
  if (bgmVolumeInput) state.settings.bgmVolume = Number(bgmVolumeInput.value);
  if (seVolumeInput) state.settings.seVolume = Number(seVolumeInput.value);
  if (qualityInput) setQualityMode(qualityInput.value);
  applyVolumeSettings();
  persistAudioSettings();
  applyShipStats();
  updateShipCards();
  updateControlModeUI();
  syncBgmPlayback();
}

// Round 18: the volume sliders also apply live while dragged —
// the BGM element / SE master gain are re-levelled on every
// 'input', so a sound playing mid-adjust reflects the new level
// at once; the value is persisted when the drag ends ('change').
function bindVolumeSlider(input, valEl, key) {
  if (!input) return;
  const sync = () => {
    state.settings[key] = Number(input.value);
    if (valEl) valEl.textContent = `${input.value}%`;
    applyVolumeSettings();
  };
  input.addEventListener('input', sync);
  input.addEventListener('change', () => { sync(); persistAudioSettings(); });
}
bindVolumeSlider(bgmVolumeInput, bgmVolumeVal, 'bgmVolume');
bindVolumeSlider(seVolumeInput, seVolumeVal, 'seVolume');
if (qualityInput) {
  qualityInput.addEventListener('change', () => {
    setQualityMode(qualityInput.value);
    persistAudioSettings();
  });
}

// In-game compact mode: while a run is active the header collapses to a
// slim bar (CSS: body.in-game) so the battlefield gets the space back.
function setInGame(on) {
  document.body.classList.toggle('in-game', on);
}

function startFromNewGame() {
  // Round 25 review (R02): once the player approved an update, no
  // new run may start in the window before the reload lands.
  if (pwaStartLocked()) return;
  applySettingsFromUI();
  ensureAudio();
  state.started = true;
  refreshPwaUpdateNotice();
  setInGame(true);
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  // Intro cutscene first; the run (and BGM) starts when it ends or is skipped.
  playScene(SCENES.intro, () => {
    resetGame(1, 0, 3);
    syncBgmPlayback();
  });
}

function startFromSave() {
  if (pwaStartLocked()) return;
  applySettingsFromUI();
  ensureAudio();
  const save = loadProgress();
  state.started = true;
  refreshPwaUpdateNotice();
  setInGame(true);
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  syncBgmPlayback();
  // Continue restores stage + score; lives and bombs always restart full-ish.
  // Round 22: the saved upgrade build comes back too (a pre-Round-22
  // save has no upgrades field and restores as all zeros).
  if (save) resetGame(save.stage, save.score, 3, save.upgrades);
  else resetGame(1, 0, 3);
  // Briefing for the restored stage (no intro on continue). Gameplay stays
  // frozen while the scene is open.
  playScene(briefingLines(state.stage), null);
}

// Round 11: the endless entry (title button, unlocked by a
// campaign clear). A fresh run dropped straight into the deep
// sectors — stage 13+, rotating gimmicks and bosses, score from 0.
function startFromEndless() {
  if (pwaStartLocked()) return;
  applySettingsFromUI();
  ensureAudio();
  state.started = true;
  refreshPwaUpdateNotice();
  setInGame(true);
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  syncBgmPlayback();
  resetGame(CAMPAIGN_FINAL_STAGE + 1, 0, 3);
  playScene(briefingLines(state.stage), null);
}

function restartFromGameOver() {
  if (pwaStartLocked()) return;
  if (!state.started || state.running) return;
  // Round 23: no continues inside a boss rush — a finished rush
  // leaves through its results panel, never into a campaign
  // restart (which would also resurrect the campaign save flow).
  if (state.bossRush) return;
  setInGame(true);
  const save = loadProgress();
  // Round 22: same restore as the title Continue — build included.
  if (save) resetGame(save.stage, save.score, 3, save.upgrades);
  else resetGame(1, 0, 3);
  startBgm();
}

function backToTitle() {
  // Close any active cutscene first; its onDone must not fire afterwards.
  cancelScene();
  // Round 9: an open upgrade choice is dismissed without applying.
  closeUpgradeChoice();
  hideRareToast();
  // Save the run in progress so Continue can pick it up from the title.
  if (state.started) saveProgress();
  state.started = false;
  setInGame(false);
  state.running = false;
  state.paused = false;
  // Round 24: no hard stop here — the sync at the end of this
  // function crossfades whatever is playing to the title track.
  state.enemies = [];
  state.bullets = [];
  state.enemyBullets = [];
  state.powerups = [];
  state.effects = [];
  state.particles = [];
  state.popups = [];
  // Round 10: no wreckage drifts onto the title screen.
  state.debrisBlocks = [];
  state.boss = null;
  state.bossName = null;
  pendingEnemySpawns.length = 0;
  state.banner = null;
  state.warningTimer = 0;
  state.flashTimer = 0;
  state.shake = 0;
  state.overdrive = 0;
  state.bombFx = null;
  // Round 8: never carry a freeze / slow-mo / celebration into the
  // title screen.
  state.hitStop = 0;
  state.slowTimer = 0;
  state.timeAcc = 0;
  state.purifiedBanner = null;
  state.purifySweep = 0;
  // Round 11: leaving mid-ending closes the results panel and
  // lifts any compression remnant.
  state.ending = false;
  state.purifySuppress = 0;
  if (endingPanel) endingPanel.classList.add('hidden');
  // Round 23: leaving a rush (results button, ESC, touch TITLE)
  // closes its panel and ends the gauntlet. The saveProgress at
  // the top of this function already ran — and skipped itself,
  // because state.bossRush was still set at that point.
  if (rushPanel) rushPanel.classList.add('hidden');
  state.bossRush = null;
  state.keys.clear();
  resetStick();
  menuPanel.classList.remove('hidden');
  updateContinueButton();
  updateControlModeUI();
  updateHud();
  // Round 24: back on the title screen — crossfade to the title
  // track (state.ending was cleared above, so the sync is live).
  syncBgmPlayback();
  // Round 25: back at the title is the one moment an update may be
  // offered for application — re-check the notice (hoisted function
  // declared in the PWA section at the end of this file).
  refreshPwaUpdateNotice();
}

startButton.addEventListener('click', startFromNewGame);
continueButton.addEventListener('click', startFromSave);
// Round 16: settings live in a modal now — the title keeps only
// the start flow. Opening is pure display; closing applies the
// form (the same applySettingsFromUI the start buttons call), so
// a change made in the modal is live even before the next start.
function openSettings() {
  if (settingsPanel) settingsPanel.classList.remove('hidden');
}
function closeSettings() {
  if (settingsPanel) settingsPanel.classList.add('hidden');
  applySettingsFromUI();
}
if (settingsButton) settingsButton.addEventListener('click', openSettings);
if (settingsClose) settingsClose.addEventListener('click', closeSettings);
if (settingsPanel) settingsPanel.addEventListener('click', (e) => { if (e.target === settingsPanel) closeSettings(); });
// Fix v12: how-to-play overlay on the title screen.
if (helpButton && helpPanel) helpButton.addEventListener('click', () => helpPanel.classList.remove('hidden'));
if (helpClose && helpPanel) helpClose.addEventListener('click', () => helpPanel.classList.add('hidden'));
if (helpPanel) helpPanel.addEventListener('click', (e) => { if (e.target === helpPanel) helpPanel.classList.add('hidden'); });
// Round 12: missions / achievements overlay (same pattern as help).
if (recordsButton && recordsPanel) recordsButton.addEventListener('click', openRecordsPanel);
if (recordsClose && recordsPanel) recordsClose.addEventListener('click', () => recordsPanel.classList.add('hidden'));
if (recordsPanel) recordsPanel.addEventListener('click', (e) => { if (e.target === recordsPanel) recordsPanel.classList.add('hidden'); });
// Round 13: debug menu wiring. The open buttons stay hidden until
// the code unlocks them; the toggles write straight into debugTools.
if (debugOpenButton) debugOpenButton.addEventListener('click', openDebugMenu);
if (debugOpenButtonHud) debugOpenButtonHud.addEventListener('click', openDebugMenu);
if (debugMenuClose) debugMenuClose.addEventListener('click', closeDebugMenu);
if (debugMenuPanel) debugMenuPanel.addEventListener('click', (e) => { if (e.target === debugMenuPanel) closeDebugMenu(); });
// Round 18: codes apply explicitly — the コードを適用 button or
// Enter in the field — with the result written to the feedback
// line (the old live-on-keystroke redeem gave no hint what to
// press, or whether anything had happened).
if (debugCodeInput) {
  debugCodeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); applyCodeFromField(); }
  });
}
if (debugCodeApply) debugCodeApply.addEventListener('click', applyCodeFromField);
if (dbgShowHpInput) dbgShowHpInput.addEventListener('change', () => { debugTools.showHp = dbgShowHpInput.checked; updateHud(); });
if (dbgInvincibleInput) dbgInvincibleInput.addEventListener('change', () => { debugTools.invincible = dbgInvincibleInput.checked; });
if (dbgInfBombsInput) dbgInfBombsInput.addEventListener('change', () => { debugTools.infBombs = dbgInfBombsInput.checked; });
if (dbgStageStart) dbgStageStart.addEventListener('click', startDebugStage);
backToTitleButton.addEventListener('click', backToTitle);
if (endlessButton) endlessButton.addEventListener('click', startFromEndless);
// Round 23: boss-rush entry + its results panel's exit (same
// shape as the ending panel's: close the panel, then the shared
// back-to-title cleanup ends the rush).
if (bossRushButton) bossRushButton.addEventListener('click', startBossRush);
if (rushTitleButton) {
  rushTitleButton.addEventListener('click', () => {
    if (rushPanel) rushPanel.classList.add('hidden');
    backToTitle();
  });
}
if (endingTitleButton) {
  endingTitleButton.addEventListener('click', () => {
    if (endingPanel) endingPanel.classList.add('hidden');
    state.ending = false;
    backToTitle();
  });
}
cutsceneEl.addEventListener('click', () => advanceScene());
csSkip.addEventListener('click', (e) => { e.stopPropagation(); endScene(); });
shipCards.forEach((card) => {
  card.addEventListener('click', () => selectShip(card.dataset.ship));
});
if (playerSkinSelect) playerSkinSelect.addEventListener('change', () => selectShip(playerSkinSelect.value));

window.addEventListener('keydown', (event) => {
  if (settingsPanel && !settingsPanel.classList.contains('hidden')) {
    // Round 16: the settings modal swallows keys while open —
    // except inside its own form fields (selects, checkboxes and
    // the debug code input must keep working). Escape closes and
    // applies, from anywhere.
    if (event.code === 'Escape') {
      event.preventDefault();
      closeSettings();
      return;
    }
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    event.preventDefault();
    return;
  }
  if (helpPanel && !helpPanel.classList.contains('hidden')) {
    // The how-to-play overlay swallows keys while open; a close key
    // dismisses it instead of leaking into the title shortcuts.
    if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      helpPanel.classList.add('hidden');
    }
    return;
  }
  if (recordsPanel && !recordsPanel.classList.contains('hidden')) {
    // Round 12: the records overlay swallows keys the same way.
    if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      recordsPanel.classList.add('hidden');
    }
    return;
  }
  if (debugMenuPanel && !debugMenuPanel.classList.contains('hidden')) {
    // Round 13: the debug menu swallows keys while open — except
    // typing inside its own form fields (the stage number input),
    // which must reach the field untouched.
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (event.code === 'Escape') {
      event.preventDefault();
      closeDebugMenu();
    }
    return;
  }
  if (state.cutscene) {
    // During a cutscene only advance / skip keys work; everything else is
    // swallowed so gameplay input and Escape-to-title cannot leak through.
    if (event.code === 'Escape') { endScene(); return; }
    if (event.code === 'Space' || event.code === 'Enter') { event.preventDefault(); advanceScene(); return; }
    return;
  }
  if (state.upgradeChoosing) {
    // Round 9: while the upgrade cards are open, only the pick keys
    // work — everything else (including Escape-to-title) is swallowed
    // so a stray keypress can never skip the choice or leak into play.
    if (event.code === 'Digit1') chooseUpgrade(0);
    else if (event.code === 'Digit2') chooseUpgrade(1);
    else if (event.code === 'Digit3') chooseUpgrade(2);
    return;
  }
  // Round 13: on the title screen, digit keys feed the debug-code
  // buffer (8039 unlocks the debug menu). Typing into a form field
  // never counts — the code field has its own submit path.
  if (!state.started) {
    const tag = event.target && event.target.tagName;
    if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
      const digitMatch = /^Digit([0-9])$/.exec(event.code) || /^Numpad([0-9])$/.exec(event.code);
      if (digitMatch) feedDebugCodeDigit(digitMatch[1]);
    }
  }
  if (event.code === 'Escape') { backToTitle(); return; }
  if (event.code === 'KeyP') { state.paused = !state.paused; if (!state.paused) startBgm(); return; }
  if (event.code === 'KeyM') { state.settings.soundEnabled = !state.settings.soundEnabled; soundEnabledInput.checked = state.settings.soundEnabled; if (state.settings.soundEnabled) { ensureAudio(); startBgm(); } else { stopBgm(); } return; }
  if (event.code === 'F3') { state.debug.enabled = !state.debug.enabled; state.settings.debugMode = state.debug.enabled; debugModeInput.checked = state.debug.enabled; updateControlModeUI(); return; }

  if (event.code === 'Enter' && state.started && !state.running) {
    restartFromGameOver();
    return;
  }

  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') useBomb();

  const active = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'ShiftLeft', 'ShiftRight'];
  if (active.includes(event.code)) {
    event.preventDefault();
    state.keys.add(event.code);
    ensureAudio();
  }
});

window.addEventListener('keyup', (event) => state.keys.delete(event.code));

function handleStickPointer(clientX, clientY) {
  const rect = stickBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const max = rect.width * 0.36;
  const len = Math.hypot(dx, dy) || 1;
  const clamped = Math.min(len, max);
  const nx = (dx / len) * clamped;
  const ny = (dy / len) * clamped;
  state.touch.dx = nx / max;
  state.touch.dy = ny / max;
  stickKnob.style.transform = `translate(calc(-50% + ${nx}px), calc(-50% + ${ny}px))`;
}

function resetStick() {
  state.touch.active = false;
  state.touch.dx = 0;
  state.touch.dy = 0;
  stickKnob.style.transform = 'translate(-50%, -50%)';
}

stickBase.addEventListener('pointerdown', (e) => {
  if (!state.touch.enabled || state.cutscene) return;
  e.preventDefault();
  state.touch.active = true;
  stickBase.setPointerCapture(e.pointerId);
  handleStickPointer(e.clientX, e.clientY);
});
stickBase.addEventListener('pointermove', (e) => {
  if (!state.touch.enabled || !state.touch.active || state.cutscene) return;
  e.preventDefault();
  handleStickPointer(e.clientX, e.clientY);
});
stickBase.addEventListener('pointerup', resetStick);
stickBase.addEventListener('pointercancel', resetStick);

const setTouchShoot = (on) => { if (state.cutscene) on = false; state.touch.shoot = on; if (on) ensureAudio(); };
touchShoot.addEventListener('pointerdown', (e) => { e.preventDefault(); setTouchShoot(true); });
touchShoot.addEventListener('pointerup', (e) => { e.preventDefault(); setTouchShoot(false); });
touchShoot.addEventListener('pointercancel', () => setTouchShoot(false));
touchBomb.addEventListener('pointerdown', (e) => { e.preventDefault(); ensureAudio(); useBomb(); });
touchPause.addEventListener('pointerdown', (e) => { e.preventDefault(); if (state.cutscene || state.upgradeChoosing) return; state.paused = !state.paused; if (!state.paused) startBgm(); });
touchRestart.addEventListener('pointerdown', (e) => { e.preventDefault(); restartFromGameOver(); });
touchTitle.addEventListener('pointerdown', (e) => { e.preventDefault(); backToTitle(); });

const save = loadProgress();
if (save) {
  stageEl.textContent = `STAGE: ${save.stage}`;
  scoreEl.textContent = `SCORE: ${String(save.score).padStart(6, '0')}`;
  // Round 11: restore the persistent campaign-clear unlock.
  if (save.campaignCleared) state.campaignCleared = true;
}

updateContinueButton();
updateControlModeUI();
// Round 14: build every pre-rendered sprite canvas before the
// first stats application / preview render needs them.
initSpritePipeline();
if (typeof installNoiseV4 === 'function') installNoiseV4();
// Round 16: restore the persisted ship selection (profile.ship).
// A saved PHANTOM whose unlock no longer holds (hand-edited
// profile) falls back to FALCON — the same rule selectShip and
// the card enforce.
{
  const savedShip = profile.ship;
  state.settings.playerSkin = (SHIPS[savedShip] && (savedShip !== 'phantom' || phantomUnlocked())) ? savedShip : 'falcon';
}
applyShipStats();
// Round 12: restore the saved paint (only if its unlock still
// holds — a hand-edited profile falls back to the standard paint),
// build the paint selector, and make sure today's missions exist.
{
  const savedPaint = paintDefFor(profile.paint);
  state.settings.shipPaint = paintUnlocked(savedPaint) ? savedPaint.id : 'standard';
}
renderPaintSelector();
ensureDaily();
// Round 13: reflect a persisted debug unlock (buttons, code row).
updateDebugUI();
// Round 18: restore the persisted volume / performance settings
// into the live state and the settings form.
state.settings.bgmVolume = profile.audio.bgm;
state.settings.seVolume = profile.audio.se;
state.settings.perfMode = !!profile.perfMode;
// Phase 3: the persisted quality mode drives the engine (the
// profile was already migrated by loadProfile, so a legacy
// perfMode=true profile arrives here as quality 'light').
setQualityMode(profile.quality || 'auto');
if (bgmVolumeInput) bgmVolumeInput.value = String(state.settings.bgmVolume);
if (seVolumeInput) seVolumeInput.value = String(state.settings.seVolume);
if (bgmVolumeVal) bgmVolumeVal.textContent = `${state.settings.bgmVolume}%`;
if (seVolumeVal) seVolumeVal.textContent = `${state.settings.seVolume}%`;
if (qualityInput) qualityInput.value = state.settings.quality;
applyVolumeSettings();
// Round 24: pre-create the title track (preload='auto') so the
// title screen's music is ready the moment a gesture unlocks
// audio; the other tracks stay lazy (preload='metadata').
// The first pointer/key interaction anywhere also re-runs the
// BGM sync — that is what starts the title track on iOS, where
// audio may only begin after a user gesture. (The OP replay
// button is exempt: the opening film carries its own synth.)
getBgmTrack('title');
window.addEventListener('pointerdown', (e) => {
  if (e && e.target && e.target.id === 'replayOpening') return;
  ensureAudio();
  syncBgmPlayback();
});
window.addEventListener('keydown', () => {
  ensureAudio();
  syncBgmPlayback();
});
// ---- Phase 5: deferred loading of non-critical scripts ----------
// portraits.js (192KB of base64 portrait data) and
// developer-portal.js (debug-only UI) used to be blocking <script>
// tags ahead of game.js: every player paid their transfer and
// parse before the title screen could respond, although portraits
// are first painted by the title cast / cutscenes and the portal
// only exists for debug-unlocked users. Both files remain in the
// SW required precache, so offline availability is unchanged —
// they are now fetched in parallel with the opening film instead
// of in series before it. portraitFor() already tolerates
// PORTRAITS being absent, and the title cast is re-filled when
// the file lands. The portal loader re-runs from unlockDebug(),
// so a mid-session code unlock loads it then.
// Review R05: a failed fetch must not latch a loader for the
// whole session (first visit before the SW controls the page, a
// dropped connection, a transient 404). Both loaders therefore
// clear their started flag on error, and retry triggers exist:
// the 'online' event (below) for both, unlockDebug() re-entry
// for the portal. The loaded flag is separate, so a success is
// never fetched twice.
let deferredPortraitsStarted = false;
let deferredPortraitsLoaded = false;
function loadPortraitsDeferred() {
  if (deferredPortraitsStarted || deferredPortraitsLoaded) return;
  deferredPortraitsStarted = true;
  try {
    const s = document.createElement('script');
    s.src = 'portraits.js';
    s.onload = () => {
      deferredPortraitsLoaded = true;
      fillTitleCastPortraits();
    };
    s.onerror = () => { deferredPortraitsStarted = false; };
    (document.head || document.body).appendChild(s);
  } catch {
    // Even a synchronous failure leaves the loader retryable;
    // until a retry lands, portraitFor() returns '' as before.
    deferredPortraitsStarted = false;
  }
}

let deferredPortalStarted = false;
let deferredPortalLoaded = false;
function ensureDeveloperPortal() {
  if (deferredPortalStarted || deferredPortalLoaded || !debugTools.unlocked) return;
  deferredPortalStarted = true;
  try {
    const s = document.createElement('script');
    s.src = 'developer-portal.js?v=noise-v4-1';
    s.onload = () => { deferredPortalLoaded = true; };
    s.onerror = () => { deferredPortalStarted = false; };
    (document.head || document.body).appendChild(s);
  } catch {
    deferredPortalStarted = false;
  }
}

// R05: regaining connectivity retries whichever deferred loads
// are still missing (both loaders no-op when loaded/started).
window.addEventListener('online', () => {
  loadPortraitsDeferred();
  ensureDeveloperPortal();
});

loadPortraitsDeferred();
ensureDeveloperPortal();
renderShipPreviews();
renderShipBars();
updateShipCards();
initTitleCast();
initLogo();
ctx.font = '14px "Courier New", monospace';
frame();

// ==== Round 25 (PWA) =============================================
// Everything below is additive and fully guarded: on a browser
// without serviceWorker / beforeinstallprompt support the game runs
// exactly as before. BUILD_VERSION (top of this file) and
// CACHE_VERSION in sw.js are kept in sync — see docs/pwa.md.
const PWA_SAVE_FORMAT = 'neo-pixel-assault-save';
const PWA_SAVE_FORMAT_VERSION = 1;
// Every localStorage key the game owns (run save, profile, debug
// unlock). Export/import covers exactly these — nothing else in the
// origin's storage is read or written.
const PWA_KNOWN_KEYS = [SAVE_KEY, PROFILE_KEY, DEBUG_UNLOCK_KEY];

const appVersionEl = document.getElementById('appVersion');
const installAppButton = document.getElementById('installAppButton');
const exportSaveButton = document.getElementById('exportSaveButton');
const importSaveButton = document.getElementById('importSaveButton');
const importSaveFile = document.getElementById('importSaveFile');
const saveDataFeedback = document.getElementById('saveDataFeedback');
const pwaUpdateNotice = document.getElementById('pwaUpdateNotice');
const pwaUpdateButton = document.getElementById('pwaUpdateButton');
const pwaUpdateDismiss = document.getElementById('pwaUpdateDismiss');
const iosInstallGuide = document.getElementById('iosInstallGuide');

if (appVersionEl) appVersionEl.textContent = `v${BUILD_VERSION}`;

function setSaveDataFeedback(message) {
  if (saveDataFeedback) saveDataFeedback.textContent = message;
}

// --- Import freeze (R03e) -----------------------------------------
// pwaImportFrozen (declared with var at the top of this file — see
// the note there) is set the moment a save import has been written
// and never cleared: the page reloads right after, and until it
// does, saveProgress / saveProfile / the debug-unlock write all
// refuse to flush the still-running in-memory state over the
// imported data. This accessor is a hoisted function declaration
// so the save paths above can consult it.
function pwaWritesFrozen() {
  return !!pwaImportFrozen;
}

// --- Service worker registration + update flow -------------------
// The new worker installs and WAITS. The notice below is the only
// path to applying it, and the apply button is only offered while
// the player is at the title/menus — an update can never reload
// the page mid-run.
let pwaWaitingWorker = null;
let pwaUpdateDismissed = false;
let pwaReloadArmed = false;
// Round 25 review (R02): from the moment the player approves an
// update until the reload lands, every run-start path is locked
// (see pwaStartLocked checks in the start functions), so a run can
// never begin inside the apply window.
let pwaUpdateApplying = false;
function pwaStartLocked() {
  return pwaUpdateApplying;
}
// Second review (R20): if the approved activation never lands —
// controllerchange does not arrive — the start lock must not hold
// the game hostage forever. After this timeout the lock is
// released, the start buttons come back, and the still-waiting
// worker can be applied again from the still-visible notice.
const PWA_APPLY_TIMEOUT_MS = 10000;
let pwaApplyTimer = null;
const pwaUpdateTextEl = pwaUpdateNotice ? pwaUpdateNotice.querySelector('.pwa-update-text') : null;
const PWA_UPDATE_DEFAULT_TEXT = pwaUpdateTextEl ? pwaUpdateTextEl.textContent : '';
let pwaUpdateNoticeTextOverride = null;

function setPwaStartButtonsDisabled(disabled) {
  for (const btn of [startButton, continueButton, endlessButton, bossRushButton]) {
    if (btn) btn.disabled = disabled;
  }
}

function releasePwaApplyLock() {
  if (pwaApplyTimer) { window.clearTimeout(pwaApplyTimer); pwaApplyTimer = null; }
  pwaUpdateApplying = false;
  pwaReloadArmed = false;
  setPwaStartButtonsDisabled(false);
  pwaUpdateNoticeTextOverride = '更新を適用できませんでした。お手数ですが、もう一度「更新する」を押してください。';
  refreshPwaUpdateNotice();
}

// "In play" for update purposes (R02): not just an actively ticking
// run — the intro/briefing cutscenes, a boss rush, the pause
// overlay, the upgrade choice and the ending sequence all count.
// state.started stays true from a run's first scene until the
// player is back at the title, which covers most of these; the
// rest are named explicitly so no state slips through.
function pwaRunInProgress() {
  if (typeof state !== 'object' || !state) return false;
  return !!(
    state.started ||
    state.running ||
    state.paused ||
    state.cutscene ||
    state.bossRush ||
    state.ending ||
    state.upgradeChoosing
  );
}

function refreshPwaUpdateNotice() {
  if (!pwaUpdateNotice) return;
  if (!pwaWaitingWorker || pwaUpdateDismissed) {
    pwaUpdateNotice.classList.add('hidden');
    return;
  }
  pwaUpdateNotice.classList.remove('hidden');
  if (pwaUpdateTextEl) pwaUpdateTextEl.textContent = pwaUpdateNoticeTextOverride || PWA_UPDATE_DEFAULT_TEXT;
  if (pwaUpdateButton) pwaUpdateButton.classList.toggle('hidden', pwaRunInProgress());
}

if (pwaUpdateButton) {
  pwaUpdateButton.addEventListener('click', () => {
    if (!pwaWaitingWorker || pwaUpdateApplying) return;
    // R02: eligibility is re-evaluated HERE, at click time — the
    // button's visibility is only a hint. A notice received at the
    // title followed by starting a run must not let a stale (or
    // forcibly unhidden) button apply the update mid-play.
    if (pwaRunInProgress()) {
      refreshPwaUpdateNotice();
      return;
    }
    // Multi-tab (P2): if another tab already applied this update,
    // the worker is no longer waiting — it already controls this
    // page, so a plain reload lands on the new generation.
    if (pwaWaitingWorker.state && pwaWaitingWorker.state !== 'installed') {
      window.location.reload();
      return;
    }
    // Reload only via the controllerchange this triggers — and only
    // because the player explicitly asked for it. From here on,
    // run starts are locked until the reload (pwaStartLocked).
    pwaUpdateApplying = true;
    setPwaStartButtonsDisabled(true);
    pwaReloadArmed = true;
    pwaUpdateNoticeTextOverride = null;
    try {
      pwaWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      releasePwaApplyLock();
      return;
    }
    // R20: arm the give-up timer. If the activation lands, the
    // controllerchange handler clears this and reloads; if it
    // never lands, the lock is released and the player can retry
    // (the worker is still waiting) or just keep playing.
    if (pwaApplyTimer) window.clearTimeout(pwaApplyTimer);
    pwaApplyTimer = window.setTimeout(() => {
      pwaApplyTimer = null;
      if (pwaUpdateApplying) releasePwaApplyLock();
    }, PWA_APPLY_TIMEOUT_MS);
  });
}
if (pwaUpdateDismiss) {
  pwaUpdateDismiss.addEventListener('click', () => {
    pwaUpdateDismissed = true;
    refreshPwaUpdateNotice();
  });
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (pwaApplyTimer) { window.clearTimeout(pwaApplyTimer); pwaApplyTimer = null; }
    if (pwaReloadArmed) window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((registration) => {
      if (registration.waiting && navigator.serviceWorker.controller) {
        pwaWaitingWorker = registration.waiting;
        pwaUpdateNoticeTextOverride = null;
        refreshPwaUpdateNotice();
      }
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          // 'installed' with an existing controller = an update is
          // waiting (a first install has no controller yet).
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            pwaWaitingWorker = installing;
            pwaUpdateDismissed = false;
            pwaUpdateNoticeTextOverride = null;
            refreshPwaUpdateNotice();
          }
        });
      });
      const checkForUpdate = () => { registration.update().catch(() => {}); };
      window.setInterval(checkForUpdate, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) checkForUpdate();
      });
    }).catch(() => {
      // Registration failing (unsupported context, file://, …) must
      // never break the game — it just stays a plain web page.
    });
  });
}

// --- Runtime version self-check (second review, R21) --------------
// check-version-sync.js guards the bump in QA; this guards it in
// the field, because the bump is a manual two-place edit and humans
// forget. On load, fetch the deployed sw.js bypassing every cache
// and compare its CACHE_VERSION with this build's BUILD_VERSION.
// A mismatch only warns — a console.warn plus a developer-facing
// line in the settings modal — and never blocks play. Caveat: while
// an update is waiting for approval, the deployed sw.js is
// legitimately NEWER than the running build, so the warning can
// also appear in that window; it is a developer signal, not a
// player error. See docs/pwa.md.
const pwaVersionWarningEl = document.getElementById('pwaVersionWarning');
window.addEventListener('load', () => {
  if (typeof fetch !== 'function') return;
  fetch('sw.js?pwa-version-check=1', { cache: 'no-store' })
    .then((response) => (response && response.ok ? response.text() : null))
    .then((text) => {
      if (!text) return;
      const match = /const CACHE_VERSION = '([0-9]+\.[0-9]+\.[0-9]+)';/.exec(text);
      if (match && match[1] !== BUILD_VERSION) {
        console.warn(`[pwa] version mismatch: BUILD_VERSION=${BUILD_VERSION} but deployed sw.js CACHE_VERSION=${match[1]} — bump both together (see docs/pwa.md).`);
        if (pwaVersionWarningEl) {
          pwaVersionWarningEl.textContent = `開発者向け警告：バージョン不整合を検出しました（アプリ ${BUILD_VERSION} / SW ${match[1]}）。`;
          pwaVersionWarningEl.classList.remove('hidden');
        }
      }
    })
    .catch(() => {});
});

// --- Install hint -------------------------------------------------
// Round 25 review (P3): the settings entry is the re-offer path.
// The button now stays available in the settings modal whenever
// the game is not already running standalone — even after the
// player dismissed the browser prompt once (the dismissal is still
// recorded, it just no longer removes the manual entry; opening
// settings and tapping the button is itself the player's choice).
// On iOS there is no beforeinstallprompt at all, so the button
// (and a standing note on iOS) surfaces the manual steps instead.
let deferredInstallPrompt = null;

function pwaIsStandalone() {
  return (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
}

function pwaIsIos() {
  const ua = window.navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && window.navigator.maxTouchPoints > 1);
}

function refreshInstallButton() {
  if (!installAppButton) return;
  installAppButton.classList.toggle('hidden', pwaIsStandalone());
  if (iosInstallGuide) {
    iosInstallGuide.classList.toggle('hidden', pwaIsStandalone() || !pwaIsIos());
  }
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  refreshInstallButton();
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  refreshInstallButton();
});
if (installAppButton) {
  installAppButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      // No browser prompt available (iOS, or it was already used):
      // show the manual steps instead of doing nothing.
      if (iosInstallGuide) iosInstallGuide.classList.remove('hidden');
      if (!pwaIsIos()) {
        setSaveDataFeedback('このブラウザでは自動インストールを表示できません。ブラウザのメニューから「アプリをインストール」／「ホーム画面に追加」を選んでください。');
      }
      return;
    }
    deferredInstallPrompt.prompt();
    let outcome = null;
    try {
      const choice = await deferredInstallPrompt.userChoice;
      outcome = choice && choice.outcome;
    } catch {
      outcome = null;
    }
    if (outcome === 'dismissed') {
      // Remembered in the profile (the settings entry remains as
      // the deliberate re-offer path — see the section comment).
      profile.pwa.installDismissed = true;
      saveProfile();
    }
    if (outcome === 'accepted') {
      profile.pwa.installDismissed = false;
      saveProfile();
    }
    deferredInstallPrompt = null;
    refreshInstallButton();
  });
}
refreshInstallButton();

// --- Multi-tab coordination (second review, R16) ------------------
// An import in one tab is only half the battle: every OTHER open
// tab still holds the OLD in-memory save/profile and would flush
// it back over the imported data on its next saveProgress /
// saveProfile. Two mechanisms guard against that:
//   * Presence: each tab heartbeats into localStorage every 5 s
//     (key per tab, timestamped; stale after 15 s) and answers a
//     BroadcastChannel roll-call. An import REFUSES to start while
//     another live tab is detected — the player is asked to close
//     the other tabs/windows first. Tabs that never answer are
//     covered as long as they run this build (their heartbeat is
//     visible even when a roll-call reply is missed); a tab running
//     an OLDER build has neither mechanism — that residual risk is
//     documented in docs/pwa.md.
//   * Completion broadcast: when an import lands, the importing tab
//     broadcasts 'pwa-import-done'; every other tab freezes its
//     own writes on receipt (the same pwaImportFrozen guard the
//     importer uses) and tells the player to reload — so even a
//     tab that appeared mid-import cannot clobber the new data.
// The heartbeat keys are coordination scratch only: they are not
// part of the save format, are never exported, and a tab removes
// its own key on unload (crashed tabs' keys simply go stale).
const PWA_TAB_HEARTBEAT_PREFIX = 'neo-pixel-assault-tab-';
const PWA_TAB_HEARTBEAT_MS = 5000;
const PWA_TAB_STALE_MS = 15000;
const PWA_TAB_PRUNE_MS = 10 * 60 * 1000;
const PWA_ROLL_CALL_TIMEOUT_MS = 350;
const pwaTabId = `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
let pwaChannel = null;
try {
  if (typeof BroadcastChannel === 'function') {
    pwaChannel = new BroadcastChannel('neo-pixel-assault-pwa');
  }
} catch {
  pwaChannel = null;
}

function pwaHeartbeatKey() {
  return PWA_TAB_HEARTBEAT_PREFIX + pwaTabId;
}
function pwaWriteHeartbeat() {
  try { localStorage.setItem(pwaHeartbeatKey(), String(Date.now())); } catch { /* storage unavailable */ }
}
function pwaClearHeartbeat() {
  try { localStorage.removeItem(pwaHeartbeatKey()); } catch { /* storage unavailable */ }
}
// Count OTHER tabs whose heartbeat is fresh; -1 when storage
// cannot even be scanned (the importer must fail closed then).
// Ancient heartbeat keys (crashed tabs) are pruned on sight.
function pwaCountOtherLiveTabs() {
  let count = 0;
  const now = Date.now();
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(PWA_TAB_HEARTBEAT_PREFIX)) continue;
      if (key === pwaHeartbeatKey()) continue;
      const ts = Number(localStorage.getItem(key));
      if (!Number.isFinite(ts)) continue;
      if (now - ts <= PWA_TAB_STALE_MS) count += 1;
      else if (now - ts > PWA_TAB_PRUNE_MS) {
        try { localStorage.removeItem(key); } catch { /* ignore */ }
      }
    }
  } catch {
    return -1;
  }
  return count;
}
// Ask every other tab to identify itself; resolves with the number
// of distinct responders. Catches live tabs whose heartbeat is not
// (yet) visible; a tab that never responds is still covered by its
// heartbeat as long as it runs this build.
function pwaRollCall() {
  return new Promise((resolve) => {
    if (!pwaChannel) { resolve(0); return; }
    const callId = `${pwaTabId}-${Date.now()}`;
    const responders = new Set();
    const onMessage = (event) => {
      const data = event && event.data;
      if (data && data.type === 'pwa-roll-answer' && data.to === callId && data.from && data.from !== pwaTabId) {
        responders.add(data.from);
      }
    };
    pwaChannel.addEventListener('message', onMessage);
    try { pwaChannel.postMessage({ type: 'pwa-roll-call', id: callId, from: pwaTabId }); } catch { /* channel broken */ }
    window.setTimeout(() => {
      try { pwaChannel.removeEventListener('message', onMessage); } catch { /* ignore */ }
      resolve(responders.size);
    }, PWA_ROLL_CALL_TIMEOUT_MS);
  });
}
// true = another live tab exists; false = none detected;
// 'unknown' = presence could not be determined (fail closed).
async function pwaOtherTabsPresent() {
  const byHeartbeat = pwaCountOtherLiveTabs();
  if (byHeartbeat < 0) return 'unknown';
  if (byHeartbeat > 0) return true;
  const byRollCall = await pwaRollCall();
  return byRollCall > 0;
}

if (pwaChannel) {
  pwaChannel.addEventListener('message', (event) => {
    const data = event && event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'pwa-roll-call' && data.from && data.from !== pwaTabId) {
      try { pwaChannel.postMessage({ type: 'pwa-roll-answer', to: data.id, from: pwaTabId }); } catch { /* ignore */ }
    } else if (data.type === 'pwa-import-done' && data.from && data.from !== pwaTabId) {
      // Another tab replaced the save data under us. Freeze this
      // tab's writes immediately — its in-memory state is stale —
      // and ask the player to reload this tab.
      pwaImportFrozen = true;
      setSaveDataFeedback('別のタブでセーブデータが読み込まれました。このタブからの保存は停止しています。再読み込みしてください。');
      try {
        showCommsToast('別のタブでセーブが読み込まれたよ。このタブは古い状態だから、再読み込みしてね', 'mira');
      } catch { /* toast unavailable */ }
    }
  });
}
pwaWriteHeartbeat();
window.setInterval(pwaWriteHeartbeat, PWA_TAB_HEARTBEAT_MS);
window.addEventListener('pagehide', pwaClearHeartbeat);
window.addEventListener('beforeunload', pwaClearHeartbeat);

// --- Save export / import -----------------------------------------
function exportSaveData() {
  const data = {};
  for (const key of PWA_KNOWN_KEYS) {
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  }
  const payload = {
    format: PWA_SAVE_FORMAT,
    version: PWA_SAVE_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'neo-pixel-assault-save.json';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  setSaveDataFeedback('セーブデータを書き出しました。');
}

// --- Save import validation (Round 25 review, R03) -----------------
// Policy (also in docs/pwa.md):
// * The whole file is validated BEFORE anything is written; any
//   violation rejects the import and the current data is untouched.
// * Known fields are checked strictly — JSON types, integer/range
//   bounds, and enum membership (paint / ship / mission types…).
//   A daily mission's label must equal the canonical label for its
//   type+target: labels are a pure function of those two, so any
//   other string is by definition not something this game wrote.
// * Unknown EXTRA fields inside the save/profile objects are
//   tolerated and carried verbatim: the game's own loaders ignore
//   them, and tolerating them keeps an export→import round-trip
//   byte-identical. (Unknown top-level storage keys are still
//   rejected — those would write outside the game's own data.)
// * Keys MISSING from the file are left untouched on import.
// * The debug-unlock key is only carried over when its value is
//   exactly '1' (the only value the game writes); anything else is
//   dropped from the write set.
const PWA_IMPORT_MAX_BYTES = 1024 * 1024;
const PWA_IMPORT_NUMBER_CAP = 1e12;

function pwaIsPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function pwaIsIntInRange(value, min, max) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}
function pwaIsNumberInRange(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function validateImportedRunSave(value) {
  if (!pwaIsPlainObject(value)) return false;
  // loadProgress treats a save without a stage as "no save", and
  // the exporter always writes one — require it, strictly.
  if (!pwaIsIntInRange(value.stage, 1, 9999)) return false;
  if ('score' in value && !pwaIsIntInRange(value.score, 0, PWA_IMPORT_NUMBER_CAP)) return false;
  if ('lives' in value && !pwaIsIntInRange(value.lives, 0, 99)) return false;
  if ('campaignCleared' in value && typeof value.campaignCleared !== 'boolean') return false;
  if ('timestamp' in value && !pwaIsNumberInRange(value.timestamp, 0, Number.MAX_SAFE_INTEGER)) return false;
  if ('upgrades' in value) {
    if (!pwaIsPlainObject(value.upgrades)) return false;
    for (const [id, level] of Object.entries(value.upgrades)) {
      const def = UPGRADE_DEFS.find((d) => d.id === id);
      if (!def) return false;
      if (!pwaIsIntInRange(level, 0, def.max)) return false;
    }
  }
  return true;
}

function validateImportedProfile(value) {
  if (!pwaIsPlainObject(value)) return false;
  if ('stats' in value) {
    if (!pwaIsPlainObject(value.stats)) return false;
    for (const statValue of Object.values(value.stats)) {
      if (!pwaIsNumberInRange(statValue, 0, PWA_IMPORT_NUMBER_CAP)) return false;
    }
  }
  if ('achievements' in value) {
    if (!pwaIsPlainObject(value.achievements)) return false;
    for (const flag of Object.values(value.achievements)) {
      if (typeof flag !== 'boolean') return false;
    }
  }
  if ('paint' in value) {
    if (typeof value.paint !== 'string' || !PAINTS.some((def) => def.id === value.paint)) return false;
  }
  if ('ship' in value) {
    if (typeof value.ship !== 'string' || !Object.prototype.hasOwnProperty.call(SHIPS, value.ship)) return false;
  }
  if ('daily' in value && value.daily !== null) {
    const daily = value.daily;
    if (!pwaIsPlainObject(daily)) return false;
    if (typeof daily.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(daily.date)) return false;
    if (!Array.isArray(daily.missions) || daily.missions.length < 1 || daily.missions.length > 3) return false;
    for (const mission of daily.missions) {
      if (!pwaIsPlainObject(mission)) return false;
      const def = MISSION_POOL.find((d) => d.type === mission.type);
      if (!def) return false;
      if (!def.targets.includes(mission.target)) return false;
      if (!pwaIsNumberInRange(mission.progress, 0, mission.target)) return false;
      if (typeof mission.done !== 'boolean') return false;
      // The label is derived (type, target) -> string; anything
      // else — including markup — is not a label this game wrote.
      if (mission.label !== def.label(mission.target)) return false;
    }
    if ('allDone' in daily && typeof daily.allDone !== 'boolean') return false;
  }
  if ('codePaints' in value) {
    if (!pwaIsPlainObject(value.codePaints)) return false;
    for (const flag of Object.values(value.codePaints)) {
      if (typeof flag !== 'boolean') return false;
    }
  }
  if ('audio' in value) {
    if (!pwaIsPlainObject(value.audio)) return false;
    if ('bgm' in value.audio && !pwaIsNumberInRange(value.audio.bgm, 0, 100)) return false;
    if ('se' in value.audio && !pwaIsNumberInRange(value.audio.se, 0, 100)) return false;
  }
  if ('perfMode' in value && typeof value.perfMode !== 'boolean') return false;
  if ('quality' in value && !QUALITY_MODES.includes(value.quality)) return false;
  if ('bossRush' in value) {
    if (!pwaIsPlainObject(value.bossRush)) return false;
    for (const field of ['bestTime', 'bestScore', 'clears']) {
      if (field in value.bossRush && !pwaIsNumberInRange(value.bossRush[field], 0, PWA_IMPORT_NUMBER_CAP)) return false;
    }
  }
  if ('pwa' in value) {
    if (!pwaIsPlainObject(value.pwa)) return false;
    if ('installDismissed' in value.pwa && typeof value.pwa.installDismissed !== 'boolean') return false;
  }
  return true;
}

// Returns the {storageKey: stringValue} write set, or null when the
// file must be rejected. Passing values are written back VERBATIM
// (the original strings), which is what makes a genuine backup
// restore byte-identical.
function validateSaveImport(parsed) {
  if (!pwaIsPlainObject(parsed)) return null;
  if (parsed.format !== PWA_SAVE_FORMAT) return null;
  if (parsed.version !== PWA_SAVE_FORMAT_VERSION) return null;
  const data = parsed.data;
  if (!pwaIsPlainObject(data)) return null;
  const keys = Object.keys(data);
  if (keys.length === 0) return null;
  for (const key of keys) {
    if (!PWA_KNOWN_KEYS.includes(key)) return null;
    if (typeof data[key] !== 'string') return null;
  }
  const writes = {};
  if (SAVE_KEY in data) {
    let save = null;
    try { save = JSON.parse(data[SAVE_KEY]); } catch { return null; }
    if (!validateImportedRunSave(save)) return null;
    writes[SAVE_KEY] = data[SAVE_KEY];
  }
  if (PROFILE_KEY in data) {
    let profileData = null;
    try { profileData = JSON.parse(data[PROFILE_KEY]); } catch { return null; }
    if (!validateImportedProfile(profileData)) return null;
    writes[PROFILE_KEY] = data[PROFILE_KEY];
  }
  if (DEBUG_UNLOCK_KEY in data && data[DEBUG_UNLOCK_KEY] === '1') {
    writes[DEBUG_UNLOCK_KEY] = '1';
  }
  if (Object.keys(writes).length === 0) return null;
  return writes;
}

// The write phase of an import, hardened by the second review:
//   R16 — refuse outright while another live tab is detected: its
//     stale in-memory state could flush over the imported data.
//   R17 — the backup READ distinguishes "key absent" (getItem →
//     null, a legitimate state recorded in the backup) from a read
//     FAILURE (an exception): a failed backup aborts the import
//     BEFORE anything is written. After writing, the new values
//     are re-read and compared before success is claimed; after a
//     rollback, the restored values are re-read and compared too —
//     if the rollback itself cannot be verified, the player is
//     told the restore FAILED, never that it succeeded.
async function performSaveImport(writes) {
  const others = await pwaOtherTabsPresent();
  if (others === 'unknown') {
    setSaveDataFeedback('読み込みに失敗しました：他のタブの確認ができませんでした。現在のセーブは変更されていません。');
    return;
  }
  if (others) {
    setSaveDataFeedback('読み込みを中止しました：このゲームが他のタブ／ウィンドウで開かれています。そちらを閉じてから読み込んでください。現在のセーブは変更されていません。');
    return;
  }
  if (!window.confirm('読み込む前に、このゲームを開いている他のタブ・ウィンドウをすべて閉じてください。\n\n現在のセーブデータを、読み込んだファイルで上書きします。ファイルに含まれないデータは現在のまま残ります。よろしいですか？')) {
    setSaveDataFeedback('読み込みをキャンセルしました。');
    return;
  }
  // R17a: back up all three keys first. A key that does not exist
  // reads back as null and is recorded as absent; a read that
  // THROWS aborts the import before any write happens.
  const backup = {};
  for (const key of PWA_KNOWN_KEYS) {
    try {
      backup[key] = localStorage.getItem(key);
    } catch {
      setSaveDataFeedback('読み込みに失敗しました：現在のセーブを退避できませんでした。現在のセーブは変更されていません。');
      return;
    }
  }
  // Re-read comparison used for both verifications below. Keys not
  // present in `expected` are not checked; an expected null means
  // "must be absent". A throwing read counts as a mismatch.
  const matchesStored = (expected) => PWA_KNOWN_KEYS.every((key) => {
    if (!Object.prototype.hasOwnProperty.call(expected, key)) return true;
    let actual;
    try { actual = localStorage.getItem(key); } catch { return false; }
    return actual === expected[key];
  });
  let writeOk = true;
  try {
    for (const key of PWA_KNOWN_KEYS) {
      if (Object.prototype.hasOwnProperty.call(writes, key)) {
        localStorage.setItem(key, writes[key]);
      }
    }
  } catch {
    writeOk = false;
  }
  // R17c: success is claimed only after the written values are
  // re-read and found exact — a silent short write must not pass.
  if (writeOk && !matchesStored(writes)) writeOk = false;
  if (!writeOk) {
    // Roll back to the backup, then verify the rollback itself
    // (R17b): only a verified restore may be reported as one.
    for (const key of PWA_KNOWN_KEYS) {
      try {
        if (backup[key] === null) localStorage.removeItem(key);
        else localStorage.setItem(key, backup[key]);
      } catch {
        // Storage is failing outright; verification below decides
        // what the player is told.
      }
    }
    if (matchesStored(backup)) {
      setSaveDataFeedback('読み込みに失敗しました：保存領域に書き込めませんでした。現在のセーブを復元しました。');
    } else {
      setSaveDataFeedback('読み込みに失敗しました：セーブの復元も確認できませんでした。書き出しておいたバックアップファイルからの読み込みをおすすめします。');
    }
    return;
  }
  // R03e: freeze the in-memory state out of storage until the
  // reload lands, so nothing flushes the old run/profile over
  // the imported data in the meantime.
  pwaImportFrozen = true;
  // R16: tell every other tab to freeze as well (see the channel
  // handler above) — a tab that appeared mid-import must not
  // clobber the imported data with its stale state either.
  if (pwaChannel) {
    try { pwaChannel.postMessage({ type: 'pwa-import-done', from: pwaTabId }); } catch { /* ignore */ }
  }
  setSaveDataFeedback('セーブデータを読み込みました。再読み込みします。（ファイルに含まれないデータは変更されていません）');
  window.setTimeout(() => window.location.reload(), 600);
}

function importSaveData(file) {
  if (!file) return;
  // R03c: a genuine export is a few KB; refuse anything huge before
  // it is even read into memory.
  if (typeof file.size === 'number' && file.size > PWA_IMPORT_MAX_BYTES) {
    setSaveDataFeedback('読み込みに失敗しました：ファイルが大きすぎます（上限は 1MB です）。現在のセーブは変更されていません。');
    return;
  }
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    let parsed = null;
    try {
      parsed = JSON.parse(String(reader.result));
    } catch {
      parsed = null;
    }
    const writes = parsed && validateSaveImport(parsed);
    if (!writes) {
      setSaveDataFeedback('読み込みに失敗しました：ファイルの形式が正しくありません。現在のセーブは変更されていません。');
      return;
    }
    performSaveImport(writes);
  });
  reader.addEventListener('error', () => {
    setSaveDataFeedback('読み込みに失敗しました：ファイルを読めませんでした。現在のセーブは変更されていません。');
  });
  reader.readAsText(file);
}

if (exportSaveButton) exportSaveButton.addEventListener('click', exportSaveData);
if (importSaveButton && importSaveFile) {
  importSaveButton.addEventListener('click', () => importSaveFile.click());
  importSaveFile.addEventListener('change', () => {
    const file = importSaveFile.files && importSaveFile.files[0];
    if (file) importSaveData(file);
    importSaveFile.value = '';
  });
}
