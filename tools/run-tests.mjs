#!/usr/bin/env node
// Neo Pixel Assault — standardized full test-suite runner (v27 Phase 2).
//
// Runs every suite in a fixed order and prints a summary with per-suite
// pass/fail counts and wall-clock time. This is the ONLY supported way
// to claim "the full suite passes": partial runs must be reported as
// partial. Tolerances inside suites are never loosened to make this
// runner green (see docs/dev-efficiency/testing.md).
//
// Usage:
//   node tools/run-tests.mjs [--only <substring>] [--list]
//
// Environment (browser QA suites):
//   NODE_PATH        must include the puppeteer install
//                    (this environment: /home/hatch/qa-tools/node_modules)
//   QA_CDN_MIRROR    three@0.160.0 package dir
//                    (default: <tmp>/cdn-mirror/package)
//   QA_BGM_DIR       bgm-*.mp3 staging dir (default: <tmp>/bgm-assets)
//   QA_HARNESS_DIR   dir holding round23-qa/ and round24-qa/ VM harness
//                    scripts (they live outside the repo, in the goal
//                    workspace; default below). Missing dir = those
//                    suites are reported as SKIPPED, never as passed.

import { spawn } from 'node:child_process';

// Async spawn (never spawnSync: the r23-browser-qa suite is served by
// an in-process static server, which needs the event loop alive).
function runCmd(cmd, args, opts) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, env: opts.env });
    let out = '';
    let err = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), opts.timeout);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', (e) => { clearTimeout(timer); resolve({ status: -1, stdout: out, stderr: err + String(e) }); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, stdout: out, stderr: err }); });
  });
}
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HARNESS_DIR = process.env.QA_HARNESS_DIR
  || path.join(os.homedir(), 'workspace', 'goals', 'goal', 'hidden_files');

const SUITES = [
  // Version gate first: cheap, and a mismatch invalidates everything else.
  { id: 'version-sync', cmd: ['node', 'tests/pwa/check-version-sync.js'], guards: 'BUILD_VERSION === CACHE_VERSION' },
  { id: 'pwa-version-gate', cmd: ['node', 'tools/check-pwa-version.mjs', '--base', 'HEAD'], guards: 'precache set / version-bump gate (local mode)' },
  // VM harness (outside repo).
  { id: 'vm-harness-r23', file: path.join(HARNESS_DIR, 'round23-qa', 'r23-harness.js'), guards: 'boss rush, upgrades persistence, core logic (147)' },
  { id: 'vm-harness-r24', file: path.join(HARNESS_DIR, 'round24-qa', 'r24-harness.js'), guards: 'multi-track BGM selection logic (70)' },
  { id: 'vm-harness-r24-regression', file: path.join(HARNESS_DIR, 'round24-qa', 'r24-regression.js'), guards: 'Round 24 regression set (75)' },
  // Perf / determinism suites (in repo).
  { id: 'quality-qa', cmd: ['node', 'tests/perf/quality-qa.js'], guards: 'adaptive quality presets + migration' },
  { id: 'hz-qa', cmd: ['node', 'tests/perf/hz-qa.js'], guards: 'fixed 60Hz timestep at 30/60/120Hz, hit-stop, fades' },
  { id: 'rng-qa', cmd: ['node', 'tests/perf/rng-qa.js'], guards: 'draw/logic RNG separation, exact score across Hz/quality' },
  { id: 'audio-resume-qa', cmd: ['node', 'tests/perf/audio-resume-qa.js'], guards: 'AudioContext resume (R01)' },
  { id: 'audio-device-qa', cmd: ['node', 'tests/perf/audio-device-qa.js'], guards: 'iOS audio: WebAudio gain volume, background pause/resume' },
  { id: 'audio-resume-reject-qa', cmd: ['node', 'tests/perf/audio-resume-reject-qa.js'], guards: 'BGM resume after play() rejection (NotAllowedError/AbortError)' },
  { id: 'profiler-qa', cmd: ['node', 'tests/perf/profiler-qa.js'], guards: 'perfProbe stats integrity (R07)' },
  { id: 'deferred-load-qa', cmd: ['node', 'tests/perf/deferred-load-qa.js'], guards: 'deferred script loading + retry (R05)' },
  // PWA suites (in repo).
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({
    id: `pwa-qa${n}`,
    cmd: ['node', `tests/pwa/pwa-qa${n}.js`],
    guards: ['install/offline basics', 'update flow', 'save import safety', 'portal/cache isolation', 'multi-tab + rollback', 'version gate + generation fallback', 'generation pinning (resultingClientId)'][n - 1],
  })),
  // Browser QA (outside repo). Needs the repo served at :8901 —
  // the runner starts a throwaway static server for this suite.
  { id: 'r23-browser-qa', file: path.join(HARNESS_DIR, 'round23-qa', 'r23-browser-qa.js'), guards: 'boss rush end-to-end in a real browser (27)', serveRoot: true },
];

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
function startStaticServer(root, port) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(res);
    });
    srv.listen(port, () => resolve(srv));
  });
}

const args = process.argv.slice(2);
if (args.includes('--list')) {
  for (const s of SUITES) console.log(`${s.id}\t${s.guards}`);
  process.exit(0);
}
const onlyIdx = args.indexOf('--only');
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

let totalPass = 0;
let totalFail = 0;
let anyFail = false;
const results = [];
const suiteStart = Date.now();

for (const s of SUITES) {
  if (only && !s.id.includes(only)) continue;
  const cmd = s.cmd || ['node', s.file];
  const label = cmd.join(' ');
  if (!s.cmd && !fs.existsSync(s.file)) {
    console.log(`\n=== ${s.id}: SKIPPED (not found: ${s.file})`);
    results.push({ id: s.id, status: 'SKIPPED', pass: 0, fail: 0, secs: 0 });
    continue;
  }
  console.log(`\n=== ${s.id} — ${s.guards}\n    $ ${label}`);
  const t0 = Date.now();
  let server = null;
  if (s.serveRoot) server = await startStaticServer(ROOT, 8901);
  const r = await runCmd(cmd[0], cmd.slice(1), {
    cwd: ROOT,
    env: process.env,
    timeout: 15 * 60 * 1000,
  });
  if (server) server.close();
  const secs = (Date.now() - t0) / 1000;
  const out = `${r.stdout || ''}\n${r.stderr || ''}`;
  const matches = [...out.matchAll(/(\d+) passed, (\d+) failed/g)];
  let pass = 0;
  let fail = 0;
  if (matches.length) {
    const m = matches[matches.length - 1];
    pass = Number(m[1]); fail = Number(m[2]);
  }
  const exitOk = r.status === 0;
  const status = fail > 0 || !exitOk ? 'FAIL' : 'PASS';
  if (status === 'FAIL') {
    anyFail = true;
    // Show the tail so the failure is diagnosable from the summary run.
    console.log(out.split('\n').slice(-25).join('\n'));
  }
  totalPass += pass; totalFail += fail;
  console.log(`--- ${s.id}: ${status} (${pass} passed, ${fail} failed, exit ${r.status}, ${secs.toFixed(1)}s)`);
  results.push({ id: s.id, status, pass, fail, secs });
}

const totalSecs = (Date.now() - suiteStart) / 1000;
console.log('\n================ SUMMARY ================');
for (const r of results) {
  console.log(`${r.status.padEnd(7)} ${r.id.padEnd(26)} ${String(r.pass).padStart(4)} passed  ${String(r.fail).padStart(3)} failed  ${r.secs.toFixed(1)}s`);
}
console.log(`TOTAL: ${totalPass} passed, ${totalFail} failed, wall ${totalSecs.toFixed(1)}s`);
console.log(anyFail || totalFail > 0 ? 'RESULT: FAIL' : 'RESULT: PASS');
process.exit(anyFail || totalFail > 0 ? 1 : 0);
