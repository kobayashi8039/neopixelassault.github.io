// Neo Pixel Assault — first-load transfer measurement (Phase 5).
//
// Measures a true first visit (fresh browser profile, cold cache)
// against a local static server that mimics GitHub Pages' gzip
// behaviour for text assets (the shared qa-lib server serves raw
// bytes, which would overstate production transfer for JS/CSS).
// Three.js CDN requests are fulfilled from the byte-identical local
// mirror (qa-lib) and counted at their RAW size — jsDelivr would
// serve them compressed, so CDN figures here are an upper bound;
// the before/after comparison uses the identical method both times.
//
// Two milestones are reported:
//   A) title-ready: game.js has initialised and the title UI exists
//      (the opening film may still be playing over it). Bytes are
//      the resources fetched up to that moment — the set a player
//      waits on before the game can respond.
//   B) first-visit total: everything fetched until the Service
//      Worker finished installing (precache + warm-ups) and the
//      network went quiet. This is the full silent cost of a first
//      visit, most of it intentionally backgrounded by design.
//
// Usage:
//   NODE_PATH=~/qa-tools/node_modules node tests/perf/first-load.js \
//     [--label before] [--runs 2] [--out tests/perf/results/<name>.json]
'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const zlib = require('zlib');
const qa = require('../pwa/qa-lib.js');

const { sleep } = qa;
const args = process.argv.slice(2);
function argVal(name, dflt) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : dflt;
}
const LABEL = argVal('--label', 'run');
const RUNS = Number(argVal('--runs', '2'));
const OUT = argVal('--out', null);
const ROOT = path.resolve(__dirname, '..', '..');

const GZIP_TYPES = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.md']);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8',
};

// Server-side byte log: the ground truth for same-origin transfer.
// Page-side PerformanceResourceTiming cannot see Service Worker
// fetches (precache / warm-ups), so every response the server sends
// is recorded here with the exact byte count put on the wire.
const requestLog = [];
function logSent(url, bytes, status) {
  requestLog.push({ url, bytes, status, at: Date.now() });
}
function logSummary(slice) {
  const byUrl = new Map();
  let total = 0;
  for (const r of slice) {
    total += r.bytes;
    byUrl.set(r.url, (byUrl.get(r.url) || 0) + r.bytes);
  }
  const rows = [...byUrl.entries()].map(([url, bytes]) => ({ url, bytes })).sort((a, b) => b.bytes - a.bytes);
  return { totalBytes: total, requests: slice.length, rows };
}

function startGzipServer(rootDir) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath);
    if (!file.startsWith(rootDir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      logSent(req.url, 0, 404);
      res.writeHead(404); res.end('not found'); return;
    }
    const ext = path.extname(file);
    const body = fs.readFileSync(file);
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' };
    // Range support (the game's media path issues Range requests).
    const range = req.headers.range;
    if (range && ext === '.mp3') {
      const m = /bytes=(\d+)-(\d*)/.exec(range);
      if (m) {
        const start = Number(m[1]);
        const end = m[2] ? Math.min(Number(m[2]), body.length - 1) : body.length - 1;
        res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
        logSent(req.url, end - start + 1, 206);
        res.end(body.subarray(start, end + 1));
        return;
      }
    }
    if (GZIP_TYPES.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      const gz = zlib.gzipSync(body, { level: 6 });
      res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': gz.length });
      logSent(req.url, gz.length, 200);
      res.end(gz);
    } else {
      res.writeHead(200, { ...headers, 'Content-Length': body.length });
      logSent(req.url, body.length, 200);
      res.end(body);
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function snapshotResources(page) {
  return page.evaluate(() => performance.getEntriesByType('resource').map((e) => ({
    name: e.name,
    transferSize: e.transferSize,
    encodedBodySize: e.encodedBodySize,
    decodedBodySize: e.decodedBodySize,
    startTime: Math.round(e.startTime),
    duration: Math.round(e.duration),
  })));
}

function summarize(entries, origin) {
  let total = 0;
  const rows = [];
  for (const e of entries) {
    const bytes = e.transferSize || e.encodedBodySize || 0;
    total += bytes;
    rows.push({ url: e.name.replace(origin, ''), bytes, decoded: e.decodedBodySize });
  }
  rows.sort((a, b) => b.bytes - a.bytes);
  return { totalBytes: total, count: rows.length, rows };
}

async function oneRun(puppeteer, base, runIdx) {
  const browser = await qa.launchBrowser(puppeteer);
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e && e.message || e)));
    await qa.emulatePhone(page);
    await qa.interceptPageCdn(page);
    await qa.interceptSwCdn(browser);
    const t0 = Date.now();
    const logStart = requestLog.length;
    await page.goto(`${base}/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(
      () => typeof state === 'object' && !!document.getElementById('menuPanel'),
      { timeout: 30000 },
    );
    const titleReadyMs = Date.now() - t0;
    const atTitle = await snapshotResources(page);
    const serverAtTitle = logSummary(requestLog.slice(logStart));
    // Wait for the SW to activate and the network to go quiet:
    // poll the resource count until it is stable for 3 s (max 45 s).
    let lastCount = -1; let stableMs = 0;
    for (let i = 0; i < 45; i += 1) {
      await sleep(1000);
      const now = await page.evaluate(() => performance.getEntriesByType('resource').length).catch(() => lastCount);
      if (now === lastCount) { stableMs += 1000; if (stableMs >= 3000) break; }
      else { stableMs = 0; lastCount = now; }
    }
    const totalMs = Date.now() - t0;
    const atEnd = await snapshotResources(page);
    const serverTotal = logSummary(requestLog.slice(logStart));
    const swState = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return 'unsupported';
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) return 'none';
      return reg.active ? 'active' : (reg.installing ? 'installing' : 'waiting');
    }).catch(() => 'error');
    return {
      run: runIdx,
      titleReadyMs,
      totalMs,
      swState,
      pageErrors: errors,
      titleReadyPage: summarize(atTitle, base),
      serverAtTitle,
      serverTotal,
      firstVisitPage: summarize(atEnd, base),
    };
  } finally {
    await browser.close().catch(() => {});
  }
}

(async () => {
  const puppeteer = qa.loadPuppeteer();
  const { server, base } = await startGzipServer(ROOT);
  const runs = [];
  try {
    for (let i = 0; i < RUNS; i += 1) {
      runs.push(await oneRun(puppeteer, base, i + 1));
      const r = runs[runs.length - 1];
      console.log(`run ${i + 1}: title-ready (page) ${r.titleReadyPage.totalBytes} B in ${r.titleReadyMs} ms; server total ${r.serverTotal.totalBytes} B (SW ${r.swState}, ${r.totalMs} ms)`);
    }
  } finally {
    server.close();
  }
  const result = { label: LABEL, measuredAt: new Date().toISOString(), runs };
  if (OUT) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
    console.log('wrote', OUT);
  }
})().catch((e) => { console.error(e); process.exit(1); });
