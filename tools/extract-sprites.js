// Round 14 sprite extraction: pulls the approved 2x sprite sources
// (1x pixel maps + palettes + detail overlays) out of the sprite-lab
// preview pages and emits sprites2.js for the game. The lab pages are
// the design source of truth; the game rebuilds the shaded 2x pixel
// grids from this data at load (see the Round 14 pipeline in game.js)
// and pre-renders them to offscreen canvases.
//
// Usage: node tools/extract-sprites.js
// Reads:  ~/workspace/goals/goal/files/sprite-lab/sprite-lab{2,3,4,5}.html
// Writes: ./sprites2.js (next to game.js)

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const LAB_DIR = path.join(__dirname, '..', '..', '..', 'goals', 'goal', 'files', 'sprite-lab');
const OUT = path.join(__dirname, '..', 'sprites2.js');

// Per-lab export snippets, evaluated inside the lab script's own
// scope (appended before the rendering section), so they can read
// the lab's const declarations directly. Each entry maps a game key
// to a lab sprite object; overlays are looked up by sprite name in
// that lab's OVERLAYS table.
const JOBS = [
  {
    file: 'sprite-lab2.html',
    snippet: `
      for (const s of ENEMIES1) __collectByName(s);
      for (const s of ELITES1) __collectByName(s);
      __collectByName(BOSS1);
    `,
    rename: {
      'アイスカウト': 'eyeScout',
      'タレットタンク': 'turretTank',
      'インセクトドローン': 'insect',
      'モルタルドローン': 'mortar',
      'ウィーバー': 'weaver',
      'ダイバー': 'diver',
      'スプリッター': 'splitter',
      'ゴールドポッド': 'goldPod',
      'クリスタルモス': 'crystalMoth',
      'プリズムタレット': 'prismTurret',
      'クラブウォーカー': 'crabWalker',
      'サーペントヘッド': 'crystalSerpent',
      'マシンゴッド': 'machineGod',
    },
  },
  {
    file: 'sprite-lab3.html',
    snippet: `
      __collectByName(KAMIKAZE_1X); __collectByName(MINE_1X);
      __collectByName(BAT_1X); __collectByName(HOPPER_1X);
      __collectByName(MITE_1X); __collectByName(JELLY_1X);
    `,
    rename: {
      'カミカゼオーブ': 'kamikaze',
      'マインレイヤー': 'mineLayer',
      'バットウィング': 'bat',
      'ホッパー': 'hopper',
      'シールドマイト': 'shieldMite',
      'ジェリーフィッシュ': 'jellyfish',
    },
  },
  {
    file: 'sprite-lab4.html',
    snippet: `
      __collectByName(DART_1X); __collectByName(SPEED_A_1X); __collectByName(HEAVY_A_1X);
    `,
    rename: {
      'ステルスダート': 'dart',
      'スピードタイプA': 'speed',
      'ヘビータイプA': 'heavy',
    },
    mirror: ['dart', 'speed', 'heavy'],
  },
  {
    file: 'sprite-lab5.html',
    snippet: `
      __collectByName(TORNADO_1X); __collectByName(ORBITER2_1X);
    `,
    rename: {
      'トルネード': 'tornado',
      'オービター・改': 'orbiterKai',
    },
  },
];

function extractScript(html) {
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const main = blocks.find((b) => b.includes('build2x'));
  if (!main) throw new Error('no build2x script block found');
  const cut = main.indexOf('/* ================= rendering helpers');
  if (cut < 0) throw new Error('rendering-helpers marker not found');
  return main.slice(0, cut);
}

const collected = {};
for (const job of JOBS) {
  const html = fs.readFileSync(path.join(LAB_DIR, job.file), 'utf8');
  const script = extractScript(html);
  const found = {};
  const sandbox = {
    window: {},
    console,
    __collectByName: (spr) => { found[spr.name] = spr; },
    __overlays: null,
  };
  // OVERLAYS is a const inside the lab scope; grab it via a snippet
  // appended in the same scope.
  const code = `${script}\n;__overlaysRef(OVERLAYS);\n${job.snippet}`;
  sandbox.__overlaysRef = (o) => { sandbox.__overlays = o; };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: job.file });
  for (const [jpName, key] of Object.entries(job.rename)) {
    const spr = found[jpName];
    if (!spr) throw new Error(`${job.file}: sprite not found: ${jpName}`);
    collected[key] = {
      pal: spr.pal,
      map: spr.map,
      glow: spr.glow || '',
      facet: spr.facet || '',
      mirror: (job.mirror || []).includes(key),
      overlays: (sandbox.__overlays && sandbox.__overlays[jpName]) || [],
    };
  }
}

// Round 20/21: METEOROS is painted programmatically (its draft
// is too large to hand-author as strings) — the painter module
// exports the same entry shape as a lab sprite. Round 21 swaps
// in the user-adopted "trident fortress" redesign (210x150 draft
// -> 420x300 built) from sprite lab 7.
collected.meteoros = require('./meteoros-trident-sprite.js');

const keys = Object.keys(collected);
const out = `// Round 14: approved sprite sources extracted from the sprite-lab
// preview pages by tools/extract-sprites.js — do not edit by hand.
// Each entry is a 1x pixel map + palette; game.js rebuilds the
// shaded 2x grid (build2x) and pre-renders offscreen canvases.
const SPRITES2_SRC = ${JSON.stringify(collected, null, 1)};
`;
fs.writeFileSync(OUT, out);
console.log(`wrote ${OUT} with ${keys.length} sprites: ${keys.join(', ')}`);
for (const k of keys) {
  const s = collected[k];
  console.log(`  ${k}: ${s.map[0].length}x${s.map.length} (1x) -> ${s.map[0].length * 2}x${s.map.length * 2} (2x), overlays=${s.overlays.length}`);
}
