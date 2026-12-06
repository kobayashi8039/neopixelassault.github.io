// Round 25 review (P2): BUILD_VERSION in game.js and CACHE_VERSION
// in sw.js are the single bump point for a release and must always
// agree — if they drift, players get a new cache generation under
// an old version label (or vice versa) and the update flow's
// bookkeeping breaks. Plain node, no browser:
//
//   node tests/pwa/check-version-sync.js
//
// Exits 0 when the two constants exist and are equal, 1 otherwise.
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const gameText = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const swText = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function extract(text, name) {
  const match = new RegExp(`const ${name} = '([0-9]+\\.[0-9]+\\.[0-9]+)';`).exec(text);
  return match ? match[1] : null;
}

const build = extract(gameText, 'BUILD_VERSION');
const cache = extract(swText, 'CACHE_VERSION');
if (!build || !cache) {
  console.error(`FAIL: could not find both constants (BUILD_VERSION=${build}, CACHE_VERSION=${cache})`);
  process.exit(1);
}
if (build !== cache) {
  console.error(`FAIL: BUILD_VERSION (${build}) !== CACHE_VERSION (${cache}) — bump both, in one commit.`);
  process.exit(1);
}
console.log(`ok - BUILD_VERSION === CACHE_VERSION === ${build}`);
