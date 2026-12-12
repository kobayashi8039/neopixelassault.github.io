# Phase 3 Step B-2 実施記録（候補 3 の物理分割）

## 1. 概要

- 実施日: 2026-12-11
- 基点: main `308b9367600dd166b92e6f142153c71a96c9ad81`
  （PR #8 マージ後、Step B-1 の iPhone 実機検証全項目合格を
  受けて着手。ブランチは基点から作成し、作業ツリーが
  クリーンであることを確認した）
- ブランチ: `muse/phase3-stepb2`
- 内容: 候補 3（スプライト前処理）17 件を `game.js` から
  新規 `sprite-pipeline.js` へ物理分割し、検証基盤の追従を
  同一コミットに含めた。版数は 26.0.1 → **26.0.2**
  （`BUILD_VERSION` / `CACHE_VERSION` 同時バンプ）
- ゲーム仕様・難易度・操作・演出・バランス・当たり判定・
  スコア・ボス部位挙動・ストーリー・セーブ互換性は不変

## 2. 物理分割の内容

- 移動対象は `phase3-move-lists.md` の候補 3 の 17 件
  （関数 11 件: `spr2Shade` / `spr2Build2x` / `spr2FlashOf` /
  `spr2RenderEntry` / `spr2Crop` / `spr2DarkOf` / `spr2Draw` /
  `spr2Flash` / `shipSprEntry` / `legacySprEntry` /
  `initSpritePipeline`、変数 6 件: `SPR2_SCALE` / `SPR2` /
  `SHIP_SPR2_KEYS` / `SHIP_PAINT_REMAPS` / `SHIP_SPR2` /
  `legacySprCache`）に限定した。索引 census で
  `sprite-pipeline.js` = 関数 11 / 変数 6、`game-defs.js` =
  関数 2 / 変数 172、`game.js` = 関数 361 / 変数 147 となり、
  合計 699 件（関数 374 / 変数 325）は不変。移動前後の
  名前リストは順序まで一致することを機械照合した
- 移動したコード本文は原文のまま（基点 `game.js` の連続区間
  298 行がバイト単位で原文に含まれることを照合）。追加した
  のは新規ファイル冒頭の説明コメント 7 行と、`game.js` 冒頭
  コメントの所在更新のみ。`'use strict'` は元々なく、
  新規追加もしていない（実行モード不変）
- 読込順序は `game-defs.js` の後・`game.js` の前とした。
  `SPR2` / `SHIP_SPR2` は宣言のみで、構築は
  `initSpritePipeline()` が `game.js` 初期化ブロックから
  呼ばれる現行方式を維持した（呼び出し位置不変）。
  `SPRITES2_SRC`（sprites2.js）の消費は初期化時であり
  読み込み時ではない。読み込み時実行は定数初期化のみで、
  他ファイルの宣言を初期化子で参照するものはない
- 範囲直後の `difficultyTable` は移動対象リストどおり
  `game.js` に残した
- 規模: `sprite-pipeline.js` 305 行、`game.js`
  10,972 → 10,675 行。ランタイム合計（measure 対象
  12 ファイル）は 19,128 → 19,138 行（説明コメントと
  script / precache 追加分）

## 3. 検証基盤の追従（一体更新）

- `index.html`: `sprite-pipeline.js` の script タグを
  `game-defs.js` の後・`game.js` の直前に追加（`?v=` なし）
- `sw.js`: `REQUIRED_PRECACHE_URLS` に
  `./sprite-pipeline.js` を追加（必須プリキャッシュ
  15 → 16 件、**1 URL 1 行を維持**（R26））、
  `CACHE_VERSION` 26.0.2
- `tests/pwa/qa-lib.js` / `tools/stage-qa-env.mjs`:
  `SITE_FILES` に追加
- `tools/run-tests.mjs`: `HARNESS_FALLBACK_FILES` /
  `FINGERPRINT_FILES` に追加、serveRoot 配信バイト照合に
  `/sprite-pipeline.js` を追加
- `tools/measure.mjs` / `tools/index-functions.mjs`:
  対象ファイルに追加し、索引を再生成
- `tools/check-pwa-version.mjs`: フォールバックの
  プリキャッシュ一覧にも追加（通常は sw.js からパースする）
- `tests/dev-efficiency/stage-qa-env-qa.mjs` /
  `tools-qa.mjs`: 期待ファイル一覧と stale ハーネス
  フィクスチャの読込リストを追従（件数は不変）
- 外部 VM ハーネス 3 本（r23 / r24 / r24-regression）の
  読込リストに `sprite-pipeline.js` を追加。変更前に
  バックアップと SHA-256 マニフェストを保存した（§7）
- 現行文書の追従: `AGENTS.md`、`architecture.md`、
  `code-map.md`（行番号シフトと候補 3 の所在）、
  `portal-dependencies.md`（定義場所）、`baseline.md`、
  `testing.md`、`docs/pwa.md`（必須 16 点・現行版数）、
  `phase3-move-lists.md`（実施済み注記）
- `decisions.md` に D-018（Step B-2 実施判断）を追記し、
  Step B-1 実施記録 §8 に実機検証合格（2026-12-11、
  全項目）を追記した

## 4. binding・世代整合性・ポータル互換性

- 実ブラウザ検証（証跡 `verify-stepb2-bindings.js` /
  `.log`）: 候補 3 の 17 件すべてが解決し、
  developer-portal の 32 binding すべてが解決し、noise-v4 の
  候補 3 参照（`SPR2` / `SPR2_SCALE` / `spr2FlashOf` の 3 件、
  レビュー R27 で訂正）も解決した。`SPR2` は 35 キー構築済みで
  切り抜き（`mgBody` / `mgArmL` / `meteorosPodL`）と
  昆虫フレーム B（`insect.alt`）が存在し、`SHIP_SPR2` の
  5 スキン（falcon / raptor / nova / phantom /
  phantomSilhouette）と `shipSprEntry` / `legacySprEntry`
  のエントリ取得を確認した。ポータルのボタンが表示され、
  `ctx` / `wavePool` の再代入可能性も維持されていた。
  pageerror なし
- 世代整合性は全件テストの pwa-qa8（実 `game-defs.js` と
  実 `sprite-pipeline.js` が存在する構成のフェーズ 2 を
  含む 40 件）で検証した（§5）
- VM ハーネス 3 本は全件テスト内でも 147 / 70 / 75 件
  すべて合格

## 5. 品質ゲート

### 全件テスト

- R23 定型確認（全件実行前）: `/tmp` は 512M 中 475M 空き、
  管理対象ステージング（BGM 4.4M / CDN ミラー 33M）以外の
  残骸なし。`stage-qa-env.mjs --check` は完全ステージングを
  確認（実 `sprite-pipeline.js` を含む 18 ファイル同期済み。
  着手時は `/tmp` 消失で BGM 未ステージングを検出し、
  標準手順で再構築して解消した。§6）
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,741.1 秒。初回は
  quality-qa の 1 件が失敗し、§6 に記録した上で
  再実行がこの結果）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepb2-full.log`
  （SHA-256 `dec4d4ed1b372f7eae0881e524ed4fd746f8b0563da6da496fafc8f72f8ba312`）

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone 390×844
エミュレーション、3 回計測の中央値）。基準は baseline.md §4.1。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 58.8（59.8） | 18.2（×1.06） | 2.021（×1.09） | PASS | 警戒なし |
| S3 高密度 | 59.8（58.5） | 17.0（×0.91） | 3.403（×0.95） | PASS | 警戒なし |
| S4 ボス戦 | 59.9（59.8） | 16.8（×1.00） | 1.534（×1.11） | PASS | 警戒あり（下記） |
| S5 極太レーザー | 59.9（59.9） | 16.9（×1.00） | 1.273（×1.04） | PASS | 警戒なし |
| S8 長時間（監視） | 58.9（57.5） | 18.6（×0.81） | 2.716（×1.00） | 対象外 | 警戒なし |

- S4 の CPU 中央値 ×1.11 が D-015 の早期警戒基準
  （+10% 超）に触れたため、同一条件で S4 のみ 3 回
  再測定した。再測定の CPU 中央値は 1.431 ms（×1.04）で
  警戒は再現しなかった。当初 3 回のうち 1 回
  （CPU 2.074 ms、FPS 55.8）が外れ値であり、環境負荷の
  変動によるものと判断する。再測定データは
  `bench-stepb2-s4-recheck1..3.json`（SHA-256 は §7）
- 初回起動 title-ready 中央値 **3,580 ms**（範囲
  3,445–3,797 ms、基準 3,697 ms の ×0.97）。
  D-014（×1.2 以内）PASS、D-015（+10% 超で警戒）も
  警戒なし
- 生データ: `bench-stepb2-run1..3.json` /
  `first-load-stepb2.json`（SHA-256 は §7）

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepb2/`、コンタクトシート併置）。
レイアウト・HUD・UI に差異なし。タイトル画面の機体
プレビュー（FALCON / RAPTOR / NOVA）と通常戦闘・ボス戦の
スプライト描画も同一。差分はアニメーション／敵配置の
タイミングによるものと、設定画面の版数表示
（v26.0.0 → v26.0.2）のみ。pageerror なし。

## 6. 環境インシデント

- 着手時の QA ステージング確認で BGM 未ステージング
  （`/tmp` 消失後）を検出し、標準手順
  （`tools/stage-qa-env.mjs`）で再構築して解消した。
  製品コード・テストコードの問題ではない
- 最初の全件実行は quality-qa の 1 件
  （「AUTO stepped down at least once under load」）が
  失敗して FAIL した（850 件合格、wall 1,804.8 秒、ログ
  `run-tests-stepb2-full-qualityfail.log`）。この検査は
  ソフトウェア描画 VM のフレーム時間 EMA が閾値を超える
  ことに依存するタイミング感応の検査であり、単独再実行
  では 33/33 PASS（ログ
  `quality-qa-stepb2-standalone.log`）で再現しなかった。
  本 Step の変更はスプライト前処理の所在移動のみで品質
  制御ロジックに触れておらず、環境要因と判断した。
  テスト側の緩和・削除は行っていない
- 全件再実行前に R23 定型確認を再実施した: `/tmp` の
  QA 残骸（`pwa-site-*` 等）を除去し、475M 空き、
  ステージング健全性確認 PASS の上で全件を再実行した
- それ以外の失敗・中断なし

## 7. 証跡（ゴールワークスペース hidden_files/）

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepb2-full.log` | 全件テスト（再実行、PASS） | `dec4d4ed1b372f7eae0881e524ed4fd746f8b0563da6da496fafc8f72f8ba312` |
| `run-tests-stepb2-full-qualityfail.log` | 全件テスト初回（quality-qa 1 件失敗） | `4b22c2ab6fc90564c6c2049e0e322913ee1737769c54f893c4a1c93f65a8447b` |
| `quality-qa-stepb2-standalone.log` | quality-qa 単独再実行（33/33 PASS） | `f7b4f83cc92418d7ecfef389bbe042563bb3119a09b5a6eec88b16633a21c8d7` |
| `bench-stepb2-run1.json` | bench 1 回目 | `30c06ec3c4c55971d3e70a28a4a0b47b87da984dc6761025e99701ab62c1f703` |
| `bench-stepb2-run2.json` | bench 2 回目 | `c7ba8217d377b95f9bb48e3eda3ca9def23f5936f938c5279bab03c5412baaa0` |
| `bench-stepb2-run3.json` | bench 3 回目 | `e39999b0d612019d33b13657f0739bdebc9918ccb8d4d6b72f407d1224ec4ede` |
| `bench-stepb2-s4-recheck1.json` | S4 再測定 1 回目 | `8958ac570023421210246f42ad72d297a1568454d89c149622684fe66618ae19` |
| `bench-stepb2-s4-recheck2.json` | S4 再測定 2 回目 | `875ea758bf48d36d7cfd214bad6e50f47b6688f6f370e5907efe4100463881ae` |
| `bench-stepb2-s4-recheck3.json` | S4 再測定 3 回目 | `d03034560ae98d6c2f00552438b84207306b8409a0a0a5e3a4b3a17185816c2a` |
| `first-load-stepb2.json` | 初回起動 3 回 | `ec8d3b16ab22f41d037cb3ffabbbd338435bee8fbbc5298d2f8dd48a996bf340` |
| `verify-stepb2-bindings.js` | binding・ポータル検証スクリプト | `119c13ff74003964927d7e9da7795e62f1b818398117e35c7ac64fb377c4095e` |
| `verify-stepb2-bindings.log` | binding・ポータル検証結果 | `a1e69e0a16601d760edffb0d9a2d030c6eaad0ac4f438f918f5e89ee130ebcdc` |
| `screenshots-stepb2/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepb2-contact-sheet.png` | Step 0 との比較シート | `1c023d54c1cc83370ececfe8ef8ce0a1e6cf81eaa35ac7572fd79624af9454ad` |
| `harness-backup-stepb2-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更後 SHA-256:
r23 `57b17e0f63eaf6f0a76cd1b3eca1d9988c76159d23b8d000a9fd0efd61f6cd33`、
r24 `77df6803d99625020cb7cdb47bc597e5ba451a4ad310165f450b585153df5abb`、
r24-regression `131360b62e9cd6d78127b198d6775b6dba5f655a8b0e9b599ce3ec3098febba7`。
差分は読込リストと冒頭コメントのみ。

## 8. 実機検証への申し送り

- Step B は実機確認必須。確認項目: 26.0.1 からの更新提示と
  適用、タイトル表示と機体プレビュー、通常プレイ
  （スプライト描画）、ボス戦、設定画面のバージョン表示
  v26.0.2、オフライン起動、セーブ・実績の維持、
  開発者ポータル（デバッグ解放時）の表示
- Step C（候補 2a / 2b → `enemy-defs.js` /
  `enemy-patterns.js`）は本 Step のレビュー承認・マージ・
  実機確認が済むまで着手しない
- **実機検証結果（2026-12-11）**: ユーザーによる iPhone
  実機検証は全項目合格（更新適用・機体プレビュー・通常戦闘・
  敵／ボスのスプライト描画・オフライン起動・セーブ互換）。
  Step B は完了し、Step C への移行ゲートが開いた
