# developer-portal.js の依存関係棚卸し（Phase 3 Step 0）

`developer-portal.js` は全体が IIFE で包まれているため、関数索引
（`index-functions.md`）の census では game.js 側の参照が見えない。
Phase 3 のモジュール分割では、ポータルが参照する名前が移動対象に
含まれていないかを候補ごとに照合する必要がある（計画書 §2.3／
§11-9）。本書は Step 0 でポータル側ソース（468 行）を全読して
作成した棚卸しである。

## 参照の仕組み

- ポータルは game-defs.js / sprite-pipeline.js / enemy-defs.js /
  enemy-patterns.js / game-pwa.js / cutscenes.js / game-audio.js /
  boss-core.js / boss-noise.js / boss-meteoros.js / boss-support.js / background.js / game.js の後に
  読み込まれる classic script で、それらの**グローバル lexical
  binding を共有**して読む
  （ファイル冒頭のコメントどおり）。`window.` 経由ではないため、
  参照先の binding が存在しない・改名されると実行時
  ReferenceError になる。
- 直接参照 28 件、`typeof` ガード付き参照 4 件、合計 **32 件**の
  JS binding と、index.html 側の DOM id 4 件を参照する。
- ポータルは閲覧専用で、game 側の状態を変更しない（`debugTools`
  等も読み取りのみ）。

## JS binding 一覧（定義場所は Step D 前半実施後、2026-12-12。候補 8 に portal 参照はない）

| binding | 定義場所 | 参照種別 | 計画書 §1 の候補区分 |
|---|---|---|---|
| `WAVES_PER_STAGE` | game-defs.js:123 | 直接 | 候補 1（Step B-1 移動済み）（定数・定義） |
| `WAVE_COUNT_MUL` | game-defs.js:133 | 直接 | 候補 1（Step B-1 移動済み） |
| `SPAWN_CHUNK` | game-defs.js:134 | 直接 | 候補 1（Step B-1 移動済み） |
| `SPAWN_INTERVAL_MIN` | game-defs.js:135 | 直接 | 候補 1（Step B-1 移動済み） |
| `SPAWN_INTERVAL_MAX` | game-defs.js:136 | 直接 | 候補 1（Step B-1 移動済み） |
| `SPAWN_CONCURRENT_CAP` | game-defs.js:137 | 直接 | 候補 1（Step B-1 移動済み） |
| `BOSS_HP_MUL` | game-defs.js:154 | 直接 | 候補 1（Step B-1 移動済み） |
| `STAGE_THEMES` | game-defs.js:158 | 直接 | 候補 1（Step B-1 移動済み） |
| `CAMPAIGN_FINAL_STAGE` | game-defs.js:162 | 直接 | 候補 1（Step B-1 移動済み） |
| `BOMB_ENEMY_DAMAGE` | game-defs.js:172 | 直接 | 候補 1（Step B-1 移動済み） |
| `BOMB_TANK_DAMAGE` | game-defs.js:173 | 直接 | 候補 1（Step B-1 移動済み） |
| `PURIFY_BY_TYPE` | game-defs.js:180 | 直接 | 候補 1（Step B-1 移動済み） |
| `PURIFY_DEFAULT` | game-defs.js:181 | 直接 | 候補 1（Step B-1 移動済み） |
| `UPGRADE_DEFS` | game-defs.js:246 | 直接 | 候補 1（Step B-1 移動済み） |
| `GIMMICK_DEFS` | game-defs.js:403 | 直接 | 候補 1（Step B-1 移動済み） |
| `gimmicksForStage` | game-defs.js:424 | 直接 | 候補 1（Step B-1 移動済み） |
| `sprites` | game.js:24 | 直接 | 残留領域（L20–480） |
| `SPR2` | sprite-pipeline.js:139 | 直接 | 候補 3（Step B-2 移動済み）（スプライト前処理） |
| `SHIP_SPR2` | sprite-pipeline.js:173 | 直接 | 候補 3（Step B-2 移動済み） |
| `legacySprEntry` | sprite-pipeline.js:209 | 直接 | 候補 3（Step B-2 移動済み） |
| `difficultyTable` | game.js:485 | 直接 | 候補 3 の行範囲内（後述の注意） |
| `SHIPS` | game.js:492 | 直接 | 残留領域（L488–751） |
| `state` | game.js:586 | 直接 | 残留領域（移動しない） |
| `qualityDisplay` | game.js:881 | typeof ガード | 残留領域（候補 5 に含まない） |
| `qualityDebug` | game.js:886 | typeof ガード | 残留領域（候補 5 に含まない） |
| `perfProbe` | game.js:1,022 | typeof ガード | 残留領域（候補 5 に含まない） |
| `debugTools` | game.js:2,193 | 直接 | 残留領域（L1,678–2,755） |
| `ENEMY_DEFS` | enemy-defs.js:11 | 直接 | 候補 2a（Step C 前半移動済み）（敵定義・出現） |
| `wavePool` | enemy-defs.js:96 | 直接 | 候補 2a（Step C 前半移動済み、後述の注意） |
| `BOSS_FORMS` | game.js:5,101 | 直接 | 候補 6（ボス群） |
| `bossFormForStage` | game.js:5,128 | 直接 | 候補 6 |
| `noiseV4BossPreview` | noise-v4.js:220 | typeof ガード | noise-v4.js 側（フック方式は現状維持） |

## DOM id 一覧（index.html 側）

`debugOpenButton`、`menuPanel`、`settingsClose`、`settingsPanel`
の 4 件。いずれも `document.getElementById` 経由で、ポータルの
表示可否（`allowed()`）と設定モーダル連携に使う。

## 分割時の注意（照合結果）

1. **候補 1（Step B-1）はポータル参照が最も集中する**（16 件）。
   Step B-1 で名前とグローバル性を変えずに `game-defs.js` へ
   移動済みであり、互換性は Step B-1 記録の検証で確認した。
2. **`difficultyTable` は候補 3 の行範囲（L480–784）の内側にある**
   （L481）が、意味的には機体・設定まわりであり候補 3
   （スプライト前処理）の内容ではない。行範囲ではなく名単位の
   一覧で境界を決めるべき実例（R02 の根拠）。
3. **`wavePool` は noise-v4.js が再代入で差し替える**
   （noise-v4.js:198 `wavePool = function...`）。候補 2a への
   移動後も、再代入可能な binding（関数宣言または `let`/`var`）
   でなければならない。`const` 化すると noise-v4 が壊れる。
4. `qualityDisplay` / `qualityDebug` / `perfProbe` は候補 5
   （オーディオ）に**含めない**領域の所属で、ポータルは
   typeof ガード付きで読む。移動しない前提なら影響なし。
5. `state` と `debugTools` は残留領域の所属で移動対象外。
   ポータルの `allowed()` は両方に直接依存するため、この前提が
   崩れる場合はポータル側の追従も必要になる。
