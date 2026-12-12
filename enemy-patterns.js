// Neo Pixel Assault — enemy attack patterns (Phase 3 Step C).
// Classic script loaded after enemy-defs.js and before game.js;
// these declarations share the global lexical scope with game.js,
// noise-v4.js and the developer portal. This is candidate 2b from
// phase3-move-lists.md (30 items), moved verbatim from game.js.
// CUSTOM_UPDATERS references the update* function declarations in
// this file; they register at script evaluation, so order is free.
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
