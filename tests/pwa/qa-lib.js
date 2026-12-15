// Shared helpers for the Round 25 PWA browser QA scripts
// (pwa-qa1..4). Environment-specific locations come from the
// environment, never from hardcoded absolute paths in the repo:
//
//   PUPPETEER_PATH — module specifier for puppeteer
//                    (default: 'puppeteer', resolved via NODE_PATH)
//   QA_CDN_MIRROR  — directory holding the three@0.160.0 npm
//                    package layout (build/, examples/jsm/, …).
//                    This is the package directory itself: any
//                    safe directory name works (R07), it need not
//                    end in `package`.
//                    This sandbox's headless Chromium cannot tunnel
//                    to cdn.jsdelivr.net, so CDN requests are
//                    answered from this byte-identical mirror, at
//                    page level AND at service-worker level.
//                    (default: <os tmp>/cdn-mirror/package)
//   QA_BGM_DIR     — directory holding the bgm-*.mp3 files. They
//                    are tracked in the repo tree (bgm-*.mp3); the
//                    staging tool (tools/stage-qa-env.mjs) copies
//                    them from the Git checkout (primary source,
//                    hash-verified) into this directory, and
//                    stageSite copies them into the staged site
//                    when the directory exists.
//                    (default: <os tmp>/bgm-assets)
'use strict';
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const CDN_PREFIX = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';
const CDN_MIRROR = process.env.QA_CDN_MIRROR || path.join(os.tmpdir(), 'cdn-mirror', 'package');
const BGM_DIR = process.env.QA_BGM_DIR || path.join(os.tmpdir(), 'bgm-assets');

function loadPuppeteer() {
  return require(process.env.PUPPETEER_PATH || 'puppeteer');
}

function makeChecker() {
  let pass = 0;
  let fail = 0;
  return {
    check(name, cond, extra = '') {
      if (cond) { pass += 1; console.log('  ok -', name, extra); }
      else { fail += 1; console.log('  FAIL -', name, extra); }
    },
    summary() {
      console.log(`\n${pass} passed, ${fail} failed`);
      return fail;
    },
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Static file server ---------------------------------------------
// Deliberately minimal: correct content types, Cache-Control:
// no-store (so service-worker update checks in the tests always see
// the bytes currently on disk), and no Range support — the same
// behaviour as python3 -m http.server, which the earlier rounds
// used. `block` is an optional predicate on the URL path; blocked
// paths answer 404 (used to simulate a broken deploy).
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
};

function startStaticServer(rootDir, options = {}) {
  const block = options.block || null;
  const server = http.createServer((req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (block && block(urlPath)) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('blocked by test');
        return;
      }
      let filePath = path.join(rootDir, urlPath);
      if (!filePath.startsWith(rootDir)) { res.writeHead(403); res.end(); return; }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
      const body = fs.readFileSync(filePath);
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
      });
      res.end(body);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(String(err && err.message));
    }
  });
  return new Promise((resolve) => {
    server.listen(options.port || 0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, base: `http://localhost:${port}`, port });
    });
  });
}

// --- Site staging ------------------------------------------------------
// Copies the servable site out of the repo tree into a fresh temp
// directory, so update tests can rewrite sw.js / game.js or break
// files without ever touching the working tree. `extraFiles` maps
// site-relative paths to string contents written after the copy
// (fixtures, e.g. demo pages).
const SITE_FILES = [
  'index.html', 'styles.css', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'story2.js', 'game.js', 'sw.js', 'manifest.webmanifest',
  'portraits.js', 'sprites2.js', 'noise-v4.js', 'developer-portal.js',
  'opening.js', 'Untitled.mp3',
];
const SITE_DIRS = ['icons', 'opening-demo'];

function stageSite(extraFiles = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-site-'));
  for (const file of SITE_FILES) {
    const src = path.join(REPO_ROOT, file);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dir, file));
  }
  for (const sub of SITE_DIRS) {
    const src = path.join(REPO_ROOT, sub);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(dir, sub), { recursive: true });
  }
  if (fs.existsSync(BGM_DIR)) {
    for (const file of fs.readdirSync(BGM_DIR)) {
      if (file.endsWith('.mp3')) fs.copyFileSync(path.join(BGM_DIR, file), path.join(dir, file));
    }
  }
  for (const [rel, content] of Object.entries(extraFiles)) {
    const target = path.join(dir, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  return dir;
}

// --- CDN mirror interception -------------------------------------------
function mirrorFile(url) {
  if (!url.startsWith(CDN_PREFIX)) return null;
  const file = path.join(CDN_MIRROR, url.slice(CDN_PREFIX.length));
  return fs.existsSync(file) ? file : null;
}

async function interceptPageCdn(page) {
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const file = mirrorFile(req.url());
    if (file) {
      req.respond({
        status: 200,
        contentType: 'text/javascript; charset=utf-8',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: fs.readFileSync(file),
      });
      return;
    }
    req.continue();
  });
}

// The service worker's own fetches (precache warm-up) do not pass
// through the page's interception, so hook the SW target directly.
function interceptSwCdn(browser) {
  browser.on('targetcreated', async (target) => {
    if (target.type() !== 'service_worker') return;
    try {
      const session = await target.createCDPSession();
      await session.send('Fetch.enable', { patterns: [{ urlPattern: '*cdn.jsdelivr.net*', requestStage: 'Request' }] });
      session.on('Fetch.requestPaused', async (evt) => {
        const file = mirrorFile(evt.request.url);
        try {
          if (file) {
            await session.send('Fetch.fulfillRequest', {
              requestId: evt.requestId,
              responseCode: 200,
              responseHeaders: [
                { name: 'Content-Type', value: 'text/javascript; charset=utf-8' },
                { name: 'Access-Control-Allow-Origin', value: '*' },
              ],
              body: fs.readFileSync(file).toString('base64'),
            });
          } else {
            await session.send('Fetch.continueRequest', { requestId: evt.requestId });
          }
        } catch { /* session closed */ }
      });
    } catch { /* target gone */ }
  });
}

// --- Version helpers -----------------------------------------------------
function readSwVersion(swText) {
  const match = /const CACHE_VERSION = '([0-9]+\.[0-9]+\.[0-9]+)';/.exec(swText);
  return match ? match[1] : null;
}
function readBuildVersion(gameText) {
  const match = /const BUILD_VERSION = '([0-9]+\.[0-9]+\.[0-9]+)';/.exec(gameText);
  return match ? match[1] : null;
}
function bumpPatch(version) {
  const parts = version.split('.').map(Number);
  parts[2] += 1;
  return parts.join('.');
}
function setSwVersion(swText, version) {
  return swText.replace(/const CACHE_VERSION = '[0-9]+\.[0-9]+\.[0-9]+';/, `const CACHE_VERSION = '${version}';`);
}
function setBuildVersion(gameText, version) {
  return gameText.replace(/const BUILD_VERSION = '[0-9]+\.[0-9]+\.[0-9]+';/, `const BUILD_VERSION = '${version}';`);
}

async function launchBrowser(puppeteer) {
  return puppeteer.launch({ args: ['--no-sandbox'] });
}

async function emulatePhone(page) {
  await page.emulate({
    viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
}

// Waits until the page is controlled by a service worker whose
// caches carry the given version string.
async function waitForControl(page, version, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    const state = await page.evaluate(async (v) => {
      const names = await caches.keys();
      return {
        controlled: !!navigator.serviceWorker.controller,
        versioned: names.some((n) => n.includes(v)),
        names,
      };
    }, version).catch(() => null);
    if (state && state.controlled && state.versioned) return state;
    await sleep(500);
  }
  return null;
}

module.exports = {
  REPO_ROOT,
  loadPuppeteer,
  makeChecker,
  sleep,
  startStaticServer,
  stageSite,
  interceptPageCdn,
  interceptSwCdn,
  readSwVersion,
  readBuildVersion,
  bumpPatch,
  setSwVersion,
  setBuildVersion,
  launchBrowser,
  emulatePhone,
  waitForControl,
};
