// PWA version gate (final review, R25).
//
// The release rule for Neo Pixel Assault's PWA: whenever any file
// in the service worker's precache set (or sw.js itself) changes,
// CACHE_VERSION in sw.js and BUILD_VERSION in game.js must be
// bumped together. A forgotten bump means the new files deploy
// under the old generation's name and players keep being served
// the stale shell indefinitely. Humans forget; this script is the
// mechanical backstop, run in CI by
// .github/workflows/pwa-version-check.yml and runnable locally:
//
//   node tools/check-pwa-version.mjs [--base <git-ref>] [--root <dir>]
//
//   --base  Git ref of the state to compare against (a PR's base
//           SHA, a push's "before" SHA). Default: origin/main when
//           it resolves, else HEAD~1, else the omission check is
//           skipped with a warning (the equality check still runs).
//   --root  Repository root to inspect. Default: the parent of
//           this script's directory.
//
// What it verifies:
//   1. BUILD_VERSION (game.js) === CACHE_VERSION (sw.js) in the
//      current tree. Always.
//   2. Bump omission: if the base's CACHE_VERSION equals the
//      current one, then no precache-set file and not sw.js itself
//      may differ from the base. The precache set is PARSED out of
//      sw.js (REQUIRED_PRECACHE_URLS) so this list cannot drift
//      from the worker's own; a hardcoded fallback below is used
//      only if parsing fails.
//   3. First introduction: if the base has no sw.js at all, the
//      PWA is being introduced and there is no bump to omit — the
//      check passes. Missing base files never crash the check.
//
// Exit code 0 = pass, 1 = fail.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
function argValue(name) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : null;
}
const root = path.resolve(argValue('--root') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));

let failures = 0;
const fail = (msg) => { failures += 1; console.error(`FAIL: ${msg}`); };
const note = (msg) => console.log(`note: ${msg}`);

function readCurrent(rel) {
  const file = path.join(root, rel);
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
}

function git(...gitArgs) {
  return execFileSync('git', ['-C', root, ...gitArgs], { maxBuffer: 128 * 1024 * 1024 });
}
function gitShow(ref, rel) {
  try {
    return git('show', `${ref}:${rel}`);
  } catch {
    return null;
  }
}
function refResolves(ref) {
  try {
    git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
    return true;
  } catch {
    return false;
  }
}

function extractVersion(text, name) {
  if (text == null) return null;
  const match = new RegExp(`const ${name} = '([0-9]+\\.[0-9]+\\.[0-9]+)';`).exec(text);
  return match ? match[1] : null;
}

// Fallback precache list — used ONLY if parsing sw.js fails. The
// parsed list is authoritative; keep this in sync as a courtesy.
const FALLBACK_PRECACHE_URLS = [
  './', './index.html', './styles.css', './portraits.js', './sprites2.js',
  './noise-v4.js?v=1', './game-defs.js', './sprite-pipeline.js', './enemy-defs.js', './enemy-patterns.js', './game-pwa.js', './cutscenes.js', './game-audio.js', './boss-core.js', './boss-noise.js', './boss-meteoros.js', './boss-support.js', './background.js', './story2.js', './game.js?v=noise-v4-1', './developer-portal.js?v=noise-v4-1',
  './opening.js', './manifest.webmanifest', './icons/icon-192.png',
  './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
];
function parsePrecacheUrls(swText) {
  if (swText == null) return null;
  const block = /REQUIRED_PRECACHE_URLS\s*=\s*\[([\s\S]*?)\];/.exec(swText);
  if (!block) return null;
  const urls = [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  return urls.length >= 5 ? urls : null;
}
function fileForUrl(url) {
  const clean = url.replace(/^\.\//, '').split('?')[0];
  return clean === '' ? 'index.html' : clean;
}

// --- 1. Equality in the current tree --------------------------------
const currentSwBuf = readCurrent('sw.js');
const currentGameBuf = readCurrent('game.js');
const currentSw = currentSwBuf && currentSwBuf.toString('utf8');
const currentGame = currentGameBuf && currentGameBuf.toString('utf8');
const buildVersion = extractVersion(currentGame, 'BUILD_VERSION');
const cacheVersion = extractVersion(currentSw, 'CACHE_VERSION');
if (!buildVersion || !cacheVersion) {
  fail(`could not find both version constants (BUILD_VERSION=${buildVersion}, CACHE_VERSION=${cacheVersion})`);
} else if (buildVersion !== cacheVersion) {
  fail(`BUILD_VERSION (${buildVersion}) !== CACHE_VERSION (${cacheVersion}) — bump both, in one commit`);
} else {
  console.log(`ok: BUILD_VERSION === CACHE_VERSION === ${buildVersion}`);
}

// --- 2/3. Bump omission vs a base ref --------------------------------
let base = argValue('--base');
if (!base) {
  if (refResolves('origin/main')) base = 'origin/main';
  else if (refResolves('HEAD~1')) base = 'HEAD~1';
}
if (!base || !refResolves(base)) {
  note('no resolvable base ref — bump-omission check skipped (equality check above still applies)');
} else {
  const baseSwBuf = gitShow(base, 'sw.js');
  if (baseSwBuf === null) {
    note(`base ${base} has no sw.js — PWA first introduction, no bump to omit`);
  } else {
    const baseSw = baseSwBuf.toString('utf8');
    const baseCacheVersion = extractVersion(baseSw, 'CACHE_VERSION');
    if (!baseCacheVersion) {
      note(`base ${base} sw.js has no CACHE_VERSION — treating as first introduction`);
    } else if (baseCacheVersion !== cacheVersion) {
      console.log(`ok: CACHE_VERSION bumped ${baseCacheVersion} -> ${cacheVersion} vs base ${base}`);
    } else {
      // Same version as the base: nothing in the precache set (and
      // not sw.js itself) may have changed.
      const changed = [];
      if (!baseSwBuf.equals(currentSwBuf)) changed.push('sw.js');
      const urlSet = new Set([
        ...(parsePrecacheUrls(baseSw) || FALLBACK_PRECACHE_URLS),
        ...(parsePrecacheUrls(currentSw) || FALLBACK_PRECACHE_URLS),
      ]);
      for (const url of urlSet) {
        const rel = fileForUrl(url);
        const before = gitShow(base, rel);
        const after = readCurrent(rel);
        if (before === null || after === null) {
          if (before !== after) changed.push(rel);
        } else if (!before.equals(after)) {
          changed.push(rel);
        }
      }
      if (changed.length > 0) {
        fail(
          `files changed vs base ${base} but CACHE_VERSION stayed ${cacheVersion}: ${[...new Set(changed)].join(', ')} — ` +
          'bump CACHE_VERSION (sw.js) and BUILD_VERSION (game.js) together'
        );
      } else {
        console.log(`ok: no precache-set changes vs base ${base} at version ${cacheVersion}`);
      }
    }
  }
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log('PWA version check passed');
