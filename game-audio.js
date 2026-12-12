// Neo Pixel Assault — audio: BGM / SFX / volume (Phase 3 Step E).
//
// Classic script loaded after cutscenes.js and before game.js; these
// declarations share the global lexical scope with game.js,
// noise-v4.js and the developer portal. This is candidate 5 from
// phase3-move-lists.md (27 items), moved verbatim from game.js.
// Declarations only: the background listener registrations
// (visibilitychange / pagehide / pageshow) stay in game.js at their
// original position and in their original order (declaration /
// initialization separation, as in Step D first half), so startup
// timing and listener registration order are unchanged. The
// AudioContext is still created lazily by getAudioContext() on the
// first user gesture path (ensureAudio), exactly as before.
// BGM_FILE lives in game-defs.js; state / profile / saveProfile /
// clamp live in game.js and are read at runtime only.


const audioState = { ctx: null, unlocked: false, resumeSeq: 0, bgmTimer: null, bgmStep: 0, bgmAudio: null, bgmUnavailable: false, seGain: null, bgmGain: null, bgmPool: {}, bgmCurrentKey: null };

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
