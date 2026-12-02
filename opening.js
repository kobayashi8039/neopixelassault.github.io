// Neo Pixel Assault — Three.js opening v2.2 (cinematic rebuild + fix rounds).
//
// v2.2 polish (from pixel-measured QA of v2.1): the title block is
// ~2x larger (styles.css clamp now caps at 6rem/11vw — it measured
// only ~17% of viewport width); the post-impact brightness tail is
// attacked on all four contributors (flash envelope, an impact-
// window bloom dip, a lower/shorter purge wash, faster particle
// decay) so the frame is back near baseline by ~8.6s; the engine
// glow is capped at 0.8x its hover size during the dash and the
// aftermath, where it was upstaging the ship.
//
// v2.1 fixes (from real-browser QA of v2): the title/tagline are now
// driven INLINE from the timeline every frame (titleStateAt /
// applyTitleState) instead of CSS classes/keyframes/transitions —
// in v2 their visibility was a stylesheet side effect and they
// never appeared; the impact flash decays to <=0.2 by ~8.1s (was a
// ~1.5s white-out); the planet corruption mask is a fixed function
// of position (no uTime) so erosion creeps instead of flickering;
// the ship is bigger, closer and better lit (hover ~18-20% of
// screen height) with a smaller engine glow; resting grain/CA are
// near zero; the dash travels further with a 74deg FOV kick.
//
// An ~11s pixel-styled cinematic: a silent starfield and a pristine
// ringed planet; the FALCON dashes in; NOISE corruption creeps over
// the planet in pixels (the story's ピクセル化災厄 made visible); a
// held breath; then a glitch-burst purge, the title SLAMS in, and a
// quiet afterglow hands over to the title screen.
//
// MOTION LANGUAGE (one vocabulary for the whole piece):
//   signature settle  easeOutExpo   (0.16, 1, 0.3, 1)
//   travel            easeInOutCubic(0.65, 0, 0.35, 1)
//   anticipation      easeInBack    (0.36, 0, 0.66, -0.56)
//   acceleration      easeInQuart   (0.5, 0, 0.75, 0)
//   overshoot         easeOutBack   (0.34, 1.56, 0.64, 1) — title slam ONLY
// No linear hero motion anywhere; linear appears only in endless
// loops (star drift, grain).
//
// ROBUSTNESS CONTRACT (unchanged from v1, absolute):
// this file is decoration only. If the ES module or its CDN imports
// fail, WebGL is unavailable, the user prefers reduced motion, or
// anything throws, the overlay is removed and the normal title
// screen shows. index.html carries a non-module failsafe that clears
// the overlay if this module never signals readiness. The game
// (game.js) never depends on this file and runs fine without it.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ==== TESTABLE CORE (pure, no DOM/THREE) ====
function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function lerp(a, b, t) { return a + (b - a) * t; }

function cubicBezier(x1, y1, x2, y2) {
  function sampleX(u) { const v = 1 - u; return 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u; }
  function sampleY(u) { const v = 1 - u; return 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u; }
  function sampleDX(u) { const v = 1 - u; return 3 * v * v * x1 + 6 * v * u * (x2 - x1) + 3 * u * u * (1 - x2); }
  return function bezier(x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 5; i += 1) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 0.0001) return sampleY(u);
      const d = sampleDX(u);
      if (Math.abs(d) < 0.0001) break;
      u -= err / d;
    }
    let lo = 0; let hi = 1; u = x;
    while (hi - lo > 0.0001) {
      if (sampleX(u) < x) lo = u; else hi = u;
      u = (lo + hi) / 2;
    }
    return sampleY(u);
  };
}

const EASE = {
  linear: (t) => t,
  easeOutExpo: cubicBezier(0.16, 1, 0.3, 1),
  easeInOutCubic: cubicBezier(0.65, 0, 0.35, 1),
  easeInOutQuad: cubicBezier(0.45, 0, 0.55, 1),
  easeInQuart: cubicBezier(0.5, 0, 0.75, 0),
  easeInBack: cubicBezier(0.36, 0, 0.66, -0.56),
  easeOutBack: cubicBezier(0.34, 1.56, 0.64, 1),
  easeOutCubic: cubicBezier(0.33, 1, 0.68, 1),
};

// Keyframe track: keys are [time, value, easeNameToNextKey].
function makeTrack(keys) {
  return function sample(t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i += 1) {
      const a = keys[i];
      const b = keys[i + 1];
      if (t < b[0]) {
        const span = b[0] - a[0];
        const local = span > 0 ? (t - a[0]) / span : 1;
        const ease = EASE[a[2]] || EASE.easeInOutCubic;
        return a[1] + (b[1] - a[1]) * ease(clamp01(local));
      }
    }
    return keys[keys.length - 1][1];
  };
}

const TL = {
  TOTAL: 11.0,
  ANTICIP_AT: 2.2,
  DASH_AT: 2.55,
  CHARGE_AT: 4.6,
  HOLD_AT: 7.4,
  IMPACT_AT: 7.55,
  AFTERGLOW_AT: 8.6,
  FADE_AT: 10.3,
};

function phaseAt(t) {
  if (t < TL.ANTICIP_AT) return 'silence';
  if (t < TL.DASH_AT) return 'anticipation';
  if (t < TL.CHARGE_AT) return 'dash';
  if (t < TL.HOLD_AT) return 'charge';
  if (t < TL.IMPACT_AT) return 'hold';
  if (t < TL.AFTERGLOW_AT) return 'impact';
  if (t < TL.FADE_AT) return 'afterglow';
  return 'fade';
}

function bump(t, c, w) { const d = (t - c) / w; return Math.exp(-d * d); }

// Glitch envelope: 0 in the calm, micro-pulses while the corruption
// grows, a held rise, a peak at the impact that decays asymmetrically
// (fast snap, long tail — never a symmetric sine fade), then near-zero
// with one faint scar pulse in the afterglow.
function glitchAt(t) {
  let g = 0;
  if (t < TL.CHARGE_AT) {
    g = 0;
  } else if (t < TL.HOLD_AT) {
    g = 0.05
      + 0.10 * Math.pow(Math.max(0, Math.sin(t * 2.1)), 8)
      + 0.30 * bump(t, 5.3, 0.07)
      + 0.38 * bump(t, 6.4, 0.07)
      + 0.30 * bump(t, 7.05, 0.06);
  } else if (t < TL.IMPACT_AT) {
    g = 0.25 + ((t - TL.HOLD_AT) / (TL.IMPACT_AT - TL.HOLD_AT)) * 0.35;
  } else if (t < TL.AFTERGLOW_AT) {
    const age = t - TL.IMPACT_AT;
    g = Math.exp(-age * 3.0) + 0.35 * bump(t, 7.95, 0.09);
  } else {
    g = 0.02 + 0.08 * bump(t, 9.8, 0.25);
  }
  return Math.min(1, Math.max(0, g));
}

// White-flash envelope (v2.1: shortened/softened — the v2 tail plus
// the purge/bloom kept the screen whited out for ~1.5s and hid the
// title moment). Nothing before the impact, a punchy first frame or
// two, then a fast decay: <= 0.2 by 8.1s, so the scene and the
// slamming title read through a thinning glow.
// v2.2: pixel-measured QA showed the *frame* still blown until
// ~9.1-9.4s — the flash uniform was only one contributor (bloom,
// purge wash and burst particles were the rest; see bloomScaleAt,
// the purge track and the particle decay rates). The envelope
// itself is also tightened: lower peak, faster tail, <= 0.15 by 8.3s.
function flashAt(t) {
  if (t < TL.IMPACT_AT) return 0;
  const age = t - TL.IMPACT_AT;
  return Math.min(1, 0.90 * Math.exp(-age / 0.06) + 0.09 * Math.exp(-age / 0.30));
}

// Bloom strength multiplier (v2.2). At the v2.1 baseline (0.55) the
// HDR purge wash + burst particles kept blooming long after the
// flash uniform had decayed, holding the frame blown out. During
// the impact tail the bloom dips to 0.55x so the glow dies with the
// flash instead of lingering; it recovers for the afterglow.
function bloomScaleAt(t) {
  if (t < 7.9 || t >= 9.6) return 1;
  if (t < 8.15) return 1 - 0.45 * EASE.easeInOutCubic((t - 7.9) / 0.25);
  if (t < 9.0) return 0.55;
  return 0.55 + 0.45 * EASE.easeInOutCubic((t - 9.0) / 0.6);
}

// Engine-glow scale cap (v2.2). The glow quad's local scale is
// (1.5 + glow * 1.9); at the hover glow level (track ~1.05) that is
// ~3.5 units. During the dash the track peaks at 2.8 (~6.8 units)
// and the disc upstaged the ship; the aftermath had the same
// problem in reverse (ship shrinks, disc stays). Cap the dash and
// the aftermath/fade at 0.8x the hover size. The hover itself —
// already verified good — is never capped.
const GLOW_HOVER_SCALE = 1.5 + 1.05 * 1.9;
const GLOW_CAP = GLOW_HOVER_SCALE * 0.8;
function glowCapAt(t) {
  if (t >= TL.DASH_AT && t < TL.CHARGE_AT) return GLOW_CAP;
  if (t >= TL.AFTERGLOW_AT) return GLOW_CAP;
  return Infinity;
}

// Title / rule-line / tagline state as a pure function of film time.
// v2.1: these elements are DRIVEN INLINE from this function every
// frame (see applyTitleState). In v2 their visibility was only a CSS
// side effect — base opacity 0, lifted solely by a `.slam` keyframe
// animation / `.show` transitions — so if the class hooks or the CSS
// animation/transition machinery did not take effect, the title sat
// at opacity 0 for the whole film while the WebGL scene played
// perfectly. Inline styles computed from the same rAF clock as the
// render cannot desync that way.
const TITLE_SLAM_AT = 7.70; // flash peaks at 7.55; the slam follows it
function titleStateAt(t) {
  const st = {
    titleOpacity: 0, titleScale: 1.45, titleSpacing: 0.42, titleGlow: 0,
    lineScale: 0, tagOpacity: 0, tagY: 8, clip: 0,
  };
  if (t < TITLE_SLAM_AT) return st;
  const slamLocal = clamp01((t - TITLE_SLAM_AT) / 0.55);
  const e = EASE.easeOutBack(slamLocal);
  st.titleScale = 1.45 + (1 - 1.45) * e;
  st.titleSpacing = 0.18 + 0.24 * (1 - e);
  st.titleOpacity = clamp01((t - TITLE_SLAM_AT) / 0.16);
  st.titleGlow = slamLocal >= 1
    ? 0.5 + 0.5 * Math.sin((t - (TITLE_SLAM_AT + 0.55)) * 2.1)
    : slamLocal;
  // Glitch slices only while the impact glitch is hot and the slam
  // is still settling; deterministic in t, gone once settled.
  st.clip = (t < TITLE_SLAM_AT + 0.60 && glitchAt(t) > 0.5)
    ? 1 + (Math.floor(t * 18) % 3)
    : 0;
  st.lineScale = EASE.easeOutExpo(clamp01((t - 7.85) / 0.9));
  const tagLocal = clamp01((t - 8.60) / 0.6);
  const te = EASE.easeOutCubic(tagLocal);
  st.tagOpacity = 0.92 * te;
  st.tagY = 8 * (1 - te);
  return st;
}

const TITLE_CLIPS = [
  'inset(0 0 0 0)',
  'inset(12% 0 62% 0)',
  'inset(58% 0 8% 0)',
  'inset(28% 0 40% 0)',
];

// Writes titleStateAt(t) onto element styles. Elements are plain
// objects with a `style` property — real DOM nodes in the film,
// stubs in the unit tests.
function applyTitleState(els, t) {
  const st = titleStateAt(t);
  if (els.title) {
    els.title.style.opacity = String(st.titleOpacity);
    els.title.style.transform = 'scale(' + st.titleScale.toFixed(4) + ')';
    els.title.style.letterSpacing = st.titleSpacing.toFixed(3) + 'em';
    els.title.style.clipPath = TITLE_CLIPS[st.clip] || TITLE_CLIPS[0];
    els.title.style.filter = st.titleOpacity > 0
      ? 'drop-shadow(0 0 ' + (10 + 10 * st.titleGlow).toFixed(1)
        + 'px rgba(56,225,255,' + (0.30 + 0.25 * st.titleGlow).toFixed(3) + '))'
      : '';
  }
  if (els.line) {
    els.line.style.opacity = '1';
    els.line.style.transform = 'scaleX(' + st.lineScale.toFixed(4) + ')';
  }
  if (els.tagline) {
    els.tagline.style.opacity = String(st.tagOpacity);
    els.tagline.style.transform = 'translateY(' + st.tagY.toFixed(2) + 'px)';
  }
  return st;
}
// ==== END TESTABLE CORE ====

// Deterministic seeded RNG (VFX law: no Math.random in trajectories,
// so the piece is reproducible frame-for-frame).
function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function removeEl(el) {
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function prefersReducedMotion() {
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {
    return false;
  }
}

// ------------------------------------------------------------------
// Optional WebAudio synth. Browsers gate audio behind a gesture, so:
// - first load: only used if an AudioContext can start *running*
//   immediately (the user has interacted with the page before);
// - replay via the OP button: the click is a gesture, so we resume.
// Every failure path returns null and the film plays silently.
// ------------------------------------------------------------------
function createAudio(allowResume) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    if (ctx.state !== 'running') {
      if (allowResume && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      } else {
        if (typeof ctx.close === 'function') ctx.close().catch(() => {});
        return null;
      }
    }
    const master = ctx.createGain();
    master.gain.value = 0.15;
    master.connect(ctx.destination);
    const t0 = ctx.currentTime + 0.06;

    function noiseBuffer(seconds) {
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
      const data = buf.getChannelData(0);
      const rand = mulberry32(1337);
      for (let i = 0; i < data.length; i += 1) data[i] = rand() * 2 - 1;
      return buf;
    }

    // Riser + dash sweep (2.20–4.60): filtered noise climbing.
    try {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(2.6);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(280, t0 + TL.ANTICIP_AT);
      bp.frequency.exponentialRampToValueAtTime(2600, t0 + TL.CHARGE_AT);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0 + TL.ANTICIP_AT);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + TL.DASH_AT + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + TL.CHARGE_AT + 0.15);
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t0 + TL.ANTICIP_AT);
      src.stop(t0 + TL.CHARGE_AT + 0.3);
    } catch (e) { /* silent */ }

    // Corruption pulse (4.60–7.40): two detuned low squares, uneasy.
    try {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0 + TL.CHARGE_AT);
      g.gain.exponentialRampToValueAtTime(0.10, t0 + TL.CHARGE_AT + 0.5);
      g.gain.setValueAtTime(0.10, t0 + TL.HOLD_AT - 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + TL.HOLD_AT + 0.05);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 220;
      [55, 55.7].forEach((f) => {
        const o = ctx.createOscillator();
        o.type = 'square'; o.frequency.value = f;
        o.connect(lp); o.start(t0 + TL.CHARGE_AT); o.stop(t0 + TL.HOLD_AT + 0.1);
      });
      lp.connect(g); g.connect(master);
    } catch (e) { /* silent */ }

    // The held breath (7.40): pull the whole mix down, then release.
    try {
      master.gain.setValueAtTime(0.15, t0 + TL.HOLD_AT - 0.02);
      master.gain.exponentialRampToValueAtTime(0.045, t0 + TL.IMPACT_AT - 0.01);
      master.gain.setValueAtTime(0.15, t0 + TL.IMPACT_AT + 0.02);
    } catch (e) { /* silent */ }

    // Impact (7.55): sine drop + noise burst.
    try {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(160, t0 + TL.IMPACT_AT);
      o.frequency.exponentialRampToValueAtTime(38, t0 + TL.IMPACT_AT + 0.5);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.9, t0 + TL.IMPACT_AT);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + TL.IMPACT_AT + 0.7);
      o.connect(g); g.connect(master);
      o.start(t0 + TL.IMPACT_AT); o.stop(t0 + TL.IMPACT_AT + 0.75);
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer(0.3);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 900;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.5, t0 + TL.IMPACT_AT);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + TL.IMPACT_AT + 0.28);
      n.connect(hp); hp.connect(ng); ng.connect(master);
      n.start(t0 + TL.IMPACT_AT); n.stop(t0 + TL.IMPACT_AT + 0.3);
    } catch (e) { /* silent */ }

    // Afterglow shimmer (8.60): two soft detuned triangles.
    try {
      [880, 1318.5].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = 'triangle'; o.frequency.value = f;
        const g = ctx.createGain();
        const start = t0 + TL.AFTERGLOW_AT + i * 0.16;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 1.3);
        o.connect(g); g.connect(master);
        o.start(start); o.stop(start + 1.4);
      });
    } catch (e) { /* silent */ }

    return {
      stop() {
        try {
          master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
          setTimeout(() => { try { ctx.close(); } catch (e) { /* ignore */ } }, 250);
        } catch (e) { /* ignore */ }
      },
    };
  } catch (e) {
    return null;
  }
}

// ------------------------------------------------------------------
// Texture builders (all procedural, canvas-based, pixel-filtered)
// ------------------------------------------------------------------
function makeRadialTexture(size, inner, outer) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlanetTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#2c1e5e';
  g.fillRect(0, 0, 256, 128);
  // Continent-like blotches (flat colours; the shader does the lighting)
  const rand = mulberry32(42);
  const tones = ['#4a3a8f', '#3a2a78', '#5a48a8', '#241850'];
  for (let i = 0; i < 46; i += 1) {
    g.fillStyle = tones[Math.floor(rand() * tones.length)];
    const w = 6 + Math.floor(rand() * 22);
    const h = 3 + Math.floor(rand() * 9);
    g.fillRect(Math.floor(rand() * 250), Math.floor(rand() * 122), w, h);
  }
  // Latitude shimmer bands (the AEGIS orbital lanes)
  g.fillStyle = 'rgba(56,225,255,0.30)';
  g.fillRect(0, 74, 256, 3);
  g.fillRect(0, 88, 256, 2);
  g.fillStyle = 'rgba(167,139,250,0.35)';
  g.fillRect(0, 40, 256, 3);
  // Polar cap
  g.fillStyle = 'rgba(207,232,255,0.5)';
  g.fillRect(0, 0, 256, 5);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ------------------------------------------------------------------
// The voxel FALCON, rebuilt with panel detail. Nose points -Z,
// engines at +Z (same convention as the game sprites / v1 opening).
// Group hierarchy: group (position+yaw) -> bank (roll/pitch) -> parts,
// with wing sub-groups so the wings can lag the body (follow-through).
// ------------------------------------------------------------------
function buildShip(disposables) {
  const box = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(box);
  const std = (color, opts) => {
    const m = new THREE.MeshStandardMaterial(Object.assign(
      { color, metalness: 0.55, roughness: 0.42, flatShading: true }, opts || {}));
    disposables.push(m);
    return m;
  };
  // v2.1: slight emissive on hull/panels so the silhouette and
  // detail read against space even in shadow (kept far below the
  // bloom threshold — the hull must not bloom).
  const hull = std(0x5b6b82, { emissive: 0x141e30, emissiveIntensity: 1 });
  const light = std(0xaebfd4, { emissive: 0x1c2838, emissiveIntensity: 1 });
  const dark = std(0x141c30, { metalness: 0.3, roughness: 0.65, emissive: 0x0a101e, emissiveIntensity: 1 });
  const wing = std(0x4f6cff, { emissive: 0x101f66, emissiveIntensity: 0.85 });
  const canopy = std(0x37e0ff, { emissive: 0x37e0ff, emissiveIntensity: 1.05, metalness: 0.1, roughness: 0.15 });
  const accent = std(0xff8460, { emissive: 0x903c14, emissiveIntensity: 0.5 });
  const engineGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  engineGlowMat.color.setRGB(0.30, 2.6, 1.25); // HDR: the only ship part that blooms hard
  disposables.push(engineGlowMat);
  const navRed = new THREE.MeshBasicMaterial({ color: 0xffffff });
  navRed.color.setRGB(2.2, 0.25, 0.35);
  const navGrn = new THREE.MeshBasicMaterial({ color: 0xffffff });
  navGrn.color.setRGB(0.35, 2.2, 0.8);
  disposables.push(navRed, navGrn);

  const group = new THREE.Group();
  const bank = new THREE.Group();
  group.add(bank);

  function part(mat, sx, sy, sz, x, y, z, parent) {
    const mesh = new THREE.Mesh(box, mat);
    mesh.scale.set(sx, sy, sz);
    mesh.position.set(x, y, z);
    (parent || bank).add(mesh);
    return mesh;
  }

  part(hull, 0.95, 0.95, 3.6, 0, 0, 0);                    // fuselage
  part(light, 0.66, 0.66, 1.5, 0, 0, -2.4);                // nose taper
  part(light, 0.30, 0.30, 0.7, 0, 0, -3.4);                // nose tip
  part(light, 0.50, 0.28, 2.2, 0, 0.56, -0.4);             // spine
  part(canopy, 0.56, 0.40, 1.15, 0, 0.52, -0.9);           // canopy
  part(dark, 0.34, 0.50, 1.6, -0.62, -0.10, 0.3);          // intake L
  part(dark, 0.34, 0.50, 1.6, 0.62, -0.10, 0.3);           // intake R
  part(dark, 0.40, 0.30, 1.8, 0, -0.56, 0.2);              // keel
  part(light, 0.98, 0.20, 1.1, 0, -0.42, -0.9);            // chin plate
  part(dark, 0.06, 0.30, 1.4, -0.50, 0.05, -0.6);          // panel seam L
  part(dark, 0.06, 0.30, 1.4, 0.50, 0.05, -0.6);           // panel seam R
  part(accent, 0.50, 0.10, 0.9, 0, 0.70, 0.9);             // spine stripe

  const wingL = new THREE.Group();
  wingL.position.set(-0.40, -0.05, 0.55);
  bank.add(wingL);
  part(wing, 2.3, 0.13, 1.15, -1.15, 0, 0, wingL);
  part(accent, 0.55, 0.16, 1.15, -2.45, 0, 0, wingL);
  const navL = part(navRed, 0.14, 0.14, 0.34, -2.72, 0, 0, wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.40, -0.05, 0.55);
  bank.add(wingR);
  part(wing, 2.3, 0.13, 1.15, 1.15, 0, 0, wingR);
  part(accent, 0.55, 0.16, 1.15, 2.45, 0, 0, wingR);
  const navR = part(navGrn, 0.14, 0.14, 0.34, 2.72, 0, 0, wingR);

  part(wing, 1.9, 0.11, 0.65, 0, 0.10, 1.75);              // tail wing
  part(hull, 0.13, 0.85, 0.70, 0, 0.50, 1.70);             // tail fin
  part(accent, 0.15, 0.22, 0.70, 0, 0.86, 1.70);           // fin tip
  part(dark, 0.46, 0.46, 0.8, -0.42, -0.10, 1.95);         // engine L
  part(dark, 0.46, 0.46, 0.8, 0.42, -0.10, 1.95);          // engine R
  part(dark, 0.40, 0.40, 0.7, 0, -0.16, 1.90);             // engine C
  part(engineGlowMat, 0.30, 0.30, 0.14, -0.42, -0.10, 2.38);
  part(engineGlowMat, 0.30, 0.30, 0.14, 0.42, -0.10, 2.38);
  part(engineGlowMat, 0.26, 0.26, 0.14, 0, -0.16, 2.28);

  return { group, bank, wingL, wingR, navL, navR };
}

// ------------------------------------------------------------------
// Planet material: pixel texture + view-space Fresnel atmosphere +
// NOISE corruption. Corruption is a block-quantised noise mask vs
// uCorrupt: corrupted tiles displace along the normal (vertex) and
// turn NOISE-red with HDR emissive (fragment) so they bloom.
// All fractional pows are guarded (NaN kills a HalfFloat bloom chain).
// ------------------------------------------------------------------
const PLANET_VERT = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  uniform float uCorrupt;
  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  // Corruption mask: a FIXED function of position only (v2.1). The
  // v2 vertex shader modulated each corrupt tile's displacement with
  // sin(uTime + tile phase), so tiles pulsed in and out radially and
  // the erosion read as random flicker. Now a tile's offset is set
  // once by its hash: once corrupt, a tile stays corrupt and still.
  float corruptStep(vec2 uv, float threshold) {
    vec2 block = floor(uv * vec2(72.0, 36.0));
    return step(hash21(block), threshold);
  }
  void main() {
    vUv = uv;
    vec2 block = floor(uv * vec2(72.0, 36.0));
    float n = hash21(block);
    float m = corruptStep(uv, uCorrupt);
    vec3 transformed = position + normal * (m * (0.10 + 0.16 * n));
    vec4 wp = modelMatrix * vec4(transformed, 1.0);
    vPosW = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PLANET_FRAG = /* glsl */`
  uniform sampler2D uMap;
  uniform float uCorrupt;
  uniform float uTime;
  uniform float uPurge;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  // Corruption mask: fixed function of position only — never of
  // uTime (v2.1). uCorrupt is a growing threshold: coverage grows
  // monotonically and a corrupt tile stays corrupt.
  float corruptStep(vec2 uv, float threshold) {
    vec2 block = floor(uv * vec2(72.0, 36.0));
    return step(hash21(block), threshold);
  }
  void main() {
    vec3 base = texture2D(uMap, vUv).rgb;
    vec2 block = floor(vUv * vec2(72.0, 36.0));
    float n = hash21(block);
    float m = corruptStep(vUv, uCorrupt);
    // Newly-corrupted frontier: tiles whose hash sits just under the
    // threshold get a gently breathing emissive edge; the interior
    // is static (the v2 whole-area sin(uTime) pulse made every tile
    // blink asynchronously and pop in/out of bloom = flicker).
    float frontier = m * step(uCorrupt - 0.07, n);
    vec3 corrupt = mix(vec3(0.16, 0.01, 0.03), vec3(0.55, 0.03, 0.10), n);
    corrupt += vec3(1.5, 0.12, 0.28) * 0.30;
    corrupt += vec3(1.6, 0.20, 0.34) * frontier * (0.55 + 0.20 * sin(uTime * 3.0));
    vec3 col = mix(base, corrupt, m);
    // The purge wave washes tiles that *were* corrupt in cyan light.
    // v2.2: intensity lowered (with the lower/shorter uPurge track,
    // this wash was a main contributor to the post-impact blow-out).
    col += vec3(0.12, 0.60, 0.72) * uPurge * step(n, 0.58) * (1.0 - m);
    vec3 N = normalize(vNormalW + vec3(1e-5));
    vec3 L = normalize(vec3(0.55, 0.45, 0.75));
    float dif = 0.38 + 0.72 * max(dot(N, L), 0.0);
    col *= dif;
    vec3 V = normalize(cameraPosition - vPosW + vec3(1e-5));
    float fr = pow(max(0.0001, 1.0 - max(dot(N, V), 0.0)), 3.0);
    col += vec3(0.25, 0.65, 1.10) * fr * 0.85 * (1.0 - m * 0.7);
    col += vec3(1.20, 0.15, 0.30) * fr * m * 0.8;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Final grade pass: chromatic aberration, block glitch, film grain,
// vignette, scanline hint, flash and the pre-impact dim — one pass,
// so the fullscreen-overdraw budget stays at a single layer.
const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGlitch: { value: 0 },
    uFlash: { value: 0 },
    uDim: { value: 1 },
    uGrain: { value: 0.024 },
    uCA: { value: 0.0004 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGlitch;
    uniform float uFlash;
    uniform float uDim;
    uniform float uGrain;
    uniform float uCA;
    varying vec2 vUv;
    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }
    void main() {
      vec2 uv = vUv;
      vec2 centered = uv - 0.5;
      float r2 = dot(centered, centered);
      float g = uGlitch;
      if (g > 0.001) {
        float band = floor(uv.y * 24.0);
        float n = hash12(vec2(band, floor(uTime * 24.0)));
        uv.x += (n - 0.5) * 0.18 * g * step(0.72, n);
        float n2 = hash12(vec2(floor(uTime * 18.0), 3.7));
        if (n2 > 0.93) uv.y += (hash12(vec2(band, 9.1)) - 0.5) * 0.03 * g;
      }
      // v2.1: resting chromatic aberration is ~0 (a barely-there
      // lens term, <= ~0.0003 at the corners). CA is a NOISE weapon:
      // it scales with the glitch envelope, plus a small allowance
      // during the corruption micro-pulses (which live in g too).
      float ca = uCA * (0.2 + r2 * 1.2) + g * 0.0038 * (0.35 + r2 * 1.3);
      vec2 dir = centered * ca;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + dir).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - dir).b;
      col *= 1.0 - 0.05 * (0.5 + 0.5 * sin(uv.y * 848.0));
      float gr = hash12(uv * vec2(1920.0, 1080.0) + fract(uTime) * 7.13);
      col += (gr - 0.5) * uGrain;
      col *= 1.0 - 0.32 * smoothstep(0.30, 0.95, r2 * 1.45);
      col *= uDim;
      col += vec3(0.90, 0.97, 1.0) * uFlash;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

// Shared points vertex/fragment for CPU-fed particle systems.
const POINTS_VERT = /* glsl */`
  attribute float aScale;
  attribute float aAlpha;
  attribute vec3 aColor;
  varying float vA;
  varying vec3 vC;
  void main() {
    vA = aAlpha;
    vC = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aScale * (120.0 / max(0.1, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`;
const POINTS_FRAG = /* glsl */`
  varying float vA;
  varying vec3 vC;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float m = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vC, vA * m);
  }
`;

function makePointsMaterial(disposables) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: POINTS_VERT,
    fragmentShader: POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposables.push(mat);
  return mat;
}

function makePointsGeometry(count, disposables) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(new Float32Array(count), 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(count), 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  disposables.push(geo);
  return geo;
}

// ------------------------------------------------------------------
// GPU-parametric particle systems: positions are pure functions of
// time/uniforms in the vertex shader (deterministic, scrub-safe,
// zero per-frame CPU cost). Used for the corruption bits that peel
// off the planet and the impact burst at the title slam.
// ------------------------------------------------------------------
const BITS_VERT = /* glsl */`
  attribute vec3 aDir;
  attribute float aSeed;
  uniform float uTime;
  uniform float uPeel;
  uniform float uBurstAge;
  uniform float uPurge;
  uniform vec3 uCenter;
  uniform float uRadius;
  varying float vA;
  varying vec3 vC;
  void main() {
    float seed = aSeed;
    vec3 dir = normalize(aDir + vec3(1e-5));
    float ang = uPeel * (seed - 0.5) * 0.9 + uTime * 0.03 * (seed - 0.5);
    float ca = cos(ang);
    float sa = sin(ang);
    dir = vec3(dir.x * ca - dir.z * sa, dir.y, dir.x * sa + dir.z * ca);
    // v2.1: bits hug the surface while peeling (max ~1.17R instead
    // of ~1.41R) and are smaller/dimmer, so they read as debris off
    // the planet rather than random red blobs floating outside the
    // silhouette.
    float r = uRadius * 1.01 + uPeel * (0.04 + seed * 0.12) * uRadius;
    float alpha = uPeel * (0.35 + 0.65 * seed) * 0.8;
    vec3 col = mix(vec3(1.7, 0.20, 0.32), vec3(0.55, 0.03, 0.10), seed);
    if (uBurstAge >= 0.0) {
      float age = uBurstAge;
      r += (2.0 + seed * 6.0) * (1.0 - exp(-age * 2.0)) * 1.3;
      // v2.2: burst alpha dies in 1.8s (was 2.6s) — the long tail of
      // HDR bits was still lighting the frame at ~9.5s.
      alpha *= clamp(1.0 - age / 1.8, 0.0, 1.0);
      col = mix(col, vec3(0.30, 1.25, 1.45), uPurge);
    }
    vec3 pos = uCenter + dir * r;
    vA = alpha;
    vC = col;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (1.2 + seed * 1.8) * (120.0 / max(0.1, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`;

const BURST_VERT = /* glsl */`
  attribute vec3 aDir;
  attribute float aSeed;
  uniform float uAge;
  uniform vec3 uOrigin;
  varying float vA;
  varying vec3 vC;
  void main() {
    float seed = aSeed;
    float age = max(uAge, 0.0);
    float dist = (3.0 + seed * 8.0) * (1.0 - exp(-age * 2.6)) * 1.35;
    vec3 pos = uOrigin + aDir * dist;
    pos.y -= age * age * 0.35;
    // v2.2: burst points die in 1.15s (was 1.5s) for the same reason.
    vA = uAge < 0.0 ? 0.0 : clamp(1.0 - age / 1.15, 0.0, 1.0) * 0.9;
    vC = mix(vec3(2.2, 1.7, 0.7), vec3(0.4, 1.7, 2.1), step(0.6, seed));
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (1.4 + seed * 2.2) * (120.0 / max(0.1, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`;

function makeParametricPoints(count, vert, extraUniforms, disposables, seedBase) {
  const geo = new THREE.BufferGeometry();
  const rand = mulberry32(seedBase);
  const pos = new Float32Array(count * 3); // unused, required attribute
  const dir = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    // Uniform-ish sphere direction (seeded)
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    dir[i * 3] = s * Math.cos(th);
    dir[i * 3 + 1] = u;
    dir[i * 3 + 2] = s * Math.sin(th);
    seed[i] = rand();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: extraUniforms,
    vertexShader: vert,
    fragmentShader: POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposables.push(geo, mat);
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}

// ------------------------------------------------------------------
// Overlay DOM (mirrors the markup in index.html so replays can
// rebuild it after the first run removed it)
// ------------------------------------------------------------------
function ensureOverlay() {
  let overlay = document.getElementById('opening');
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.id = 'opening';
  overlay.setAttribute('role', 'presentation');
  overlay.innerHTML = '<canvas id="openingCanvas" width="480" height="270"></canvas>'
    + '<div class="opening-center">'
    + '<div id="openingTitle" class="opening-title"><span class="ot-line1">NEO PIXEL</span><br /><span class="ot-line2">ASSAULT</span></div>'
    + '<div id="openingLine" class="opening-line"></div>'
    + '<div id="openingTagline">ピクセル化災厄に、抗え。</div>'
    + '</div>'
    + '<div class="opening-skip">TAP / KEY : SKIP</div>';
  document.body.appendChild(overlay);
  return overlay;
}

// Internal render size: ~3 CSS px per buffer px (chunky square
// pixels), capped at 480x270 for the performance budget.
function fitBuffer(overlay) {
  const w = Math.max(2, overlay.clientWidth || window.innerWidth || 480);
  const h = Math.max(2, overlay.clientHeight || window.innerHeight || 270);
  let bw = Math.round(w / 3);
  let bh = Math.round(h / 3);
  if (bw > 480) { bh = Math.round((bh * 480) / bw); bw = 480; }
  if (bh > 270) { bw = Math.round((bw * 270) / bh); bh = 270; }
  return { w: Math.max(90, bw), h: Math.max(90, bh) };
}

let playing = false;
let everSucceeded = false;

function playOpening(fromReplay) {
  if (playing) return;
  window.__neoOpeningStarted = true;
  window.__neoOpeningReady = true;

  if (prefersReducedMotion()) {
    removeEl(document.getElementById('opening'));
    return;
  }

  const overlay = ensureOverlay();
  const canvas = overlay.querySelector('#openingCanvas');
  const titleEl = overlay.querySelector('#openingTitle');
  const lineEl = overlay.querySelector('#openingLine');
  const taglineEl = overlay.querySelector('#openingTagline');
  const titleEls = { title: titleEl, line: lineEl, tagline: taglineEl };
  if (!canvas) { removeEl(overlay); return; }

  playing = true;
  let finished = false;
  let cleaned = false;
  let raf = 0;
  let renderer = null;
  let composer = null;
  let audio = null;
  let onResize = null;
  const disposables = [];
  const startPerf = performance.now();

  function cleanupNow() {
    if (cleaned) return;
    cleaned = true;
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('pointerdown', skip, true);
    window.removeEventListener('keydown', skip, true);
    if (onResize) window.removeEventListener('resize', onResize);
    if (audio) { try { audio.stop(); } catch (e) { /* ignore */ } audio = null; }
    for (let i = 0; i < disposables.length; i += 1) {
      try { if (disposables[i].dispose) disposables[i].dispose(); } catch (e) { /* ignore */ }
    }
    if (composer) { try { if (composer.dispose) composer.dispose(); } catch (e) { /* ignore */ } }
    if (renderer) { try { renderer.dispose(); } catch (e) { /* ignore */ } }
    removeEl(overlay);
    playing = false;
  }

  function skip() {
    if (finished) return;
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    if (audio) { try { audio.stop(); } catch (e) { /* ignore */ } audio = null; }
    window.removeEventListener('pointerdown', skip, true);
    window.removeEventListener('keydown', skip, true);
    const t = (performance.now() - startPerf) / 1000;
    if (t < 0.5) {
      cleanupNow();
    } else {
      overlay.classList.add('opening-done');
      setTimeout(cleanupNow, 380);
    }
  }

  function fail() {
    // WebGL / render setup failed: vanish instantly, and if the
    // opening has never worked on this page, hide the replay button.
    cleanupNow();
    if (!everSucceeded) {
      const btn = document.getElementById('replayOpening');
      if (btn) btn.hidden = true;
    }
  }

  window.addEventListener('pointerdown', skip, true);
  window.addEventListener('keydown', skip, true);

  try {
    audio = createAudio(!!fromReplay);

    const size = fitBuffer(overlay);
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(size.w, size.h, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04060f);
    const camera = new THREE.PerspectiveCamera(55, size.w / size.h, 0.1, 400);

    // --- Lighting rig: hemisphere fill, warm-cool key, violet rim,
    // plus one pooled dynamic light for the engines (mobile budget).
    scene.add(new THREE.HemisphereLight(0x8ecbff, 0x1a1033, 0.72));
    const key = new THREE.DirectionalLight(0xcfe8ff, 2.2);
    key.position.set(6, 8, 9);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7b4dff, 2.7);
    rim.position.set(-7, 3, -8);
    scene.add(rim);
    const engineLight = new THREE.PointLight(0x42ff9e, 2, 11, 2);
    disposables.push(engineLight);

    // --- Layout: choreography is authored for landscape and pulled
    // toward centre on narrow (portrait) frames.
    const aspect = size.w / size.h;
    const halfW6 = Math.tan(THREE.MathUtils.degToRad(27.5)) * 18 * aspect;
    const S = Math.min(1, Math.max(0.42, halfW6 / 9.37));
    const rand = mulberry32(20261202);

    // --- Ambient layer: 3 star depths ---
    const starLayers = [];
    [
      { n: 520, size: 1.0, color: 0x6f87b8, drift: 0.6, opacity: 0.75 },
      { n: 340, size: 1.8, color: 0xaad4ff, drift: 1.2, opacity: 0.85 },
      { n: 170, size: 2.6, color: 0xffffff, drift: 2.2, opacity: 0.95 },
    ].forEach((def) => {
      const geo = new THREE.BufferGeometry();
      const arr = new Float32Array(def.n * 3);
      for (let i = 0; i < def.n; i += 1) {
        arr[i * 3] = (rand() - 0.5) * 150;
        arr[i * 3 + 1] = (rand() - 0.5) * 90;
        arr[i * 3 + 2] = 12 - rand() * 150;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const mat = new THREE.PointsMaterial({
        size: def.size, sizeAttenuation: false, color: def.color,
        transparent: true, opacity: def.opacity, depthWrite: false,
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      scene.add(points);
      disposables.push(geo, mat);
      starLayers.push({ geo, arr, n: def.n, drift: def.drift });
    });

    // --- Ambient layer: nebula sprites ---
    const nebulaTex = makeRadialTexture(128, 'rgba(255,255,255,0.85)', 'rgba(255,255,255,0)');
    disposables.push(nebulaTex);
    const nebulas = [];
    [
      { color: 0x5b3df0, x: -34, y: 10, z: -95, s: 105, o: 0.20, rot: 0.004 },
      { color: 0x1e6fd9, x: 30, y: -14, z: -105, s: 120, o: 0.16, rot: -0.003 },
      { color: 0x8a2be2, x: 6, y: 20, z: -88, s: 70, o: 0.14, rot: 0.005 },
      { color: 0x0f3d91, x: -12, y: -20, z: -100, s: 90, o: 0.18, rot: -0.004 },
    ].forEach((def) => {
      const mat = new THREE.SpriteMaterial({
        map: nebulaTex, color: def.color, transparent: true,
        opacity: def.o, depthWrite: false,
      });
      const spr = new THREE.Sprite(mat);
      spr.position.set(def.x * S, def.y, def.z);
      spr.scale.set(def.s, def.s * 0.62, 1);
      scene.add(spr);
      disposables.push(mat);
      nebulas.push({ spr, mat, baseX: def.x * S, phase: rand() * 6.28, rot: def.rot });
    });

    // --- Background hero: the planet, its ring and station crawl ---
    const planetGroup = new THREE.Group();
    const planetPos = new THREE.Vector3(10.5 * S, 4.0, -34);
    planetGroup.position.copy(planetPos);
    scene.add(planetGroup);
    const planetTex = makePlanetTexture();
    disposables.push(planetTex);
    const planetUniforms = {
      uMap: { value: planetTex },
      uCorrupt: { value: 0 },
      uTime: { value: 0 },
      uPurge: { value: 0 },
    };
    const planetMat = new THREE.ShaderMaterial({
      uniforms: planetUniforms,
      vertexShader: PLANET_VERT,
      fragmentShader: PLANET_FRAG,
    });
    disposables.push(planetMat);
    const planetGeo = new THREE.SphereGeometry(11, 48, 32);
    disposables.push(planetGeo);
    const planet = new THREE.Mesh(planetGeo, planetMat);
    planetGroup.add(planet);

    const ringGroup = new THREE.Group();
    ringGroup.rotation.set(-1.12, 0.25, 0.1);
    planetGroup.add(ringGroup);
    const ringGeo = new THREE.RingGeometry(15.2, 20.5, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x8f7bd8, transparent: true, opacity: 0.30,
      side: THREE.DoubleSide, depthWrite: false,
    });
    disposables.push(ringGeo, ringMat);
    ringGroup.add(new THREE.Mesh(ringGeo, ringMat));
    const stationMat = new THREE.MeshBasicMaterial({ color: 0x232c4d });
    disposables.push(stationMat);
    const stationGeo = new THREE.BoxGeometry(1.5, 0.55, 0.85);
    disposables.push(stationGeo);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const st = new THREE.Mesh(stationGeo, stationMat);
      st.position.set(Math.cos(a) * 17.8, Math.sin(a) * 17.8, 0);
      st.rotation.z = a + Math.PI / 2;
      ringGroup.add(st);
    }

    // --- Ambient layer: distant fleet silhouettes ---
    const fleets = [];
    function buildFleet(x, y, z, s) {
      const g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: 0x0a1024 });
      const winMat = new THREE.MeshBasicMaterial({ color: 0xffca7a });
      disposables.push(mat, winMat);
      const hullGeo = new THREE.BoxGeometry(7.5, 0.9, 1.1);
      const towerGeo = new THREE.BoxGeometry(1.1, 1.5, 0.9);
      const winGeo = new THREE.BoxGeometry(0.28, 0.16, 0.1);
      disposables.push(hullGeo, towerGeo, winGeo);
      const hullM = new THREE.Mesh(hullGeo, mat);
      g.add(hullM);
      const tower = new THREE.Mesh(towerGeo, mat);
      tower.position.set(-1.6, 0.9, 0);
      g.add(tower);
      for (let i = 0; i < 5; i += 1) {
        const w = new THREE.Mesh(winGeo, winMat);
        w.position.set(-2.6 + i * 1.25, 0.05, 0.58);
        g.add(w);
      }
      g.position.set(x, y, z);
      g.scale.setScalar(s);
      scene.add(g);
      fleets.push({ g, baseX: x });
      return g;
    }
    buildFleet(-27 * S, 7.5, -58, 1.0);
    buildFleet(25 * S, -8.5, -72, 1.5);

    // --- Midground: instanced asteroid field ---
    const rockGeo = new THREE.IcosahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x46586f, metalness: 0.1, roughness: 0.95, flatShading: true,
    });
    disposables.push(rockGeo, rockMat);
    const ROCK_N = 24;
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, ROCK_N);
    rocks.frustumCulled = false;
    scene.add(rocks);
    disposables.push(rocks);
    const rockData = [];
    for (let i = 0; i < ROCK_N; i += 1) {
      const side = rand() < 0.5 ? -1 : 1;
      rockData.push({
        x: side * (6 + rand() * 26),
        y: (rand() - 0.5) * 30,
        z: -45 + rand() * 53,
        s: 0.35 + rand() * 1.7,
        ax: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
        ang: rand() * 6.28,
        spin: 0.1 + rand() * 0.5,
        drift: 0.7 + rand() * 0.7,
      });
    }
    const dummy = new THREE.Object3D();

    // --- Foreground: 3 hero rocks on timed crossings ---
    const heroRocks = [];
    [
      { t0: 2.7, t1: 4.3, from: [(-13) * S - 4, 6.5, -14], to: [-2, 3.2, 7], s: 1.5, spin: 0.7 },
      { t0: 3.0, t1: 4.5, from: [(13) * S + 5, -5.5, -10], to: [3, -3.2, 8], s: 1.1, spin: -0.9 },
      { t0: 0.0, t1: 11.0, from: [-15 * S, 8.5, -30], to: [-10.5 * S, 7.6, -23], s: 2.4, spin: 0.12 },
    ].forEach((def) => {
      const m = new THREE.Mesh(rockGeo, rockMat);
      m.scale.set(def.s, def.s * 0.82, def.s * 1.1);
      m.visible = false;
      scene.add(m);
      heroRocks.push({ m, def });
    });

    // --- Foreground: dust streaks (speed lines) ---
    const DUST_N = 40;
    const dustPos = new Float32Array(DUST_N * 2 * 3);
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3).setUsage(THREE.DynamicDrawUsage));
    const dustMat = new THREE.LineBasicMaterial({
      color: 0x9fd8ff, transparent: true, opacity: 0.1,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    disposables.push(dustGeo, dustMat);
    const dust = new THREE.LineSegments(dustGeo, dustMat);
    dust.frustumCulled = false;
    scene.add(dust);
    const dustData = [];
    for (let i = 0; i < DUST_N; i += 1) {
      dustData.push({
        x: (rand() - 0.5) * 64, y: (rand() - 0.5) * 36,
        z: -40 + rand() * 55, len: 0.7 + rand() * 1.6, spd: 0.7 + rand() * 0.6,
      });
    }

    // --- Hero: the ship ---
    // v2.1: the v2 ship spanned only ~9% of screen height and read
    // as a small dark shadow next to its own engine glow. Scaled up
    // (with a closer camera below) it spans ~18-20% in the hover.
    const SHIP_SCALE = 1.9;
    const shipParts = buildShip(disposables);
    const ship = shipParts.group;
    ship.scale.setScalar(SHIP_SCALE);
    scene.add(ship);
    ship.add(engineLight);
    engineLight.position.set(0, 0, 3.2);
    const glowTex = makeRadialTexture(64, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)');
    disposables.push(glowTex);
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0x51ffb0, transparent: true, opacity: 0.8,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    disposables.push(glowMat);
    const glowSprite = new THREE.Sprite(glowMat);
    glowSprite.position.set(0, -0.08, 2.8);
    shipParts.bank.add(glowSprite);

    // --- Hero support: engine trail (CPU ring buffer, parametric) ---
    const TRAIL_N = 220;
    const trailGeo = makePointsGeometry(TRAIL_N, disposables);
    const trail = new THREE.Points(trailGeo, makePointsMaterial(disposables));
    trail.frustumCulled = false;
    scene.add(trail);
    const trailData = [];
    for (let i = 0; i < TRAIL_N; i += 1) {
      trailData.push({ ox: 0, oy: -999, oz: 0, vx: 0, vy: 0, vz: 0, birth: -10, life: 0.7, r: 0.5 });
    }
    let trailHead = 0;
    let trailAcc = 0;
    let engineSide = 1;

    // --- Support: corruption bits + impact burst (GPU parametric) ---
    const bitsUniforms = {
      uTime: { value: 0 }, uPeel: { value: 0 }, uBurstAge: { value: -1 },
      uPurge: { value: 0 }, uCenter: { value: planetPos }, uRadius: { value: 11 },
    };
    const bits = makeParametricPoints(260, BITS_VERT, bitsUniforms, disposables, 777);
    scene.add(bits);
    const burstUniforms = {
      uAge: { value: -1 },
      uOrigin: { value: new THREE.Vector3(0, 0.6, -7) },
    };
    const burst = makeParametricPoints(200, BURST_VERT, burstUniforms, disposables, 4242);
    scene.add(burst);

    // --- Post: HDR composer, selective bloom, one grade pass ---
    const rt = new THREE.WebGLRenderTarget(size.w, size.h, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    disposables.push(rt);
    composer = new EffectComposer(renderer, rt);
    composer.setSize(size.w, size.h);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.w, size.h), 0.55, 0.30, 1.0);
    disposables.push(bloom);
    composer.addPass(bloom);
    const grade = new ShaderPass(GRADE_SHADER);
    composer.addPass(grade);
    composer.addPass(new OutputPass());

    onResize = function onResize() {
      if (cleaned || !renderer) return;
      const s2 = fitBuffer(overlay);
      renderer.setSize(s2.w, s2.h, false);
      composer.setSize(s2.w, s2.h);
      camera.aspect = s2.w / s2.h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    // --- Choreography tracks (x authored in landscape units, scaled by S) ---
    // v2.1 dash: longer travel and a much stronger z-approach, so
    // the easeInQuart reads as a rush (high mid-dash velocity, big
    // scale-up) instead of a slow creep; the 4.6 settle is unchanged.
    const shipX = makeTrack([[0, -26], [2.2, -24.6, 'easeInBack'], [2.55, -27.5, 'easeInQuart'], [3.3, -14.0, 'easeInQuart'], [4.0, -3.4, 'easeOutExpo'], [4.6, 1.6, 'easeOutExpo'], [5.6, -3.4], [7.4, -3.5], [7.62, -3.9, 'easeOutCubic'], [8.6, -2.8], [9.8, 2.4], [11, 4.2]]);
    const shipY = makeTrack([[0, 2.2], [2.2, 1.9], [2.55, 1.55], [3.3, 0.4], [4.0, -0.7], [4.6, -0.2], [5.6, -0.7], [8.6, -0.8], [11, -1.5]]);
    const shipZ = makeTrack([[0, -30], [2.55, -29], [3.3, -12.5], [4.0, -4.2], [4.6, -3.2], [5.6, -6.5], [8.6, -6.8], [9.8, -8.5], [11, -10]]);
    const shipYaw = makeTrack([[0, -1.45], [2.55, -1.45], [4.1, -1.15], [5.6, -0.62], [7.4, -0.62], [8.6, -0.72], [11, -0.3]]);
    const glowTrack = makeTrack([[0, 0.35], [2.2, 0.5], [2.55, 1.6], [3.4, 2.4], [4.6, 2.8], [5.6, 1.15], [7.4, 1.05], [8.6, 0.85], [11, 0.5]]);
    const camX = makeTrack([[0, 0], [2.2, 0], [4.6, 1.3], [7.4, 0.55], [11, 0.25]]);
    const camY = makeTrack([[0, 0.75], [4.6, 0.25], [7.4, 0.5], [11, 0.55]]);
    const camZ = makeTrack([[0, 15, 'easeInOutQuad'], [2.2, 13.9], [4.6, 11.6, 'easeOutExpo'], [7.4, 10.9], [11, 10.1]]);
    const lookX = makeTrack([[0, 0.6], [4.6, 0.9], [7.4, -0.7], [11, -0.2]]);
    const lookY = makeTrack([[0, 0.7], [11, 0.55]]);
    const fovTrack = makeTrack([[0, 55], [2.55, 55], [3.4, 74], [4.6, 57], [5.4, 55], [11, 55]]);
    const corruptTrack = makeTrack([[0, 0], [4.6, 0, 'easeInOutCubic'], [7.4, 0.55, 'easeInQuart'], [7.55, 0.58, 'easeOutExpo'], [8.6, 0.10], [11, 0.08]]);
    const peelTrack = makeTrack([[0, 0], [4.6, 0], [7.4, 1], [11, 1]]);
    // v2.1: the purge peak is lower and decays by ~8.9 (was 9.6) —
    // together with the shorter flash this ends the ~1.5s white-out.
    // v2.2: peak 0.8 -> 0.5 and fully decayed by 8.55 — pixel QA
    // showed the wash + bloom kept the frame blown until ~9.1s+.
    const purgeTrack = makeTrack([[0, 0], [7.55, 0, 'easeOutCubic'], [7.8, 0.5], [8.55, 0], [11, 0]]);

    // Preallocated scratch (zero per-frame allocation in the loop)
    const camTargetPos = new THREE.Vector3();
    const camPos = new THREE.Vector3(0, 0.75, 15);
    const lookTarget = new THREE.Vector3();
    const shipPrev = new THREE.Vector3(-26 * S, 2.2, -30);
    const shipVel = new THREE.Vector3();
    const tmpV = new THREE.Vector3();
    const tmpQ = new THREE.Quaternion();
    let roll = 0;
    let rollSlow = 0;
    let pitch = 0;
    let trauma = 0;
    let dashSmooth = 0;
    let slamDone = false;
    let fadeDone = false;
    let lastNow = startPerf;

    function step(t, dt) {
      const phase = phaseAt(t);

      // Ship position / attitude
      const sx = shipX(t) * S;
      const sy = shipY(t);
      const sz = shipZ(t);
      if (dt > 0) {
        shipVel.set((sx - shipPrev.x) / dt, (sy - shipPrev.y) / dt, (sz - shipPrev.z) / dt);
      }
      shipPrev.set(sx, sy, sz);
      const speed = shipVel.length();
      // Ambient speed factor follows the ship's actual velocity
      // (smoothed), so stars/dust/shake swell and settle with the
      // dash instead of popping at phase boundaries.
      dashSmooth += (THREE.MathUtils.clamp(speed / 15, 0, 1) - dashSmooth) * (1 - Math.exp(-dt * 3));
      const dashAmt = dashSmooth;
      const hoverAmt = (t > 5.6 && t < 8.6) ? Math.min(1, (t - 5.6) / 0.8) : 0;
      const bobY = hoverAmt * Math.sin(t * 1.7) * 0.14;
      ship.position.set(sx, sy + bobY, sz);
      ship.rotation.y = shipYaw(t);
      const rollTarget = THREE.MathUtils.clamp(-shipVel.x * 0.055, -1.05, 1.05)
        + hoverAmt * Math.sin(t * 0.9) * 0.05;
      const pitchTarget = THREE.MathUtils.clamp(shipVel.y * 0.05, -0.5, 0.6)
        - ((t > 2.2 && t < 2.55) ? 0.16 * Math.sin(Math.PI * ((t - 2.2) / 0.35)) : 0);
      const kFast = 1 - Math.exp(-dt * 5);
      const kSlow = 1 - Math.exp(-dt * 2.5);
      roll += (rollTarget - roll) * kFast;
      rollSlow += (rollTarget - rollSlow) * kSlow;
      pitch += (pitchTarget - pitch) * kFast;
      shipParts.bank.rotation.z = roll;
      shipParts.bank.rotation.x = pitch;
      const flex = (rollSlow - roll) * 0.35;
      shipParts.wingL.rotation.z = flex;
      shipParts.wingR.rotation.z = flex;
      shipParts.navL.visible = (t % 1.4) < 0.95;
      shipParts.navR.visible = ((t + 0.7) % 1.4) < 0.95;

      // Engine glow + light + trail emission
      // v2.1: glow quad peaks at ~1.05x ship width (local units,
      // before SHIP_SCALE) instead of visually swamping the hull,
      // and its peak opacity/intensity are down.
      const glow = glowTrack(t);
      const flicker = 0.85 + 0.15 * Math.sin(t * 43.7) * Math.sin(t * 17.3 + 1.3);
      // v2.2: cap the disc at 0.8x its hover size during the dash
      // and the aftermath/fade (glowCapAt) — uncapped it reached
      // ~2x hover size mid-dash and upstaged the ship.
      const gs = Math.min((1.5 + glow * 1.9) * flicker, glowCapAt(t));
      glowSprite.scale.set(gs, gs, 1);
      glowMat.opacity = 0.34 + 0.22 * Math.min(1, glow / 2);
      engineLight.intensity = 1.5 + glow * 6 * flicker;
      ship.updateMatrixWorld();
      trailAcc += Math.min(90, speed * 9 + glow * 7) * dt;
      while (trailAcc >= 1) {
        trailAcc -= 1;
        engineSide = -engineSide;
        const p = trailData[trailHead];
        trailHead = (trailHead + 1) % TRAIL_N;
        tmpV.set(engineSide * 0.42, -0.1, 2.55);
        shipParts.bank.localToWorld(tmpV);
        p.ox = tmpV.x; p.oy = tmpV.y; p.oz = tmpV.z;
        shipParts.bank.getWorldQuaternion(tmpQ);
        tmpV.set((rand() - 0.5) * 0.3, (rand() - 0.5) * 0.3, 1.2 + speed * 0.35).applyQuaternion(tmpQ);
        p.vx = tmpV.x + shipVel.x * 0.3;
        p.vy = tmpV.y + shipVel.y * 0.3;
        p.vz = tmpV.z + shipVel.z * 0.3;
        p.birth = t;
        p.life = 0.5 + rand() * 0.4;
        p.r = rand();
      }
      const tPos = trailGeo.attributes.position.array;
      const tScale = trailGeo.attributes.aScale.array;
      const tAlpha = trailGeo.attributes.aAlpha.array;
      const tColor = trailGeo.attributes.aColor.array;
      for (let i = 0; i < TRAIL_N; i += 1) {
        const p = trailData[i];
        const age = t - p.birth;
        if (age < 0 || age > p.life) {
          tAlpha[i] = 0;
          tPos[i * 3 + 1] = -999;
          continue;
        }
        const drag = (1 - Math.exp(-age * 1.6)) / 1.6;
        tPos[i * 3] = p.ox + p.vx * drag;
        tPos[i * 3 + 1] = p.oy + p.vy * drag;
        tPos[i * 3 + 2] = p.oz + p.vz * drag;
        const lf = age / p.life;
        tAlpha[i] = Math.pow(1 - lf, 1.5) * 0.8;
        tScale[i] = 0.55 + age * 2.4;
        tColor[i * 3] = (0.26 + p.r * 0.1) * 1.5;
        tColor[i * 3 + 1] = (1.0 - p.r * 0.3) * 1.5;
        tColor[i * 3 + 2] = (0.62 + p.r * 0.38) * 1.5;
      }
      trailGeo.attributes.position.needsUpdate = true;
      trailGeo.attributes.aScale.needsUpdate = true;
      trailGeo.attributes.aAlpha.needsUpdate = true;
      trailGeo.attributes.aColor.needsUpdate = true;

      // Stars stream (faster during the dash)
      const starSpeed = 2 + dashAmt * 26;
      for (let li = 0; li < starLayers.length; li += 1) {
        const layer = starLayers[li];
        const arr = layer.arr;
        const v = (layer.drift + starSpeed * layer.drift * 0.4) * dt;
        for (let i = 0; i < layer.n; i += 1) {
          arr[i * 3 + 2] += v;
          if (arr[i * 3 + 2] > 14) arr[i * 3 + 2] -= 150;
        }
        layer.geo.attributes.position.needsUpdate = true;
      }

      // Nebula drift
      for (let i = 0; i < nebulas.length; i += 1) {
        const nb = nebulas[i];
        nb.mat.rotation += dt * nb.rot;
        nb.spr.position.x = nb.baseX + Math.sin(t * 0.05 + nb.phase) * 1.2;
      }

      // Planet, ring, fleets
      planet.rotation.y = t * 0.006;
      ringGroup.rotation.z = t * 0.02;
      planetUniforms.uTime.value = t;
      planetUniforms.uCorrupt.value = corruptTrack(t);
      planetUniforms.uPurge.value = purgeTrack(t);
      for (let i = 0; i < fleets.length; i += 1) {
        fleets[i].g.position.x = fleets[i].baseX - (t * 0.12) % 4;
      }

      // Asteroids
      for (let i = 0; i < ROCK_N; i += 1) {
        const r = rockData[i];
        r.z += (1.1 + dashAmt * 9) * r.drift * dt;
        if (r.z > 13) { r.z -= 58; }
        r.ang += r.spin * dt;
        dummy.position.set(r.x * S, r.y, r.z);
        dummy.quaternion.setFromAxisAngle(r.ax, r.ang);
        dummy.scale.set(r.s, r.s * 0.8, r.s * 1.1);
        dummy.updateMatrix();
        rocks.setMatrixAt(i, dummy.matrix);
      }
      rocks.instanceMatrix.needsUpdate = true;

      // Hero rocks on their timed crossings
      for (let i = 0; i < heroRocks.length; i += 1) {
        const { m, def } = heroRocks[i];
        if (t < def.t0 || t > def.t1) { m.visible = false; continue; }
        m.visible = true;
        const local = EASE.easeInQuart(clamp01((t - def.t0) / (def.t1 - def.t0)));
        m.position.set(
          lerp(def.from[0], def.to[0], local),
          lerp(def.from[1], def.to[1], local),
          lerp(def.from[2], def.to[2], local),
        );
        m.rotation.x = t * def.spin;
        m.rotation.y = t * def.spin * 0.7;
      }

      // Dust streaks
      const dustSpeed = 5 + dashAmt * 30;
      for (let i = 0; i < DUST_N; i += 1) {
        const d = dustData[i];
        d.z += dustSpeed * d.spd * dt;
        if (d.z > 15) {
          d.z -= 55;
          d.x = (rand() - 0.5) * 64;
          d.y = (rand() - 0.5) * 36;
        }
        const tail = d.len * (0.4 + dashAmt * 1.6);
        dustPos[i * 6] = d.x * S;
        dustPos[i * 6 + 1] = d.y;
        dustPos[i * 6 + 2] = d.z;
        dustPos[i * 6 + 3] = d.x * S;
        dustPos[i * 6 + 4] = d.y;
        dustPos[i * 6 + 5] = d.z - tail;
      }
      dustGeo.attributes.position.needsUpdate = true;
      dustMat.opacity = 0.10 + dashAmt * 0.30;

      // Corruption bits + impact burst uniforms
      bitsUniforms.uTime.value = t;
      bitsUniforms.uPeel.value = peelTrack(t);
      bitsUniforms.uPurge.value = purgeTrack(t);
      bitsUniforms.uBurstAge.value = t >= TL.IMPACT_AT ? t - TL.IMPACT_AT : -1;
      burstUniforms.uAge.value = t >= TL.IMPACT_AT ? t - TL.IMPACT_AT : -1;

      // Camera: spring-lagged follow of the keyframed target, plus
      // handheld micro-shake that grows with speed and impact trauma.
      camTargetPos.set(camX(t) * S, camY(t), camZ(t));
      const camK = 1 - Math.exp(-dt * (phase === 'dash' ? 2.4 : 5.0));
      camPos.lerp(camTargetPos, camK);
      trauma = Math.max(0, trauma - dt * 1.4);
      const shakeAmp = 0.02 + dashAmt * 0.045 + trauma * trauma * 0.55;
      camera.position.set(
        camPos.x + (Math.sin(t * 13.7) + Math.sin(t * 7.3 + 1.7) * 0.6) * shakeAmp * 0.4,
        camPos.y + (Math.sin(t * 11.1 + 0.6) + Math.sin(t * 6.1) * 0.6) * shakeAmp * 0.4,
        camPos.z,
      );
      lookTarget.set(lookX(t) * S, lookY(t), -6);
      camera.lookAt(lookTarget);
      // v2.1: the camera also rolls a touch into the ship's bank.
      camera.rotation.z += Math.sin(t * 9.3) * shakeAmp * 0.03 + trauma * trauma * Math.sin(t * 61.0) * 0.05 + roll * 0.08;
      const fov = fovTrack(t);
      if (Math.abs(fov - camera.fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }

      // Post envelopes
      const flash = flashAt(t);
      const glitch = glitchAt(t);
      // v2.2: bloom dips during the impact tail (bloomScaleAt) so
      // the purge/burst glow dies with the flash instead of holding
      // the frame blown out until ~9.1s as pixel QA measured.
      bloom.strength = (0.55 + flash * 0.65) * bloomScaleAt(t);
      grade.uniforms.uTime.value = t;
      grade.uniforms.uGlitch.value = glitch;
      grade.uniforms.uFlash.value = flash * 0.8;
      grade.uniforms.uGrain.value = 0.024 + flash * 0.03 + glitch * 0.015;
      grade.uniforms.uDim.value = (t >= 7.38 && t <= 7.60)
        ? 1 - 0.16 * Math.sin(Math.PI * clamp01((t - 7.38) / 0.17))
        : 1;

      // DOM beats (v2.1): title / rule line / tagline are driven
      // INLINE from the timeline every frame via applyTitleState —
      // no CSS classes, keyframes or transitions are involved in
      // their visibility, so nothing in the stylesheet can leave
      // them stuck at opacity 0 (the v2 defect).
      applyTitleState(titleEls, t);
      if (!slamDone && t >= TL.IMPACT_AT) {
        slamDone = true;
        trauma = 0.65;
      }
      if (!fadeDone && t >= TL.FADE_AT) {
        fadeDone = true;
        overlay.classList.add('opening-done');
      }
      if (t >= TL.FADE_AT) {
        overlay.style.opacity = String(1 - clamp01((t - TL.FADE_AT) / 0.6));
      }
    }

    function frame(now) {
      if (finished) return;
      raf = requestAnimationFrame(frame);
      const t = (now - startPerf) / 1000;
      if (t >= TL.TOTAL) { cleanupNow(); return; }
      const dt = Math.min(0.05, Math.max(0.0001, (now - lastNow) / 1000));
      lastNow = now;
      step(t, dt);
      composer.render();
    }

    everSucceeded = true;
    armReplayButton();
    raf = requestAnimationFrame(frame);
  } catch (err) {
    fail();
  }
}

function armReplayButton() {
  const btn = document.getElementById('replayOpening');
  if (!btn || btn.dataset.armed) return;
  btn.dataset.armed = '1';
  btn.hidden = false;
  btn.addEventListener('click', () => { playOpening(true); });
}

window.__neoOpeningPlay = playOpening;

// Boot: if the inline early-skip already dismissed the overlay before
// this module loaded, do not trap the user in a replay — just arm the
// button. Otherwise play. Reduced-motion users never see it.
if (window.__neoOpeningDismissed) {
  window.__neoOpeningReady = true;
  if (!prefersReducedMotion()) armReplayButton();
} else {
  playOpening(false);
}
