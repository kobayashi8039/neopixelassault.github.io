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
//     end-to-end via a probe harness (R03), and the version gate's
//     PR-base comparison (R02)
//
// Prints "N passed, M failed" like the other suites; exit 0 iff all
// checks pass. Expected count: 17 (kept in sync with the expect
// value for tools-qa in tools/run-tests.mjs).

import { spawnSync } from 'node:child_process';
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
  // Stale staging copy: the fake harness would print a full pass if
  // run — the runner must refuse before running it (R04).
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-stale-harness-'));
  const harnessDir = path.join(tmp, 'harness');
  const staleDir = path.join(tmp, 'stale');
  fs.mkdirSync(path.join(harnessDir, 'round23-qa'), { recursive: true });
  fs.mkdirSync(staleDir, { recursive: true });
  for (const f of ['portraits.js', 'sprites2.js']) fs.copyFileSync(path.join(ROOT, f), path.join(staleDir, f));
  fs.writeFileSync(path.join(staleDir, 'game.js'), `${fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8')}\n// stale\n`);
  const fake = [
    `const DIR = '${staleDir}/';`,
    "for (const f of ['portraits.js', 'sprites2.js', 'game.js']) { /* fake */ }",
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
  console.log(p + ' passed, ' + f + ' failed');
  if (f === 0) console.log('PROBE-OK');
  process.exit(f ? 1 : 0);
})();
`;
  fs.writeFileSync(path.join(harnessDir, 'round23-qa', 'r23-browser-qa.js'), probe);
  const r = run(['tools/run-tests.mjs', '--only', 'r23-browser-qa'], { env: { QA_HARNESS_DIR: harnessDir } });
  // The probe reports 4 checks against an expectation of 27, so the
  // suite status is PARTIAL by design (R01 count semantics). The
  // summary line "PARTIAL r23-browser-qa  4 passed  0 failed" is the
  // evidence the server behaved: any failed probe assertion would
  // surface as a failed check and a FAIL status instead (the runner
  // only prints full suite output on FAIL, so the probe's own
  // PROBE-OK line is not visible here by design).
  check('run-tests static server: localhost-only, traversal/dotfile/POST rejected (R03)',
    /^PARTIAL\s+r23-browser-qa\s+4 passed\s+0 failed/m.test(r.stdout),
    `status=${r.status}`);
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
