// Phase 6 PoC runner — WebGL particles vs Canvas 2D (THROWAWAY).
// Serves the repo root, loads tests/perf/poc/particle-webgl-poc.html in
// headless Chromium (software GL / SwiftShader — see phase6.md for why
// the absolute numbers are NOT representative of real GPUs), and dumps
// window.__poc.results as JSON.
//
//   NODE_PATH=~/qa-tools/node_modules node tests/perf/poc/run-particle-poc.js
'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

async function main() {
  const puppeteer = require(process.env.PUPPETEER_PATH || 'puppeteer');
  const server = http.createServer((req, res) => {
    const p = path.join(REPO_ROOT, decodeURIComponent(req.url.split('?')[0]));
    fs.readFile(p, (err, data) => {
      if (err) { res.writeHead(404); res.end('nf'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844 });
    page.on('pageerror', (e) => console.error('pageerror:', e.message));
    await page.goto(`http://127.0.0.1:${port}/tests/perf/poc/particle-webgl-poc.html`, { waitUntil: 'load' });
    await page.waitForFunction('window.__poc && window.__poc.done', { timeout: 300000 });
    const results = await page.evaluate('window.__poc.results');
    const out = path.join(REPO_ROOT, 'tests', 'perf', 'results', 'phase6-particle-poc.json');
    fs.writeFileSync(out, JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results, null, 2));
    console.log('saved:', out);
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
