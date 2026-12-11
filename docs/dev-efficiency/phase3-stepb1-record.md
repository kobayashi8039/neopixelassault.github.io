# Phase 3 Step B-1 実施記録（候補 1 の物理分割）

## 1. 概要

- 実施日: 2026-12-10
- 基点: main `07ac615c2cf818177c15aee8113ef312c4393b34`
  （PR #7 マージ後。着手前に `git fetch` し、remote main が
  基点と一致すること、ツリー全体に乖離がないことを確認した）
- ブランチ: `muse/phase3-stepb1`
- 内容: 候補 1（定数・定義）174 件＋ R21 初期化文を
  `game.js` から新規 `game-defs.js` へ物理分割し、検証基盤の
  追従を同一コミットに含めた。版数は 26.0.0 → **26.0.1**
  （`BUILD_VERSION` / `CACHE_VERSION` 同時バンプ）
- ゲーム仕様・難易度・操作・演出・バランス・当たり判定・
  スコア・ボス部位挙動・ストーリー・セーブ互換性は不変

## 2. 物理分割の内容

- 移動対象は `phase3-move-lists.md` の候補 1 の 174 件
  （関数 2 件: `gimmicksForStage` / `gimmickLevelForStage`、
  変数 172 件）に限定した。索引 census で
  `game-defs.js` = 関数 2 / 変数 172、`game.js` = 関数 372 /
  変数 153 となり、合計 699 件（関数 374 / 変数 325）は不変。
  移動前後の名前リストは順序まで一致することを機械照合した
- **R21**: 無名の初期化文
  `UPGRADE_FALLBACKS.fbBomb.glyph = UPGRADE_DEFS.find((d) => d.id === 'bomb').glyph;`
  を両定義と一体で移動し、評価順序（両定義の後、
  `UPGRADE_FALLBACK_SCORE` の前）を維持した。補足は
  `phase3-move-lists.md` の候補 1 節に記録した
- 移動したコード本文は原文のまま（2 区間がバイト単位で
  原文に含まれることを照合）。追加したのは両ファイル冒頭の
  説明コメントのみ。`game.js` に `'use strict'` は元々なく、
  新規追加もしていない（実行モード不変）
- `BUILD_VERSION` と `pwaImportFrozen` は `game.js` に残した。
  `ctx` は `let` のまま、`wavePool` は再代入可能な binding のまま
- 規模: `game-defs.js` 476 行、`game.js` 11,435 → 10,972 行。
  ランタイム合計（measure 対象 11 ファイル）は
  19,113 → 19,128 行（説明コメントと script タグ 1 行分）

## 3. 検証基盤の追従（一体更新）

- `index.html`: `game-defs.js` の script タグを `game.js` の
  直前に追加（`?v=` なし）
- `sw.js`: `REQUIRED_PRECACHE_URLS` に `./game-defs.js` を追加
  （必須プリキャッシュ 14 → 15 件）、`CACHE_VERSION` 26.0.1
- `tests/pwa/qa-lib.js` / `tools/stage-qa-env.mjs`:
  `SITE_FILES` に追加
- `tools/run-tests.mjs`: `HARNESS_FALLBACK_FILES` /
  `FINGERPRINT_FILES` に追加、serveRoot 配信バイト照合に
  `/game-defs.js` を追加
- `tools/measure.mjs` / `tools/index-functions.mjs`:
  対象ファイルに追加し、索引を再生成
- `tools/check-pwa-version.mjs`: フォールバックのプリキャッシュ
  一覧にも追加（通常は sw.js からパースする）
- `tests/dev-efficiency/stage-qa-env-qa.mjs` /
  `tools-qa.mjs`: 期待ファイル一覧と stale ハーネス
  フィクスチャの読込リストを追従（件数は不変）
- 外部 VM ハーネス 3 本（r23 / r24 / r24-regression）の読込
  リストに `game-defs.js` を追加。変更前にバックアップと
  SHA-256 マニフェストを保存した（§7）
- 現行文書の追従: `AGENTS.md`、`architecture.md`、
  `code-map.md`（行番号シフトと候補 1 の所在）、
  `portal-dependencies.md`（定義場所）、`baseline.md`、
  `testing.md`、`docs/pwa.md`（必須 15 点・現行版数）
- R23: Step A 実施記録 §4 の変更ファイル数を 4 → 5 件に修正

## 4. binding・世代整合性・ポータル互換性

- 実ブラウザ検証（証跡 `verify-stepb1-bindings.js` / `.log`）:
  候補 1 の 174 件すべてが解決し、developer-portal の
  32 binding すべてが解決し、noise-v4 の候補 1 参照
  （`canvas` / `ctx` / `PURIFY_BY_TYPE`）も解決した。
  ポータルのボタンが表示され、R21 の glyph は
  `UPGRADE_DEFS` の bomb の glyph と同一参照だった。
  `ctx` / `wavePool` の再代入可能性も確認した。
  pageerror なし
- 世代整合性は全件テストの pwa-qa8（実 `game-defs.js` が
  存在する構成のフェーズ 2 を含む 40 件）で検証した（§5）
- VM ハーネス 3 本は単独実行でも 147 / 70 / 75 件すべて合格

## 5. 品質ゲート

### 全件テスト

- R23 定型確認（全件実行前）: `/tmp` は 512M 中 476M 空き、
  管理対象ステージング（BGM 4.4M / CDN ミラー 33M）以外の
  残骸なし。`stage-qa-env.mjs --check` は完全ステージングを
  確認（実 `game-defs.js` を含む 17 ファイル同期済み）
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,844.3 秒。初回は pwa-qa8 crash、
  再実行はランタイム再起動で中断し、いずれも §6 に記録した上で
  再々実行がこの結果）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepb1-full.log`
  （SHA-256 `2d7dc6f0742d98a08a26cfd9fb12f8be61875f6117f01bf7501193629619a08f`）

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone 390×844
エミュレーション、3 回計測の中央値）。基準は baseline.md §4.1。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 59.2（59.8） | 17.3（×1.01） | 1.814（×0.98） | PASS | 警戒なし |
| S3 高密度 | 58.2（58.5） | 19.7（×1.06） | 3.824（×1.07） | PASS | 警戒なし |
| S4 ボス戦 | 59.9（59.8） | 16.9（×1.01） | 1.499（×1.08） | PASS | 警戒なし |
| S5 極太レーザー | 60.0（59.9） | 16.8（×0.99） | 1.189（×0.97） | PASS | 警戒なし |
| S8 長時間（監視） | 57.0（57.5） | 22.7（×0.99） | 2.793（×1.03） | 対象外 | 警戒なし |

- 初回起動 title-ready 中央値 **3,709 ms**（範囲 3,584–4,160 ms、
  基準 3,697 ms の ×1.00）。D-014（×1.2 以内）PASS、
  D-015（+10% 超で警戒）も警戒なし
- 生データ: `bench-stepb1-run1..3.json` /
  `first-load-stepb1.json`（SHA-256 は §7）

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepb1/`、コンタクトシート併置）。
レイアウト・HUD・UI に差異なし。差分はアニメーション／
敵配置のタイミングによるものと、設定画面の版数表示
（v26.0.0 → v26.0.1）のみ。pageerror なし。

## 6. 環境インシデント

- 着手時の QA ステージング確認で BGM 未ステージング
  （`/tmp` 消失後）を検出し、標準手順
  （`tools/stage-qa-env.mjs`）で再構築して解消した。
  製品コード・テストコードの問題ではない
- 最初の全件実行は pwa-qa8 が crash して FAIL した
  （811 件合格、wall 1,592.0 秒、ログ
  `run-tests-stepb1-full-qa8fail.log`）。原因は本 Step で
  `sw.js` のプリキャッシュに `./game-defs.js` を
  `./game.js?v=noise-v4-1` と同じ行へ追加したため、
  pwa-qa8 のフィクスチャ挿入（行単位の置換）が対象行を
  見つけられなかったこと。プリキャッシュを 1 URL 1 行の
  従来形式に戻して pwa-qa8 単独 40/40 PASS を確認し、
  全件を再実行した。テスト側の緩和は行っていない
- 全件再実行前に R23 定型確認を再実施した: `/tmp` の
  QA 残骸（`pwa-site-*` 約 344M）を除去し、476M→474M 空き、
  ステージング健全性確認 PASS
- 全件再実行は pwa-qa8 実行中にランタイム再起動で中断した
  （ログ `run-tests-stepb1-full-interrupted.log`、/tmp も消失）。
  ステージングを標準手順で復旧し、R23 定型確認
  （/tmp 476M 空き、健全性 PASS）の上で全件を再々実行した
- それ以外の失敗・中断なし

## 7. 証跡（ゴールワークスペース hidden_files/）

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepb1-full.log` | 全件テスト（再々実行、PASS） | `2d7dc6f0742d98a08a26cfd9fb12f8be61875f6117f01bf7501193629619a08f` |
| `run-tests-stepb1-full-qa8fail.log` | 全件テスト初回（pwa-qa8 crash） | `3f657f8f3c99393fffcdf55c8dcf7cc394f58b339f95ac452bc6773b206d0f3f` |
| `run-tests-stepb1-full-interrupted.log` | 全件テスト再実行（ランタイム再起動で中断） | `48ce414c13b3728924ec970cd86b263d66302a569a9b15210bd155a2858897c7` |
| `bench-stepb1-run1.json` | bench 1 回目 | `e4adce8133219a7e9d08d154ed076f731f6771eb00d9861d26d083568bc5d356` |
| `bench-stepb1-run2.json` | bench 2 回目 | `2a97787ec7eacdd1288099d86b955867c920f447446a30cb848b53b943340f43` |
| `bench-stepb1-run3.json` | bench 3 回目 | `69cd98ed64f067f3d145b8419ca6114519e03f2bb7eaf6466046096a9291b1cf` |
| `first-load-stepb1.json` | 初回起動 3 回 | `f3cb316b5d7c4da01208a2ca3f609039a051fc3814312678c7f1c11c0a24a022` |
| `verify-stepb1-bindings.js` / `.log` | binding・ポータル検証 | `ca72d391e3e4ab8defdb97c66217e030b2fbe7afa12205a41c8f0eca17dd1608` |
| `screenshots-stepb1/` | 5 画面 | （コンタクトシート併置） |
| `harness-backup-stepb1-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更後 SHA-256:
r23 `5196e82d9d9ec04e3c8b64a56cf6b946a1781b849aebcba440b0eeaf5a263ada`、
r24 `380a1e686eca0e74d1caff3129149edc328b3ced88ae19b433287caf7347f9d1`、
r24-regression `3fabf12e3c00091f2039ecddaacdc14d7098b1afe593e9b9e31df89453354876`。
差分は読込リストと冒頭コメントのみ。

## 8. 実機検証への申し送り

- Step B は実機確認必須。確認項目: 26.0.0 からの更新提示と
  適用、タイトル表示、通常プレイ、ボス戦、設定画面の
  バージョン表示 v26.0.1、オフライン起動、セーブ・実績の
  維持、開発者ポータル（デバッグ解放時）の表示
- Step B-2（候補 3 → `sprite-pipeline.js`）は本 Step の
  レビュー承認・マージ・実機確認が済むまで着手しない

- **実機検証結果（2026-12-11）**: PR #8 を main `308b936` へ
  マージし公開後、ユーザーが iPhone で全項目合格を報告した
  （更新適用、オフライン起動、既存セーブ再開、通常戦闘、
  ボス戦、developer-portal 表示、プロフィール・実績の
  引き継ぎ）。Step B-1 は完了し、Step B-2 の着手ゲートが
  開いた
