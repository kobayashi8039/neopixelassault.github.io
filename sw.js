// Neo Pixel Assault — Service Worker (Round 25, PWA).
//
// Versioning: CACHE_VERSION below and BUILD_VERSION in game.js carry
// the SAME value and are the single bump point for a release — change
// both, in one commit, whenever any cached file changes. See
// docs/pwa.md for the full release procedure.
//
// Cache safety: every cache name starts with "neo-pixel-assault-", and
// activation deletes ONLY caches with that prefix, so other projects
// on this *.github.io origin are never touched. The worker's scope is
// the project subpath it is served from — nothing outside it is
// intercepted at all.

const CACHE_VERSION = '25.0.0';
const STATIC_CACHE = `neo-pixel-assault-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `neo-pixel-assault-runtime-${CACHE_VERSION}`;
const KNOWN_CACHES = [STATIC_CACHE, RUNTIME_CACHE];

// App shell. Relative on purpose: the site lives under a project
// subpath (/neopixelassault.github.io/) and the worker resolves these
// against its own scope.
const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './game.js',
  './sprites2.js',
  './portraits.js',
  './opening.js',
  './noise-v4.js',
  './developer-portal.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

// The exact module graph opening.js pulls from the Three.js CDN
// (its own imports plus their transitive imports, three@0.160.0).
// Warmed into the runtime cache at install time — on a first visit
// the page is not yet controlled while these load, so without this
// the opening film could not play offline until a second visit.
// jsdelivr serves CORS headers, so cross-origin cache.add works.
// Same reasoning for the title BGM (under 1 MB): it is the first
// thing a player hears, and on a first visit its <audio> load also
// bypasses the not-yet-controlling worker. The remaining stage/boss
// tracks are cached lazily by the media-range path the first time
// they play during an online session — warming all of them would
// mean a ~10 MB silent download on first visit.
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

self.addEventListener('install', (event) => {
  // No skipWaiting here: a new worker WAITS until the page's update
  // notice is accepted by the player (see the message handler below),
  // so a run in progress is never interrupted by an update.
  event.waitUntil(
    (async () => {
      // Add files one by one: a single failed precache (e.g. a file
      // renamed in the same deploy, or the CDN being unreachable)
      // must not kill the whole install.
      const tolerate = (cache, url) =>
        cache.add(url).catch((err) => {
          console.warn('[sw] precache skipped:', url, err && err.message);
        });
      const staticCache = await caches.open(STATIC_CACHE);
      await Promise.all(PRECACHE_URLS.map((url) => tolerate(staticCache, url)));
      const runtimeCache = await caches.open(RUNTIME_CACHE);
      await Promise.all([...CDN_WARMUP_URLS, ...MEDIA_WARMUP_URLS].map((url) => tolerate(runtimeCache, url)));
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((name) => name.startsWith('neo-pixel-assault-') && !KNOWN_CACHES.includes(name))
          .map((name) => caches.delete(name))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    cache.put(request, response.clone());
  }
  return response;
}

// Media (the BGM <audio> elements) is requested with Range headers,
// and the Cache API cannot store partial (206) responses. So media
// ranges are served out of the whole-file cache entry instead: on a
// miss the full file is fetched once (without the Range header),
// cached, and the requested slice is answered as a proper 206.
async function serveMediaRange(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  let full = await cache.match(request.url, { ignoreSearch: true });
  if (!full) {
    full = await fetch(request.url);
    if (!full || !full.ok) return full;
    await cache.put(request.url, full.clone());
  }
  const blob = await full.blob();
  const type = blob.type || 'audio/mpeg';
  const match = /bytes=(\d+)-(\d*)/.exec(request.headers.get('range') || '');
  if (!match) return new Response(blob, { headers: { 'Content-Type': type } });
  const start = Number(match[1]);
  if (start >= blob.size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  }
  const end = match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  const slice = blob.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    headers: {
      'Content-Type': type,
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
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

  // Page navigations: network-first so a fresh deploy is picked up
  // promptly, with the cached shell as the offline fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(STATIC_CACHE);
          return (await cache.match(request, { ignoreSearch: true })) ||
            (await cache.match('./index.html')) ||
            (await cache.match('./'));
        })
    );
    return;
  }

  // The Three.js CDN that opening.js imports (importmap in
  // index.html): cache-first so the opening film works offline. The
  // addons pull in further modules from the same origin; the fetch
  // handler covers every one of them as it is requested.
  if (url.origin === 'https://cdn.jsdelivr.net') {
    event.respondWith(cacheFirst(request, RUNTIME_CACHE));
    return;
  }

  // Same-origin assets (scripts, styles, icons, the BGM mp3s):
  // cache-first. Versioned cache names mean a stale copy can only
  // live until the next CACHE_VERSION bump activates.
  if (url.origin === self.location.origin) {
    event.respondWith(
      (async () => {
        // Match inside our own caches only — never another project's.
        for (const name of KNOWN_CACHES) {
          const cache = await caches.open(name);
          const hit = await cache.match(request, { ignoreSearch: true });
          if (hit) return hit;
        }
        return cacheFirst(request, RUNTIME_CACHE);
      })()
    );
    return;
  }

  // Anything else cross-origin: leave it to the network untouched.
});
