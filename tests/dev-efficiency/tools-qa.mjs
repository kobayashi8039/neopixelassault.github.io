#!/usr/bin/env node
// Tests for the v27 dev-efficiency tools themselves (added on the
// PR #3 reviewer's instruction: new tools need normal AND error-case
// tests). Covers:
//   - tools/measure.mjs: metric values on hand-computed fixtures
//     (this also pins the shared scrubber's behavior on strings,
//     comments, and template literals — R09 parser tests), missing
//     file handling (R10), JSON totals, non-JS files
//   - tools/index-functions.mjs: deterministic output (R08),
//     no embedded date, internal consistency of the generated census
//   - tools/run-tests.mjs: --list, no-match error, PARTIAL semantics
//     for filtered runs (R01), SKIPPED for a missing harness (R01),
//     harness target-mismatch FAIL (R04), the hardened static server
//     end-to-end via a probe harness (R03, symlink containment R21),
//     the version gate's PR-base comparison (R02), strict gate-base
//     resolution (R18), strict CLI parsing (R25), and the R10
//     stage-env pre-gate against the real environment (FAIL on an
//     empty environment, PASS on a complete one)
//   - tools/check-pwa-version.mjs: negative case — a precache-set
//     change with no version bump must be detected, and the same
//     tree with the bump made must pass (R18)
//
// Prints "N passed, M failed" like the other suites; exit 0 iff all
// checks pass. Expected count: 25 (kept in sync with the expect
// value for tools-qa in tools/run-tests.mjs).

import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FIX = path.join(ROOT, 'tests', 'dev-efficiency', 'fixtures');

let pass = 0;
let fail = 0;
function check(name, cond, detail) {
  if (cond) {
    pass += 1;
    console.log(`ok - ${name}`);
  } else {
    fail += 1;
    console.log(`FAIL - ${name}${detail ? `: ${detail}` : ''}`);
  }
}
function run(args, opts = {}) {
  return spawnSync('node', args, {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...(opts.env || {}) },
    timeout: 180000,
  });
}
function measureJson(...files) {
  const r = run(['tools/measure.mjs', '--json', ...files]);
  if (r.status !== 0) throw new Error(`measure failed: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

// ---------- measure.mjs ----------
{
  const basic = measureJson('tests/dev-efficiency/fixtures/basic.js').files[0];
  check('measure basic.js metrics match hand-computed values',
    basic.lines === 17 && basic.codeLines === 13 && basic.functions === 3
      && basic.longestFn === 6 && basic.maxDepth === 2,
    JSON.stringify(basic));
}
{
  // Braces inside strings/comments/templates must not corrupt the
  // census or the depth tracking (shared scrubber behavior, R09).
  const tricky = measureJson('tests/dev-efficiency/fixtures/tricky.js').files[0];
  check('measure tricky.js: scrubber ignores braces in strings/comments/templates',
    tricky.lines === 9 && tricky.codeLines === 7 && tricky.functions === 1
      && tricky.longestFn === 4 && tricky.maxDepth === 1,
    JSON.stringify(tricky));
}
{
  const r = run(['tools/measure.mjs', 'tests/dev-efficiency/fixtures/does-not-exist.js']);
  check('measure explicit missing file: exit 2 + MISSING on stderr (R10)',
    r.status === 2 && r.stderr.includes('MISSING'), `status=${r.status}`);
}
{
  const both = measureJson('tests/dev-efficiency/fixtures/basic.js', 'tests/dev-efficiency/fixtures/tricky.js');
  check('measure --json totals are the sum of the per-file rows',
    both.totals.lines === 26 && both.totals.codeLines === 20 && both.totals.functions === 4,
    JSON.stringify(both.totals));
}
{
  const css = measureJson('styles.css').files[0];
  check('measure non-JS file reports null function metrics',
    css.functions === null && css.longestFn === null && css.maxDepth === null && css.lines > 1000,
    JSON.stringify(css));
}
{
  const raw = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8');
  const expectedLines = raw.split('\n').length - (raw.endsWith('\n') ? 1 : 0);
  const g = measureJson('game.js').files[0];
  check('measure game.js line count matches an independent count',
    g.lines === expectedLines, `measure=${g.lines} independent=${expectedLines}`);
}

// ---------- index-functions.mjs ----------
function indexStdout() {
  const r = run(['tools/index-functions.mjs', '--stdout']);
  if (r.status !== 0) throw new Error(`index generator failed: ${r.stderr}`);
  return r.stdout;
}
{
  const a = indexStdout();
  const b = indexStdout();
  check('index output is deterministic across runs (R08)', a === b);
  check('index output embeds no calendar date (R08)', !/\b20\d\d-\d\d-\d\d\b/.test(a));
}
{
  const md = indexStdout();
  const sections = md.split(/\n## /);
  const gameSection = sections.find((s) => s.startsWith('game.js\n'));
  let consistent = false;
  let detail = 'game.js section not found';
  if (gameSection) {
    const head = /トップレベル関数 (\d+) 件 \/ トップレベル変数 (\d+) 件/.exec(gameSection);
    const fnPart = gameSection.split('### 関数')[1].split('### 変数')[0];
    const varPart = gameSection.split('### 変数')[1];
    const fnRows = fnPart.split('\n').filter((l) => l.startsWith('| `')).length;
    const varRows = varPart.split('\n').filter((l) => l.startsWith('| `')).length;
    consistent = !!head && Number(head[1]) === fnRows && Number(head[2]) === varRows;
    detail = `header=${head && head.slice(1).join('/')} rows=${fnRows}/${varRows}`;
    check('index game.js census: header counts equal table row counts', consistent, detail);
    check('index lists the game.js `frame` function', /^\| `frame` \|/m.test(fnPart));
  } else {
    check('index game.js census: header counts equal table row counts', false, detail);
    check('index lists the game.js `frame` function', false, detail);
  }
}

// ---------- run-tests.mjs ----------
{
  const r = run(['tools/run-tests.mjs', '--list']);
  check('run-tests --list exits 0 and lists suites',
    r.status === 0 && r.stdout.includes('hz-qa') && r.stdout.includes('tools-qa'));
}
{
  const r = run(['tools/run-tests.mjs', '--only', 'zzz-no-match']);
  check('run-tests --only with no match: exit 3 + clear error (R01)',
    r.status === 3 && r.stderr.includes('matched no suites'), `status=${r.status}`);
}
{
  const r = run(['tools/run-tests.mjs', '--only', 'version-sync']);
  check('run-tests filtered run reports PARTIAL, never PASS (R01)',
    r.status === 2 && r.stdout.includes('RESULT: PARTIAL') && /^PASS\s+version-sync/m.test(r.stdout),
    `status=${r.status}`);
}
{
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-empty-harness-'));
  const r = run(['tools/run-tests.mjs', '--only', 'vm-harness-r23'], { env: { QA_HARNESS_DIR: emptyDir } });
  check('run-tests missing harness is SKIPPED, not passed (R01)',
    r.status === 2 && /^SKIPPED\s+vm-harness-r23/m.test(r.stdout), `status=${r.status}`);
  fs.rmSync(emptyDir, { recursive: true, force: true });
}
{
  const r = run(['tools/run-tests.mjs', '--only', 'pwa-version-gate']);
  check('run-tests version gate compares against the PR base, not HEAD (R02)',
    r.status === 2 && /pwa-version-gate: (PASS|PARTIAL)/.test(r.stdout)
      && !r.stdout.includes('--base HEAD'),
    `status=${r.status}`);
}
{
  const r = run(['tools/run-tests.mjs', '--only', 'pwa-version-gate'], { env: { QA_VERSION_BASE: 'HEAD' } });
  check('run-tests refuses a gate base that resolves to HEAD itself (R18)',
    r.status === 1 && r.stdout.includes('resolves to HEAD itself'), `status=${r.status}`);
}
{
  const r = run(['tools/run-tests.mjs', '--only', 'pwa-version-gate'], { env: { QA_VERSION_BASE: 'refs/heads/npa-no-such-ref' } });
  check('run-tests fails loudly when the gate base cannot be resolved (R18)',
    r.status === 1 && r.stdout.includes('does not resolve to a commit'), `status=${r.status}`);
}
{
  const r = run(['tools/run-tests.mjs', '--bogus']);
  check('run-tests unknown CLI argument is a usage error, exit 64 (R25)',
    r.status === 64 && r.stderr.includes('usage:'), `status=${r.status}`);
}
{
  // Negative case for the version gate itself (R18): in a scratch
  // git repo, change a precached file's bytes without bumping and
  // the gate must FAIL; bump both constants and it must PASS. This
  // proves the gate detects a missed bump instead of only checking
  // that the two constants are equal.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-gate-neg-'));
  try {
    const repo = path.join(tmp, 'repo');
    fs.mkdirSync(repo);
    const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
    git('init', '-q');
    git('config', 'user.email', 'tools-qa@example.invalid');
    git('config', 'user.name', 'tools-qa');
    for (const f of ['sw.js', 'game.js']) fs.copyFileSync(path.join(ROOT, f), path.join(repo, f));
    git('add', '-A');
    git('commit', '-q', '-m', 'base');
    const base = git('rev-parse', 'HEAD').trim();
    const gate = () => run(['tools/check-pwa-version.mjs', '--root', repo, '--base', base]);
    fs.appendFileSync(path.join(repo, 'game.js'), '\n// tools-qa negative case: bytes change, no bump\n');
    const miss = gate();
    check('version gate detects a precache change with no bump (R18 negative)',
      miss.status === 1 && `${miss.stdout}\n${miss.stderr}`.includes('CACHE_VERSION stayed'),
      `status=${miss.status}`);
    const bump = (file, name) => {
      const p = path.join(repo, file);
      const src = fs.readFileSync(p, 'utf8');
      const m = new RegExp(`const ${name} = '([0-9]+)\\.([0-9]+)\\.([0-9]+)';`).exec(src);
      fs.writeFileSync(p, src.replace(m[0], `const ${name} = '${m[1]}.${m[2]}.${Number(m[3]) + 1}';`));
    };
    bump('game.js', 'BUILD_VERSION');
    bump('sw.js', 'CACHE_VERSION');
    const okRun = gate();
    check('version gate passes once the bump is made (R18 positive control)',
      okRun.status === 0 && okRun.stdout.includes('bumped'), `status=${okRun.status}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
{
  // Stale staging copy: the fake harness would print a full pass if
  // run — the runner must refuse before running it (R04).
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-stale-harness-'));
  const harnessDir = path.join(tmp, 'harness');
  const staleDir = path.join(tmp, 'stale');
  fs.mkdirSync(path.join(harnessDir, 'round23-qa'), { recursive: true });
  fs.mkdirSync(staleDir, { recursive: true });
  for (const f of ['portraits.js', 'sprites2.js', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js']) fs.copyFileSync(path.join(ROOT, f), path.join(staleDir, f));
  fs.writeFileSync(path.join(staleDir, 'game.js'), `${fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8')}\n// stale\n`);
  const fake = [
    `const DIR = '${staleDir}/';`,
    "for (const f of ['portraits.js', 'sprites2.js', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'game.js']) { /* fake */ }",
    "console.log('147 passed, 0 failed');",
    '',
  ].join('\n');
  fs.writeFileSync(path.join(harnessDir, 'round23-qa', 'r23-harness.js'), fake);
  const r = run(['tools/run-tests.mjs', '--only', 'vm-harness-r23'], { env: { QA_HARNESS_DIR: harnessDir } });
  check('run-tests refuses a harness whose target differs from the checkout (R04)',
    r.status === 1 && r.stdout.includes('target mismatch') && !r.stdout.includes('target check ok'),
    `status=${r.status}`);
  fs.rmSync(tmp, { recursive: true, force: true });
}
{
  // Probe harness: drives the runner's own static server the way
  // the real browser QA does, and probes its hardening (R03).
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-probe-harness-'));
  const harnessDir = path.join(tmp, 'harness');
  fs.mkdirSync(path.join(harnessDir, 'round23-qa'), { recursive: true });
  const probe = `
(async () => {
  let p = 0; let f = 0;
  const t = (name, cond) => { if (cond) { p += 1; } else { f += 1; console.log('probe FAIL: ' + name); } };
  const base = 'http://127.0.0.1:8901';
  const game = await fetch(base + '/game.js?v=noise-v4-1');
  t('game.js served', game.status === 200);
  const trav = await fetch(base + '/..%2f..%2fetc%2fpasswd');
  t('encoded traversal rejected', trav.status === 404);
  const dot = await fetch(base + '/.git/config');
  t('dotfile not served', dot.status === 404);
  const post = await fetch(base + '/index.html', { method: 'POST' });
  t('POST rejected', post.status === 405);
  const esc = await fetch(base + '/tests/dev-efficiency/fixtures/outside-link/secret.txt');
  t('symlink escape outside root rejected', esc.status === 404);
  const inl = await fetch(base + '/tests/dev-efficiency/fixtures/inside-link.js');
  t('symlink staying inside root still served', inl.status === 200);
  console.log(p + ' passed, ' + f + ' failed');
  if (f === 0) console.log('PROBE-OK');
  process.exit(f ? 1 : 0);
})();
`;
  fs.writeFileSync(path.join(harnessDir, 'round23-qa', 'r23-browser-qa.js'), probe);
  // R21 fixtures: a symlink inside the served root pointing outside
  // it, and one pointing back inside. Created only for this probe
  // run and removed immediately afterwards.
  const outsideDir = path.join(tmp, 'outside');
  fs.mkdirSync(outsideDir, { recursive: true });
  fs.writeFileSync(path.join(outsideDir, 'secret.txt'), 'outside-the-root\n');
  const outLink = path.join(FIX, 'outside-link');
  const inLink = path.join(FIX, 'inside-link.js');
  fs.symlinkSync(outsideDir, outLink);
  fs.symlinkSync(path.join(ROOT, 'game.js'), inLink);
  try {
    const r = run(['tools/run-tests.mjs', '--only', 'r23-browser-qa'], { env: { QA_HARNESS_DIR: harnessDir } });
    // The probe reports 6 checks against an expectation of 27, so the
    // suite status is PARTIAL by design (R01 count semantics). The
    // summary line "PARTIAL r23-browser-qa  6 passed  0 failed" is the
    // evidence the server behaved: any failed probe assertion would
    // surface as a failed check and a FAIL status instead (the runner
    // only prints full suite output on FAIL, so the probe's own
    // PROBE-OK line is not visible here by design).
    check('run-tests static server: localhost-only, traversal/dotfile/POST rejected (R03), symlink escape rejected (R21)',
      /^PARTIAL\s+r23-browser-qa\s+6 passed\s+0 failed/m.test(r.stdout),
      `status=${r.status}`);
  } finally {
    fs.rmSync(outLink, { force: true });
    fs.rmSync(inLink, { force: true });
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// ---------- run-tests.mjs stage-env pre-gate (R10) ----------
{
  // The gate verifies the REAL environment the run will use. With
  // every QA_* destination pointing at empty temp dirs, the gate
  // must FAIL and the run must be a FAIL (never a PASS).
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-gate-env-'));
  const emptyEnv = {
    QA_BGM_DIR: path.join(tmp, 'bgm'),
    QA_CDN_MIRROR: path.join(tmp, 'cdn'),
    QA_NPA_BGM_DIR: path.join(tmp, 'npa'),
    QA_HARNESS_DIR: path.join(tmp, 'harness'),
  };
  const r = run(['tools/run-tests.mjs', '--only', 'stage-env-gate'], { env: emptyEnv });
  check('run-tests pre-gate FAILs when the real staging environment is missing (R10)',
    r.status === 1 && /stage-env-gate: FAIL/.test(r.stdout), `status=${r.status}`);
  fs.rmSync(tmp, { recursive: true, force: true });
}
{
  // Positive control: build a complete isolated environment with
  // the staging tool itself, then the pre-gate alone must PASS.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-gate-ok-'));
  try {
    const res = await fetch('https://registry.npmjs.org/three/-/three-0.160.0.tgz');
    if (!res.ok) throw new Error(`tarball fixture download failed: HTTP ${res.status}`);
    fs.writeFileSync(path.join(tmp, 'three.tgz'), Buffer.from(await res.arrayBuffer()));
    const npa = path.join(tmp, 'npa');
    const harness = path.join(tmp, 'harness');
    const REAL_HARNESS = process.env.QA_HARNESS_DIR
      || path.join(os.homedir(), 'workspace', 'goals', 'goal', 'hidden_files');
    for (const rel of ['round23-qa/r23-harness.js', 'round23-qa/r23-browser-qa.js', 'round24-qa/r24-harness.js', 'round24-qa/r24-regression.js']) {
      const dst = path.join(harness, rel);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      let text = fs.readFileSync(path.join(REAL_HARNESS, rel), 'utf8');
      if (rel.endsWith('r24-harness.js')) {
        text = text.replace(/const\s+DIR\s*=\s*'[^']+'/, `const DIR = '${npa}/'`);
      }
      fs.writeFileSync(dst, text);
    }
    const NODE_PATH = process.env.NODE_PATH
      || (fs.existsSync('/home/hatch/qa-tools/node_modules/puppeteer') ? '/home/hatch/qa-tools/node_modules' : '');
    const env = {
      QA_BGM_DIR: path.join(tmp, 'bgm'),
      QA_CDN_MIRROR: path.join(tmp, 'cdn'),
      QA_NPA_BGM_DIR: npa,
      QA_HARNESS_DIR: harness,
      QA_THREE_TARBALL_FILE: path.join(tmp, 'three.tgz'),
      NODE_PATH,
    };
    const build = run(['tools/stage-qa-env.mjs'], { env });
    check('pre-gate positive control: staging build exits 0', build.status === 0, `status=${build.status}`);
    const r = run(['tools/run-tests.mjs', '--only', 'stage-env-gate'], { env });
    check('run-tests pre-gate PASSes against a complete environment (R10)',
      r.status === 2 && /^PASS\s+stage-env-gate/m.test(r.stdout), `status=${r.status}`);
  } catch (e) {
    check('pre-gate positive control: staging build exits 0', false, e.message);
    check('run-tests pre-gate PASSes against a complete environment (R10)', false, e.message);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
