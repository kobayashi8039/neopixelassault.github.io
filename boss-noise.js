// Neo Pixel Assault — NOISE core boss (final boss)
// (Phase 3 Step F-3).
//
// Classic script loaded after boss-core.js and before
// boss-meteoros.js / game.js; these declarations share the global
// lexical scope with game.js, boss-core.js, boss-meteoros.js,
// noise-v4.js and the developer portal. This is candidate 6-noise
// from phase3-move-lists.md (9 items), moved verbatim from game.js.
// Declarations only: both initializers are numeric literals, so
// no declaration / initialization separation is needed and there
// is no load-time dependency. state / canvas and the boss-core /
// support helpers are read at runtime only.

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
