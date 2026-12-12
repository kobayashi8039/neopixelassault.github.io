// Neo Pixel Assault — boss: METEOROS, the meteor fortress
// (Phase 3 Step F-1).
//
// Classic script loaded after game-audio.js and before game.js;
// these declarations share the global lexical scope with game.js,
// noise-v4.js and the developer portal. This is candidate
// 6-meteoros from phase3-move-lists.md (31 items), moved verbatim
// from game.js. Declarations only: every initializer is a literal
// and there is no load-time execution, so no declaration /
// initialization separation is needed. state / canvas / ctx and
// the boss-core helpers still in game.js are read at runtime only.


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
