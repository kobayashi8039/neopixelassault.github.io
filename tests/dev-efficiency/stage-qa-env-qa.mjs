#!/usr/bin/env node
// Tests for tools/stage-qa-env.mjs itself (PR #4 review R05).
// Every case runs in an isolated temp environment (its own
// QA_BGM_DIR / QA_CDN_MIRROR / QA_NPA_BGM_DIR / QA_HARNESS_DIR),
// so the negative cases can never touch the real staging
// environment, the repo, or $HOME. The CDN tarball fixture is
// the real three@0.160.0 registry tarball, downloaded once by
// this suite and verified against the tool's pinned SHA-256
// before any case uses it (QA_THREE_TARBALL_FILE); the tool's
// live-download path is therefore exercised only as a fixture
// download, while the hash gate itself is exercised by the
// tampered-tarball case.
//
// Covered: normal build, re-run idempotence, --check pass on a
// built env, --check on an empty env, --check writes nothing,
// unknown argument, BGM missing / BGM hash mismatch via the
// external master (QA_BGM_SOURCE=external), CDN missing
// recovery, tarball hash mismatch preserving the existing
// mirror, dangerous destinations (HOME / repo root / /tmp /
// symlink to HOME), stale harness copy (check + rebuild),
// harness DIR mismatch, and Puppeteer unresolvable.
// R09 adds: foreign (unmanaged) destination refusal, adoption
// of a verifiable unmarked destination, identical / nested
// output destinations, and swap evacuation / installation
// failure safety via an fs.renameSync fault-injection hook
// loaded only into the child tool process.
// The PR #4 final-review conditions add (F1): an unmanaged
// file mixed into a managed or adoptable destination refuses
// the rebuild / adoption and is preserved (BGM, CDN mirror,
// harness copy), and (F2): a backup-removal failure after a
// successful swap (fs.rmSync fault injection) leaves the NEW
// environment in place, exits 0, and warns with the leftover
// backup's location.
//
// Prints "N passed, M failed" like the other suites; exit 0 iff
// all checks pass. Expected count: 62 (kept in sync with the
// expect value for stage-qa-env-qa in tools/run-tests.mjs).

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'npa-stage-qa-'));
const REAL_HARNESS = process.env.QA_HARNESS_DIR
  || path.join(os.homedir(), 'workspace', 'goals', 'goal', 'hidden_files');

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
function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}
function sha256Bytes(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}
function safeSha(p) {
  try { return fs.existsSync(p) ? sha256File(p) : null; } catch { return null; }
}

// Pins read out of the tool under test (so a pin change in the
// tool is verified against the real artifacts, not a copy here).
const TOOL_SRC = fs.readFileSync(path.join(ROOT, 'tools', 'stage-qa-env.mjs'), 'utf8');
const BGM_SHA256 = {};
for (const m of TOOL_SRC.matchAll(/'(bgm-[^']+\.mp3)': '([0-9a-f]{64})'/g)) BGM_SHA256[m[1]] = m[2];
const CDN_SHA256 = {};
for (const m of TOOL_SRC.matchAll(/'((?:build|examples)\/[^']+)': '([0-9a-f]{64})'/g)) CDN_SHA256[m[1]] = m[2];
const TARBALL_SHA256 = /THREE_TARBALL_SHA256 = '([0-9a-f]{64})'/.exec(TOOL_SRC)[1];
const BGM_FILES = Object.keys(BGM_SHA256);
const CDN_FILES = Object.keys(CDN_SHA256);

const NODE_PATH = process.env.NODE_PATH
  || (fs.existsSync('/home/hatch/qa-tools/node_modules/puppeteer') ? '/home/hatch/qa-tools/node_modules' : '');

function runTool(args, env) {
  return spawnSync('node', ['tools/stage-qa-env.mjs', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, NODE_PATH, ...(env || {}) },
    timeout: 180000,
  });
}

function fakeHarness(npaDir) {
  const dir = path.join(TMP, `harness-${Math.random().toString(36).slice(2, 8)}`);
  for (const rel of ['round23-qa/r23-harness.js', 'round23-qa/r23-browser-qa.js', 'round24-qa/r24-harness.js', 'round24-qa/r24-regression.js']) {
    const src = path.join(REAL_HARNESS, rel);
    const dst = path.join(dir, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    let text = fs.readFileSync(src, 'utf8');
    if (rel.endsWith('r24-harness.js')) {
      text = text.replace(/const\s+DIR\s*=\s*'[^']+'/, `const DIR = '${npaDir}/'`);
    }
    fs.writeFileSync(dst, text);
  }
  return dir;
}

function envFor(tag, extra = {}, cdnDir = null) {
  const base = path.join(TMP, tag);
  const npa = path.join(base, 'harness-copy');
  return {
    dir: base,
    env: {
      QA_BGM_DIR: path.join(base, 'bgm'),
      // Non-mutating cases share one pre-built mirror (below) so
      // the suite does not extract the ~40 MB tarball once per
      // case on a small /tmp. The normal and CDN cases keep their
      // own mirror so fresh builds are still exercised.
      QA_CDN_MIRROR: cdnDir || path.join(base, 'cdn-mirror-three'),
      QA_NPA_BGM_DIR: npa,
      QA_HARNESS_DIR: fakeHarness(npa),
      QA_THREE_TARBALL_FILE: path.join(TMP, 'three.tgz'),
      ...extra,
    },
  };
}
function bgmOk(dir) {
  return BGM_FILES.every((f) => {
    const p = path.join(dir, f);
    return fs.existsSync(p) && sha256File(p) === BGM_SHA256[f];
  });
}
function cdnOk(dir) {
  return CDN_FILES.every((f) => {
    const p = path.join(dir, f);
    return fs.existsSync(p) && sha256File(p) === CDN_SHA256[f];
  });
}
function harnessInSync(dir) {
  const files = ['index.html', 'styles.css', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'game.js', 'sw.js', 'manifest.webmanifest',
    'portraits.js', 'sprites2.js', 'noise-v4.js', 'developer-portal.js', 'opening.js', 'Untitled.mp3', ...BGM_FILES];
  return files.every((f) => {
    const src = BGM_FILES.includes(f) ? path.join(dir, '..', 'bgm', f) : path.join(ROOT, f);
    const dst = path.join(dir, f);
    return fs.existsSync(dst) && fs.existsSync(src) && fs.readFileSync(src).equals(fs.readFileSync(dst));
  }) && fs.existsSync(path.join(dir, 'icons'));
}

let fixtureReady = false;
try {
  // --- Setup: download the real tarball fixture once, hash-verified.
  const res = await fetch('https://registry.npmjs.org/three/-/three-0.160.0.tgz');
  if (!res.ok) throw new Error(`tarball fixture download failed: HTTP ${res.status}`);
  const tgz = Buffer.from(await res.arrayBuffer());
  if (sha256Bytes(tgz) !== TARBALL_SHA256) throw new Error('tarball fixture SHA-256 mismatch against the pinned value');
  fs.writeFileSync(path.join(TMP, 'three.tgz'), tgz);
  fixtureReady = true;
  check('setup: tarball fixture is the pinned three@0.160.0 tarball', true);
} catch (e) {
  check('setup: tarball fixture is the pinned three@0.160.0 tarball', false, e.message);
}

if (fixtureReady) {
  // Shared CDN mirror for the cases that only read it (the
  // normal and CDN cases build their own, see envFor).
  const shared = envFor('shared-cdn');
  const rShared = runTool([], shared.env);
  check('setup: shared CDN mirror built', rShared.status === 0 && cdnOk(shared.env.QA_CDN_MIRROR), `status=${rShared.status}`);
  const SHARED_CDN = shared.env.QA_CDN_MIRROR;

  // --- Normal build + re-run + --check (R07: mirror name is NOT 'package').
  {
    const { dir, env } = envFor('normal');
    const r1 = runTool([], env);
    check('normal build exits 0', r1.status === 0, `status=${r1.status} out=${(r1.stdout + r1.stderr).slice(-300)}`);
    check('normal build: 5 BGM files staged with pinned hashes', bgmOk(env.QA_BGM_DIR));
    check('normal build: 11 CDN files staged with pinned hashes', cdnOk(env.QA_CDN_MIRROR));
    check('normal build: CDN mirror name need not end in package (R07)',
      path.basename(env.QA_CDN_MIRROR) === 'cdn-mirror-three' && cdnOk(env.QA_CDN_MIRROR));
    check('normal build: harness staging copy in sync with checkout', harnessInSync(env.QA_NPA_BGM_DIR));
    const mtimes = BGM_FILES.map((f) => fs.statSync(path.join(env.QA_BGM_DIR, f)).mtimeMs);
    const r2 = runTool([], env);
    const mtimes2 = BGM_FILES.map((f) => fs.statSync(path.join(env.QA_BGM_DIR, f)).mtimeMs);
    check('re-run exits 0 and does not rewrite in-sync files', r2.status === 0 && mtimes.every((t, i) => t === mtimes2[i]));
    const rc = runTool(['--check'], env);
    check('--check passes on a built environment', rc.status === 0, `status=${rc.status}`);
    void dir;
  }

  // --- --check on an empty env: fails, writes nothing; unknown arg: exit 64.
  {
    const { env } = envFor('empty');
    const before = fs.existsSync(env.QA_BGM_DIR) || fs.existsSync(env.QA_CDN_MIRROR) || fs.existsSync(env.QA_NPA_BGM_DIR);
    const rc = runTool(['--check'], env);
    const after = fs.existsSync(env.QA_BGM_DIR) || fs.existsSync(env.QA_CDN_MIRROR) || fs.existsSync(env.QA_NPA_BGM_DIR);
    check('--check on an empty environment exits non-zero', rc.status !== 0, `status=${rc.status}`);
    check('--check writes nothing (no staging dirs created)', !before && !after);
    const ru = runTool(['--bogus'], env);
    const after2 = fs.existsSync(env.QA_BGM_DIR) || fs.existsSync(env.QA_CDN_MIRROR) || fs.existsSync(env.QA_NPA_BGM_DIR);
    check('unknown argument is a usage error, exit 64', ru.status === 64 && ru.stderr.includes('usage:'), `status=${ru.status}`);
    check('unknown argument writes nothing', !after2);
  }

  // --- BGM missing / mismatch via the external master (R02 hash gate).
  {
    const { env } = envFor('bgm-external', {}, SHARED_CDN);
    const ok = runTool([], env);
    check('BGM external-case setup: build exits 0', ok.status === 0, `status=${ok.status}`);
    const beforeHashes = BGM_FILES.map((f) => sha256File(path.join(env.QA_BGM_DIR, f)));
    const emptySrc = path.join(TMP, 'bgm-empty-src');
    fs.mkdirSync(emptySrc, { recursive: true });
    const rMiss = runTool([], { ...env, QA_BGM_SOURCE: 'external', QA_BGM_SRC: emptySrc });
    check('BGM missing from external master: non-zero exit', rMiss.status !== 0, `status=${rMiss.status}`);
    check('BGM missing: existing staging preserved',
      BGM_FILES.every((f, i) => sha256File(path.join(env.QA_BGM_DIR, f)) === beforeHashes[i]));
    const badSrc = path.join(TMP, 'bgm-bad-src');
    fs.mkdirSync(badSrc, { recursive: true });
    for (const f of BGM_FILES) fs.copyFileSync(path.join(env.QA_BGM_DIR, f), path.join(badSrc, f));
    fs.writeFileSync(path.join(badSrc, 'bgm-title.mp3'), Buffer.from('tampered, not the repo audio'));
    const rBad = runTool([], { ...env, QA_BGM_SOURCE: 'external', QA_BGM_SRC: badSrc });
    check('BGM hash mismatch from external master: non-zero exit', rBad.status !== 0, `status=${rBad.status}`);
    check('BGM mismatch: existing staging preserved',
      BGM_FILES.every((f, i) => sha256File(path.join(env.QA_BGM_DIR, f)) === beforeHashes[i]));
  }

  // --- CDN missing recovery, and tarball hash failure preserving the mirror.
  {
    const { env } = envFor('cdn');
    const r1 = runTool([], env);
    check('CDN-missing setup: build exits 0', r1.status === 0, `status=${r1.status}`);
    if (r1.status === 0) {
    // Delete the mirror and rebuild from the fixture tarball alone.
    fs.rmSync(env.QA_CDN_MIRROR, { recursive: true, force: true });
    const r2 = runTool([], env);
    check('CDN mirror missing: rebuilt from the pinned tarball', r2.status === 0 && cdnOk(env.QA_CDN_MIRROR), `status=${r2.status}`);
    // Corrupt one file so the tool must re-acquire, then hand it a
    // tampered tarball: it must fail and leave the rest untouched.
    fs.rmSync(path.join(env.QA_CDN_MIRROR, 'examples', 'jsm', 'shaders', 'OutputShader.js'), { force: true });
    const remaining = CDN_FILES.filter((f) => f !== 'examples/jsm/shaders/OutputShader.js')
      .map((f) => safeSha(path.join(env.QA_CDN_MIRROR, f)));
    const badTgz = path.join(TMP, 'three-bad.tgz');
    const good = fs.readFileSync(path.join(TMP, 'three.tgz'));
    fs.writeFileSync(badTgz, Buffer.concat([good, Buffer.from('x')]));
    const r3 = runTool([], { ...env, QA_THREE_TARBALL_FILE: badTgz });
    check('tarball hash mismatch: non-zero exit', r3.status !== 0, `status=${r3.status}`);
    check('tarball hash mismatch: existing mirror preserved (no wipe)',
      CDN_FILES.filter((f) => f !== 'examples/jsm/shaders/OutputShader.js')
        .every((f, i) => safeSha(path.join(env.QA_CDN_MIRROR, f)) === remaining[i])
        && !fs.existsSync(path.join(env.QA_CDN_MIRROR, 'examples', 'jsm', 'shaders', 'OutputShader.js')));
    }
  }

  // --- Dangerous destinations (R01): must refuse, must not write.
  {
    const { env } = envFor('danger');
    const homeMarker = path.join(os.homedir(), 'bgm-title.mp3');
    const rHome = runTool([], { ...env, QA_BGM_DIR: os.homedir() });
    check('dangerous destination $HOME is refused', rHome.status !== 0 && !fs.existsSync(homeMarker), `status=${rHome.status}`);
    const rRoot = runTool([], { ...env, QA_BGM_DIR: ROOT });
    check('dangerous destination (repo root) is refused', rRoot.status !== 0, `status=${rRoot.status}`);
    const rTmp = runTool([], { ...env, QA_BGM_DIR: os.tmpdir() });
    check('dangerous destination (/tmp itself) is refused', rTmp.status !== 0, `status=${rTmp.status}`);
    const link = path.join(TMP, 'link-to-home');
    try { fs.symlinkSync(os.homedir(), link); } catch { /* already exists */ }
    const rLink = runTool([], { ...env, QA_BGM_DIR: link });
    check('dangerous destination (symlink to $HOME) is refused', rLink.status !== 0 && !fs.existsSync(homeMarker), `status=${rLink.status}`);
  }

  // --- Stale harness copy: --check reports it, a build refreshes it.
  {
    const { env } = envFor('harness-stale', {}, SHARED_CDN);
    const r1 = runTool([], env);
    check('harness-stale setup: build exits 0', r1.status === 0, `status=${r1.status}`);
    fs.appendFileSync(path.join(env.QA_NPA_BGM_DIR, 'game.js'), '\n// stale copy\n');
    const rc = runTool(['--check'], env);
    check('stale harness copy: --check exits non-zero', rc.status !== 0, `status=${rc.status}`);
    const r2 = runTool([], env);
    check('stale harness copy: build refreshes it into sync',
      r2.status === 0 && fs.readFileSync(path.join(env.QA_NPA_BGM_DIR, 'game.js')).equals(fs.readFileSync(path.join(ROOT, 'game.js'))),
      `status=${r2.status}`);
  }

  // --- Harness DIR mismatch, and Puppeteer unresolvable (R04).
  {
    const base = path.join(TMP, 'harness-dir');
    const npa = path.join(base, 'harness-copy');
    const wrongHarness = path.join(TMP, 'harness-wrong');
    fs.mkdirSync(path.join(wrongHarness, 'round23-qa'), { recursive: true });
    fs.mkdirSync(path.join(wrongHarness, 'round24-qa'), { recursive: true });
    for (const rel of ['round23-qa/r23-harness.js', 'round23-qa/r23-browser-qa.js', 'round24-qa/r24-regression.js']) {
      fs.copyFileSync(path.join(REAL_HARNESS, rel), path.join(wrongHarness, rel));
    }
    const r24 = fs.readFileSync(path.join(REAL_HARNESS, 'round24-qa', 'r24-harness.js'), 'utf8')
      .replace(/const\s+DIR\s*=\s*'[^']+'/, "const DIR = '/nowhere/staging/'");
    fs.writeFileSync(path.join(wrongHarness, 'round24-qa', 'r24-harness.js'), r24);
    const env = {
      QA_BGM_DIR: path.join(base, 'bgm'),
      QA_CDN_MIRROR: path.join(base, 'cdn'),
      QA_NPA_BGM_DIR: npa,
      QA_HARNESS_DIR: wrongHarness,
      QA_THREE_TARBALL_FILE: path.join(TMP, 'three.tgz'),
    };
    const rc = runTool(['--check'], env);
    check('harness DIR mismatch: --check exits non-zero', rc.status !== 0, `status=${rc.status}`);
    const { env: env2 } = envFor('puppeteer-missing', {}, SHARED_CDN);
    const r2 = runTool([], env2);
    check('puppeteer setup: build exits 0', r2.status === 0, `status=${r2.status}`);
    const rp = runTool(['--check'], { ...env2, NODE_PATH: path.join(TMP, 'no-such-node-path'), PUPPETEER_PATH: '' });
    // PUPPETEER_PATH='' falls back to 'puppeteer' via NODE_PATH, which
    // points nowhere here, so the pre-verification must fail.
    check('Puppeteer unresolvable: --check exits non-zero', rp.status !== 0, `status=${rp.status}`);
  }

  // --- R09: a foreign destination (no marker, content does not
  // verify) is refused and left byte-for-byte untouched.
  {
    const { env } = envFor('foreign', {}, SHARED_CDN);
    fs.mkdirSync(env.QA_BGM_DIR, { recursive: true });
    fs.writeFileSync(path.join(env.QA_BGM_DIR, 'keep-me.txt'), 'not staged by the tool\n');
    const r = runTool([], env);
    check('foreign destination (no marker, unverifiable): non-zero exit', r.status !== 0, `status=${r.status}`);
    check('foreign destination left untouched',
      fs.readFileSync(path.join(env.QA_BGM_DIR, 'keep-me.txt'), 'utf8') === 'not staged by the tool\n'
        && !fs.existsSync(path.join(env.QA_BGM_DIR, 'bgm-title.mp3')));
  }

  // --- R09: a verifiable destination without a marker is adopted
  // (marker written), not silently replaced.
  {
    const { env } = envFor('adopt', {}, SHARED_CDN);
    fs.mkdirSync(env.QA_BGM_DIR, { recursive: true });
    for (const f of BGM_FILES) fs.copyFileSync(path.join(ROOT, f), path.join(env.QA_BGM_DIR, f));
    const rc = runTool(['--check'], env);
    check('adoptable BGM dir: --check reports it as not yet tool-managed',
      rc.status !== 0 && rc.stdout.includes('not marked as tool-managed'), `status=${rc.status}`);
    const r = runTool([], env);
    check('adoption build exits 0 and writes the management marker',
      r.status === 0 && fs.existsSync(path.join(env.QA_BGM_DIR, '.stage-qa-env-managed.json')), `status=${r.status}`);
    const rc2 = runTool(['--check'], env);
    check('--check passes after adoption', rc2.status === 0, `status=${rc2.status}`);
  }

  // --- R09: the three outputs must be pairwise disjoint.
  {
    const { env } = envFor('overlap-same');
    const same = path.join(TMP, 'overlap-same', 'one-dir');
    const r = runTool([], { ...env, QA_BGM_DIR: same, QA_CDN_MIRROR: same });
    check('identical BGM/CDN outputs are refused', r.status !== 0, `status=${r.status}`);
    check('identical outputs: nothing was created', !fs.existsSync(same));
    const { env: env2 } = envFor('overlap-nested');
    const r2 = runTool([], { ...env2, QA_CDN_MIRROR: path.join(env2.QA_BGM_DIR, 'cdn-inside-bgm') });
    check('nested outputs (CDN inside BGM) are refused', r2.status !== 0, `status=${r2.status}`);
    check('nested outputs: nothing was created', !fs.existsSync(env2.QA_BGM_DIR));
  }

  // --- R09: swap failure safety. An fs.renameSync fault-injection
  // hook is loaded ONLY into the child tool process (NODE_OPTIONS
  // --require, hook file in this suite's temp dir): 'evacuate'
  // fails the rename of the original into the backup path,
  // 'install' fails the rename of the staging dir into place.
  {
    const hook = path.join(TMP, 'rename-fail-hook.cjs');
    fs.writeFileSync(hook, [
      "const fs = require('node:fs');",
      'const orig = fs.renameSync;',
      'fs.renameSync = function (src, dst, ...rest) {',
      "  const mode = process.env.STAGE_QA_FAIL_RENAME || '';",
      '  const s = String(src); const d = String(dst);',
      "  if (mode === 'evacuate' && d.includes('.stage-qa-backup-')) throw new Error('injected evacuation failure');",
      "  if (mode === 'install' && s.includes('.stage-qa-bgm-')) throw new Error('injected install failure');",
      '  return orig.call(this, src, dst, ...rest);',
      '};',
      '',
    ].join('\n'));
    const { env } = envFor('swap-fail', {}, SHARED_CDN);
    const r0 = runTool([], env);
    check('swap-failure setup: build exits 0', r0.status === 0, `status=${r0.status}`);
    // Corrupt one staged file so the next build must swap BGM in.
    fs.appendFileSync(path.join(env.QA_BGM_DIR, 'bgm-title.mp3'), 'x');
    const snapshot = () => Object.fromEntries(
      fs.readdirSync(env.QA_BGM_DIR).sort().map((f) => [f, safeSha(path.join(env.QA_BGM_DIR, f))]));
    const before = snapshot();
    const rEvac = runTool([], { ...env, NODE_OPTIONS: `--require ${hook}`, STAGE_QA_FAIL_RENAME: 'evacuate' });
    check('swap evacuation failure: non-zero exit', rEvac.status !== 0, `status=${rEvac.status}`);
    check('swap evacuation failure: original directory untouched',
      JSON.stringify(snapshot()) === JSON.stringify(before));
    const rInst = runTool([], { ...env, NODE_OPTIONS: `--require ${hook}`, STAGE_QA_FAIL_RENAME: 'install' });
    check('swap install failure: non-zero exit', rInst.status !== 0, `status=${rInst.status}`);
    check('swap install failure: original directory restored byte-for-byte',
      JSON.stringify(snapshot()) === JSON.stringify(before));
  }

  // --- F1: an unmanaged file mixed into a MANAGED BGM dir must
  // refuse the rebuild (not be deleted along with the backup).
  {
    const { env } = envFor('unmanaged-bgm', {}, SHARED_CDN);
    const r0 = runTool([], env);
    check('unmanaged-file setup (BGM): build exits 0', r0.status === 0, `status=${r0.status}`);
    fs.writeFileSync(path.join(env.QA_BGM_DIR, 'my-notes.txt'), 'do not delete\n');
    fs.appendFileSync(path.join(env.QA_BGM_DIR, 'bgm-title.mp3'), 'x'); // force a rebuild attempt
    const staleSha = sha256File(path.join(env.QA_BGM_DIR, 'bgm-title.mp3'));
    const r = runTool([], env);
    check('unmanaged file in managed BGM dir: rebuild refused (non-zero exit)', r.status !== 0, `status=${r.status}`);
    check('unmanaged file preserved; stale BGM content left untouched',
      fs.readFileSync(path.join(env.QA_BGM_DIR, 'my-notes.txt'), 'utf8') === 'do not delete\n'
        && sha256File(path.join(env.QA_BGM_DIR, 'bgm-title.mp3')) === staleSha);
  }

  // --- F1: an unmanaged file mixed into an ADOPTABLE BGM dir
  // (content verifies, no marker) refuses the adoption itself.
  {
    const { env } = envFor('adopt-unmanaged', {}, SHARED_CDN);
    fs.mkdirSync(env.QA_BGM_DIR, { recursive: true });
    for (const f of BGM_FILES) fs.copyFileSync(path.join(ROOT, f), path.join(env.QA_BGM_DIR, f));
    fs.writeFileSync(path.join(env.QA_BGM_DIR, 'extra.dat'), 'extra\n');
    const r = runTool([], env);
    check('adoption with an unmanaged file mixed in: refused (non-zero exit)', r.status !== 0, `status=${r.status}`);
    check('adoption refused: no marker written, every file untouched',
      !fs.existsSync(path.join(env.QA_BGM_DIR, '.stage-qa-env-managed.json'))
        && fs.readFileSync(path.join(env.QA_BGM_DIR, 'extra.dat'), 'utf8') === 'extra\n'
        && bgmOk(env.QA_BGM_DIR));
  }

  // --- F1: an unmanaged file in the CDN mirror refuses the
  // rebuild and survives; the rest of the mirror is untouched.
  {
    const { env } = envFor('unmanaged-cdn');
    const r0 = runTool([], env);
    check('unmanaged-file setup (CDN): build exits 0', r0.status === 0, `status=${r0.status}`);
    if (r0.status === 0) {
      fs.writeFileSync(path.join(env.QA_CDN_MIRROR, 'keep.txt'), 'mine\n');
      fs.rmSync(path.join(env.QA_CDN_MIRROR, 'examples', 'jsm', 'shaders', 'OutputShader.js'), { force: true }); // force a rebuild attempt
      const r = runTool([], env);
      check('unmanaged file in CDN mirror: rebuild refused (non-zero exit)', r.status !== 0, `status=${r.status}`);
      check('unmanaged file preserved; mirror otherwise untouched',
        fs.readFileSync(path.join(env.QA_CDN_MIRROR, 'keep.txt'), 'utf8') === 'mine\n'
          && !fs.existsSync(path.join(env.QA_CDN_MIRROR, 'examples', 'jsm', 'shaders', 'OutputShader.js'))
          && fs.existsSync(path.join(env.QA_CDN_MIRROR, 'build', 'three.module.js')));
    }
  }

  // --- F1: an unmanaged file in the harness staging copy
  // refuses the refresh and survives; the stale copy is kept.
  {
    const { env } = envFor('unmanaged-harness', {}, SHARED_CDN);
    const r0 = runTool([], env);
    check('unmanaged-file setup (harness): build exits 0', r0.status === 0, `status=${r0.status}`);
    fs.writeFileSync(path.join(env.QA_NPA_BGM_DIR, 'scratch.txt'), 'mine\n');
    fs.appendFileSync(path.join(env.QA_NPA_BGM_DIR, 'game.js'), '\n// stale\n');
    const r = runTool([], env);
    check('unmanaged file in harness copy: refresh refused (non-zero exit)', r.status !== 0, `status=${r.status}`);
    check('unmanaged file preserved; stale harness copy left untouched',
      fs.readFileSync(path.join(env.QA_NPA_BGM_DIR, 'scratch.txt'), 'utf8') === 'mine\n'
        && fs.readFileSync(path.join(env.QA_NPA_BGM_DIR, 'game.js'), 'utf8').endsWith('// stale\n'));
  }

  // --- F2: backup-removal failure AFTER a successful swap.
  // An fs.rmSync fault-injection hook (child process only)
  // makes removing the .stage-qa-backup-* directory throw.
  // The swap must still succeed: exit 0, the NEW environment
  // in place, a WARNING naming the leftover backup, and the
  // backup itself still holding the previous environment.
  {
    const hook = path.join(TMP, 'rm-fail-hook.cjs');
    fs.writeFileSync(hook, [
      "const fs = require('node:fs');",
      'const orig = fs.rmSync;',
      'fs.rmSync = function (p, ...rest) {',
      "  if (String(p).includes('.stage-qa-backup-')) throw new Error('injected backup-removal failure');",
      '  return orig.call(this, p, ...rest);',
      '};',
      '',
    ].join('\n'));
    const { env } = envFor('backup-rm-fail', {}, SHARED_CDN);
    const r0 = runTool([], env);
    check('backup-removal-failure setup: build exits 0', r0.status === 0, `status=${r0.status}`);
    fs.appendFileSync(path.join(env.QA_BGM_DIR, 'bgm-title.mp3'), 'x'); // force a swap
    const r = runTool([], { ...env, NODE_OPTIONS: `--require ${hook}` });
    const parent = path.dirname(env.QA_BGM_DIR);
    const leftovers = fs.readdirSync(parent).filter((n) => n.startsWith('.stage-qa-backup-'));
    check('backup removal failure: build still exits 0 (warning, not a failure)', r.status === 0, `status=${r.status} out=${(r.stdout + r.stderr).slice(-300)}`);
    check('backup removal failure: NEW environment is in place (not rolled back)', bgmOk(env.QA_BGM_DIR));
    check('backup removal failure: warning names the leftover backup location',
      r.stdout.includes('WARNING') && leftovers.length === 1 && r.stdout.includes(leftovers[0]),
      `leftovers=${leftovers.join(',')}`);
    check('backup removal failure: leftover backup still holds the previous environment',
      leftovers.length === 1 && fs.existsSync(path.join(parent, leftovers[0], 'bgm-title.mp3')));
  }
}

try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* best effort */ }

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
