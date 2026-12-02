const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const hitsEl = document.getElementById('hits');
const stageEl = document.getElementById('stage');
const waveEl = document.getElementById('wave');
const weaponEl = document.getElementById('weapon');
const comboEl = document.getElementById('combo');
const bossBar = document.getElementById('bossBar');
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
const stageThemeSelect = document.getElementById('stageTheme');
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

const SAVE_KEY = 'neo-pixel-assault-save-v2';
const WAVES_PER_STAGE = 5;
const PLAYER_SCALE = 3;
const ENEMY_SCALE = 3;
const BOSS_SCALE = 3;
const BGM_FILE = 'Untitled.mp3';

const sprites = {
  playerFalcon: [
    '00000000033000000000',
    '00000000366300000000',
    '000000036ff630000000',
    '00000036ffff63000000',
    '0000036ffffff6300000',
    '000036ff9ff9ff630000',
    '00036ffffffffff63000',
    '0036ffffffffffff6300',
    '036ffff333333ffff630',
    '36fffff366663fffff63',
    '36ffff36666663ffff63',
    '036fff36666663fff630',
    '0036ff366dd663ff6300',
    '00036f3dddddd3f63000',
    '0000363d9dd9d3630000',
    '00000363dddd36300000',
    '00000003300330000000',
    '00000000000000000000',
  ],
  playerRaptor: [
    '00000000088000000000',
    '000000008cc800000000',
    '00000008cffc80000000',
    '0000008cffffc8000000',
    '000008cf9ff9fc800000',
    '00008cffffffffc80000',
    '0008cffffffffffc8000',
    '008cffffffffffffc800',
    '08cffff888888ffffc80',
    '8cfffff8cccc8fffffc8',
    '8cffff8cccccc8ffffc8',
    '08cfff8ccddcc8fffc80',
    '008cff8cddddc8ffc800',
    '0008cf8c9dd9c8fc8000',
    '00008cc8dddd8cc80000',
    '00000880888808800000',
    '00000008000080000000',
    '00000000000000000000',
  ],
  playerNova: [
    '00000000022000000000',
    '000000002aa200000000',
    '00000002aaaa20000000',
    '0000002aaaaaa2000000',
    '000002aa9aa9aa200000',
    '00002aaaaaaaaaa20000',
    '0002aaffaaaaffaa2000',
    '002aaafffaafffaaa200',
    '02aaffffffffffffaa20',
    '2aaaffffffffffffaaa2',
    '7aaffffffffffffffaa7',
    '77aaffffaaaaffffaa77',
    '07aa2222aaaa2222aa70',
    '007a2dd2aaaa2dd2a700',
    '0007adddaaaaddda7000',
    '0000a9dd9aa9dd9a0000',
    '00000adddaaddda00000',
    '00000000000000000000',
  ],
  scout: [
    '8000000000000008',
    '8800000ee0000088',
    '88800effffe00888',
    '0880effffffe0880',
    '008effffffffe800',
    '00eeff9ff9ffee00',
    '00eeffffffffee00',
    '000effffffffe000',
    '0000effffffe0000',
    '00000effffe00000',
    '000000eeee000000',
    '0000000000000000',
  ],
  tank: [
    '00077777700777777000',
    '007gggggg77gggggg700',
    '07gffffff77ffffffg70',
    '7gff6666f77f6666ffg7',
    '7ffffffff77ffffffff7',
    '7fff6666f77f6666fff7',
    '77ff6996f77f6996ff77',
    '77fffffff77fffffff77',
    '077f6666f77f6666f770',
    '00777777700777777700',
    '0007dddd7007dddd7000',
    '00007dd700007dd70000',
    '00000999000099900000',
    '00000000000000000000',
  ],
  zig: [
    '0c000000cc000000c0',
    '0cc0000cccc0000cc0',
    'ccc0cc0cccc0cc0ccc',
    '0ccccffccccffcccc0',
    '00cccfffccfffccc00',
    '000ccf9fccf9fcc000',
    '000cffffccffffc000',
    '0000ccf0000fcc0000',
    '00000cc0000cc00000',
    '000000000000000000',
  ],
  gold: [
    '9000000990000009',
    'g900009gg900009g',
    'gg9009gggg9009gg',
    'gggggggggggggggg',
    'gffffffggffffffg',
    'gf9999fggf9999fg',
    'gffffffggffffffg',
    '0gffffg00gffffg0',
    '00gffg0000gffg00',
    '000gg000000gg000',
    '0009g000000g9000',
    '0000000000000000',
  ],
  boss: [
    '000000000000077777770000000000000',
    '0000000000077fffffff7700000000000',
    '00000000077f888888888f77000000000',
    '000000077f888888f888888f770000000',
    '00000077f88fffffffffff88f77000000',
    '0000077f8ff66fffffff66ff8f7700000',
    '000077f8fffffffffffffffff8f770000',
    '00077f8ff0ff0fffffff0ff0ff8f77000',
    '0077f8fffffffffffffffffffff8f7700',
    '077f8ff66ff66fff9fff66ff66ff8f770',
    '77f8fffffffff9999999fffffffff8f77',
    '77f8fffffffff9999999fffffffff8f77',
    '077f8ff66ff66fff9fff66ff66ff8f770',
    '0077f8fffffffffffffffffffff8f7700',
    '00077f8ff0ff0fffffff0ff0ff8f77000',
    '000077f8fffffffffffffffff8f770000',
    '0000077f8ff66fffffff66ff8f7700000',
    '00000077f88fffffffffff88f77000000',
    '000000077feeeeeeeeeeeeef770000000',
    '00000000077feeeeeeeeef77000000000',
    '0000000000077fdddddf7700000000000',
    '0000000000007d9d9d9d7000000000000',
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
};
const playerSpriteMap = { falcon: sprites.playerFalcon, raptor: sprites.playerRaptor, nova: sprites.playerNova };
const difficultyTable = {
  easy: { enemyHpMul: 0.8, enemySpeedMul: 0.85, enemyFireMul: 1.15, bossHpMul: 0.8, bossBulletSpeedMul: 0.72 },
  normal: { enemyHpMul: 1, enemySpeedMul: 1, enemyFireMul: 1, bossHpMul: 1, bossBulletSpeedMul: 1 },
  hard: { enemyHpMul: 1.4, enemySpeedMul: 1.25, enemyFireMul: 0.82, bossHpMul: 1.45, bossBulletSpeedMul: 1.2 },
};

// Playable ships: stats are keyed by the playerSkin setting values.
const SHIPS = {
  falcon: { name: 'FALCON', trait: 'バランス型', speed: 6, cooldown: 10, bulletPower: 1, twin: false },
  raptor: { name: 'RAPTOR', trait: '高速・連射', speed: 7.5, cooldown: 5, bulletPower: 0.8, twin: false },
  nova: { name: 'NOVA', trait: '重装・高火力', speed: 5, cooldown: 12, bulletPower: 1, twin: true },
};

function currentShip() {
  return SHIPS[state.settings.playerSkin] || SHIPS.falcon;
}

const state = {
  keys: new Set(),
  stars: Array.from({ length: 120 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, speed: 0.7 + Math.random() * 1.8, size: Math.random() > 0.85 ? 2 : 1 })),
  started: false,
  running: false,
  paused: false,
  score: 0,
  lives: 3,
  hitsTaken: 0,
  stage: 1,
  waveInStage: 1,
  bombs: 2,
  combo: 1,
  comboTimer: 0,
  shake: 0,
  settings: { difficulty: 'normal', controlMode: 'auto', autoFire: false, screenShake: true, soundEnabled: true, stageTheme: 'auto', playerSkin: 'falcon', debugMode: false, invincibleMode: false },
  touch: { enabled: false, active: false, dx: 0, dy: 0, shoot: false },
  player: { x: canvas.width / 2, y: canvas.height - 90, speed: 6, width: sprites.playerFalcon[0].length * PLAYER_SCALE, height: sprites.playerFalcon.length * PLAYER_SCALE, cooldown: 0, invincible: 0, weapon: 'PEASHOOTER', weaponLevel: 1, weaponTimer: 0 },
  bullets: [], enemyBullets: [], enemies: [], powerups: [], effects: [], boss: null,
  particles: [], popups: [], banner: null, warningTimer: 0, flashTimer: 0, time: 0, muzzle: 0,
  cutscene: false, gameOverSceneShown: false, rareToastStage: 0,
  nebulaBlobs: Array.from({ length: 7 }, (_, i) => ({ x: (i * 97 + 60) % 640, y: (i * 173 + 40) % 800, r: 90 + (i % 3) * 55, hue: ['#7b4dff', '#ff4f8a', '#2a7bff', '#00c2a8'][i % 4], speed: 0.12 + (i % 3) * 0.08 })),
  starLayers: [0.5, 1.2, 2.4].map((sp) => Array.from({ length: 45 }, () => ({ x: Math.random() * 640, y: Math.random() * 800, speed: sp * (0.7 + Math.random() * 0.6), size: sp < 1 ? 1 : sp < 2 ? 2 : 3 }))),
  powerSpawnTimer: 0,
  debug: { enabled: false, lastTime: performance.now(), fps: 0 },
};

const audioState = { ctx: null, unlocked: false, bgmTimer: null, bgmStep: 0, bgmAudio: null, bgmUnavailable: false };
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

function getBgmAudio() {
  if (!audioState.bgmAudio) {
    const bgm = new Audio(BGM_FILE);
    bgm.loop = true;
    bgm.volume = 0.35;
    bgm.preload = 'auto';
    bgm.playsInline = true;
    bgm.addEventListener('error', () => {
      audioState.bgmUnavailable = true;
    });
    audioState.bgmAudio = bgm;
  }
  return audioState.bgmAudio;
}

function ensureAudio() {
  if (!state.settings.soundEnabled) return;
  const audioCtx = getAudioContext();
  if (!audioState.unlocked && audioCtx.state === 'suspended') {
    audioCtx.resume();
    audioState.unlocked = true;
  }
}


function startSynthBgmFallback() {
  if (audioState.bgmTimer) return;

  const audioCtx = getAudioContext();
  const seq = [220, 247, 196, 294, 247, 330, 196, 175];
  audioState.bgmTimer = setInterval(() => {
    if (!state.running || state.paused || !state.started || !state.settings.soundEnabled) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = seq[audioState.bgmStep % seq.length];
    audioState.bgmStep += 1;
    gain.gain.setValueAtTime(0.028, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }, 230);
}

function stopBgm() {
  if (audioState.bgmAudio) {
    audioState.bgmAudio.pause();
    audioState.bgmAudio.currentTime = 0;
  }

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

  if (state.started) startBgm();
}

function startBgm() {
  if (!state.settings.soundEnabled) return;

  const bgm = getBgmAudio();
  if (audioState.bgmUnavailable) {
    startSynthBgmFallback();
    return;
  }

  bgm.play().then(() => {
    if (audioState.bgmTimer) {
      clearInterval(audioState.bgmTimer);
      audioState.bgmTimer = null;
    }
  }).catch(() => {
    audioState.bgmUnavailable = true;
    startSynthBgmFallback();
  });
}

function playSfx(type) {
  if (!state.settings.soundEnabled) return;
  const audioCtx = getAudioContext();
  const t = audioCtx.currentTime;
  const gain = audioCtx.createGain();
  gain.connect(audioCtx.destination);

  if (type === 'explosion' || type === 'bossExplosion') {
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.2, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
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
  }
}

function saveProgress() {
  const data = { stage: state.stage, score: state.score, lives: state.lives, timestamp: Date.now() };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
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
  if (save) {
    continueButton.disabled = false;
    continueButton.textContent = `セーブから再開（STAGE ${save.stage} / SCORE ${String(save.score).padStart(6, '0')}）`;
  } else {
    continueButton.disabled = true;
    continueButton.textContent = 'セーブから再開';
  }
}

function drawSprite(sprite, x, y, scale = 4) {
  for (let row = 0; row < sprite.length; row += 1) {
    for (let col = 0; col < sprite[0].length; col += 1) {
      const color = palette[sprite[row][col]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

function spriteCenterDraw(sprite, cx, cy, scale = 4) {
  const w = sprite[0].length * scale;
  const h = sprite.length * scale;
  drawSprite(sprite, cx - w / 2, cy - h / 2, scale);
  return { w, h };
}

function currentTheme() {
  if (state.settings.stageTheme !== 'auto') return state.settings.stageTheme;
  const themes = ['nebula', 'grid', 'sunset'];
  return themes[(state.stage - 1) % themes.length];
}

function updateHud() {
  scoreEl.textContent = `SCORE: ${String(state.score).padStart(6, '0')}`;
  livesEl.textContent = `LIVES: ${state.settings.invincibleMode ? '∞' : state.lives}`;
  hitsEl.textContent = `HITS: ${state.hitsTaken}`;
  bombMeter.innerHTML = Array.from({ length: 5 }, (_, i) => `<span class="bomb-dot ${i < state.bombs ? 'active' : ''}"></span>`).join('');
  lifeMeter.innerHTML = Array.from({ length: 5 }, (_, i) => `<span class="life-dot ${i < state.lives ? 'active' : ''}"></span>`).join('');
  stageEl.textContent = `STAGE: ${state.stage}`;
  waveEl.textContent = `WAVE: ${state.waveInStage}/${WAVES_PER_STAGE}`;
  const weaponTimerSec = state.player.weapon === 'TRIPLE' && state.player.weaponTimer > 0
    ? ` (${Math.ceil(state.player.weaponTimer / 60)}s)`
    : '';
  weaponEl.textContent = `WEAPON: ${state.player.weapon}${weaponTimerSec}  BG: ${currentTheme().toUpperCase()}`;
  if (comboEl) comboEl.textContent = state.combo > 1 && state.comboTimer > 0 ? `COMBO: x${state.combo}` : 'COMBO: —';
  if (comboEl) comboEl.style.color = state.combo >= 5 ? '#ffe96d' : '#dbf7ff';
  if (state.boss) { bossBar.value = Math.max(0, state.boss.hp); bossBar.max = state.boss.maxHp; }
  else { bossBar.value = 0; bossBar.max = 100; }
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
};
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
const RARE_TOAST_TEXT = 'あれ、汚染されてない輸送機！ 黄金のキャッシュを持ってるはず！';

function briefingLines(stage) {
  return STAGE_BRIEFINGS[stage] || STAGE_BRIEFINGS.deep;
}

function stageTransitionLines(clearedStage, newStage) {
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

function showRareToast() {
  if (state.rareToastStage === state.stage) return;
  state.rareToastStage = state.stage;
  commsToastText.textContent = RARE_TOAST_TEXT;
  const src = portraitFor('mira');
  if (src) commsToastPortrait.src = src;
  commsToast.classList.remove('hidden');
  if (rareToastTimer) clearTimeout(rareToastTimer);
  rareToastTimer = setTimeout(() => { commsToast.classList.add('hidden'); }, 3500);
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

function resetGame(stage = 1, score = 0, lives = 3) {
  state.running = true;
  state.paused = false;
  state.score = score;
  state.lives = lives;
  state.stage = stage;
  state.waveInStage = 1;
  state.hitsTaken = 0;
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
  state.powerSpawnTimer = 260;
  state.gameOverSceneShown = false;
  state.rareToastStage = 0;
  hideRareToast();
  spawnWave();
  updateHud();
}

function spawnEnemy(type, x, y) {
  const diff = difficultyTable[state.settings.difficulty];
  const base = {
    scout: { hp: 1, speedX: 1.6, speedY: 1.05, fire: 130, score: 130, sprite: 'scout' },
    tank: { hp: 4, speedX: 0.8, speedY: 0.7, fire: 180, score: 250, sprite: 'tank' },
    zig: { hp: 2, speedX: 2.2, speedY: 0.95, fire: 120, score: 180, sprite: 'zig' },
    gold: { hp: 3, speedX: 2.4, speedY: 1.6, fire: 200, score: 5000, sprite: 'gold' },
  }[type];

  const stageMul = 1 + (state.stage - 1) * 0.14;
  state.enemies.push({
    type, x, y,
    hp: Math.ceil((base.hp + Math.floor(state.stage / 2)) * diff.enemyHpMul * stageMul),
    maxHp: Math.ceil((base.hp + Math.floor(state.stage / 2)) * diff.enemyHpMul * stageMul),
    speedX: base.speedX * diff.enemySpeedMul * (Math.random() > 0.5 ? 1 : -1),
    speedY: base.speedY * diff.enemySpeedMul,
    fireCooldown: base.fire * diff.enemyFireMul * (0.65 + Math.random() * 0.7),
    score: Math.floor(base.score * stageMul),
    sprite: sprites[base.sprite],
    flash: 0, hitShake: 0,
    phase: Math.random() * Math.PI * 2,
  });
}

function setBanner(text, sub = '', life = 110, color = '#ffe760') {
  state.banner = { text, sub, life, max: life, color };
}
function spawnWave() {
  if (state.waveInStage === WAVES_PER_STAGE) {
    state.warningTimer = 150;
    setBanner('WARNING', 'LARGE ENEMY APPROACHING', 150, '#ff4f6d');
    const diff = difficultyTable[state.settings.difficulty];
    const maxHp = Math.max(40, Math.floor((350 + state.stage * 120) * diff.bossHpMul * 0.1));
    state.boss = {
      x: canvas.width / 2,
      y: 130,
      hp: maxHp,
      maxHp,
      direction: 1,
      fireCooldown: 24,
      summonCooldown: 140,
      attackPhase: 0,
      burstCounter: 0,
      flash: 0, entering: 150, corePulse: 0,
    };
    state.boss.y = -70;
    playScene(SCENES.boss, null);
    return;
  }
  setBanner(state.waveInStage === 1 ? `STAGE ${state.stage}` : `WAVE ${state.waveInStage}`, state.waveInStage === 1 ? 'AREA START' : '', 90);

  const count = 6 + state.waveInStage * 2 + Math.min(state.stage, 7);
  for (let i = 0; i < count; i += 1) {
    const x = 48 + ((i * 56) % (canvas.width - 96));
    const y = 36 + Math.floor(i / 9) * 52;
    const roll = Math.random();
    let type = roll < 0.45 ? 'scout' : roll < 0.78 ? 'zig' : 'tank';
    // Rare golden enemy: ~4% of scouts in normal waves become 'gold'.
    if (type === 'scout' && Math.random() < 0.04) type = 'gold';
    if (type === 'gold') showRareToast();
    spawnEnemy(type, x, y);
  }
}

function addEffect(x, y, color = '#ffffff') {
  state.effects.push({ x, y, life: 18, maxLife: 18, color, radius: 3, type: 'ring' });
}
const MAX_PARTICLES = 260;
function spawnParticles(x, y, opts = {}) {
  const count = Math.min(opts.count || 10, MAX_PARTICLES - state.particles.length);
  if (count <= 0) return;
  const color = opts.color || '#ffd166';
  const colors = opts.colors || [color, '#ffffff', '#ff9f43'];
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const sp = (opts.speed || 2.6) * (0.3 + Math.random());
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.lift || 0),
      life: 0, maxLife: 22 + Math.random() * 26, size: 1 + Math.random() * (opts.size || 2.4),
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
  const noseY = state.player.y - state.player.height / 2;
  const bullets = [];
  if (state.player.weapon === 'TRIPLE') {
    bullets.push({ x: state.player.x, y: noseY - 4, vx: 0, vy: -9.4, power: ship.bulletPower });
    bullets.push({ x: state.player.x - 12, y: noseY - 1, vx: -0.7, vy: -8.9, power: ship.bulletPower });
    bullets.push({ x: state.player.x + 12, y: noseY - 1, vx: 0.7, vy: -8.9, power: ship.bulletPower });
    state.player.cooldown = ship.cooldown + 2;
  } else if (ship.twin) {
    bullets.push({ x: state.player.x - 10, y: noseY - 4, vx: 0, vy: -9.5, power: ship.bulletPower });
    bullets.push({ x: state.player.x + 10, y: noseY - 4, vx: 0, vy: -9.5, power: ship.bulletPower });
    state.player.cooldown = ship.cooldown;
  } else {
    bullets.push({ x: state.player.x, y: noseY - 4, vx: 0, vy: -9.5, power: ship.bulletPower });
    state.player.cooldown = ship.cooldown;
  }

  state.bullets.push(...bullets);
  state.muzzle = 4;
  spawnParticles(state.player.x, noseY - 6, { count: 2, color: '#52ffd9', colors: ['#52ffd9', '#ffffff'], speed: 0.8, size: 1.4, gravity: 0, shape: 'spark' });
  playSfx('shot');
}

function useBomb() {
  if (!state.running || state.bombs <= 0 || state.cutscene) return;
  state.bombs -= 1;
  state.enemyBullets = [];
  for (const enemy of state.enemies) {
    enemy.hp -= 4;
    if (enemy.hp <= 0) {
      state.score += enemy.score;
      if (enemy.type === 'gold') {
        addPopup(enemy.x, enemy.y - 24, 'RARE!', '#ffd700');
        dropPowerup(enemy.x, enemy.y, true);
      }
      spawnExplosion(enemy.x, enemy.y, false);
      enemy.y = canvas.height + 80;
      playSfx('explosion');
    }
  }
  if (state.boss) {
    state.boss.hp -= 30;
    addEffect(state.boss.x, state.boss.y, '#ff4f8a');
    playSfx('bossHit');
  }
  state.shake = Math.max(state.shake, 14);
  state.flashTimer = 10;
  state.effects.push({ x: state.player.x, y: state.player.y, life: 30, maxLife: 30, color: '#8ff5ff', radius: 10, type: 'shockwave' });
  state.effects.push({ x: state.player.x, y: state.player.y, life: 22, maxLife: 22, color: '#ffe96d', radius: 6, type: 'shockwave' });
  spawnParticles(state.player.x, state.player.y, { count: 30, colors: ['#8ff5ff', '#ffe96d', '#ffffff'], speed: 5, size: 2.4, gravity: 0 });
}

function collide(a, b) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
}

function getEnemyBounds(enemy) {
  return { x: enemy.x, y: enemy.y, w: enemy.sprite[0].length * ENEMY_SCALE, h: enemy.sprite.length * ENEMY_SCALE };
}

function getPlayerBounds() {
  return { x: state.player.x, y: state.player.y, w: state.player.width, h: state.player.height };
}

function dropPowerup(x, y, force = false) {
  if (!force && Math.random() > 0.22) return;
  const roll = Math.random();
  const kind = roll < 0.35 ? 'weapon' : roll < 0.65 ? 'life' : roll < 0.86 ? 'bomb' : 'shield';
  state.powerups.push({ x, y, vy: 1.7, kind });
}

function onEnemyKilled(enemy) {
  if (enemy.type === 'gold') addPopup(enemy.x, enemy.y - 30, 'RARE!', '#ffd700');
  const gained = Math.floor(enemy.score * state.combo);
  state.score += gained;
  addPopup(enemy.x, enemy.y - 10, `+${gained}`, state.combo >= 5 ? '#ffe96d' : '#aef3ff');
  if (state.combo >= 3) addPopup(enemy.x, enemy.y + 12, `${state.combo} COMBO`, '#ff9f80');
  state.combo = Math.min(9, state.combo + 1);
  state.comboTimer = 200;
  spawnExplosion(enemy.x, enemy.y, enemy.type === 'tank');
  // Gold enemies always drop a powerup.
  dropPowerup(enemy.x, enemy.y, enemy.type === 'gold');
  playSfx('explosion');
}

function playerHit() {
  if (state.player.invincible > 0) return;
  state.hitsTaken += 1;
  if (!state.settings.invincibleMode) state.lives -= 1;
  state.player.invincible = 120;
  state.player.x = canvas.width / 2;
  state.player.y = canvas.height - 90;
  state.enemyBullets = [];
  state.shake = Math.max(state.shake, 10);
  spawnExplosion(state.player.x, state.player.y, false);
  playSfx('hit');
  if (!state.settings.invincibleMode && state.lives <= 0) {
    state.running = false; stopBgm(); saveProgress();
    if (!state.gameOverSceneShown) {
      state.gameOverSceneShown = true;
      playScene(SCENES.gameover, null);
    }
  }
}

function applyPowerup(kind) {
  if (kind === 'life') state.lives = Math.min(5, state.lives + 1);
  else if (kind === 'bomb') state.bombs = Math.min(5, state.bombs + 1);
  else if (kind === 'shield') state.player.invincible = Math.max(state.player.invincible, 180);
  else {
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

  state.player.x += x * state.player.speed;
  state.player.y += y * state.player.speed;
}

function spawnBossPattern() {
  if (!state.boss) return;
  const boss = state.boss;
  const speedMul = difficultyTable[state.settings.difficulty].bossBulletSpeedMul;

  if (boss.attackPhase === 0) {
    for (let i = -5; i <= 5; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: boss.y + 54, vx: i * 0.6 * speedMul, vy: (2.5 + Math.abs(i) * 0.18) * speedMul });
    }
  } else if (boss.attackPhase === 1) {
    const angle = Math.atan2(state.player.y - boss.y, state.player.x - boss.x);
    for (let i = -2; i <= 2; i += 1) {
      state.enemyBullets.push({ x: boss.x, y: boss.y + 54, vx: Math.cos(angle + i * 0.15) * 3.2 * speedMul, vy: Math.sin(angle + i * 0.15) * 3.2 * speedMul });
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

function updateEntities() {
  state.time += 1;
  if (state.banner) { state.banner.life -= 1; if (state.banner.life <= 0) state.banner = null; }
  if (state.warningTimer > 0) state.warningTimer -= 1;
  if (state.flashTimer > 0) state.flashTimer -= 1;
  if (state.muzzle > 0) state.muzzle -= 1;
  // engine exhaust: animated particles under the ship
  if (state.time % 2 === 0) {
    state.particles.push({ x: state.player.x + (Math.random() - 0.5) * 6, y: state.player.y + state.player.height / 2 + 2, vx: (Math.random() - 0.5) * 0.5, vy: 2.2 + Math.random() * 1.4, life: 0, maxLife: 16 + Math.random() * 8, size: 1.6 + Math.random() * 1.8, color: ['#42ff9e', '#52ffd9', '#ffe96d'][state.time % 3], gravity: -0.01, drag: 0.98, shape: 'flame' });
    if (state.particles.length > MAX_PARTICLES) state.particles.splice(0, state.particles.length - MAX_PARTICLES);
  }
  for (const pt of state.particles) { pt.life += 1; pt.x += pt.vx; pt.y += pt.vy; pt.vy += pt.gravity; pt.vx *= pt.drag; pt.vy *= pt.drag; }
  state.particles = state.particles.filter((pt) => pt.life < pt.maxLife);
  for (const pop of state.popups) { pop.life -= 1; pop.y -= 0.7; }
  state.popups = state.popups.filter((pop) => pop.life > 0);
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
    bullet.x += bullet.vx;
    bullet.y += bullet.vy;
  }
  state.bullets = state.bullets.filter((b) => b.y > -30 && b.x > -20 && b.x < canvas.width + 20);

  for (const bullet of state.enemyBullets) {
    bullet.x += bullet.vx;
    bullet.y += bullet.vy;
  }
  state.enemyBullets = state.enemyBullets.filter((b) => b.y < canvas.height + 35 && b.x > -30 && b.x < canvas.width + 30);

  for (const enemy of state.enemies) {
    if (enemy.flash > 0) enemy.flash -= 1;
    if (enemy.hitShake > 0) enemy.hitShake -= 1;
    // Golden rare enemy leaves a sparkle trail.
    if (enemy.type === 'gold' && state.time % 3 === 0 && state.particles.length < MAX_PARTICLES) {
      state.particles.push({ x: enemy.x + (Math.random() - 0.5) * 34, y: enemy.y + (Math.random() - 0.5) * 22, vx: (Math.random() - 0.5) * 0.4, vy: 0.7, life: 0, maxLife: 16 + Math.random() * 8, size: 1.4 + Math.random() * 1.4, color: ['#ffd700', '#ffe96d', '#ffffff'][state.time % 3], gravity: 0, drag: 0.98, shape: 'spark' });
    }
    enemy.phase += 0.03;
    enemy.x += enemy.type === 'zig' ? Math.sin(enemy.phase * 2) * 2 + enemy.speedX * 0.25 : enemy.speedX;
    enemy.y += enemy.speedY;
    if (enemy.x < 18 || enemy.x > canvas.width - 18) enemy.speedX *= -1;

    enemy.fireCooldown -= 1;
    if (enemy.fireCooldown <= 0) {
      const angle = Math.atan2(state.player.y - enemy.y, state.player.x - enemy.x);
      const speed = enemy.type === 'tank' ? 2.6 : 3.2;
      state.enemyBullets.push({ x: enemy.x, y: enemy.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed });
      if (enemy.type === 'zig') state.enemyBullets.push({ x: enemy.x, y: enemy.y, vx: Math.cos(angle + 0.3) * speed, vy: Math.sin(angle + 0.3) * speed });
      enemy.fireCooldown = (enemy.type === 'tank' ? 165 : 125) * difficultyTable[state.settings.difficulty].enemyFireMul * (0.7 + Math.random() * 0.9);
      playSfx('enemyShot');
    }

    if (enemy.y > canvas.height + 40) enemy.y = -40;
  }

  if (state.boss) {
    if (state.boss.flash > 0) state.boss.flash -= 1;
    state.boss.corePulse = (state.boss.corePulse || 0) + 0.12;
    if (state.boss.entering > 0) {
      state.boss.entering -= 1;
      state.boss.y += (130 - state.boss.y) * 0.045 + 0.6;
      if (state.boss.entering % 18 === 0) spawnParticles(state.boss.x, state.boss.y + 50, { count: 4, colors: ['#ff4f6d', '#ffe96d'], speed: 2, size: 2, gravity: 0.03 });
    } else {
    state.boss.x += state.boss.direction * (2.2 + state.stage * 0.1);
    if (state.boss.x < 130 || state.boss.x > canvas.width - 130) state.boss.direction *= -1;

    if (state.boss.entering <= 0) state.boss.fireCooldown -= 1;
    if (state.boss.fireCooldown <= 0 && state.boss.entering <= 0) {
      spawnBossPattern();
      state.boss.fireCooldown = Math.max(12, 26 - state.stage);
    }

    state.boss.summonCooldown -= 1;
    if (state.boss.summonCooldown <= 0) {
      spawnEnemy(Math.random() > 0.5 ? 'zig' : 'scout', state.boss.x + (Math.random() - 0.5) * 130, state.boss.y + 40);
      state.boss.summonCooldown = 120;
    }
    }
  }

  state.powerSpawnTimer -= 1;
  if (state.powerSpawnTimer <= 0) {
    state.powerups.push({ x: 30 + Math.random() * (canvas.width - 60), y: -20, vy: 1.6 + Math.random() * 0.8, kind: Math.random() < 0.85 ? 'weapon' : (Math.random() < 0.5 ? 'bomb' : 'shield') });
    state.powerSpawnTimer = 280 + Math.random() * 260;
  }

  for (const power of state.powerups) power.y += power.vy;
  state.powerups = state.powerups.filter((p) => p.y < canvas.height + 30);

  for (const effect of state.effects) { effect.life -= 1; effect.radius += effect.type === 'shockwave' ? 13 : effect.type === 'flash' ? 2.5 : 1.6; }
  state.effects = state.effects.filter((e) => e.life > 0);
}

function advanceAfterWaveClear() {
  if (state.waveInStage < WAVES_PER_STAGE) {
    state.waveInStage += 1;
    state.score += 350;
    state.combo = 1;
    spawnWave();
    return;
  }

  const clearedStage = state.stage;
  state.stage += 1;
  state.waveInStage = 1;
  state.score += 3000;
  state.bombs = Math.min(5, state.bombs + 1);
  saveProgress();
  spawnWave();
  playScene(stageTransitionLines(clearedStage, state.stage), null);
}

function resolveCollisions() {
  for (const bullet of state.bullets) {
    const bulletBox = { x: bullet.x, y: bullet.y, w: bullet.laser ? 8 : 6, h: bullet.laser ? 20 : 10 };
    for (const enemy of state.enemies) {
      if (!collide(bulletBox, getEnemyBounds(enemy))) continue;
      bullet.y = -100;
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
      const bossBox = { x: state.boss.x, y: state.boss.y, w: sprites.boss[0].length * BOSS_SCALE, h: sprites.boss.length * BOSS_SCALE };
      if (collide(bulletBox, bossBox)) {
        bullet.y = -100;
        state.boss.hp -= bullet.power;
        state.boss.flash = 4;
        spawnParticles(bullet.x, state.boss.y + 30, { count: 4, colors: ['#ff6ea9', '#ffffff', '#ffe96d'], speed: 2.2, size: 1.6, gravity: 0.03 });
        playSfx('bossHit');
      }
    }
  }

  state.enemies = state.enemies.filter((e) => e.y < canvas.height + 90);

  const playerBox = getPlayerBounds();
  for (const bullet of state.enemyBullets) {
    if (!collide(playerBox, { x: bullet.x, y: bullet.y, w: 8, h: 8 })) continue;
    bullet.y = canvas.height + 999;
    playerHit();
  }

  for (const enemy of state.enemies) {
    if (!collide(playerBox, getEnemyBounds(enemy))) continue;
    enemy.y = canvas.height + 120;
    playerHit();
  }

  if (state.boss) {
    const bossBox = { x: state.boss.x, y: state.boss.y, w: sprites.boss[0].length * BOSS_SCALE, h: sprites.boss.length * BOSS_SCALE };
    if (collide(playerBox, bossBox)) playerHit();

    if (state.boss.hp <= 0) {
      spawnExplosion(state.boss.x, state.boss.y, true);
      spawnExplosion(state.boss.x - 40, state.boss.y + 10, true);
      spawnExplosion(state.boss.x + 40, state.boss.y - 6, true);
      addPopup(state.boss.x, state.boss.y, 'BOSS DOWN!', '#ffe96d');
      state.shake = Math.max(state.shake, 16);
      state.boss = null;
      playSfx('bossExplosion');
      advanceAfterWaveClear();
    }
  } else if (state.enemies.length === 0) {
    advanceAfterWaveClear();
  }

  for (const power of state.powerups) {
    if (!collide(playerBox, { x: power.x, y: power.y, w: 16, h: 16 })) continue;
    addPopup(power.x, power.y - 12, power.kind.toUpperCase(), '#7bd9ff');
    spawnParticles(power.x, power.y, { count: 10, colors: ['#7bd9ff', '#ffffff'], speed: 2, size: 1.8, gravity: 0 });
    power.y = canvas.height + 100;
    applyPowerup(power.kind);
  }

  state.powerups = state.powerups.filter((p) => p.y < canvas.height + 40);
  if (state.comboTimer > 0) state.comboTimer -= 1;
  else state.combo = 1;
}

function drawStarLayers(alphaMul = 1) {
  const shades = ['rgba(120,160,255,', 'rgba(170,220,255,', 'rgba(255,255,255,'];
  state.starLayers.forEach((layer, li) => {
    for (const star of layer) {
      star.y += star.speed;
      if (star.y > canvas.height) { star.y = -3; star.x = Math.random() * canvas.width; }
      ctx.fillStyle = `${shades[li]}${(0.35 + li * 0.3) * alphaMul})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  });
}
function drawNebulaBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#1a2a70'); g.addColorStop(1, '#080b1f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const blob of state.nebulaBlobs) {
    blob.y += blob.speed;
    if (blob.y - blob.r > canvas.height) { blob.y = -blob.r; blob.x = Math.random() * canvas.width; }
    const rg = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.r);
    rg.addColorStop(0, `${blob.hue}55`); rg.addColorStop(1, `${blob.hue}00`);
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2); ctx.fill();
  }
  drawStarLayers(1);
}

function drawGridBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#02101c'); g.addColorStop(0.45, '#032230'); g.addColorStop(1, '#050a18');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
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
  ctx.fillStyle = 'rgba(255, 234, 130, 0.42)';
  ctx.beginPath(); ctx.arc(canvas.width / 2, 190, 95, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 180, 120, 0.16)';
  ctx.beginPath(); ctx.arc(canvas.width / 2, 190, 135, 0, Math.PI * 2); ctx.fill();
  drawStarLayers(0.55);
}

function drawBackground() {
  const theme = currentTheme();
  if (theme === 'grid') drawGridBackground();
  else if (theme === 'sunset') drawSunsetBackground();
  else drawNebulaBackground();
}

function drawFlashSprite(sprite, cx, cy, scale) {
  const w = sprite[0].length * scale; const h = sprite.length * scale;
  ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffffff';
  for (let row = 0; row < sprite.length; row += 1) {
    for (let col = 0; col < sprite[0].length; col += 1) {
      if (!palette[sprite[row][col]]) continue;
      ctx.fillRect(cx - w / 2 + col * scale, cy - h / 2 + row * scale, scale, scale);
    }
  }
  ctx.restore();
}
const POWER_STYLE = {
  weapon: { color: '#ff9f43', dark: '#5a2b00', label: 'W', name: 'TRIPLE' },
  life: { color: '#62ffb0', dark: '#063d22', label: '+', name: 'LIFE' },
  bomb: { color: '#ff7c9f', dark: '#4d0f24', label: 'B', name: 'BOMB' },
  shield: { color: '#6ee7ff', dark: '#083344', label: 'S', name: 'SHIELD' },
};
function drawPowerup(power) {
  const st = POWER_STYLE[power.kind] || POWER_STYLE.weapon;
  const pulse = 1 + Math.sin(state.time * 0.14 + power.x * 0.05) * 0.12;
  const r = 13 * pulse;
  ctx.save();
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
function drawEntities() {
  // player bullets: glowing tracers
  for (const bullet of state.bullets) {
    ctx.save();
    ctx.shadowColor = '#52ffd9'; ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(82,255,217,0.28)'; ctx.fillRect(bullet.x - 4, bullet.y - 12, 8, 20);
    ctx.fillStyle = bullet.laser ? '#ff7ce6' : '#aefcff'; ctx.fillRect(bullet.x - 2, bullet.y - 9, 4, 14);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(bullet.x - 1, bullet.y - 10, 2, 5);
    ctx.restore();
  }
  // enemy bullets: pulsing orbs
  for (const bullet of state.enemyBullets) {
    const pr = 3.6 + Math.sin(state.time * 0.35 + bullet.x * 0.08) * 1.1;
    ctx.save(); ctx.shadowColor = '#ff4f8a'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff4f8a'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd7e6'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, pr * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const enemy of state.enemies) {
    const shakeX = enemy.hitShake > 0 ? (Math.random() - 0.5) * 3 : 0;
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
    spriteCenterDraw(enemy.sprite, enemy.x + shakeX, enemy.y, ENEMY_SCALE);
    if (enemy.flash > 0) drawFlashSprite(enemy.sprite, enemy.x + shakeX, enemy.y, ENEMY_SCALE);
    if (enemy.maxHp > 1) {
      const barY = enemy.y + (enemy.sprite.length * ENEMY_SCALE) / 2 + 4;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(enemy.x - 15, barY - 1, 30, 5);
      ctx.fillStyle = '#3a0d18'; ctx.fillRect(enemy.x - 14, barY, 28, 3);
      ctx.fillStyle = enemy.hp / enemy.maxHp > 0.4 ? '#62ffb0' : '#ff7b7b'; ctx.fillRect(enemy.x - 14, barY, (28 * enemy.hp) / enemy.maxHp, 3);
    }
  }

  if (state.boss) {
    spriteCenterDraw(sprites.boss, state.boss.x, state.boss.y, BOSS_SCALE);
    if (state.boss.flash > 0) drawFlashSprite(sprites.boss, state.boss.x, state.boss.y, BOSS_SCALE);
    // pulsing core
    const coreR = 11 + Math.sin(state.boss.corePulse || 0) * 3.5;
    ctx.save(); ctx.shadowColor = '#ff4f6d'; ctx.shadowBlur = 18;
    const cg = ctx.createRadialGradient(state.boss.x, state.boss.y, 0, state.boss.x, state.boss.y, coreR * 1.9);
    cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.35, 'rgba(255,79,109,0.85)'); cg.addColorStop(1, 'rgba(255,79,109,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(state.boss.x, state.boss.y, coreR * 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe96d'; ctx.font = 'bold 11px "Courier New", monospace'; ctx.textAlign = 'center';
    ctx.fillText('BOSS CORE', state.boss.x, state.boss.y - 78);
    ctx.textAlign = 'left';
  }

  for (const power of state.powerups) drawPowerup(power);

  // engine flame behind the ship
  const blinkOff = state.player.invincible > 0 && Math.floor(state.player.invincible / 6) % 2 === 0;
  if (!blinkOff && state.started) {
    const flameBaseY = state.player.y + state.player.height / 2 - 2;
    const flame = 12 + Math.sin(state.time * 0.9) * 4 + Math.random() * 3;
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
    const sprite = playerSpriteMap[state.settings.playerSkin] || sprites.playerFalcon;
    spriteCenterDraw(sprite, state.player.x, state.player.y, PLAYER_SCALE);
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
  }

  // particles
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
  // score popups
  ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 13px "Courier New", monospace';
  for (const pop of state.popups) {
    ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
    ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

function drawScreenTexts() {
  ctx.fillStyle = '#aef3ff'; ctx.font = '16px "Courier New", monospace'; ctx.textAlign = 'left';
  ctx.fillText(`DIFF: ${state.settings.difficulty.toUpperCase()}  SKIN: ${state.settings.playerSkin.toUpperCase()}`, 10, 24);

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
  // combo counter (scales in, fades out)
  if (state.combo > 1 && state.comboTimer > 0 && state.started) {
    const fade = Math.min(1, state.comboTimer / 40);
    const scale = state.comboTimer > 185 ? 1 + (state.comboTimer - 185) * 0.03 : 1;
    ctx.save(); ctx.translate(canvas.width - 86, 64); ctx.scale(scale, scale);
    ctx.globalAlpha = fade; ctx.textAlign = 'center';
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 12;
    ctx.fillStyle = state.combo >= 5 ? '#ffe96d' : '#ffb37a';
    ctx.fillText(`x${state.combo}`, 0, 0);
    ctx.font = 'bold 11px "Courier New", monospace'; ctx.shadowBlur = 0; ctx.fillStyle = '#ffd9ae';
    ctx.fillText('COMBO', 0, 16);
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
    ctx.fillText('LARGE ENEMY APPROACHING', canvas.width / 2, canvas.height / 2 + 8);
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

  if (!state.started) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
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
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 24);
    ctx.font = '20px "Courier New", monospace'; ctx.fillStyle = '#9effe7';
    ctx.fillText('ENTER で再挑戦 / CONTINUEでセーブ再開', canvas.width / 2, canvas.height / 2 + 20);
  }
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
    `CONTROL: ${state.touch.enabled ? 'MOBILE' : 'PC'}`,
    `HITS: ${state.hitsTaken}  INV: ${state.settings.invincibleMode ? 'ON' : 'OFF'}`,
  ].join('\n');
}

function frame() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state.settings.screenShake && state.shake > 0) {
    const dx = (Math.random() - 0.5) * state.shake;
    const dy = (Math.random() - 0.5) * state.shake;
    ctx.setTransform(1, 0, 0, 1, dx, dy);
    state.shake *= 0.85;
  }

  drawBackground();
  if (state.started && state.running && !state.paused && !state.cutscene) {
    updateEntities();
    resolveCollisions();
  }
  drawEntities();
  drawScreenTexts();
  updateHud();
  updateDebugPanel();
  requestAnimationFrame(frame);
}

function applyShipStats() {
  const ship = currentShip();
  const sprite = playerSpriteMap[state.settings.playerSkin] || sprites.playerFalcon;
  state.player.speed = ship.speed;
  state.player.width = sprite[0].length * PLAYER_SCALE;
  state.player.height = sprite.length * PLAYER_SCALE;
}

function updateShipCards() {
  shipCards.forEach((card) => {
    card.classList.toggle('selected', card.dataset.ship === state.settings.playerSkin);
  });
}

function selectShip(skin) {
  if (!SHIPS[skin]) return;
  state.settings.playerSkin = skin;
  if (playerSkinSelect.value !== skin) playerSkinSelect.value = skin;
  applyShipStats();
  updateShipCards();
}

function renderShipPreviews() {
  shipCards.forEach((card) => {
    const preview = card.querySelector('canvas');
    if (!preview) return;
    const pctx = preview.getContext('2d');
    if (!pctx) return;
    const sprite = playerSpriteMap[card.dataset.ship];
    if (!sprite) return;
    const scale = Math.max(1, Math.floor(Math.min(preview.width / sprite[0].length, preview.height / sprite.length)));
    const ox = Math.floor((preview.width - sprite[0].length * scale) / 2);
    const oy = Math.floor((preview.height - sprite.length * scale) / 2);
    pctx.clearRect(0, 0, preview.width, preview.height);
    for (let row = 0; row < sprite.length; row += 1) {
      for (let col = 0; col < sprite[0].length; col += 1) {
        const color = palette[sprite[row][col]];
        if (!color) continue;
        pctx.fillStyle = color;
        pctx.fillRect(ox + col * scale, oy + row * scale, scale, scale);
      }
    }
  });
}

function applySettingsFromUI() {
  state.settings.difficulty = difficultySelect.value;
  state.settings.controlMode = controlModeSelect.value;
  state.settings.autoFire = autoFireInput.checked;
  state.settings.screenShake = screenShakeInput.checked;
  state.settings.soundEnabled = soundEnabledInput.checked;
  state.settings.stageTheme = stageThemeSelect.value;
  state.settings.playerSkin = playerSkinSelect.value;
  state.settings.debugMode = debugModeInput.checked;
  state.settings.invincibleMode = invincibleModeInput.checked;
  state.debug.enabled = state.settings.debugMode;
  applyShipStats();
  updateShipCards();
  updateControlModeUI();
  syncBgmPlayback();
}

function startFromNewGame() {
  applySettingsFromUI();
  ensureAudio();
  state.started = true;
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  // Intro cutscene first; the run (and BGM) starts when it ends or is skipped.
  playScene(SCENES.intro, () => {
    resetGame(1, 0, 3);
    syncBgmPlayback();
  });
}

function startFromSave() {
  applySettingsFromUI();
  ensureAudio();
  const save = loadProgress();
  state.started = true;
  menuPanel.classList.add('hidden');
  updateControlModeUI();
  syncBgmPlayback();
  // Continue restores stage + score; lives and bombs always restart full-ish.
  if (save) resetGame(save.stage, save.score, 3);
  else resetGame(1, 0, 3);
  // Briefing for the restored stage (no intro on continue). Gameplay stays
  // frozen while the scene is open.
  playScene(briefingLines(state.stage), null);
}

function restartFromGameOver() {
  if (!state.started || state.running) return;
  const save = loadProgress();
  if (save) resetGame(save.stage, save.score, 3);
  else resetGame(1, 0, 3);
  startBgm();
}

function backToTitle() {
  // Close any active cutscene first; its onDone must not fire afterwards.
  cancelScene();
  hideRareToast();
  // Save the run in progress so Continue can pick it up from the title.
  if (state.started) saveProgress();
  state.started = false;
  state.running = false;
  state.paused = false;
  stopBgm();
  state.enemies = [];
  state.bullets = [];
  state.enemyBullets = [];
  state.powerups = [];
  state.effects = [];
  state.particles = [];
  state.popups = [];
  state.boss = null;
  state.banner = null;
  state.warningTimer = 0;
  state.flashTimer = 0;
  state.shake = 0;
  state.keys.clear();
  resetStick();
  menuPanel.classList.remove('hidden');
  updateContinueButton();
  updateControlModeUI();
  updateHud();
}

startButton.addEventListener('click', startFromNewGame);
continueButton.addEventListener('click', startFromSave);
backToTitleButton.addEventListener('click', backToTitle);
cutsceneEl.addEventListener('click', () => advanceScene());
csSkip.addEventListener('click', (e) => { e.stopPropagation(); endScene(); });
shipCards.forEach((card) => {
  card.addEventListener('click', () => selectShip(card.dataset.ship));
});
playerSkinSelect.addEventListener('change', () => selectShip(playerSkinSelect.value));

window.addEventListener('keydown', (event) => {
  if (state.cutscene) {
    // During a cutscene only advance / skip keys work; everything else is
    // swallowed so gameplay input and Escape-to-title cannot leak through.
    if (event.code === 'Escape') { endScene(); return; }
    if (event.code === 'Space' || event.code === 'Enter') { event.preventDefault(); advanceScene(); return; }
    return;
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
touchPause.addEventListener('pointerdown', (e) => { e.preventDefault(); if (state.cutscene) return; state.paused = !state.paused; if (!state.paused) startBgm(); });
touchRestart.addEventListener('pointerdown', (e) => { e.preventDefault(); restartFromGameOver(); });
touchTitle.addEventListener('pointerdown', (e) => { e.preventDefault(); backToTitle(); });

const save = loadProgress();
if (save) {
  stageEl.textContent = `STAGE: ${save.stage}`;
  scoreEl.textContent = `SCORE: ${String(save.score).padStart(6, '0')}`;
}

updateContinueButton();
updateControlModeUI();
applyShipStats();
renderShipPreviews();
updateShipCards();
ctx.font = '14px "Courier New", monospace';
frame();
