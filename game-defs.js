// Neo Pixel Assault — shared definitions (Phase 3 Step B-1).
// Classic script loaded immediately before game.js; these declarations
// share the global lexical scope with game.js, noise-v4.js and the
// developer portal. This is candidate 1 from phase3-move-lists.md
// (174 items) plus the R21 initialization statement, moved verbatim
// from game.js. BUILD_VERSION and pwaImportFrozen intentionally
// remain in game.js.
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
