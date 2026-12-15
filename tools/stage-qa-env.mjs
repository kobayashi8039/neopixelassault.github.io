#!/usr/bin/env node
// Neo Pixel Assault — reproducible QA staging setup (v27 Phase 2.5,
// hardened by the PR #4 review fixes R01–R04, R07, the final
// fixes R09–R10, and the PR #4 final-review conditions F1–F2
// (97/100, conditional approval)).
//
// Builds the "complete staging environment" that
// docs/dev-efficiency/testing.md defines, from sources that are
// either in this repo or pinned:
//
//   1. BGM staging (QA_BGM_DIR, default <tmp>/bgm-assets):
//      the five bgm-*.mp3. PRIMARY SOURCE is the Git checkout
//      itself (R02): the files ARE in this branch's tree, so the
//      tool reads each blob from HEAD (`git cat-file -p
//      HEAD:bgm-*.mp3`) and verifies its SHA-256 against the
//      pinned values below. The external master
//      (QA_BGM_SRC, default ~/workspace/goals/goal/files/bgm-web)
//      is only a fallback — used when the blobs are not in HEAD
//      (e.g. a shallow/partial checkout) — and a file from it is
//      accepted ONLY if its SHA-256 matches the pinned repo hash
//      (R02). QA_BGM_SOURCE=checkout|external forces one source
//      (the external path is what the tool's own tests use to
//      prove the hash gate). A missing or mismatched BGM file is
//      a hard error; the existing staging is left untouched.
//
//   2. CDN mirror (QA_CDN_MIRROR, default <tmp>/cdn-mirror/package):
//      the three@0.160.0 npm package layout (build/ +
//      examples/jsm/). QA_CDN_MIRROR names the package directory
//      itself (R07): any safe directory name works, it need not
//      end in `package`. Source: the official npm registry
//      tarball, version-pinned, whose SHA-256 is pinned below
//      (R03). Before extraction the downloaded (or fixture)
//      tarball's hash is verified; after extraction every file
//      listed in sw.js CDN_WARMUP_URLS (11 files) is verified
//      individually against its pinned SHA-256, and the URL set
//      is cross-checked against sw.js so a drifted pin fails
//      loudly instead of silently verifying a stale set. The
//      tarball is data for request interception; nothing in it
//      is executed outside the game's own test pages.
//      QA_THREE_TARBALL_FILE points at a local tarball copy
//      instead of downloading (test/fixture override — the
//      pinned hash is still enforced); QA_THREE_TARBALL_URL
//      overrides the download URL.
//
//   3. VM harness staging copy (QA_NPA_BGM_DIR, default:
//      ~/workspace/projects/npa-bgm): the servable site copied
//      from THIS checkout plus the BGM files. The r24 harness
//      loads game files from this fixed directory; refreshing
//      it from the checkout is what keeps run-tests' R04
//      fingerprint verification (SHA-256 vs the checkout)
//      meaningful instead of stale.
//
//   4. Pre-verification (R04): --check (and the end of a build)
//      also verifies the remaining complete-environment
//      conditions — the external VM harness scripts exist and
//      point at the staging copy / this checkout, and Puppeteer
//      is resolvable (NODE_PATH / PUPPETEER_PATH). Since R10,
//      tools/run-tests.mjs runs this --check against the REAL
//      environment as an independent pre-gate (suite id
//      stage-env-gate): a full-suite RESULT: PASS requires the
//      gate to pass. That is distinct from the stage-qa-env-qa
//      suite, which is tool QA in isolated temp environments.
//
// Safety (R01): every destination is validated BEFORE any
// write or delete — resolved real path (symlinks followed),
// must lie strictly inside an allowed parent (<tmp>, or
// ~/workspace/projects, or ~/workspace/goals), must not be
// equal to or an ancestor of a protected path (the repo root,
// $HOME, <tmp> itself, ~/workspace, ~/workspace/projects,
// ~/workspace/goals, the harness dir), and must not lie inside
// the repo root or the harness dir. Everything is first built
// in a sibling staging directory and verified; only then is
// the destination swapped in by rename (old content kept as
// a backup until the swap succeeds). A download / extraction /
// verification failure therefore leaves the existing
// environment exactly as it was — the old destination is
// never deleted first.
//
// Management boundary (R09): every directory this tool creates
// carries a marker file (.stage-qa-env-managed.json). A
// pre-existing destination WITHOUT the marker is replaced
// only if its content fully verifies against the pins / the
// checkout — in that case the tool adopts it by writing the
// marker — and is otherwise REFUSED, untouched: the tool
// never replaces a directory it does not manage. The three
// output destinations must also be pairwise disjoint: no two
// may be identical, and none may contain another. swapIn()
// tracks its evacuation / installation state explicitly, so
// a failed evacuation leaves the original directory exactly
// as it was (an earlier version could delete the original
// while trying to clean up a swap that never happened).
//
// Final-review conditions (F1–F2): a swap must never make a
// file this tool does not manage disappear. Before anything
// is moved, swapIn() compares the existing destination's file
// set with the incoming staging's: a destination file that the
// new content does not contain refuses the swap, untouched.
// Where the managed file set is enumerable up front (BGM,
// harness copy), adoption applies the same rule — a directory
// with unmanaged files mixed in is not adopted. And backup
// removal after a successful install is a separate, non-fatal
// step: if it fails, the NEW environment stays in place and
// the leftover backup's location is reported as a warning.
//
// Usage:
//   node tools/stage-qa-env.mjs [--check]
//
// --check verifies the environment without writing anything
// and exits non-zero listing what is missing or stale.
// Any other argument is a usage error (exit 64).

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOME = os.homedir();
const TMP = os.tmpdir();

// --- Pinned integrity data (R02/R03) --------------------------------
// BGM SHA-256 values are the HEAD blobs of this repo (verified
// 2026-12-09: `git cat-file -p HEAD:bgm-*.mp3 | sha256sum`).
// If the repo audio ever changes, update these pins in the same
// commit as the audio change — a mismatch must fail loudly.
const BGM_FILES = ['bgm-title.mp3', 'bgm-descent.mp3', 'bgm-ascension.mp3', 'bgm-abyss.mp3', 'bgm-boss.mp3'];
const BGM_SHA256 = {
  'bgm-title.mp3': '02e961d009e76dcbd763f43419f581f97154819c1794e37cfaac67a7178f9860',
  'bgm-descent.mp3': '490a0eb34c40c2a991a74912d5a7174ce6f36c0ed7cf658a1ad937141f299768',
  'bgm-ascension.mp3': '7c746a2a949131343264b80049f1bbc04d6e569ec955c8ecce2acc0dd1cb1c5e',
  'bgm-abyss.mp3': '374b193f69bf338a4b7ca1af3e3dcf8728590bf9ae0a48bbae48ab340030bed5',
  'bgm-boss.mp3': 'ee05d7b38a51a0e93f3ec4f9ac5c6b04329e39375585c1329a95b3e0d249a93a',
};
const THREE_VERSION = '0.160.0';
const THREE_TARBALL_URL = `https://registry.npmjs.org/three/-/three-${THREE_VERSION}.tgz`;
// SHA-256 of the official three@0.160.0 tarball (downloaded and
// hashed 2026-12-09; the extracted 11 CDN files below also match
// the pre-existing /tmp mirror byte-for-byte).
const THREE_TARBALL_SHA256 = '1ee2f935c4f555814b388e87b5ef78a44856bd2e9d0feb88643a6e193fb42856';
// Per-file SHA-256 of the 11 files sw.js CDN_WARMUP_URLS names,
// as extracted from that tarball (hashed 2026-12-09).
const CDN_FILE_SHA256 = {
  'build/three.module.js': '76dea8151bc9352aef3528b4262e249b2604f62543828328db978d060d61a495',
  'examples/jsm/postprocessing/EffectComposer.js': 'd234e578618fa816955ebdc059c049c577e203e650e33cf22bde3f232c29e669',
  'examples/jsm/postprocessing/RenderPass.js': '1c90c085312871c4bcdccfcf519499c6276dd503363fcf7cb7f703add45cf4a2',
  'examples/jsm/postprocessing/UnrealBloomPass.js': '8f09315c0cec117a0ca2494d3e3586035b3c4323d6dcb037537cc51b04c3cdba',
  'examples/jsm/postprocessing/ShaderPass.js': '3b28a1ee27e0eb96c0eab137a1f442ccf127a926904eced2d51e125ec44af781',
  'examples/jsm/postprocessing/OutputPass.js': '13817fc7a87f662d29d2c5e00f44d3a4588c9afac4a372de0cacb0e44e368ffd',
  'examples/jsm/postprocessing/Pass.js': 'b3c6128340eaa37e40a6a2f1b738e894c855239417d50959759b34a2b5e89f92',
  'examples/jsm/postprocessing/MaskPass.js': '328cf7db0da5d9be83ffe39d54b01d5ac1fddf108cc98182ddbb056f5c8b537f',
  'examples/jsm/shaders/CopyShader.js': '4e3346db194db56a596cd074e9bdb39fb5eb52040c333e0d29dc4eb1324d3b1d',
  'examples/jsm/shaders/LuminosityHighPassShader.js': '3d841cc594a0c1767d1b0185720b32761a0133c5f1b70b56658e28f2fb9b7900',
  'examples/jsm/shaders/OutputShader.js': '53a52e430c27bc36ceaab8ae90a2b4af7b02672d7ee4b29d6ba3c28e09c92c2a',
};

const BGM_SRC = process.env.QA_BGM_SRC || path.join(HOME, 'workspace', 'goals', 'goal', 'files', 'bgm-web');
const BGM_DIR = process.env.QA_BGM_DIR || path.join(TMP, 'bgm-assets');
const CDN_MIRROR = process.env.QA_CDN_MIRROR || path.join(TMP, 'cdn-mirror', 'package');
const NPA_BGM_DIR = process.env.QA_NPA_BGM_DIR || path.join(HOME, 'workspace', 'projects', 'npa-bgm');
const HARNESS_DIR = process.env.QA_HARNESS_DIR
  || path.join(HOME, 'workspace', 'goals', 'goal', 'hidden_files');
const HARNESS_SCRIPTS = [
  'round23-qa/r23-harness.js',
  'round23-qa/r23-browser-qa.js',
  'round24-qa/r24-harness.js',
  'round24-qa/r24-regression.js',
];
// The servable site, mirroring qa-lib's SITE_FILES / SITE_DIRS.
const SITE_FILES = [
  'index.html', 'styles.css', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'story2.js', 'game.js', 'sw.js', 'manifest.webmanifest',
  'portraits.js', 'sprites2.js', 'noise-v4.js', 'developer-portal.js',
  'opening.js', 'Untitled.mp3',
];
// Only icons/ is mirrored here: the harness copy's established
// shape. (opening-demo is staged by qa-lib from the repo itself
// for the browser suites; the VM harness never loads it.)
const SITE_DIRS = ['icons'];

const USAGE = 'usage: node tools/stage-qa-env.mjs [--check]';
const args = process.argv.slice(2);
for (const a of args) {
  if (a !== '--check' && a !== '--help' && a !== '-h') {
    console.error(`error: unknown argument "${a}"\n${USAGE}`);
    process.exit(64);
  }
}
if (args.includes('--help') || args.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}
const checkOnly = args.includes('--check');
const problems = [];
const note = (msg) => console.log(`  ${msg}`);
const problem = (msg) => { problems.push(msg); console.log(`  MISSING/STALE: ${msg}`); };

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}
function sha256Bytes(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}
function sameBytes(a, b) {
  try {
    return fs.readFileSync(a).equals(fs.readFileSync(b));
  } catch {
    return false;
  }
}
function isInside(dir, parent) {
  const rel = path.relative(parent, dir);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

// --- R01: destination safety ----------------------------------------
// Resolve a path the way the filesystem will see it (symlinks
// followed) without requiring the path itself to exist: resolve
// the nearest existing ancestor, then append the remainder.
function resolveReal(p) {
  const abs = path.resolve(p);
  let cur = abs;
  const tail = [];
  while (!fs.existsSync(cur)) {
    tail.unshift(path.basename(cur));
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return path.join(fs.realpathSync(cur), ...tail);
}

const ALLOWED_PARENTS = [
  fs.realpathSync(TMP),
  path.join(HOME, 'workspace', 'projects'),
  path.join(HOME, 'workspace', 'goals'),
].map((p) => path.resolve(p));
const PROTECTED = [
  ROOT, HOME, TMP,
  path.join(HOME, 'workspace'),
  path.join(HOME, 'workspace', 'projects'),
  path.join(HOME, 'workspace', 'goals'),
  path.resolve(HARNESS_DIR),
].map((p) => path.resolve(p));

// Throws on any unsafe destination. A destination is safe only if
// its resolved path lies strictly inside an allowed parent, is not
// equal to / an ancestor of / inside a protected path, and is not
// inside the repo root or the harness dir.
function assertManagedDir(p, label) {
  const resolved = resolveReal(p);
  if (!ALLOWED_PARENTS.some((parent) => isInside(resolved, parent))) {
    throw new Error(`${label} is outside the allowed staging parents (<tmp>, ~/workspace/projects, ~/workspace/goals): ${p} -> ${resolved}`);
  }
  for (const prot of PROTECTED) {
    // Reject the destination being a protected path itself, or an
    // ancestor of one (wiping it would wipe the protected thing).
    // Being *inside* a protected path is fine when an allowed
    // parent covers it (e.g. /tmp/bgm-assets inside /tmp) — the
    // allowed-parent check above is what bounds that.
    if (resolved === prot || isInside(prot, resolved)) {
      throw new Error(`${label} is protected (equal to, or an ancestor of, ${prot}): ${p} -> ${resolved}`);
    }
  }
  if (isInside(resolved, ROOT)) {
    throw new Error(`${label} lies inside the repository root: ${p} -> ${resolved}`);
  }
  if (isInside(resolved, path.resolve(HARNESS_DIR))) {
    throw new Error(`${label} lies inside the VM harness directory: ${p} -> ${resolved}`);
  }
  return resolved;
}

// --- R09: management marker ------------------------------------------
// A directory is "managed" only if it carries this tool's marker
// with the matching kind. The marker is written into every staging
// directory before it is swapped in, and into an adopted directory
// at adoption time (see destState below).
const MARKER_NAME = '.stage-qa-env-managed.json';
function writeMarker(dir, kind) {
  fs.writeFileSync(path.join(dir, MARKER_NAME), `${JSON.stringify({ tool: 'stage-qa-env', kind, v: 1 })}\n`);
}
function markerKind(dir) {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(dir, MARKER_NAME), 'utf8'));
    return m && m.tool === 'stage-qa-env' ? m.kind : null;
  } catch {
    return null;
  }
}
// Classify an existing destination:
//   absent    — does not exist; the tool may create it
//   managed   — carries this tool's marker for `kind`
//   adoptable — no marker, but the content fully verifies, so the
//               tool may adopt it by writing the marker
//   foreign   — anything else (no marker and unverifiable content,
//               a marker for another kind, a non-directory): the
//               tool must REFUSE to replace it and leave it untouched
function destState(destDir, kind, contentOk) {
  if (!fs.existsSync(destDir)) return 'absent';
  if (!fs.statSync(destDir).isDirectory()) return 'foreign';
  if (markerKind(destDir) === kind) return 'managed';
  if (markerKind(destDir) !== null) return 'foreign';
  return contentOk ? 'adoptable' : 'foreign';
}

// All files under a directory, as '/'-joined relative paths
// (files only; a symlink to a directory counts as one entry).
function listRelFiles(dir, prefix = '') {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...listRelFiles(path.join(dir, ent.name), rel));
    else out.push(rel);
  }
  return out;
}

// Swap a fully built + verified staging directory into place.
// The old destination (if any) is renamed aside first and only
// removed once the new one is in place; on any failure the old
// destination is restored, so a failed swap never loses the
// existing environment.
//
// R09: the cleanup is driven by explicit state. The original is
// deleted ONLY when the new content was actually installed in
// its place; if the evacuation rename itself fails, nothing at
// the destination is touched at all.
//
// F1: before anything is moved, the existing destination's
// file set is compared with the incoming staging's. A file
// that exists at the destination but not in the new content
// is not managed by this tool, and replacing the directory
// would delete it along with the backup — so the swap is
// REFUSED, before any rename, with the directory untouched.
//
// F2: removing the backup after a successful install is a
// separate step AFTER the swap proper. Its failure must not
// roll anything back: the new environment stays in place and
// the leftover backup is reported as a warning.
function swapIn(stagingDir, destDir, label) {
  const parent = path.dirname(destDir);
  const backup = path.join(parent, `.stage-qa-backup-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  if (fs.existsSync(destDir) && fs.statSync(destDir).isDirectory()) {
    const incoming = new Set(listRelFiles(stagingDir));
    const stray = listRelFiles(destDir).filter((rel) => !incoming.has(rel));
    if (stray.length) {
      throw new Error(`${label}: refusing to replace ${destDir} — it contains ${stray.length} file(s) not managed by this tool (${stray.slice(0, 5).join(', ')}${stray.length > 5 ? ', …' : ''}); remove or move them aside and re-run. The existing directory was left untouched`);
    }
  }
  let evacuated = false;
  let installed = false;
  try {
    if (fs.existsSync(destDir)) {
      fs.renameSync(destDir, backup);
      evacuated = true;
    }
    fs.renameSync(stagingDir, destDir);
    installed = true;
  } catch (e) {
    let restored = !evacuated;
    if (installed) {
      try { fs.rmSync(destDir, { recursive: true, force: true }); } catch { /* best effort */ }
    }
    if (evacuated) {
      try { fs.renameSync(backup, destDir); restored = true; } catch { restored = false; }
    }
    throw new Error(`${label} swap failed (${e.message}); ${evacuated ? (restored ? 'existing environment restored' : 'RESTORE FAILED — backup left at ' + backup) : 'existing environment left untouched'}`);
  }
  if (evacuated) {
    try {
      fs.rmSync(backup, { recursive: true, force: true });
    } catch (e) {
      console.log(`  WARNING: ${label}: the new environment is installed at ${destDir}, but the previous environment's backup could not be removed (${e.message}); it remains at ${backup} and can be deleted manually`);
    }
  }
}

function makeStagingSibling(destDir, label) {
  const parent = path.dirname(destDir);
  fs.mkdirSync(parent, { recursive: true });
  return fs.mkdtempSync(path.join(parent, `.stage-qa-${label}-`));
}

// --- BGM acquisition (R02) ------------------------------------------
function bgmFromCheckout(file) {
  const buf = execFileSync('git', ['-C', ROOT, 'cat-file', '-p', `HEAD:${file}`], { maxBuffer: 64 * 1024 * 1024 });
  if (sha256Bytes(buf) !== BGM_SHA256[file]) {
    throw new Error(`BGM blob hash mismatch for ${file} (HEAD blob does not match the pinned repo hash)`);
  }
  return buf;
}
function bgmFromExternal(file) {
  const srcDir = resolveReal(BGM_SRC);
  if (!fs.existsSync(srcDir) || !fs.statSync(srcDir).isDirectory()) {
    throw new Error(`BGM external source not found: ${BGM_SRC}`);
  }
  const src = path.join(srcDir, file);
  let st;
  try { st = fs.statSync(src); } catch { throw new Error(`BGM source not found: ${src}`); }
  if (!st.isFile()) throw new Error(`BGM source is not a regular file: ${src}`);
  const resolvedSrc = resolveReal(src);
  if (!isInside(resolvedSrc, srcDir) && resolvedSrc !== path.join(srcDir, file)) {
    throw new Error(`BGM source escapes its directory (symlink): ${src} -> ${resolvedSrc}`);
  }
  const buf = fs.readFileSync(src);
  if (sha256Bytes(buf) !== BGM_SHA256[file]) {
    throw new Error(`BGM external master hash mismatch for ${file}: ${src} does not match the repo audio (pinned SHA-256)`);
  }
  return buf;
}
const bgmSourceMode = process.env.QA_BGM_SOURCE || 'auto';
if (!['auto', 'checkout', 'external'].includes(bgmSourceMode)) {
  console.error(`error: QA_BGM_SOURCE must be auto, checkout, or external (got "${bgmSourceMode}")`);
  process.exit(64);
}
function acquireBgm(file) {
  // Returns { buf, via } or throws. Checkout is the primary source;
  // the external master is a fallback in auto mode only.
  if (bgmSourceMode !== 'external') {
    try {
      return { buf: bgmFromCheckout(file), via: 'git checkout (HEAD)' };
    } catch (e) {
      if (bgmSourceMode === 'checkout') throw e;
      // auto: fall through to the external master.
    }
  }
  return { buf: bgmFromExternal(file), via: `external master (${BGM_SRC})` };
}

// --- CDN verification (R03) -----------------------------------------
function cdnWarmupRels() {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const m = /const CDN_WARMUP_URLS = \[([\s\S]*?)\];/.exec(sw);
  if (!m) throw new Error('sw.js: CDN_WARMUP_URLS not found');
  const urls = [...m[1].matchAll(/'(https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/[^']+)'/g)].map((x) => x[1]);
  return urls.map((u) => u.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/', ''));
}
function verifyCdnDir(dir) {
  const errs = [];
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    if (pkg.name !== 'three' || pkg.version !== THREE_VERSION) {
      errs.push(`package.json is ${pkg.name}@${pkg.version}, expected three@${THREE_VERSION}`);
    }
  } catch (e) {
    errs.push(`package.json unreadable: ${e.message}`);
  }
  if (!fs.existsSync(path.join(dir, 'build', 'three.module.js'))) errs.push('build/three.module.js missing');
  if (!fs.existsSync(path.join(dir, 'examples', 'jsm'))) errs.push('examples/jsm/ missing');
  let rels;
  try {
    rels = cdnWarmupRels();
  } catch (e) {
    errs.push(e.message);
    return errs;
  }
  if (rels.length !== Object.keys(CDN_FILE_SHA256).length) {
    errs.push(`sw.js CDN_WARMUP_URLS has ${rels.length} entries, pinned set has ${Object.keys(CDN_FILE_SHA256).length} — pin is stale`);
  }
  for (const rel of rels) {
    if (!(rel in CDN_FILE_SHA256)) {
      errs.push(`sw.js CDN_WARMUP_URLS entry ${rel} has no pinned hash — pin is stale`);
      continue;
    }
    const p = path.join(dir, rel);
    if (!fs.existsSync(p)) { errs.push(`CDN file missing: ${rel}`); continue; }
    if (sha256File(p) !== CDN_FILE_SHA256[rel]) errs.push(`CDN file hash mismatch: ${rel}`);
  }
  for (const rel of Object.keys(CDN_FILE_SHA256)) {
    if (!rels.includes(rel)) errs.push(`pinned CDN file ${rel} is no longer in sw.js CDN_WARMUP_URLS — pin is stale`);
  }
  return errs;
}
function cdnOk(dir) {
  return verifyCdnDir(dir).length === 0;
}

// --- R04: harness + Puppeteer pre-verification -----------------------
function verifyHarness() {
  const errs = [];
  for (const rel of HARNESS_SCRIPTS) {
    if (!fs.existsSync(path.join(HARNESS_DIR, rel))) errs.push(`VM harness script missing: ${path.join(HARNESS_DIR, rel)}`);
  }
  // r24 loads from the staging copy; r23 loads from this checkout.
  // If either script points elsewhere, the staged copy is not what
  // the harness actually exercises.
  try {
    const r24 = fs.readFileSync(path.join(HARNESS_DIR, 'round24-qa', 'r24-harness.js'), 'utf8');
    const dm = /const\s+DIR\s*=\s*'([^']+)'/.exec(r24);
    const want = NPA_BGM_DIR.endsWith('/') ? NPA_BGM_DIR : `${NPA_BGM_DIR}/`;
    if (!dm) errs.push('r24 harness target unverifiable: no `const DIR = ...`');
    else if (dm[1] !== want && dm[1] !== NPA_BGM_DIR) errs.push(`r24 harness DIR is ${dm[1]}, staging copy is ${want} — harness would not load the staged copy`);
  } catch (e) {
    errs.push(`cannot read r24 harness: ${e.message}`);
  }
  try {
    const r23 = fs.readFileSync(path.join(HARNESS_DIR, 'round23-qa', 'r23-harness.js'), 'utf8');
    const dm = /const\s+DIR\s*=\s*'([^']+)'/.exec(r23);
    const want = ROOT.endsWith('/') ? ROOT : `${ROOT}/`;
    if (!dm) errs.push('r23 harness target unverifiable: no `const DIR = ...`');
    else if (dm[1] !== want && dm[1] !== ROOT) errs.push(`r23 harness DIR is ${dm[1]}, this checkout is ${want}`);
  } catch (e) {
    errs.push(`cannot read r23 harness: ${e.message}`);
  }
  return errs;
}
function verifyPuppeteer() {
  const spec = process.env.PUPPETEER_PATH || 'puppeteer';
  try {
    createRequire(path.join(ROOT, 'package.json')).resolve(spec);
    return null;
  } catch {
    return `Puppeteer not resolvable as "${spec}" — set NODE_PATH to the puppeteer install (e.g. ~/qa-tools/node_modules) or PUPPETEER_PATH`;
  }
}

// Validate all destinations up front, before any write or delete.
let destBgm; let destCdn; let destHarness;
try {
  destBgm = assertManagedDir(BGM_DIR, 'QA_BGM_DIR');
  destCdn = assertManagedDir(CDN_MIRROR, 'QA_CDN_MIRROR');
  destHarness = assertManagedDir(NPA_BGM_DIR, 'QA_NPA_BGM_DIR');
  // R09: the three outputs must be pairwise disjoint — identical
  // paths, or one output inside another, would let one section's
  // swap delete or overwrite another section's environment.
  const outs = [['QA_BGM_DIR', destBgm], ['QA_CDN_MIRROR', destCdn], ['QA_NPA_BGM_DIR', destHarness]];
  for (let i = 0; i < outs.length; i += 1) {
    for (let j = i + 1; j < outs.length; j += 1) {
      const [la, a] = outs[i];
      const [lb, b] = outs[j];
      if (a === b) throw new Error(`staging outputs overlap: ${la} and ${lb} resolve to the same directory (${a})`);
      if (isInside(a, b) || isInside(b, a)) throw new Error(`staging outputs overlap: ${la} (${a}) and ${lb} (${b}) — one contains the other`);
    }
  }
} catch (e) {
  console.log(`  MISSING/STALE: ${e.message}`);
  problems.push(e.message);
}

// --- 1. BGM staging -------------------------------------------------
console.log(`[1/3] BGM staging -> ${BGM_DIR} (primary: git checkout HEAD; fallback: ${BGM_SRC}, hash-verified)`);
if (!problems.length) {
  const bgmBufs = {};
  let bgmVia = null;
  let bgmReady = true;
  for (const f of BGM_FILES) {
    try {
      const { buf, via } = acquireBgm(f);
      bgmBufs[f] = buf;
      bgmVia = via;
    } catch (e) {
      problem(e.message);
      bgmReady = false;
    }
  }
  if (bgmReady) {
    const inSync = BGM_FILES.every((f) => {
      const dst = path.join(destBgm, f);
      return fs.existsSync(dst) && sha256File(dst) === BGM_SHA256[f];
    });
    // F1: files beyond the managed set (the 5 BGM files + the
    // marker) disqualify adoption — the tool will not take a
    // directory under management while it holds files the tool
    // does not own. (A directory already managed is protected
    // by the swapIn() file-set guard instead.)
    const bgmExtras = (fs.existsSync(destBgm) && fs.statSync(destBgm).isDirectory())
      ? listRelFiles(destBgm).filter((rel) => rel !== MARKER_NAME && !BGM_FILES.includes(rel))
      : [];
    const state = destState(destBgm, 'bgm', inSync && bgmExtras.length === 0);
    if (bgmExtras.length && state !== 'managed') {
      problem(`QA_BGM_DIR contains file(s) not managed by this tool (${bgmExtras.join(', ')}) — refusing to adopt or replace it, left untouched: ${BGM_DIR}`);
    } else if (state === 'foreign') {
      problem(`QA_BGM_DIR exists but is not managed by this tool (no ${MARKER_NAME}) and its content does not verify — refusing to replace it, left untouched: ${BGM_DIR}`);
    } else if (inSync) {
      if (state === 'adoptable') {
        if (checkOnly) {
          problem(`QA_BGM_DIR content verifies but is not marked as tool-managed — run a build once to adopt it: ${BGM_DIR}`);
        } else {
          writeMarker(destBgm, 'bgm');
          note(`ok: all 5 BGM files already staged and hash-verified (via ${bgmVia}); adopted — management marker written`);
        }
      } else {
        note(`ok: all 5 BGM files already staged and hash-verified (via ${bgmVia})`);
      }
    } else if (checkOnly) {
      problem('BGM not staged (or stale / hash mismatch) in QA_BGM_DIR');
    } else {
      const staging = makeStagingSibling(destBgm, 'bgm');
      try {
        for (const f of BGM_FILES) fs.writeFileSync(path.join(staging, f), bgmBufs[f]);
        for (const f of BGM_FILES) {
          if (sha256File(path.join(staging, f)) !== BGM_SHA256[f]) throw new Error(`staged BGM hash mismatch: ${f}`);
        }
        writeMarker(staging, 'bgm');
        swapIn(staging, destBgm, 'BGM staging');
        note(`staged: 5 BGM files (via ${bgmVia}), hashes verified`);
      } catch (e) {
        try { fs.rmSync(staging, { recursive: true, force: true }); } catch { /* best effort */ }
        throw e;
      }
    }
  }
}

// --- 2. CDN mirror ----------------------------------------------------
console.log(`[2/3] CDN mirror -> ${CDN_MIRROR} (three@${THREE_VERSION}, tarball SHA-256 pinned)`);
if (!problems.length) {
  const errs = fs.existsSync(destCdn) ? verifyCdnDir(destCdn) : ['CDN mirror missing'];
  const state = destState(destCdn, 'cdn', errs.length === 0);
  if (state === 'foreign') {
    problem(`QA_CDN_MIRROR exists but is not managed by this tool (no ${MARKER_NAME}) and its content does not verify — refusing to replace it, left untouched: ${CDN_MIRROR}`);
  } else if (errs.length === 0) {
    if (state === 'adoptable') {
      if (checkOnly) {
        problem(`QA_CDN_MIRROR content verifies but is not marked as tool-managed — run a build once to adopt it: ${CDN_MIRROR}`);
      } else {
        writeMarker(destCdn, 'cdn');
        note('ok: mirror present, all 11 CDN_WARMUP_URLS files hash-verified; adopted — management marker written');
      }
    } else {
      note('ok: mirror present, all 11 CDN_WARMUP_URLS files hash-verified');
    }
  } else if (checkOnly) {
    for (const e of errs) problem(`CDN mirror: ${e}`);
  } else {
    // Acquire + verify the tarball BEFORE touching the existing
    // mirror, so a download/hash failure preserves it.
    let tgzPath = process.env.QA_THREE_TARBALL_FILE || null;
    let downloaded = null;
    try {
      if (tgzPath) {
        if (!fs.existsSync(tgzPath)) throw new Error(`tarball fixture not found: ${tgzPath}`);
      } else {
        const url = process.env.QA_THREE_TARBALL_URL || THREE_TARBALL_URL;
        console.log(`  downloading ${url}`);
        const res = await fetch(url);
        if (!res.ok) throw new Error(`tarball download failed: HTTP ${res.status}`);
        downloaded = path.join(TMP, `three-${THREE_VERSION}-${process.pid}.tgz`);
        fs.writeFileSync(downloaded, Buffer.from(await res.arrayBuffer()));
        tgzPath = downloaded;
      }
      if (sha256File(tgzPath) !== THREE_TARBALL_SHA256) {
        throw new Error(`tarball SHA-256 mismatch (expected ${THREE_TARBALL_SHA256}) — refusing to extract`);
      }
      const staging = makeStagingSibling(destCdn, 'cdn');
      try {
        execFileSync('tar', ['xzf', tgzPath, '-C', staging]);
        const stagedPkg = path.join(staging, 'package');
        if (!fs.existsSync(stagedPkg)) throw new Error('tarball did not extract a package/ directory');
        const verrs = verifyCdnDir(stagedPkg);
        if (verrs.length) throw new Error(`extracted CDN mirror failed verification: ${verrs.join('; ')}`);
        writeMarker(stagedPkg, 'cdn');
        swapIn(stagedPkg, destCdn, 'CDN mirror');
        try { fs.rmdirSync(staging); } catch { /* staging is empty after the swap */ }
        note('ok: mirror extracted and all 11 CDN files hash-verified');
      } catch (e) {
        try { fs.rmSync(staging, { recursive: true, force: true }); } catch { /* best effort */ }
        throw e;
      }
    } catch (e) {
      problem(`CDN mirror could not be (re)built and the existing mirror was left untouched: ${e.message}`);
    } finally {
      if (downloaded) { try { fs.rmSync(downloaded, { force: true }); } catch { /* best effort */ } }
    }
  }
}

// --- 3. VM harness staging copy ---------------------------------------
console.log(`[3/3] VM harness staging copy -> ${NPA_BGM_DIR} (from this checkout + BGM)`);
if (!problems.length) {
  const wantFiles = [...SITE_FILES, ...BGM_FILES];
  const inSync = wantFiles.every((f) => {
    const src = BGM_FILES.includes(f) ? path.join(destBgm, f) : path.join(ROOT, f);
    const dst = path.join(destHarness, f);
    return fs.existsSync(src) && fs.existsSync(dst) && sameBytes(src, dst);
  }) && SITE_DIRS.every((d) => fs.existsSync(path.join(destHarness, d)));
  // F1: the managed file set is enumerable here (site files +
  // BGM + the mirrored directories' checkout contents + the
  // marker); anything beyond it disqualifies adoption, as in
  // the BGM section.
  const harnessExpected = new Set([...wantFiles, MARKER_NAME]);
  for (const d of SITE_DIRS) {
    const srcDir = path.join(ROOT, d);
    if (fs.existsSync(srcDir)) {
      for (const rel of listRelFiles(srcDir)) harnessExpected.add(`${d}/${rel}`);
    }
  }
  const harnessExtras = (fs.existsSync(destHarness) && fs.statSync(destHarness).isDirectory())
    ? listRelFiles(destHarness).filter((rel) => !harnessExpected.has(rel))
    : [];
  const state = destState(destHarness, 'harness', inSync && harnessExtras.length === 0);
  if (harnessExtras.length && state !== 'managed') {
    problem(`QA_NPA_BGM_DIR contains file(s) not managed by this tool (${harnessExtras.join(', ')}) — refusing to adopt or replace it, left untouched: ${NPA_BGM_DIR}`);
  } else if (state === 'foreign') {
    problem(`QA_NPA_BGM_DIR exists but is not managed by this tool (no ${MARKER_NAME}) and its content does not verify — refusing to replace it, left untouched: ${NPA_BGM_DIR}`);
  } else if (inSync) {
    if (state === 'adoptable') {
      if (checkOnly) {
        problem(`QA_NPA_BGM_DIR content verifies but is not marked as tool-managed — run a build once to adopt it: ${NPA_BGM_DIR}`);
      } else {
        writeMarker(destHarness, 'harness');
        note('ok: harness staging copy in sync with this checkout; adopted — management marker written');
      }
    } else {
      note('ok: harness staging copy in sync with this checkout');
    }
  } else if (checkOnly) {
    for (const f of wantFiles) {
      const src = BGM_FILES.includes(f) ? path.join(destBgm, f) : path.join(ROOT, f);
      const dst = path.join(destHarness, f);
      if (!fs.existsSync(src)) problem(`staging source not found: ${src}`);
      else if (!fs.existsSync(dst) || !sameBytes(src, dst)) problem(`harness staging copy stale: ${dst}`);
    }
    for (const d of SITE_DIRS) {
      if (!fs.existsSync(path.join(destHarness, d))) problem(`harness staging dir missing: ${path.join(destHarness, d)}`);
    }
  } else {
    const staging = makeStagingSibling(destHarness, 'harness');
    try {
      for (const f of wantFiles) {
        const src = BGM_FILES.includes(f) ? path.join(destBgm, f) : path.join(ROOT, f);
        if (!fs.existsSync(src)) throw new Error(`staging source not found: ${src}`);
        fs.copyFileSync(src, path.join(staging, f));
      }
      for (const d of SITE_DIRS) {
        const src = path.join(ROOT, d);
        if (fs.existsSync(src)) fs.cpSync(src, path.join(staging, d), { recursive: true });
      }
      for (const f of wantFiles) {
        const src = BGM_FILES.includes(f) ? path.join(destBgm, f) : path.join(ROOT, f);
        if (!sameBytes(src, path.join(staging, f))) throw new Error(`staged harness file mismatch: ${f}`);
      }
      writeMarker(staging, 'harness');
      swapIn(staging, destHarness, 'harness staging copy');
      note(`refreshed: ${wantFiles.length} files + ${SITE_DIRS.join(', ')}/`);
    } catch (e) {
      try { fs.rmSync(staging, { recursive: true, force: true }); } catch { /* best effort */ }
      throw e;
    }
  }
}

// --- 4. Pre-verification: VM harness + Puppeteer (R04) ---------------
console.log('[4/4] pre-verification: VM harness scripts + Puppeteer');
for (const e of verifyHarness()) problem(e);
{
  const e = verifyPuppeteer();
  if (e) problem(e);
  else note('ok: Puppeteer resolvable');
}
if (!verifyHarness().length) note('ok: VM harness scripts present and pointing at this checkout / staging copy');

if (problems.length) {
  console.log(`\nstage-qa-env: ${problems.length} problem(s)${checkOnly ? ' (check only, nothing written)' : ''}`);
  process.exit(1);
}
console.log('\nstage-qa-env: complete staging environment is in place');
