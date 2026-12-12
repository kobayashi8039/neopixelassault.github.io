// Neo Pixel Assault — boss core: forms, parts, patterns
// (Phase 3 Step F-2).
//
// Classic script loaded after game-audio.js and before
// boss-meteoros.js / game.js; these declarations share the global
// lexical scope with game.js, boss-meteoros.js, noise-v4.js and
// the developer portal. This is candidate 6-core from
// phase3-move-lists.md (35 items), moved verbatim from game.js.
// Declarations only: initializers are literals except MG_ARM,
// which reads SPR2_SCALE at load time; sprite-pipeline.js loads
// earlier, so no declaration / initialization separation is
// needed. state / canvas / ctx are read at runtime only.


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
