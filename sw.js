// Neo Pixel Assault — Service Worker (Round 25, PWA).
//
// Versioning: CACHE_VERSION below and BUILD_VERSION in game.js carry
// the SAME value and are the single bump point for a release — change
// both, in one commit, whenever any cached file changes. See
// docs/pwa.md for the full release procedure. The equality is
// asserted by tests/pwa/check-version-sync.js.
//
// Cache safety: every cache name starts with "neo-pixel-assault-", and
// activation deletes ONLY caches with that prefix, so other projects
// on this *.github.io origin are never touched. The worker's scope is
// the project subpath it is served from — nothing outside it is
// intercepted at all.
//
// Generation consistency (review R01): while this worker is active
// it serves the WHOLE app shell — the main page and every script /
// style it loads — cache-first out of its own versioned static
// cache, keyed by the exact request URL (no ignoreSearch anywhere).
// A deploy therefore never mixes generations on a running client:
// the new files sit on the server (and in the WAITING worker's
// caches) until the player approves the update, and only then does
// the new worker take over and serve its own generation. See
// docs/pwa.md for the residual risks (first load during a deploy,
// sw.js discovery lag through HTTP caches).
//
// Generation fallback (second review, R18/R19): activation keeps
// exactly ONE previous generation's static cache. If a new
// generation's static cache turns out incomplete at activate time,
// the broken cache is discarded and the fetch handler keeps
// serving the shell from that retained previous cache (see
// matchShell), so the game still boots and tabs still running the
// old generation keep resolving their shell assets.
//
// Final review (R25/R26): three hardening steps on top of that.
// (1) Install is idempotent per cache name and failure-safe: a
// complete same-version cache is left untouched, and a rebuild is
// assembled in a staging cache and swapped in only after the
// snapshot verifies — a failed reinstall can never destroy the
// cache the running generation is serving from. (2) Activation
// stamps an "activated" marker into its static cache, and only a
// marker-bearing cache (proof the generation actually activated)
// may be retained as the fallback generation — a WAITING,
// never-approved generation's cache never enters the fallback
// chain. (3) Fallback is generation-UNIT: a main navigation whose
// own generation is incomplete is answered from the previous
// generation, and that client is pinned to the answering
// generation for its later shell requests, so a page never runs
// one generation's HTML over another generation's scripts.
//
// Final fix round (R28–R30, 25.0.4): (R28) the navigation pin is
// keyed by the fetch event's resultingClientId — the id of the
// client the navigation CREATES; event.clientId names the (often
// nonexistent) source client of a navigation and silently left
// navigations unpinned. (R29) the pre-marker legacy exception in
// findRetainedStaticCache is gone: this is the PWA's first
// release, every generation that ever activated carries the
// marker, and a marker-less cache is NEVER a fallback candidate —
// with no valid fallback the handlers fall through to the
// runtime cache / network / a plain offline response instead.
// (R30) the install swap no longer deletes the target cache on
// the strength of the staging cache alone: staging is first
// copied into a separate snapshot cache and the COPY is verified
// complete; only then is the target replaced, from that verified
// snapshot, with one retry — and if the swap still fails, the
// snapshot is retained so the next install restores from it
// without the network. See docs/pwa.md for the exact guarantee
// and the residual risk.

const CACHE_VERSION = '27.0.0';
const STATIC_CACHE = `neo-pixel-assault-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `neo-pixel-assault-runtime-${CACHE_VERSION}`;
const KNOWN_CACHES = [STATIC_CACHE, RUNTIME_CACHE];
const CACHE_PREFIX = 'neo-pixel-assault-';

// R26: entry written into a static cache by its own activate
// handler once the generation is known complete. Its presence is
// the only proof a cache's generation was ever approved and
// activated; findRetainedStaticCache relies on it exclusively
// (R29 removed the pre-marker legacy exception: a marker-less
// cache is never a fallback candidate).
const ACTIVATED_MARKER_URL = './.pwa-generation-activated';

// R25: a rebuild during install is assembled under this name and
// swapped into STATIC_CACHE only after it verifies, so a failed
// reinstall leaves the working cache untouched. Never served
// from, never retained (excluded in findRetainedStaticCache),
// and cleaned up by the next activate.
const INSTALL_STAGING_CACHE = `${STATIC_CACHE}-install`;

// R30: the verified staging snapshot is copied HERE and the copy
// verified complete before STATIC_CACHE is touched at all. The
// swap then copies out of this snapshot (never out of staging),
// and the snapshot is deleted only after the swapped-in cache
// itself verifies. If the swap fails irrecoverably the snapshot
// is left in place, and the next install restores from it
// without the network. Never served from, never retained
// (excluded in findRetainedStaticCache), cleaned up by the next
// activate like the staging cache.
const INSTALL_SNAPSHOT_CACHE = `${STATIC_CACHE}-next`;

// P2: cross-origin (CDN) runtime fetches get an abort timeout so a
// hung connection can neither stall the opening film nor the SW
// install warm-up; the cache fallback (or the page's own failsafe)
// takes over instead.
//
// R24 — the timeout's exact scope: it covers EVERY fetch this
// worker issues to the CDN, which is all of them by construction —
// the install warm-up (warm()) and runtime cache misses
// (cdnCacheFirst) both go through fetchWithTimeout, and no other
// code path in this worker fetches cross-origin. What it cannot
// cover is a page that is not yet SW-controlled (a first visit):
// its module imports are plain browser loads that no worker can
// intercept. Once a page is controlled, every CDN request it makes
// is a worker fetch and is covered. See docs/pwa.md.
const CDN_FETCH_TIMEOUT_MS = 8000;

// P3: the runtime cache is bounded. Cache Storage keys come back in
// insertion order, so trimming drops the oldest entries first. The
// cap is generous next to the working set (11 CDN modules, ~7 BGM
// tracks, demo assets) — it exists to stop unbounded growth from
// arbitrary same-origin URLs, not to evict the game itself.
const RUNTIME_MAX_ENTRIES = 80;

// REQUIRED app shell (review R05): fetched and stored as one atomic
// batch at install time (cache.addAll). If ANY of these fails — a
// 404, a cut connection — the install itself fails, the new worker
// is discarded, and the previous generation keeps serving untouched.
// The URLs are the exact ones the page requests, including the ?v=
// cache-busting variants index.html actually uses, because shell
// matching is exact (no ignoreSearch). Relative on purpose: the
// site lives under a project subpath (/neopixelassault.github.io/)
// and the worker resolves these against its own scope.
const REQUIRED_PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './portraits.js',
  './sprites2.js',
  './noise-v4.js?v=1',
  './game-defs.js',
  './sprite-pipeline.js',
  './enemy-defs.js',
  './enemy-patterns.js',
  './game-pwa.js',
  './cutscenes.js',
  './game-audio.js',
  './boss-core.js',
  './boss-noise.js',
  './boss-meteoros.js',
  './boss-support.js',
  './background.js',
  './story2.js',
  './game.js?v=noise-v4-1',
  './developer-portal.js?v=noise-v4-1',
  './opening.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

// OPTIONAL warm-up: best-effort, per-file tolerant. The exact module
// graph opening.js pulls from the Three.js CDN (its own imports
// plus their transitive imports, three@0.160.0) — warmed at install
// time because on a first visit the page is not yet controlled
// while these load, so without this the opening film could not play
// offline until a second visit. jsdelivr serves CORS headers, so
// cross-origin caching works. Same reasoning for the title BGM
// (under 1 MB): the first thing a player hears, also loaded before
// the worker takes control on a first visit. The remaining
// stage/boss tracks are cached lazily by the media-range path the
// first time they play during an online session — warming all of
// them would mean a ~10 MB silent download on first visit. A CDN
// outage must not block a game update, which is why these are NOT
// in the required set (the opening has its own failsafe and the BGM
// has a synth fallback).
const MEDIA_WARMUP_URLS = ['./bgm-title.mp3'];

const CDN_WARMUP_URLS = [
  'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/ShaderPass.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/OutputPass.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/Pass.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/MaskPass.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/shaders/CopyShader.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/shaders/LuminosityHighPassShader.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/shaders/OutputShader.js',
];

const CDN_ORIGIN = 'https://cdn.jsdelivr.net';

// cache.put failures (quota, a body already consumed elsewhere…)
// must never break the response the page is waiting for (P2):
// writes that matter for correctness are awaited, and every write
// goes through this guard.
async function safePut(cache, key, response) {
  try {
    await cache.put(key, response);
  } catch (err) {
    console.warn('[sw] cache.put failed:', err && err.message);
  }
}

async function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function trimRuntimeCache() {
  try {
    const cache = await caches.open(RUNTIME_CACHE);
    const keys = await cache.keys();
    for (let i = 0; i < keys.length - RUNTIME_MAX_ENTRIES; i += 1) {
      await cache.delete(keys[i]);
    }
  } catch (err) {
    console.warn('[sw] runtime trim failed:', err && err.message);
  }
}

// R23: the runtime cap is also enforced during normal use, not
// only at install/activate: after a runtime put, a trim is
// scheduled (throttled to one in flight) and runs asynchronously —
// trimRuntimeCache itself no-ops while the cache is under the cap,
// so the common case costs one keys() listing.
let runtimeTrimScheduled = false;
function scheduleRuntimeTrim() {
  if (runtimeTrimScheduled) return;
  runtimeTrimScheduled = true;
  trimRuntimeCache()
    .catch(() => {})
    .finally(() => { runtimeTrimScheduled = false; });
}

// --- Generation fallback (R18 / R19 / R26) -------------------------
// True when `cache` holds the complete required shell AND its
// game.js carries this worker's version (the R22 generation
// check). Used at install time (idempotent reinstalls, staged
// snapshot verification) — activation runs the same completeness
// half inline because it must report WHICH entries are missing.
async function staticSnapshotOk(cache) {
  for (const url of REQUIRED_PRECACHE_URLS) {
    if (!(await cache.match(url))) return false;
  }
  const shellScript = await cache.match('./game.js?v=noise-v4-1');
  const shellText = shellScript ? await shellScript.text() : '';
  const buildMatch = /const BUILD_VERSION = '([0-9]+\.[0-9]+\.[0-9]+)';/.exec(shellText);
  return !!buildMatch && buildMatch[1] === CACHE_VERSION;
}

// The static cache of the previous ACTIVATED generation, or null.
// Activation retains exactly this one cache; every other old cache
// is deleted. R26: a cache qualifies ONLY by carrying the
// activation marker its own activate handler wrote — a cache left
// behind by a WAITING (never approved) worker has no marker and is
// never retained or served from. R29: the pre-marker legacy
// exception that earlier rounds kept is removed — this is the
// PWA's first release, so every generation that ever activated
// carries the marker, and a marker-less cache is excluded
// unconditionally. When this returns null there is simply no
// fallback generation: the fetch handlers fall through to the
// runtime cache, then the network, then a plain offline response
// — an unapproved generation is never served instead.
async function findRetainedStaticCache() {
  const names = await caches.keys();
  const others = names
    .filter((name) => name.startsWith(`${CACHE_PREFIX}static-`)
      && name !== STATIC_CACHE
      && !name.endsWith('-install')
      && !name.endsWith('-next'))
    .reverse();
  for (const name of others) {
    const cache = await caches.open(name);
    if (await cache.match(ACTIVATED_MARKER_URL)) return name;
  }
  return null;
}

// R26: per-client generation pin. When a client's main navigation
// is answered by a fallback generation (its own generation's
// cache was incomplete), the client is pinned to the answering
// generation: its later shell requests resolve there FIRST, so
// the page runs one whole generation — never one generation's
// HTML over another's scripts. Pins live in worker memory only;
// a worker restart simply returns every client to the default
// order below, which is still generation-safe for complete
// caches (the common case by far).
const shellPins = new Map();
function pinShellClient(clientId, cacheName) {
  if (!clientId) return;
  if (shellPins.size > 100) shellPins.delete(shellPins.keys().next().value);
  shellPins.set(clientId, cacheName);
}

// Shell lookup across generations, exact URL. Order: the client's
// pinned generation (if any), this generation's static cache,
// then the retained previous ACTIVATED generation — never a
// waiting generation's cache (R26). Returns the response and the
// name of the cache that answered, or null. R18: if the active
// generation's own cache is incomplete (entries evicted, or the
// broken cache discarded at activate), the previous generation
// serves instead of stranding the player. R19: a tab still
// running the old generation keeps resolving shell assets after
// the switch for the same reason.
async function matchShell(request, clientId) {
  const order = [];
  const pin = clientId ? shellPins.get(clientId) : null;
  if (pin) order.push(pin);
  order.push(STATIC_CACHE);
  const retained = await findRetainedStaticCache();
  if (retained) order.push(retained);
  for (const name of [...new Set(order)]) {
    const cache = await caches.open(name);
    const hit = await cache.match(request);
    if (hit) return { response: hit, cacheName: name };
  }
  return null;
}

self.addEventListener('install', (event) => {
  // No skipWaiting here: a new worker WAITS until the page's update
  // notice is accepted by the player (see the message handler
  // below), so a run in progress is never interrupted by an update.
  event.waitUntil(
    (async () => {
      // Required shell, R25 edition + R30 swap safety. Two cases:
      //
      // (a) Same-version reinstall: a worker whose bytes changed
      // but whose CACHE_VERSION did not (a logic-only sw.js fix)
      // installs into the SAME cache name the running generation
      // is serving from. If that cache already holds this exact
      // generation — complete, versions matching — it is left
      // completely untouched: rebuilding it could only risk the
      // working cache for zero gain.
      //
      // (b) Rebuild: the batch is fetched with cache 'reload' (no
      // HTTP-cache skew inside the generation) into a STAGING
      // cache, verified there — completeness plus the R22 check
      // that the precached game.js carries THIS worker's version
      // as its BUILD_VERSION (a mismatch means a deploy landed
      // mid-install and the batch mixes generations). R30: the
      // verified staging content is then copied into a separate
      // SNAPSHOT cache and the COPY is verified; only with a
      // complete verified snapshot in hand is the target cache
      // replaced, by copying out of the snapshot. The swap copy
      // is retried once from the snapshot, and if it still fails
      // the install fails BUT the snapshot is retained, so the
      // next install restores from it without the network (the
      // snapshot probe at the top of the rebuild path). Any
      // earlier failure rejects the install, the build caches
      // are removed, and the cache the running generation serves
      // from is never touched: a failed reinstall cannot destroy
      // a working cache.
      const existing = await caches.open(STATIC_CACHE);
      const existingCount = (await existing.keys()).length;
      if (await staticSnapshotOk(existing)) {
        console.log('[sw] static cache already holds this generation; shell rebuild skipped');
        // Drop build leftovers from an interrupted earlier
        // attempt; the live cache makes them redundant.
        await caches.delete(INSTALL_STAGING_CACHE);
        await caches.delete(INSTALL_SNAPSHOT_CACHE);
      } else {
        // Obtain a verified snapshot to swap in. A snapshot left
        // behind by an earlier swap failure (R30 recovery) is
        // reused as-is — restoring needs no network at all.
        let snapshot = await caches.open(INSTALL_SNAPSHOT_CACHE);
        if (await staticSnapshotOk(snapshot)) {
          console.log('[sw] restoring the shell from the retained install snapshot');
        } else {
          await caches.delete(INSTALL_SNAPSHOT_CACHE);
          await caches.delete(INSTALL_STAGING_CACHE);
          const staging = await caches.open(INSTALL_STAGING_CACHE);
          try {
            await staging.addAll(
              REQUIRED_PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' }))
            );
            if (!(await staticSnapshotOk(staging))) {
              throw new Error(
                `precache generation mismatch: cached game.js BUILD_VERSION does not equal CACHE_VERSION=${CACHE_VERSION}`
              );
            }
          } catch (err) {
            await caches.delete(INSTALL_STAGING_CACHE);
            // If the target cache was empty when this install
            // arrived (in practice: created empty by the probe
            // above, for a generation that never activated), remove
            // it again so a discarded update leaves nothing behind.
            // A cache that HELD entries is never deleted here — the
            // staging design means the failed rebuild wrote nothing
            // into it, and it stays exactly as it was.
            if (existingCount === 0) await caches.delete(STATIC_CACHE);
            throw err;
          }
          // Copy staging -> snapshot and verify the copy BEFORE
          // the target cache is touched (R30).
          snapshot = await caches.open(INSTALL_SNAPSHOT_CACHE);
          try {
            for (const url of REQUIRED_PRECACHE_URLS) {
              const staged = await staging.match(url);
              if (!staged) throw new Error(`staging lost ${url} before the snapshot copy`);
              await snapshot.put(url, staged);
            }
            if (!(await staticSnapshotOk(snapshot))) {
              throw new Error('install snapshot copy did not verify complete');
            }
          } catch (err) {
            await caches.delete(INSTALL_STAGING_CACHE);
            await caches.delete(INSTALL_SNAPSHOT_CACHE);
            if (existingCount === 0) await caches.delete(STATIC_CACHE);
            throw err;
          }
          await caches.delete(INSTALL_STAGING_CACHE);
        }
        // Swap: only now is the target cache replaced, out of the
        // verified snapshot. One retry; on irrecoverable failure
        // the snapshot stays in place for the next install (see
        // the probe above) and the error rejects this install —
        // the fetch handler's generation fallback keeps players
        // on the previous activated generation meanwhile.
        let swapped = false;
        let swapError = null;
        for (let attempt = 0; attempt < 2 && !swapped; attempt += 1) {
          try {
            await caches.delete(STATIC_CACHE);
            const target = await caches.open(STATIC_CACHE);
            for (const url of REQUIRED_PRECACHE_URLS) {
              const snap = await snapshot.match(url);
              if (!snap) throw new Error(`install snapshot lost ${url} during the swap`);
              await target.put(url, snap);
            }
            if (!(await staticSnapshotOk(target))) {
              throw new Error('swapped-in static cache did not verify complete');
            }
            swapped = true;
          } catch (err) {
            swapError = err;
            console.warn('[sw] static cache swap attempt failed:', err && err.message);
          }
        }
        if (!swapped) throw swapError || new Error('static cache swap failed');
        await caches.delete(INSTALL_SNAPSHOT_CACHE);
      }
      // Optional warm-up: one failure must not kill the install.
      const runtimeCache = await caches.open(RUNTIME_CACHE);
      const warm = async (url, timeoutMs) => {
        try {
          const response = timeoutMs
            ? await fetchWithTimeout(url, timeoutMs)
            : await fetch(url);
          if (response && (response.ok || response.type === 'opaque')) {
            await safePut(runtimeCache, url, response);
          }
        } catch (err) {
          console.warn('[sw] warm-up skipped:', url, err && err.message);
        }
      };
      await Promise.all([
        ...CDN_WARMUP_URLS.map((url) => warm(url, CDN_FETCH_TIMEOUT_MS)),
        ...MEDIA_WARMUP_URLS.map((url) => warm(url, 0)),
      ]);
      await trimRuntimeCache();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // R05 + R18: only a COMPLETE new generation may replace the
      // old one, and exactly ONE previous generation's static
      // cache is retained either way (see findRetainedStaticCache)
      // as the fallback the fetch handler serves from.
      const staticCache = await caches.open(STATIC_CACHE);
      const missing = [];
      for (const url of REQUIRED_PRECACHE_URLS) {
        if (!(await staticCache.match(url))) missing.push(url);
      }
      const retained = await findRetainedStaticCache();
      const names = await caches.keys();
      if (missing.length === 0) {
        // Complete: stamp this generation as ACTIVATED (R26) —
        // the marker is what entitles this cache to be retained
        // as the next generation's fallback — then delete every
        // cache of ours except the current pair and the one
        // retained previous static cache.
        await safePut(staticCache, ACTIVATED_MARKER_URL, new Response(CACHE_VERSION, {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }));
        await Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && !KNOWN_CACHES.includes(name) && name !== retained)
            .map((name) => caches.delete(name))
        );
      } else {
        // The new static cache lost a required entry between
        // install and activate (storage eviction…). R18: discard
        // the broken cache outright and keep the previous
        // generation — matchShell falls back to the retained
        // cache, so the game still boots instead of stranding the
        // player with a half-empty shell.
        console.warn('[sw] static cache incomplete, discarding it; previous generation retained. Missing:', missing.join(', '));
        await caches.delete(STATIC_CACHE);
        await Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== retained && name !== RUNTIME_CACHE)
            .map((name) => caches.delete(name))
        );
      }
      await trimRuntimeCache();
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// --- Navigation handling -------------------------------------------
// Review R04: navigations are cached PER URL, and the main shell is
// a fallback for the main page ONLY. Demo pages living under the
// same scope (developer-portal iframes: opening-demo/, fx-opening-
// lab/) get their own cached copies and can neither overwrite the
// game's cached index.html nor be served the game's shell offline.

function isMainPage(url) {
  const scopePath = new URL(self.registration.scope).pathname;
  return url.pathname === scopePath || url.pathname === `${scopePath}index.html`;
}

async function serveMainNavigation(request, clientId) {
  // Cache-first (R01): the active worker's generation of the shell
  // is served as-is until the player approves an update.
  //
  // Generation-UNIT fallback (R26): completeness of the own
  // static cache is judged HERE, once per navigation — not per
  // asset. If the own generation is complete it answers (the
  // normal case); if even one required entry is missing (storage
  // eviction after activate), the navigation is answered by the
  // retained previous generation AS A UNIT and the client is
  // pinned to it, so the scripts the page then requests resolve
  // from that same generation instead of mixing per URL.
  const ownCache = await caches.open(STATIC_CACHE);
  let ownComplete = true;
  for (const url of REQUIRED_PRECACHE_URLS) {
    if (!(await ownCache.match(url))) { ownComplete = false; break; }
  }
  const retained = await findRetainedStaticCache();
  const order = ownComplete ? [STATIC_CACHE, retained] : [retained, STATIC_CACHE];
  for (const name of order) {
    if (!name) continue;
    const cache = await caches.open(name);
    const hit = (await cache.match(request)) ||
      (await cache.match('./index.html')) ||
      (await cache.match('./'));
    if (hit) {
      pinShellClient(clientId, name);
      return hit;
    }
  }
  const runtimeCache = await caches.open(RUNTIME_CACHE);
  const runtimeHit = await runtimeCache.match(request);
  if (runtimeHit) return runtimeHit;
  // The shell is missing entirely (cache evicted): fall back to the
  // network. The response is kept in the RUNTIME cache under its
  // own URL — never written into the static cache, so a newer (or
  // older) network copy can never pollute this generation.
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await safePut(runtimeCache, request, response.clone());
      scheduleRuntimeTrim();
    }
    return response;
  } catch (err) {
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  }
}

async function serveOtherNavigation(request) {
  // Demo / lab pages: network-first for freshness, cached under
  // their own URL, and offline they get their own last copy — or a
  // plain offline response, never the game's shell.
  const runtimeCache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await safePut(runtimeCache, request.url, response.clone());
      scheduleRuntimeTrim();
    }
    return response;
  } catch (err) {
    const hit = await runtimeCache.match(request);
    if (hit) return hit;
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  }
}

// --- Runtime cache-first (CDN + same-origin assets) -----------------

async function cdnCacheFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetchWithTimeout(request, CDN_FETCH_TIMEOUT_MS);
  if (response && (response.ok || response.type === 'opaque')) {
    await safePut(cache, request, response.clone());
    scheduleRuntimeTrim();
  }
  return response;
}

async function sameOriginCacheFirst(request, clientId) {
  // Shell assets resolve across generations (R19/R26): the
  // client's pinned generation first (R26 — a page that booted
  // from the fallback generation keeps resolving there), then
  // this generation's static cache, then the retained previous
  // ACTIVATED one — a tab still running the old generation keeps
  // working after the switch — then the runtime cache, then the
  // network. A waiting generation's cache is never consulted.
  const staticHit = await matchShell(request, clientId);
  if (staticHit) return staticHit.response;
  const runtimeCache = await caches.open(RUNTIME_CACHE);
  const runtimeHit = await runtimeCache.match(request);
  if (runtimeHit) return runtimeHit;
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    await safePut(runtimeCache, request, response.clone());
    scheduleRuntimeTrim();
  }
  return response;
}

// --- Media ranges ----------------------------------------------------
// Media (the BGM <audio> elements) is requested with Range headers,
// and the Cache API cannot store partial (206) responses. So media
// ranges are served out of the whole-file cache entry instead: on a
// miss the full file is fetched once (without the Range header),
// cached, and the requested slice is answered as a proper 206.
//
// Range handling (P2): single ranges only. A suffix range
// (bytes=-N) serves the last N bytes; an end beyond EOF is clamped;
// a start at/past EOF or an inverted range gets a 416 with a
// Content-Range of bytes */<size>; anything unparseable (including
// multi-range requests, which <audio> never sends) is answered with
// the full body and a 200, which media elements accept.
function parseByteRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === '' && match[2] === '')) return null;
  let start;
  let end;
  if (match[1] === '') {
    const suffix = Number(match[2]);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  if (size === 0 || start >= size || start > end) return 'unsatisfiable';
  return { start, end };
}

async function serveMediaRange(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  let full = await cache.match(request.url);
  if (!full) {
    try {
      full = await fetch(request.url);
    } catch (err) {
      return new Response(null, { status: 504, statusText: 'Gateway Timeout' });
    }
    if (!full) return new Response(null, { status: 502, statusText: 'Bad Gateway' });
    if (!full.ok) return full;
    await safePut(cache, request.url, full.clone());
    scheduleRuntimeTrim();
  }
  const blob = await full.blob();
  const type = blob.type || 'audio/mpeg';
  const range = parseByteRange(request.headers.get('range'), blob.size);
  if (range === 'unsatisfiable') {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${blob.size}`, 'Accept-Ranges': 'bytes' },
    });
  }
  if (!range) {
    return new Response(blob, {
      headers: { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': String(blob.size) },
    });
  }
  const slice = blob.slice(range.start, range.end + 1);
  return new Response(slice, {
    status: 206,
    headers: {
      'Content-Type': type,
      'Content-Range': `bytes ${range.start}-${range.end}/${blob.size}`,
      'Content-Length': String(slice.size),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (request.headers.has('range')) {
    // Same-origin media ranges: serve from the whole-file cache.
    // Ranges for anything else are left to the network untouched.
    if (url.origin === self.location.origin) {
      event.respondWith(serveMediaRange(request));
    }
    return;
  }

  // Page navigations, split by destination (R04): the main page is
  // served its own generation's shell (R01); every other page under
  // this scope is cached strictly under its own URL.
  //
  // R28: the generation pin (R26) is keyed by resultingClientId —
  // the id of the client this navigation CREATES. event.clientId
  // names the client that initiated the fetch, which for a
  // navigation is the previous page (or nobody), so pinning by it
  // silently never attached to the new page and its later asset
  // requests resolved unpinned. Subresource fetches below keep
  // event.clientId: there the initiating client IS the page whose
  // requests must follow the pin, and its id equals the
  // resultingClientId its navigation was keyed by.
  if (request.mode === 'navigate') {
    event.respondWith(isMainPage(url) ? serveMainNavigation(request, event.resultingClientId) : serveOtherNavigation(request));
    return;
  }

  // The Three.js CDN that opening.js imports (importmap in
  // index.html): cache-first so the opening film works offline. The
  // addons pull in further modules from the same origin; the fetch
  // handler covers every one of them as it is requested.
  if (url.origin === CDN_ORIGIN) {
    event.respondWith(cdnCacheFirst(request));
    return;
  }

  // Same-origin assets (scripts, styles, icons, the BGM mp3s, demo
  // assets): cache-first, exact URL. The static (shell) cache is
  // consulted before the runtime cache, so while an update waits
  // for approval the running page keeps receiving exactly the
  // generation it booted with.
  if (url.origin === self.location.origin) {
    event.respondWith(sameOriginCacheFirst(request, event.clientId));
    return;
  }

  // Anything else cross-origin: leave it to the network untouched.
});
