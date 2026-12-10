# developer-portal.js の依存関係棚卸し（Phase 3 Step 0）

`developer-portal.js` は全体が IIFE で包まれているため、関数索引
（`index-functions.md`）の census では game.js 側の参照が見えない。
Phase 3 のモジュール分割では、ポータルが参照する名前が移動対象に
含まれていないかを候補ごとに照合する必要がある（計画書 §2.3／
§11-9）。本書は Step 0 でポータル側ソース（468 行）を全読して
作成した棚卸しである。

## 参照の仕組み

- ポータルは game.js の後に読み込まれる classic script で、
  game.js の**グローバル lexical binding を共有**して読む
  （ファイル冒頭のコメントどおり）。`window.` 経由ではないため、
  参照先の binding が存在しない・改名されると実行時
  ReferenceError になる。
- 直接参照 28 件、`typeof` ガード付き参照 4 件、合計 **32 件**の
  JS binding と、index.html 側の DOM id 4 件を参照する。
- ポータルは閲覧専用で、game 側の状態を変更しない（`debugTools`
  等も読み取りのみ）。

## JS binding 一覧（定義場所は 2026-12-10 の main 時点）

| binding | 定義場所 | 参照種別 | 計画書 §1 の候補区分 |
|---|---|---|---|
| `WAVES_PER_STAGE` | game.js:127 | 直接 | 候補 1（定数・定義） |
| `WAVE_COUNT_MUL` | game.js:137 | 直接 | 候補 1 |
| `SPAWN_CHUNK` | game.js:138 | 直接 | 候補 1 |
| `SPAWN_INTERVAL_MIN` | game.js:139 | 直接 | 候補 1 |
| `SPAWN_INTERVAL_MAX` | game.js:140 | 直接 | 候補 1 |
| `SPAWN_CONCURRENT_CAP` | game.js:141 | 直接 | 候補 1 |
| `BOSS_HP_MUL` | game.js:158 | 直接 | 候補 1 |
| `STAGE_THEMES` | game.js:162 | 直接 | 候補 1 |
| `CAMPAIGN_FINAL_STAGE` | game.js:166 | 直接 | 候補 1 |
| `BOMB_ENEMY_DAMAGE` | game.js:176 | 直接 | 候補 1 |
| `BOMB_TANK_DAMAGE` | game.js:177 | 直接 | 候補 1 |
| `PURIFY_BY_TYPE` | game.js:184 | 直接 | 候補 1 |
| `PURIFY_DEFAULT` | game.js:185 | 直接 | 候補 1 |
| `UPGRADE_DEFS` | game.js:250 | 直接 | 候補 1 |
| `GIMMICK_DEFS` | game.js:407 | 直接 | 候補 1 |
| `gimmicksForStage` | game.js:428 | 直接 | 候補 1 |
| `sprites` | game.js:482 | 直接 | 残留領域（L471–942） |
| `SPR2` | game.js:1074 | 直接 | 候補 3（スプライト前処理） |
| `SHIP_SPR2` | game.js:1108 | 直接 | 候補 3 |
| `legacySprEntry` | game.js:1144 | 直接 | 候補 3 |
| `difficultyTable` | game.js:1241 | 直接 | 候補 3 の行範囲内（後述の注意） |
| `SHIPS` | game.js:1248 | 直接 | 残留領域（L1248–1511） |
| `state` | game.js:1342 | 直接 | 残留領域（移動しない） |
| `qualityDisplay` | game.js:1637 | typeof ガード | 残留領域（候補 5 に含まない） |
| `qualityDebug` | game.js:1642 | typeof ガード | 残留領域（候補 5 に含まない） |
| `perfProbe` | game.js:1778 | typeof ガード | 残留領域（候補 5 に含まない） |
| `debugTools` | game.js:2949 | 直接 | 残留領域（L2438–3515） |
| `ENEMY_DEFS` | game.js:3950 | 直接 | 候補 2a（敵定義・出現） |
| `wavePool` | game.js:4038 | 直接 | 候補 2a（後述の注意） |
| `BOSS_FORMS` | game.js:6188 | 直接 | 候補 6（ボス群） |
| `bossFormForStage` | game.js:6215 | 直接 | 候補 6 |
| `noiseV4BossPreview` | noise-v4.js:220 | typeof ガード | noise-v4.js 側（フック方式は現状維持） |

## DOM id 一覧（index.html 側）

`debugOpenButton`、`menuPanel`、`settingsClose`、`settingsPanel`
の 4 件。いずれも `document.getElementById` 経由で、ポータルの
表示可否（`allowed()`）と設定モーダル連携に使う。

## 分割時の注意（照合結果）

1. **候補 1（Step B）はポータル参照が最も集中する**（16 件）。
   すべて名前とグローバル性を変えずに移動すれば互換性は保たれる。
   移動対象一覧（R02）作成時に本書の 16 件と突き合わせること。
2. **`difficultyTable` は候補 3 の行範囲（L943–1247）の内側にある**
   （L1241）が、意味的には機体・設定まわりであり候補 3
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
