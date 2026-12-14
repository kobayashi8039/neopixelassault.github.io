# Phase 3 Step G 実施記録（background.js、26.0.12）

実施: 2026-12-13。基点 main `e5b19d2`（F-4 マージ、26.0.11、
実機合格済み、Step F 正式完了）。決定は decisions.md D-028。

## 1. 移動対象

候補 7 31 件（関数 25＋変数 6）を名前リストで再特定し、
抽出スクリプトが名前集合（トップレベル宣言が 31 件と完全一致）を
機械的に assert した上で `background.js`（743 行、ヘッダー
コメント 17 行＋空行含む）へ逐語移動。単一連続セグメント
725 行（旧 game.js L4314 `drawStarLayers` 〜 L5038 `drawDust`
終端）。追加はヘッダーコメントと空行のみ。
game.js 6,799 → 6,073 行（wc -l・measure.mjs とも 6,073）。
census 699 件不変（索引件数合計で照合: 関数 374＋変数 325。
残留 game.js は関数 164＋変数 63＝227 件で、候補 1〜8 の
分割が完了した）。

## 2. 依存関係（全分割ファイル横断 grep 実測）

- 外部 → 候補7: 実参照は残留 game.js の駆動 3 箇所のみ
  （`drawPurifiedBackground()` L5050、`drawNearDebris()` L5095、
  `drawDust()` L5096。いずれも drawEntities 経由）。
  noise-v4.js / developer-portal.js / その他分割ファイルは
  実参照 0 件。game-defs.js に `drawPurifiedBackground` の
  コメント言及 2 件のみ（ctx が let である理由の説明）。
  名前衝突・再代入フックなし。
- 候補7 → 外部: 初期化時依存なし（`AEGIS_HUES` リテラル配列、
  キャッシュ 3 件と tier バッファ `bgPixCanvas` / `bgPixCtx` は
  `let … = null`）。tier バッファとレイヤキャッシュは各
  draw / get 関数内の遅延生成で読込時実行はない。
  `drawPurifiedBackground` の ctx 一時差し替え
  （`ctx = bgPixCtx` → `ctx = mainCtx` 復帰）は逐語維持。
  実行時参照は game-defs.js（`canvas` / `ctx` /
  `PURIFY_BG_SCALES` / `PURIFY_STAR_FRAC` /
  `PURIFY_STAR_ALPHA`）、残留 game.js（`state` /
  `currentTheme` / `drawRandom` / `frameGf` /
  `qualityPreset` / `mulberry32` / `seedFromString` /
  `purificationTier` / `renderPurification`）。
- 読込順序: boss-support.js の後・game.js 直前（ボス群の後）。
  実行時参照のみで順序依存はない。

## 3. 追従箇所（同一コミット）

- `index.html` script タグ、`sw.js` 必須プリキャッシュへ
  `./background.js` 追加（1 URL 1 行、25→26 点）、
  `CACHE_VERSION` / `BUILD_VERSION` 26.0.12 同時更新
- `tests/pwa/qa-lib.js` SITE_FILES、`tools/stage-qa-env.mjs`、
  `tools/run-tests.mjs` HARNESS_FALLBACK_FILES /
  FINGERPRINT_FILES / serveRoot バイト比較、`tools/measure.mjs`、
  `tools/index-functions.mjs`（索引再生成）、
  `tools/check-pwa-version.mjs`、
  `tests/dev-efficiency/tools-qa.mjs` / `stage-qa-env-qa.mjs`
- VM ハーネス 3 本（r23 / r24 / r24-regression）の読込リストへ
  追加。変更前バックアップ＋`SHA256SUMS` は
  `hidden_files/harness-backup-stepg-before/`
- docs: AGENTS.md、architecture / code-map / move-lists /
  portal-dependencies / testing / pwa、stepf4 記録 §8
  （F-4 実機合格と Step F 正式完了）

## 4. 検証結果

### 全件テスト

- 定型確認（全件実行前、R23）: コミット済み・作業ツリー
  クリーン、`QA_VERSION_BASE=e5b19d2` 明示、`/tmp` 空き十分。
  初回実行は QA ステージングに `background.js` が未配置で
  stage-env-gate / vm-harness-r24 系 / pwa-qa1 / pwa-qa4 が
  失敗し、ランタイム再起動で中断した。標準手順
  （`tools/stage-qa-env.mjs`）でステージングを復旧し
  `--check` 合格後、全件を再実行した
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,905.0 秒。
  QA_VERSION_BASE=e5b19d2。vm-harness-r23 147 件、
  rng-qa 19 件（厳密値不変）、pwa-qa8 40 件
  （実モジュール 12 本構成）、r23-browser-qa 27 件を含む
  全 25 スイート PASS）
- ログ: ゴールワークスペース `hidden_files/stepg-tests2.log`
  （SHA-256
  `688fa332546b25d825d34b8bf284342b9a5fdb9fc602e40b93d38fcb82b9c3d6`）

### binding・background 動作

実 Chromium で候補 7 の関数 25 件すべてが function として解決。
`AEGIS_HUES` 5 件、tier バッファ遅延生成成立
（`bgPixCanvas` / `bgPixCtx` 非 null）、
`BUILD_VERSION`=`26.0.12`、`purificationTier(100)`=4。
pageerror なし。

### 5 画面比較＋浄化 5 段階

Step F-4 の 5 画面と同じ手順で撮影（`screenshots-stepg/`）。
差分ピクセル率: title 9.91%、gameplay 23.77%、boss 12.07%、
cutscene 6.92%、settings 2.47%。星・敵配置等のアニメーション
タイミング差が支配的で、レイアウト・HUD・UI に差異なし
（目視確認）。浄化 5 段階（tier 0〜4、purification
0/25/50/75/100）も撮影し、低ティアのピクセル化・減光から
高ティアの鮮明化まで段階変化を確認した。

### 性能（D-014 / D-015、R33、新方針）

計測前に簡易環境確認と基点（`e5b19d2`）S2/S5 予備計測を
実施した。環境確認（2026-12-13 22:57 JST 頃）:
load average 2.31/2.45/2.02、メモリ available 約 1.0GB、
残存 Chromium・QA プロセスなし。

基点予備計測（bench `--only S2,S5 --probe on`、2 回）:

| 回 | S2 FPS / P95 ms / CPU ms | S5 FPS / P95 ms / CPU ms |
|---|---|---|
| 1 | 55.4 / 32.8 / 2.632 | 59.8 / 17.3 / 1.303 |
| 2 | 57.7 / 25.3 / 3.229 | 59.4 / 18.2 / 1.446 |

Step 0 ベースライン（S2 FPS 59.8 / P95 17.1 / CPU 1.859、
S5 FPS 59.9 / P95 16.9 / CPU 1.223）に対し、基点 S2 が
2 回とも大きく悪化しており（CPU 基準比 ×1.42・×1.74）、
**環境正常化を確認できなかった**。新方針（正常化確認後に
のみ正式測定 1 セット、無制限に繰り返さない）に従い、
正式な交互測定は実施していない。D-014 の正式判定は未確定
であり、環境回復後の予備計測で正常化を確認してから
正式測定 1 セットで確定させること。
生データ: `bench-stepg-prelim-base{1,2}.json`
（hidden_files、SHA-256 は下表）。

| ファイル | SHA-256 |
|---|---|
| `bench-stepg-prelim-base1.json` | `023f6f04a81a1becebeb814b485e67282e00094e2d475c611ac6071dbd6cac9a` |
| `bench-stepg-prelim-base2.json` | `61d3cc1536212908ae5da7ad3ca0ff3721271f7a6dc8d531ffd29e0a87ea53a0` |

## 5. Phase 3 完遂の総括

候補 1〜8 の分割が完了した。モジュール構成（読込順）:

| ファイル | 候補 | 項目数 | 版数 |
|---|---|---|---|
| game-defs.js | 1 | 174 | 26.0.1 |
| sprite-pipeline.js | 3 | 17 | 26.0.2 |
| enemy-defs.js | 2a | 11 | 26.0.3 |
| enemy-patterns.js | 2b | 30 | 26.0.4 |
| game-pwa.js | 8（宣言） | 64 | 26.0.5 |
| cutscenes.js | 4 | 26 | 26.0.6 |
| game-audio.js | 5 | 27 | 26.0.7 |
| boss-meteoros.js | 6-meteoros | 31 | 26.0.8 |
| boss-core.js | 6-core | 35 | 26.0.9 |
| boss-noise.js | 6-noise | 9 | 26.0.10 |
| boss-support.js | 6-support | 17 | 26.0.11 |
| background.js | 7 | 31 | 26.0.12 |
| game.js（残留） | — | 227 | — |

census 699 件（関数 374＋変数 325）は全工程を通じて不変。
最終成果（R41 訂正、2026-12-13）:

- game.js: 11,435 行 → 6,073 行（46.9% 削減）
- 新設分割モジュール: 12 本
- 移動項目: 472/699 件（67.5%）
- 残留項目: 227 件
- 計画対象の物理分割達成率: 100%
- 回帰テスト: 851 件全合格

候補 9（メインループ・状態遷移）は計画どおり
対象外。完遂後の判断事項: v27.0.0 移行判断（計画 §11-2）、
候補 9 再評価、バランス／デザイン見直しの解禁。

## 6. 実機検証への申し送り

- Step G の実機検証は計画 §11-6 で必須。確認項目:
  26.0.11 からの更新提示と適用、設定画面のバージョン表示
  v26.0.12、浄化 5 段階の背景解像度変化、セクター浄化、
  各テーマ背景（星雲/AEGIS/グリッド/夕景/クリスタル/アビス）、
  タイトル背景、通常戦闘・ボスラッシュ、セーブ・実績の
  維持、オフライン起動
- 性能 D-014 の正式判定は計測環境回復後の再計測で確定
  させる（§4）。レビュー時にこの扱いの承認を得ること

## 7. R40 性能最終確定の試行（2026-12-13、レビュー条件付き承認97/100）

VM 再起動直後（uptime 約1分）に環境正常化を試みた。
環境確認: load average 1.89/0.66/0.24（計測中 2.22/1.62/0.77
まで上昇）、メモリ available 約1.1〜1.6GB、残留 QA・Chromium
プロセスなし。

基点（`e5b19d2`）S2/S5 予備計測（bench `--only S2,S5
--probe on`、2 回）:

| 回 | S2 FPS / P95 ms / CPU ms | S5 FPS / P95 ms / CPU ms |
|---|---|---|
| 1 | 45.8 / 42.6 / 2.558 | 58.5 / 20.9 / 1.618 |
| 2 | 44.3 / 39.6 / 2.552 | 57.8 / 21.5 / 1.780 |

Step 0 ベースライン（S2 FPS 59.8 / P95 17.1 / CPU 1.859、
S5 FPS 59.9 / P95 16.9 / CPU 1.223）に対し基点 S2 は
CPU 基準比 ×1.37、FPS は 44〜46 まで低下しており、
再起動後も**環境正常化を確認できなかった**（前回予備計測
よりさらに悪化）。R40 の指示どおり無制限に試行せず、
正式な交互測定は実施していない。D-014 の正式判定は
引き続き未確定であり、性能判定延期の例外承認を
レビュー側に検討いただく材料として本記録を残す。
実行コードは無変更のため 851 件の再テストは不要。

生データ: `bench-r40-prelim-base{1,2}.json`（hidden_files）

| ファイル | SHA-256 |
|---|---|
| `bench-r40-prelim-base1.json` | `261fe7bfdba9b0d9c216516ff705804aac05c3599c65410e4e2ff6135b1370c4` |
| `bench-r40-prelim-base2.json` | `e539912cf79ebbb29587eec8f18bd430ed2f54881e05b757021c12b0b20f4596` |

## 8. 例外承認と性能判定の延期（2026-12-14）

レビュー最終 98/100 EXCEPTION APPROVED（R40 性能判定延期を承認、
R41 CLOSED、コード修正必須 0 件）。

- D-014: DEFERRED（未確定・判定延期）
- D-015: 正式判定未実施
- 本例外承認は性能合格を意味しない
- 後続の性能評価時に正常環境で正式測定する
- 性能退行が確認された場合は原因調査・修正、または
  26.0.11 への復旧を判断する
- 実機合格後は Phase 3 の計画対象の実装・リリース作業を
  完了とし、性能判定のみ残件管理へ移管する
