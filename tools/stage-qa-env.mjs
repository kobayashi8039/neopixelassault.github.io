#!/usr/bin/env node
// Neo Pixel Assault — reproducible QA staging setup (v27 Phase 2.5).
//
// Builds the "complete staging environment" that
// docs/dev-efficiency/testing.md defines, from sources that are
// either in this repo or pinned:
//
//   1. BGM staging (QA_BGM_DIR, default <tmp>/bgm-assets):
//      the five bgm-*.mp3, copied from QA_BGM_SRC (default:
//      ~/workspace/goals/goal/files/bgm-web — the loudness-matched
//      web versions the user uploaded to the live repo). The
//      files are NOT in this branch's tree (binary push limits),
//      so qa-lib's stageSite() can only stage them when this
//      directory exists. Missing source files are a hard error:
//      a partial BGM set is exactly the "author verification"
//      environment that masked the audio-suite premise defects.
//
//   2. CDN mirror (QA_CDN_MIRROR, default <tmp>/cdn-mirror/package):
//      the three@0.160.0 npm package layout (build/ +
//      examples/jsm/). Source: the official npm registry
//      tarball, version-pinned — the same Three.js the game
//      itself pins on jsdelivr. The sandbox's headless Chromium
//      cannot reach the CDN, so qa-lib answers CDN requests
//      from this byte-identical mirror instead. The tarball is
//      data for request interception; nothing in it is executed
//      outside the game's own test pages.
//
//   3. VM harness staging copy (QA_NPA_BGM_DIR, default:
//      ~/workspace/projects/npa-bgm): the servable site copied
//      from THIS checkout plus the BGM files. The r24 harness
//      loads game files from this fixed directory; refreshing
//      it from the checkout is what keeps run-tests' R04
//      fingerprint verification (SHA-256 vs the checkout)
//      meaningful instead of stale.
//
// Usage:
//   node tools/stage-qa-env.mjs [--check]
//
// --check verifies the environment without writing anything
// and exits non-zero listing what is missing or stale.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOME = os.homedir();
const TMP = os.tmpdir();

const BGM_FILES = ['bgm-title.mp3', 'bgm-descent.mp3', 'bgm-ascension.mp3', 'bgm-abyss.mp3', 'bgm-boss.mp3'];
const BGM_SRC = process.env.QA_BGM_SRC || path.join(HOME, 'workspace', 'goals', 'goal', 'files', 'bgm-web');
const BGM_DIR = process.env.QA_BGM_DIR || path.join(TMP, 'bgm-assets');
const CDN_MIRROR = process.env.QA_CDN_MIRROR || path.join(TMP, 'cdn-mirror', 'package');
const THREE_VERSION = '0.160.0';
const THREE_TARBALL_URL = `https://registry.npmjs.org/three/-/three-${THREE_VERSION}.tgz`;
const NPA_BGM_DIR = process.env.QA_NPA_BGM_DIR || path.join(HOME, 'workspace', 'projects', 'npa-bgm');
// The servable site, mirroring qa-lib's SITE_FILES / SITE_DIRS.
const SITE_FILES = [
  'index.html', 'styles.css', 'game.js', 'sw.js', 'manifest.webmanifest',
  'portraits.js', 'sprites2.js', 'noise-v4.js', 'developer-portal.js',
  'opening.js', 'Untitled.mp3',
];
// Only icons/ is mirrored here: the harness copy's established
// shape. (opening-demo is staged by qa-lib from the repo itself
// for the browser suites; the VM harness never loads it.)
const SITE_DIRS = ['icons'];

const checkOnly = process.argv.includes('--check');
const problems = [];
const note = (msg) => console.log(`  ${msg}`);
const problem = (msg) => { problems.push(msg); console.log(`  MISSING/STALE: ${msg}`); };

function sameBytes(a, b) {
  try {
    return fs.readFileSync(a).equals(fs.readFileSync(b));
  } catch {
    return false;
  }
}

// --- 1. BGM staging -------------------------------------------------
console.log(`[1/3] BGM staging -> ${BGM_DIR} (source: ${BGM_SRC})`);
for (const f of BGM_FILES) {
  const src = path.join(BGM_SRC, f);
  const dst = path.join(BGM_DIR, f);
  if (!fs.existsSync(src)) { problem(`BGM source not found: ${src}`); continue; }
  if (fs.existsSync(dst) && sameBytes(src, dst)) { note(`ok: ${f} already staged`); continue; }
  if (checkOnly) { problem(`BGM not staged (or stale): ${dst}`); continue; }
  fs.mkdirSync(BGM_DIR, { recursive: true });
  fs.copyFileSync(src, dst);
  note(`staged: ${f}`);
}

// --- 2. CDN mirror ----------------------------------------------------
console.log(`[2/3] CDN mirror -> ${CDN_MIRROR} (three@${THREE_VERSION})`);
function cdnOk() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(CDN_MIRROR, 'package.json'), 'utf8'));
    return pkg.name === 'three' && pkg.version === THREE_VERSION
      && fs.existsSync(path.join(CDN_MIRROR, 'build', 'three.module.js'))
      && fs.existsSync(path.join(CDN_MIRROR, 'examples', 'jsm'));
  } catch {
    return false;
  }
}
if (cdnOk()) {
  note('ok: mirror present with build/ and examples/jsm/');
} else if (checkOnly) {
  problem(`CDN mirror missing or incomplete at ${CDN_MIRROR}`);
} else {
  const tgz = path.join(TMP, `three-${THREE_VERSION}.tgz`);
  console.log(`  downloading ${THREE_TARBALL_URL}`);
  const res = await fetch(THREE_TARBALL_URL);
  if (!res.ok) throw new Error(`tarball download failed: HTTP ${res.status}`);
  fs.writeFileSync(tgz, Buffer.from(await res.arrayBuffer()));
  fs.rmSync(CDN_MIRROR, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(CDN_MIRROR), { recursive: true });
  execFileSync('tar', ['xzf', tgz, '-C', path.dirname(CDN_MIRROR)]);
  fs.rmSync(tgz, { force: true });
  if (!cdnOk()) throw new Error('CDN mirror extraction did not produce the expected layout');
  note('ok: mirror extracted and layout verified');
}

// --- 3. VM harness staging copy ---------------------------------------
console.log(`[3/3] VM harness staging copy -> ${NPA_BGM_DIR} (from this checkout + BGM)`);
for (const f of [...SITE_FILES, ...BGM_FILES]) {
  const src = BGM_FILES.includes(f) ? path.join(BGM_DIR, f) : path.join(ROOT, f);
  const dst = path.join(NPA_BGM_DIR, f);
  if (!fs.existsSync(src)) { problem(`staging source not found: ${src}`); continue; }
  if (fs.existsSync(dst) && sameBytes(src, dst)) { note(`ok: ${f} in sync`); continue; }
  if (checkOnly) { problem(`harness staging copy stale: ${dst}`); continue; }
  fs.mkdirSync(NPA_BGM_DIR, { recursive: true });
  fs.copyFileSync(src, dst);
  note(`refreshed: ${f}`);
}
for (const d of SITE_DIRS) {
  const src = path.join(ROOT, d);
  const dst = path.join(NPA_BGM_DIR, d);
  if (!fs.existsSync(src)) continue;
  if (checkOnly) {
    // Directory freshness is covered by the per-file fingerprint
    // check in run-tests for the files the harness actually loads;
    // here we only require presence.
    if (!fs.existsSync(dst)) problem(`harness staging dir missing: ${dst}`);
    else note(`ok: ${d}/ present`);
    continue;
  }
  fs.cpSync(src, dst, { recursive: true, force: true });
  note(`refreshed: ${d}/`);
}

if (problems.length) {
  console.log(`\nstage-qa-env: ${problems.length} problem(s)${checkOnly ? ' (check only, nothing written)' : ''}`);
  process.exit(1);
}
console.log('\nstage-qa-env: complete staging environment is in place');
