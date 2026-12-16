#!/usr/bin/env node
// Neo Pixel Assault — standardized full test-suite runner (v27 Phase 2,
// hardened by the PR #3 review fixes R01–R04).
//
// Runs every suite in a fixed order and prints a summary with explicit
// per-suite status and wall-clock time.
//
// Status semantics (R01) — a suite is exactly one of:
//   PASS     ran to completion, exit 0, and the reported check count
//            equals the expected count for the suite (gate suites with
//            no check count pass on exit 0 alone — see below)
//   FAIL     checks failed, the process exited non-zero / timed out,
//            an in-repo target is missing, or the harness target does
//            not match this checkout (R04)
//   SKIPPED  not run because an external prerequisite is absent
//            (the VM harness directory). Never counted as passed.
//   PARTIAL  ran, but the result does not establish a full pass:
//            fewer (or more) checks than expected, no parseable check
//            count, a gate whose base comparison was skipped, or a
//            dirty working tree for harness-verified files.
//
// Overall RESULT:
//   PASS     every suite PASS and the run was not filtered (--only)
//   FAIL     at least one suite FAIL          -> exit 1
//   PARTIAL  no FAIL, but SKIPPED / PARTIAL suites exist, or the run
//            was filtered with --only         -> exit 2
//   (no suites matched --only)               -> exit 3
//   invalid CLI arguments (R25)              -> exit 64 (usage error)
// "The full suite passes" may only be claimed on RESULT: PASS.
// Tolerances inside suites are never loosened to make this runner
// green (see docs/dev-efficiency/testing.md).
//
// Pre-gate (R10): the first suite, stage-env-gate, runs
// tools/stage-qa-env.mjs --check against the REAL environment this
// run will use (the QA_* destinations in the environment). It is
// an independent gate, not a suite result: if the real
// environment's prerequisites are missing or stale, the gate is
// FAIL and the overall result can never be PASS. This is distinct
// from the stage-qa-env-qa suite, which is tool QA exercised in
// isolated temp environments.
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
//   QA_VERSION_BASE  git ref used as the PWA version gate's base.
//                    Default: merge-base(HEAD, origin/main) — the PR
//                    base point. The base is resolved strictly (R18):
//                    a ref that does not resolve to a commit, or one
//                    that resolves to HEAD itself, is an error — the
//                    gate suite is reported FAIL with that error and
//                    the gate is never invoked without an explicit,
//                    resolved base (no silent fallback to the gate
//                    script's own defaults). `--base HEAD` is
//                    meaningless (it compares the tree with itself)
//                    and is never used (R02).

import { spawn, execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HARNESS_DIR = process.env.QA_HARNESS_DIR
  || path.join(os.homedir(), 'workspace', 'goals', 'goal', 'hidden_files');

// Async spawn (never spawnSync: the r23-browser-qa suite is served by
// an in-process static server, which needs the event loop alive).
function runCmd(cmd, args, opts) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, env: opts.env });
    let out = '';
    let err = '';
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, opts.timeout);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', (e) => { clearTimeout(timer); resolve({ status: -1, stdout: out, stderr: err + String(e), timedOut }); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, stdout: out, stderr: err, timedOut }); });
  });
}

function gitOrNull(...gitArgs) {
  try {
    return execFileSync('git', ['-C', ROOT, ...gitArgs], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return null;
  }
}

// R02/R18: resolve the version gate's comparison base, strictly.
// The gate compares the current tree against the PR's base point;
// HEAD itself would compare the tree with its own commit and can
// never detect a missed bump on a branch, so a base that resolves
// to HEAD is refused, and a base that cannot be resolved at all is
// an explicit error — never a silent fallback (the gate script's
// own defaults, origin/main -> HEAD~1, are for direct invocation
// only; this runner always passes an explicit resolved base or
// does not run the gate).
function resolveGateBase() {
  const head = gitOrNull('rev-parse', 'HEAD');
  const resolveCommit = (ref) => gitOrNull('rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
  if (process.env.QA_VERSION_BASE) {
    const ref = process.env.QA_VERSION_BASE;
    const sha = resolveCommit(ref);
    if (!sha) {
      return { base: null, how: `env QA_VERSION_BASE=${ref}`, error: `gate base error: QA_VERSION_BASE "${ref}" does not resolve to a commit` };
    }
    if (head && sha === head) {
      return { base: null, how: `env QA_VERSION_BASE=${ref}`, error: `gate base error: QA_VERSION_BASE "${ref}" resolves to HEAD itself — comparing the tree with itself cannot detect a missed bump` };
    }
    return { base: sha, how: `env QA_VERSION_BASE=${ref}` };
  }
  const mb = gitOrNull('merge-base', 'HEAD', 'origin/main');
  if (!mb) {
    return { base: null, how: 'merge-base(HEAD, origin/main)', error: 'gate base error: merge-base(HEAD, origin/main) could not be resolved — fetch origin/main or set QA_VERSION_BASE to the PR base' };
  }
  if (head && mb === head) {
    return { base: null, how: 'merge-base(HEAD, origin/main)', error: 'gate base error: merge-base(HEAD, origin/main) is HEAD itself (the branch has no commits of its own) — there is no PR base to compare against' };
  }
  return { base: mb, how: 'merge-base(HEAD, origin/main)' };
}
const GATE = resolveGateBase();

// R04: the files every VM harness loads into its sandbox. The harness
// scripts name them in a `for (const f of [...])` loop next to a
// hardcoded `const DIR = '...'`; both are parsed out of the script so
// this check follows the harness instead of duplicating its config.
const HARNESS_FALLBACK_FILES = ['portraits.js', 'sprites2.js', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'story2.js', 'game.js'];
function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}
function verifyHarnessTarget(suite) {
  let src;
  try {
    src = fs.readFileSync(suite.file, 'utf8');
  } catch (e) {
    return { ok: false, reason: `cannot read harness script: ${e.message}` };
  }
  const dm = /const\s+DIR\s*=\s*'([^']+)'/.exec(src);
  if (!dm) return { ok: false, reason: 'harness target unverifiable: no `const DIR = ...` in script' };
  const dir = dm[1];
  const fm = /for\s*\(\s*const\s+f\s+of\s*\[([^\]]+)\]\s*\)/.exec(src);
  const files = fm ? [...fm[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : HARNESS_FALLBACK_FILES;
  if (!files.length) return { ok: false, reason: 'harness target unverifiable: no loaded-file list in script' };
  for (const f of files) {
    const inRepo = path.join(ROOT, f);
    const inTarget = path.join(dir, f);
    if (!fs.existsSync(inTarget)) return { ok: false, reason: `harness target file missing: ${inTarget}` };
    if (!fs.existsSync(inRepo)) return { ok: false, reason: `checkout file missing: ${inRepo}` };
    if (sha256File(inRepo) !== sha256File(inTarget)) {
      return { ok: false, reason: `harness target mismatch: ${f} under ${dir} differs from this checkout` };
    }
  }
  return { ok: true, dir, files };
}

// Working-tree state of the harness-verified files. Suites exercise
// the working tree; if it differs from HEAD, results describe the
// tree, not the commit — harness/browser suites are then PARTIAL.
const FINGERPRINT_FILES = ['portraits.js', 'sprites2.js', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'story2.js', 'game.js'];
const dirtyOut = gitOrNull('status', '--porcelain', '--', ...FINGERPRINT_FILES);
const workingTreeDirty = dirtyOut === null ? true : dirtyOut.length > 0;
const branchName = gitOrNull('rev-parse', '--abbrev-ref', 'HEAD') || '(unknown)';
const headSha = gitOrNull('rev-parse', '--short', 'HEAD') || '(unknown)';

const SUITES = [
  // R10 pre-gate: verify the REAL staging environment before any
  // suite runs against it. A missing/stale prerequisite is a FAIL,
  // so a run against an incomplete environment is never a PASS.
  { id: 'stage-env-gate', cmd: ['node', 'tools/stage-qa-env.mjs', '--check'], expect: null, preGate: true, guards: 'real-environment pre-verification: complete staging integrity (stage-qa-env --check)' },
  // Version gates next: cheap, and a mismatch invalidates the rest.
  { id: 'version-sync', cmd: ['node', 'tests/pwa/check-version-sync.js'], expect: null, guards: 'BUILD_VERSION === CACHE_VERSION' },
  {
    id: 'pwa-version-gate',
    cmd: ['node', 'tools/check-pwa-version.mjs', '--base', GATE.base || '(unresolved)'],
    expect: null,
    gate: true,
    gateError: GATE.error || null,
    guards: `precache set / version-bump gate vs base ${GATE.base ? GATE.base.slice(0, 12) : '(unresolved)'} [${GATE.how}]`,
  },
  // Tests for the v27 tools themselves (normal + error cases).
  { id: 'tools-qa', cmd: ['node', 'tests/dev-efficiency/tools-qa.mjs'], expect: 25, guards: 'measure / index / run-tests tooling behavior' },
  // Tests for the QA staging tool itself (PR #4 review R05): normal
  // + error cases in isolated temp environments.
  { id: 'stage-qa-env-qa', cmd: ['node', 'tests/dev-efficiency/stage-qa-env-qa.mjs'], expect: 62, guards: 'stage-qa-env safety, BGM/CDN hash gates, harness freshness, management boundary (R09), unmanaged-file preservation + backup-removal separation (final-review F1–F2)' },
  // VM harness (outside repo). Target is fingerprint-verified (R04).
  { id: 'vm-harness-r23', file: path.join(HARNESS_DIR, 'round23-qa', 'r23-harness.js'), expect: 147, harness: true, guards: 'boss rush, upgrades persistence, core logic' },
  { id: 'vm-harness-r24', file: path.join(HARNESS_DIR, 'round24-qa', 'r24-harness.js'), expect: 70, harness: true, guards: 'multi-track BGM selection logic' },
  { id: 'vm-harness-r24-regression', file: path.join(HARNESS_DIR, 'round24-qa', 'r24-regression.js'), expect: 75, harness: true, guards: 'Round 24 regression set' },
  // Perf / determinism suites (in repo).
  { id: 'quality-qa', cmd: ['node', 'tests/perf/quality-qa.js'], expect: 33, guards: 'adaptive quality presets + migration' },
  { id: 'hz-qa', cmd: ['node', 'tests/perf/hz-qa.js'], expect: 56, guards: 'fixed 60Hz timestep at 30/60/120Hz, hit-stop, fades' },
  { id: 'rng-qa', cmd: ['node', 'tests/perf/rng-qa.js'], expect: 19, guards: 'draw/logic RNG separation, exact score across Hz/quality, graze-x20 leak regression (R06)' },
  { id: 'audio-resume-qa', cmd: ['node', 'tests/perf/audio-resume-qa.js'], expect: 11, guards: 'AudioContext resume (R01)' },
  { id: 'audio-device-qa', cmd: ['node', 'tests/perf/audio-device-qa.js'], expect: 31, guards: 'iOS audio: WebAudio gain volume, background pause/resume' },
  { id: 'audio-resume-reject-qa', cmd: ['node', 'tests/perf/audio-resume-reject-qa.js'], expect: 27, guards: 'BGM resume after play() rejection (NotAllowedError/AbortError)' },
  { id: 'profiler-qa', cmd: ['node', 'tests/perf/profiler-qa.js'], expect: 13, guards: 'perfProbe stats integrity (R07)' },
  { id: 'deferred-load-qa', cmd: ['node', 'tests/perf/deferred-load-qa.js'], expect: 17, guards: 'deferred script loading + retry (R05)' },
  // PWA suites (in repo).
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
    id: `pwa-qa${n}`,
    cmd: ['node', `tests/pwa/pwa-qa${n}.js`],
    expect: [26, 11, 26, 28, 50, 31, 26, 40][n - 1],
    guards: ['install/offline basics', 'update flow', 'save import safety', 'portal/cache isolation', 'multi-tab + rollback', 'version gate + generation fallback', 'generation pinning (resultingClientId)', 'generation mixing with a new module (Phase 3 R14/R16/R17/R20)'][n - 1],
  })),
  // Browser QA (outside repo). Needs the repo served at 127.0.0.1:8901 —
  // the runner starts a hardened throwaway server for this suite (R03).
  { id: 'r23-browser-qa', file: path.join(HARNESS_DIR, 'round23-qa', 'r23-browser-qa.js'), expect: 27, harness: true, serveRoot: true, guards: 'boss rush end-to-end in a real browser' },
  { id: 'story2-qa', cmd: ['node', 'tests/story2/story2-qa.js'], expect: 53, guards: 'story 2 mode: unlock guard, intro save protection, existing-record non-contamination, chapter rosters, echo boss parts, natural ending/title transitions' },
];

// R03: throwaway static server for the browser QA suite.
// - binds 127.0.0.1 only
// - serves only files under the given root: the request path is
//   decoded, resolved, and required to stay inside the root
//   (encoded traversal included); dotfile segments (.git etc.) are
//   never served
// - containment is verified on the REAL path as well (R21): a
//   symlink inside the root that points outside it is refused,
//   because the lexical path alone cannot see through symlinks
// - GET/HEAD only; every failure is a plain 4xx/5xx, never a crash
function startStaticServer(root, port) {
  const rootResolved = path.resolve(root);
  const realRoot = fs.realpathSync(rootResolved);
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      try {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405); res.end(); return;
        }
        let decoded;
        try {
          decoded = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
        } catch {
          res.writeHead(400); res.end(); return;
        }
        if (decoded.includes('\0')) { res.writeHead(400); res.end(); return; }
        const p = path.resolve(rootResolved, `.${decoded.startsWith('/') ? '' : '/'}${decoded}`);
        if (p !== rootResolved && !p.startsWith(rootResolved + path.sep)) {
          res.writeHead(404); res.end(); return;
        }
        const segments = path.relative(rootResolved, p).split(path.sep);
        if (segments.some((s) => s.startsWith('.'))) { res.writeHead(404); res.end(); return; }
        fs.stat(p, (err, st) => {
          if (err || !st.isFile()) { res.writeHead(404); res.end(); return; }
          // R21: fs.stat follows symlinks, so re-verify containment
          // on the resolved real path before serving anything.
          let real;
          try {
            real = fs.realpathSync(p);
          } catch {
            res.writeHead(404); res.end(); return;
          }
          if (real !== realRoot && !real.startsWith(realRoot + path.sep)) {
            res.writeHead(404); res.end(); return;
          }
          res.writeHead(200, {
            'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream',
            'Content-Length': st.size,
          });
          if (req.method === 'HEAD') { res.end(); return; }
          const stream = fs.createReadStream(real);
          stream.on('error', () => res.destroy());
          stream.pipe(res);
        });
      } catch {
        if (!res.headersSent) res.writeHead(500);
        res.end();
      }
    });
    srv.on('error', reject);
    srv.listen(port, '127.0.0.1', () => resolve(srv));
  });
}
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };

function stopStaticServer(srv) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    srv.close(finish);
    if (typeof srv.closeAllConnections === 'function') srv.closeAllConnections();
    setTimeout(finish, 2000).unref();
  });
}

// Fetch one served file and compare it byte-for-byte with the
// checkout on disk (R04 for the browser suite: what is served must
// be what this branch contains).
async function verifyServedFile(port, urlPath, diskPath) {
  const res = await fetch(`http://127.0.0.1:${port}${urlPath}`);
  if (!res.ok) throw new Error(`served check failed: GET ${urlPath} -> ${res.status}`);
  const body = Buffer.from(await res.arrayBuffer());
  const disk = fs.readFileSync(diskPath);
  if (!body.equals(disk)) throw new Error(`served content mismatch: ${urlPath} differs from ${path.relative(ROOT, diskPath)} on disk`);
}

// R25: strict CLI parsing — an unknown argument, or --only without
// a value, is a usage error (exit 64), never silently ignored.
const USAGE = 'usage: node tools/run-tests.mjs [--only <substring>] [--list]';
const args = process.argv.slice(2);
let only = null;
let listOnly = false;
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--list') {
    listOnly = true;
  } else if (a === '--only') {
    const v = args[i + 1];
    if (v === undefined || v.startsWith('--')) {
      console.error(`error: --only requires a value\n${USAGE}`);
      process.exit(64);
    }
    only = v;
    i += 1;
  } else {
    console.error(`error: unknown argument "${a}"\n${USAGE}`);
    process.exit(64);
  }
}
if (listOnly) {
  for (const s of SUITES) console.log(`${s.id}\t${s.guards}`);
  process.exit(0);
}

const selected = SUITES.filter((s) => !only || s.id.includes(only));
if (only && selected.length === 0) {
  console.error(`error: --only "${only}" matched no suites. Run with --list to see suite ids.`);
  process.exit(3);
}

console.log(`run-tests: branch ${branchName} @ ${headSha}${workingTreeDirty ? ' (working tree has uncommitted changes to harness-verified files)' : ''}`);
console.log(`suites: ${selected.length}${only ? ` (filtered by --only "${only}" — this is a PARTIAL run)` : ''}`);

let totalPass = 0;
let totalFail = 0;
let anyFail = false;
let anyPartial = false;
const results = [];
const suiteStart = Date.now();

for (const s of selected) {
  const cmd = s.cmd || ['node', s.file];
  const label = cmd.join(' ');
  const record = (status, pass, fail, secs, note) => {
    if (status === 'FAIL') anyFail = true;
    if (status === 'PARTIAL') anyPartial = true;
    totalPass += pass; totalFail += fail;
    results.push({ id: s.id, status, pass, fail, secs, note: note || '' });
    console.log(`--- ${s.id}: ${status}${note ? ` (${note})` : ''} (${pass} passed, ${fail} failed, ${secs.toFixed(1)}s)`);
  };

  // R18: a gate whose base could not be resolved strictly is a
  // FAIL with the error stated — the gate is not invoked at all,
  // so it can never fall back to comparing against a default ref.
  if (s.gateError) {
    console.log(`\n=== ${s.id}: FAIL (${s.gateError})`);
    record('FAIL', 0, 0, 0, s.gateError);
    continue;
  }
  // External harness suites: missing script = SKIPPED (prerequisite
  // absent), never a pass.
  if (!s.cmd && !fs.existsSync(s.file)) {
    console.log(`\n=== ${s.id}: SKIPPED (not found: ${s.file})`);
    record('SKIPPED', 0, 0, 0, 'harness not present in this environment');
    continue;
  }
  // In-repo suites: a missing target is a broken repo, not a skip.
  if (s.cmd && s.cmd[0] === 'node' && !fs.existsSync(path.join(ROOT, s.cmd[1]))) {
    console.log(`\n=== ${s.id}: FAIL (target missing: ${s.cmd[1]})`);
    record('FAIL', 0, 0, 0, `target missing: ${s.cmd[1]}`);
    continue;
  }

  console.log(`\n=== ${s.id} — ${s.guards}\n    $ ${label}`);
  const t0 = Date.now();

  // R04: fingerprint-verify the harness target before running it.
  // VM harnesses load files from a hardcoded DIR (fingerprint check
  // below); the browser suite instead drives whatever is served at
  // :8901, so its target guarantee is the served-content byte
  // comparison in the serveRoot setup further down.
  if (s.harness && !s.serveRoot) {
    const v = verifyHarnessTarget(s);
    if (!v.ok) {
      console.log(`    target check FAILED: ${v.reason}`);
      record('FAIL', 0, 0, (Date.now() - t0) / 1000, v.reason);
      continue;
    }
    console.log(`    target check ok: ${v.files.join(', ')} under ${v.dir} match this checkout`);
  }

  let server = null;
  let setupError = null;
  if (s.serveRoot) {
    try {
      server = await startStaticServer(ROOT, 8901);
      await verifyServedFile(8901, '/game-defs.js', path.join(ROOT, 'game-defs.js'));
      await verifyServedFile(8901, '/sprite-pipeline.js', path.join(ROOT, 'sprite-pipeline.js'));
      await verifyServedFile(8901, '/enemy-defs.js', path.join(ROOT, 'enemy-defs.js'));
      await verifyServedFile(8901, '/enemy-patterns.js', path.join(ROOT, 'enemy-patterns.js'));
      await verifyServedFile(8901, '/game-pwa.js', path.join(ROOT, 'game-pwa.js'));
      await verifyServedFile(8901, '/cutscenes.js', path.join(ROOT, 'cutscenes.js'));
      await verifyServedFile(8901, '/game-audio.js', path.join(ROOT, 'game-audio.js'));
      await verifyServedFile(8901, '/boss-core.js', path.join(ROOT, 'boss-core.js'));
      await verifyServedFile(8901, '/boss-noise.js', path.join(ROOT, 'boss-noise.js'));
      await verifyServedFile(8901, '/boss-meteoros.js', path.join(ROOT, 'boss-meteoros.js'));
      await verifyServedFile(8901, '/boss-support.js', path.join(ROOT, 'boss-support.js'));
      await verifyServedFile(8901, '/background.js', path.join(ROOT, 'background.js'));
      await verifyServedFile(8901, '/story2.js', path.join(ROOT, 'story2.js'));
      await verifyServedFile(8901, '/game.js?v=noise-v4-1', path.join(ROOT, 'game.js'));
      await verifyServedFile(8901, '/index.html', path.join(ROOT, 'index.html'));
      console.log('    served-content check ok: :8901 serves this checkout');
    } catch (e) {
      setupError = e;
    }
  }
  if (setupError) {
    if (server) await stopStaticServer(server);
    console.log(`    setup FAILED: ${setupError.message}`);
    record('FAIL', 0, 0, (Date.now() - t0) / 1000, setupError.message);
    continue;
  }

  const r = await runCmd(cmd[0], cmd.slice(1), {
    cwd: ROOT,
    env: process.env,
    timeout: 15 * 60 * 1000,
  });
  if (server) await stopStaticServer(server);
  const secs = (Date.now() - t0) / 1000;
  const out = `${r.stdout || ''}\n${r.stderr || ''}`;
  const matches = [...out.matchAll(/(\d+) passed, (\d+) failed/g)];
  let pass = 0;
  let fail = 0;
  if (matches.length) {
    const m = matches[matches.length - 1];
    pass = Number(m[1]); fail = Number(m[2]);
  }
  const counted = matches.length > 0;

  let status;
  let note = '';
  if (r.timedOut) {
    status = 'FAIL'; note = 'timed out';
  } else if (fail > 0) {
    status = 'FAIL'; note = `${fail} check(s) failed`;
  } else if (r.status !== 0) {
    status = 'FAIL'; note = `exit ${r.status}`;
  } else if (s.gate && /bump-omission check skipped|no resolvable base/.test(out)) {
    status = 'PARTIAL'; note = 'gate base comparison skipped — equality check only';
  } else if (s.expect != null) {
    if (!counted) {
      status = 'PARTIAL'; note = 'no parseable check count in output';
    } else if (pass + fail !== s.expect) {
      status = 'PARTIAL'; note = `check-count drift: reported ${pass + fail}, expected ${s.expect}`;
    } else {
      status = 'PASS';
    }
  } else {
    status = 'PASS';
  }
  // Harness/browser results describe HEAD only if the verified files
  // are unmodified in the working tree.
  if (status === 'PASS' && s.harness && workingTreeDirty) {
    status = 'PARTIAL'; note = 'working tree differs from HEAD for harness-verified files';
  }
  if (status === 'FAIL') {
    // Show the tail so the failure is diagnosable from the summary run.
    console.log(out.split('\n').slice(-25).join('\n'));
  }
  record(status, pass, fail, secs, note);
}

const totalSecs = (Date.now() - suiteStart) / 1000;
console.log('\n================ SUMMARY ================');
for (const r of results) {
  console.log(`${r.status.padEnd(7)} ${r.id.padEnd(26)} ${String(r.pass).padStart(4)} passed  ${String(r.fail).padStart(3)} failed  ${r.secs.toFixed(1).padStart(7)}s${r.note ? `  — ${r.note}` : ''}`);
}
const skippedCount = results.filter((r) => r.status === 'SKIPPED').length;
console.log(`TOTAL: ${totalPass} passed, ${totalFail} failed, ${skippedCount} skipped, wall ${totalSecs.toFixed(1)}s`);
if (anyFail) {
  console.log('RESULT: FAIL');
  process.exit(1);
}
if (anyPartial || skippedCount > 0 || only) {
  console.log('RESULT: PARTIAL (not a full-suite pass)');
  process.exit(2);
}
console.log('RESULT: PASS');
process.exit(0);
