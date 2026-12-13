// Neo Pixel Assault — boss support: Mira rescue toasts,
// desperation attacks and per-form boss drawing
// (Phase 3 Step F-4).
//
// Classic script loaded after boss-meteoros.js and before
// game.js; these declarations share the global lexical scope
// with game.js, boss-core.js, boss-noise.js, boss-meteoros.js,
// noise-v4.js and the developer portal. This is candidate
// 6-support from phase3-move-lists.md (17 items), moved
// verbatim from game.js. Declarations only: the four
// DESPERATION_* initializers are numeric literals, so no
// declaration / initialization separation is needed and there
// is no load-time dependency. The draw*Boss functions stay
// function declarations because noise-v4.js reassigns them
// in install() (called from game.js after this file loads).
// state / canvas and the boss-core helpers are read at
// runtime only.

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
