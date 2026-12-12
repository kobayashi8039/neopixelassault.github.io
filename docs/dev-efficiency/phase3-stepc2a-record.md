# Phase 3 Step C 前半 実施記録（候補 2a の物理分割）

## 1. 概要

- 実施日: 2026-12-11
- 基点: main `30951e8120244998275b49d4c630b6408326f0de`
  （PR #9 マージ後、Step B-2 の iPhone 実機検証合格を
  受けて着手。ブランチは基点から作成し、作業ツリーが
  クリーンであることを確認した）
- ブランチ: `muse/phase3-stepc2a`
- 内容: 候補 2a（敵定義・出現）11 件を `game.js` から
  新規 `enemy-defs.js` へ物理分割し、検証基盤の追従を
  同一コミットに含めた。版数は 26.0.2 → **26.0.3**
  （`BUILD_VERSION` / `CACHE_VERSION` 同時バンプ）
- ゲーム仕様・難易度・操作・演出・バランス・当たり判定・
  スコア・ボス部位挙動・ストーリー・セーブ互換性は不変

## 2. 物理分割の内容

- 移動対象は `phase3-move-lists.md` の候補 2a の 11 件
  （関数 9 件: `spawnEnemy` / `wavePool` / `pickWaveType` /
  `spawnWave` / `tickSpawnQueue` / `enemyDispW` /
  `enemyDispH` / `getEnemyBounds` / `enemyDrawSprite`、
  変数 2 件: `ENEMY_DEFS` / `pendingEnemySpawns`）に
  限定した。索引 census で `enemy-defs.js` = 関数 9 /
  変数 2、`game-defs.js` = 関数 2 / 変数 172、
  `sprite-pipeline.js` = 関数 11 / 変数 6、`game.js` =
  関数 352 / 変数 145 となり、合計 699 件
  （関数 374 / 変数 325）は不変
- 移動したコード本文は原文のまま。候補 2a は戦闘実行部と
  混在するため 4 区間（基点 `game.js` L3187–3271、
  L3276–3476、L3478–3499、L3773–3792、計 328 行）を
  元の相対順序で連結し、各区間がバイト単位で原文に
  含まれることを機械照合した。追加したのは新規ファイル
  冒頭の説明コメント 7 行と区間間の空行、`game.js` 冒頭
  コメントの所在更新のみ。`'use strict'` は元々なく、
  新規追加もしていない（実行モード不変）
- 読込順序は `sprite-pipeline.js` の後・`game.js` の前と
  した。読み込み時実行は `ENEMY_DEFS` オブジェクトと
  `pendingEnemySpawns` 配列の初期化のみで、他ファイルの
  宣言を初期化子で参照するものはない（`difficultyTable` /
  `state` / `SPR2` 等への参照はすべて実行時）
- `wavePool` は関数宣言のまま移動し、再代入可能な
  binding を維持した（noise-v4.js がインストール時に
  再代入で差し替える。実ブラウザ検証で再代入可能性を
  確認済み、§4）
- 範囲内に混在する残留項目（`setBanner`、エフェクト基盤、
  自機側戦闘実行部、`collide` 等）は移動対象リストどおり
  `game.js` に残した
- 規模: `enemy-defs.js` 338 行、`game.js`
  10,675 → 10,344 行。ランタイム合計（measure 対象
  13 ファイル）は 19,138 → 19,148 行（説明コメントと
  script / precache 追加分）

## 3. 検証基盤の追従（一体更新）

- `index.html`: `enemy-defs.js` の script タグを
  `sprite-pipeline.js` の後・`game.js` の直前に追加
  （`?v=` なし）
- `sw.js`: `REQUIRED_PRECACHE_URLS` に
  `./enemy-defs.js` を追加（必須プリキャッシュ
  16 → 17 件、**1 URL 1 行を維持**（R26））、
  `CACHE_VERSION` 26.0.3
- `tests/pwa/qa-lib.js` / `tools/stage-qa-env.mjs`:
  `SITE_FILES` に追加
- `tools/run-tests.mjs`: `HARNESS_FALLBACK_FILES` /
  `FINGERPRINT_FILES` に追加、serveRoot 配信バイト照合に
  `/enemy-defs.js` を追加
- `tools/measure.mjs` / `tools/index-functions.mjs`:
  対象ファイルに追加し、索引を再生成
- `tools/check-pwa-version.mjs`: フォールバックの
  プリキャッシュ一覧にも追加（通常は sw.js からパースする）
- `tests/dev-efficiency/stage-qa-env-qa.mjs` /
  `tools-qa.mjs`: 期待ファイル一覧と stale ハーネス
  フィクスチャの読込リストを追従（件数は不変）
- 外部 VM ハーネス 3 本（r23 / r24 / r24-regression）の
  読込リストに `enemy-defs.js` を追加。変更前に
  バックアップと SHA-256 マニフェストを保存した（§7）
- 現行文書の追従: `AGENTS.md`、`architecture.md`、
  `code-map.md`（行番号シフトと候補 2a の所在）、
  `portal-dependencies.md`（定義場所）、`baseline.md`、
  `testing.md`、`docs/pwa.md`（必須 17 点・現行版数）、
  `phase3-move-lists.md`（実施済み注記）
- `decisions.md` に D-019（Step C 前半実施判断）を
  追記し、Step B-2 実施記録 §8 に実機検証合格
  （2026-12-11）を追記した

## 4. binding・世代整合性・ポータル互換性

- 実ブラウザ検証（証跡 `verify-stepc2a-bindings.js` /
  `.log`）: 候補 2a の 11 件すべてが解決し、
  developer-portal の 32 binding すべてが解決し、
  noise-v4 の候補 2a 実参照（`ENEMY_DEFS` / `wavePool` /
  `enemyDispW` の 3 件、noise-v4.js の grep で特定）も
  解決した。`ENEMY_DEFS` は noise-v4 追加分を含め
  26 種、`wavePool(1)` は scout / zig / tank、
  `wavePool(12)` は 24 件で、ポータルのボタンが表示され、
  `ctx` / `wavePool` の再代入可能性も維持されていた。
  pageerror なし
- 世代整合性は全件テストの pwa-qa8（実 `game-defs.js` と
  実 `sprite-pipeline.js` と実 `enemy-defs.js` が存在する
  構成のフェーズ 2 を含む 40 件）で検証した（§5）
- VM ハーネス 3 本は全件テスト内でも 147 / 70 / 75 件
  すべて合格。rng-qa（厳密値一致を含む 19 件）も合格

## 5. 品質ゲート

### 全件テスト

- R23 定型確認（全件実行前）: 着手時は `/tmp` 消失で
  QA ステージングが無く、標準手順
  （`tools/stage-qa-env.mjs`）で再構築した。再構築後は
  `/tmp` 512M 中 476M 空き、管理対象ステージング
  （BGM 4.4M / CDN ミラー 33M）以外の残骸なし。
  `stage-qa-env.mjs --check` は完全ステージングを確認
  （実 `enemy-defs.js` を含む 19 ファイル同期済み）
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,856.4 秒。
  QA_VERSION_BASE=30951e8。vm-harness-r23 147 件、
  rng-qa 19 件、pwa-qa8 40 件を含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepc2a-full.log`
  （SHA-256 `b7f69e1844bfca50e324a0cfd864372c52880aaa772308b8937b593f5a943692`）

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone 390×844
エミュレーション、3 回計測の中央値）。基準は baseline.md §4.1。

初回計測（`bench-stepc2a-run1..3.json` /
`first-load-stepc2a.json`）は全シナリオで CPU が基準の
約 1.3 倍、初回起動中央値 5,114 ms（×1.38）と大きく
悪化していたため、原因分析として基点ツリー
（`30951e8`、未変更）でも同一条件で対照計測した
（`bench-base30951e8-control-run1..3.json` /
`first-load-base30951e8-control.json`）。基点でも
CPU は約 1.3 倍、初回起動中央値は 4,982 ms であり、
悪化は環境（共有 CPU の競合）によるもので本 Step の
変更起因ではないことを確認した（Step 対基点の CPU 比は
0.97–1.08 でばらつきの範囲内）。

その後ランタイム再起動を経て環境が回復したため、
同一条件で再測定した（`bench-stepc2a-recheck1..3.json` /
`first-load-stepc2a-recheck2.json`）。判定はこの
再測定値を用いる。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 58.3（59.8） | 20.5（×1.20） | 2.078（×1.12） | PASS | 警戒あり（下記） |
| S3 高密度 | 59.7（58.5） | 17.0（×0.91） | 3.602（×1.01） | PASS | 警戒なし |
| S4 ボス戦 | 59.9（59.8） | 16.9（×1.01） | 1.582（×1.14） | PASS | 警戒あり（下記） |
| S5 極太レーザー | 59.6（59.9） | 16.9（×1.00） | 1.248（×1.02） | PASS | 警戒なし |
| S8 長時間（監視） | 58.9（57.5） | 19.9（×0.87） | 2.784（×1.02） | 対象外 | 警戒なし |

- D-014 は全シナリオ PASS。D-015 は S2（FPS −1.5、
  CPU ×1.12）と S4（CPU ×1.14）で早期警戒基準に
  触れた。初回計測・基点対照・再測定を通じ環境変動が
  大きく、基点対照でも同水準の悪化が再現しているため、
  本 Step 起因の劣化とは判断しない。次 Step でも
  同一条件で継続監視する
- 初回起動 title-ready 中央値 **1,048 ms**（範囲
  920–1,177 ms、基準 3,697 ms の ×0.28）。
  D-014（×1.2 以内）PASS、D-015 も警戒なし。
  基準時より大幅に速いのは環境側の変化によるものと
  みられ、悪化方向ではないため判定に影響しない

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepc2a/`、コンタクトシート併置）。
レイアウト・HUD・UI に差異なし。通常戦闘の敵出現・
スプライト描画、ボス戦表示も同一。差分は
アニメーション／敵配置のタイミングによるものと、
設定画面の版数表示（v26.0.0 → v26.0.3）のみ。
pageerror なし。

## 6. 環境インシデント

- 着手時の QA ステージング確認で `/tmp` 消失により
  ステージング全体が無い状態を検出し、標準手順
  （`tools/stage-qa-env.mjs`）で再構築して解消した。
  製品コード・テストコードの問題ではない
- 性能計測の初回セットは環境 CPU 競合により全指標が
  約 1.3 倍悪化した。基点ツリーの対照計測で環境要因と
  確定し、環境回復後の再測定で D-014 PASS を確認した
  （§5）。対照計測の 3 回目実行中にランタイム再起動が
  あり、`/tmp` の基点 worktree が消失したため再作成して
  3 回目のみ再実行した
- 全件テスト自体は単一 uninterrupted run で PASS。
  テスト側の緩和・削除は行っていない

## 7. 証跡（ゴールワークスペース hidden_files/）

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepc2a-full.log` | 全件テスト（PASS） | `b7f69e1844bfca50e324a0cfd864372c52880aaa772308b8937b593f5a943692` |
| `bench-stepc2a-run1.json` | bench 初回 1 回目（環境悪化時） | `5c08acca65b2ad81089306cd7acecc7952654ce17d656e3419982fcaf056fc3d` |
| `bench-stepc2a-run2.json` | bench 初回 2 回目 | `09a5722be9602b758c53344016d03ccb740c878a1759bc01031b26e41ca93aae` |
| `bench-stepc2a-run3.json` | bench 初回 3 回目 | `d3fda603f2e5c4772b14bab36ff7446099564f20a15eafad5851aa79f668d06f` |
| `bench-base30951e8-control-run1.json` | 基点対照 bench 1 回目 | `ab947e916690ce615967243c07b61353b52455fc1573b81fdededa90ec0dcdb0` |
| `bench-base30951e8-control-run2.json` | 基点対照 bench 2 回目 | `d5d7b0c5dcd62ebe648d45dfbc5f7ad79165910248f14c832c11c70b544a48f1` |
| `bench-base30951e8-control-run3.json` | 基点対照 bench 3 回目（再起動後再実行） | `e5efdf3340a353e1ea82da47b422ff70f7cc8778b0432188d98c1ec96d25e532` |
| `bench-stepc2a-recheck1.json` | bench 再測定 1 回目 | `f69e36b9e5a1a91c474b4b277d50fcc8e50ac91e5008bb8dcde3a3b984137c5c` |
| `bench-stepc2a-recheck2.json` | bench 再測定 2 回目 | `575f8225bd8f40aa4502f5c140eb0f1351ad3cd0ae9bd27402dcf37fa0681b6d` |
| `bench-stepc2a-recheck3.json` | bench 再測定 3 回目 | `5c22ce7c1bf1e165fce90fd95c5dc3017f08338116ce2023cf74e43c1f2ebc4f` |
| `first-load-stepc2a.json` | 初回起動 初回（環境悪化時） | `4bf067f178a90d4d43a3061767a4a31c74281c5364e453e78ba63d6d8a8d935c` |
| `first-load-stepc2a-recheck.json` | 初回起動 再測定 1 | `1f4bcb9a52beff97f554cbadb7a73923685c8575e0310cd7bc6ae30577bac8e2` |
| `first-load-base30951e8-control.json` | 基点対照 初回起動 | `45916d585734b4daad0593c43aa65a83125fea3e267196829cd38f996921ee1a` |
| `first-load-stepc2a-recheck2.json` | 初回起動 再測定 2（環境回復後、判定値） | `406d1f014c8049676071bf054204501eacc4d57dcdc8f82694ffadbbdf4b768d` |
| `verify-stepc2a-bindings.js` | binding・ポータル検証スクリプト | `f8561cae8d18427e753cab535b85ddc2990ed573f33d19d1f26e4cd1ad090070` |
| `verify-stepc2a-bindings.log` | binding・ポータル検証結果 | `265d358cf2fc08edb5d1d5cbf0e3a120aa78d8eb866f0546e87e129fe92c52f0` |
| `screenshots-stepc2a/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepc2a-contact-sheet.png` | Step 0 との比較シート | `4d600e3cea2862e47822b7adda683df2c1fa620fb2449f74ff6827867f93f2b4` |
| `harness-backup-stepc2a-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更後 SHA-256:
r23 `eb0ac6d8edeb4479b0c3e964634df9fee3ebd89c8d72008c4a93e24cae1573f3`、
r24 `43cdd36fd22297b7ffa06a98072f3b9ca1e9689de8531c43a0777cc48416809e`、
r24-regression `c2411848d0b8a6cfbe970a845e074644fe6a9f69435070c91af67f9c6d96f48d`。
差分は読込リストと冒頭コメントのみ。

## 8. 実機検証への申し送り

- Step C は簡易プレイ確認必須（R15）。確認項目:
  26.0.2 からの更新提示と適用、タイトル表示、通常戦闘の
  簡易プレイ（敵出現・ウェーブ進行）、ボス戦、設定画面の
  バージョン表示 v26.0.3、オフライン起動、セーブ・実績の
  維持、開発者ポータル（デバッグ解放時）の表示
- 候補 2b（`enemy-patterns.js`）は本 Step のレビュー
  承認・マージ・簡易実機確認が済むまで着手しない
- 結果: レビュー 97/100 条件付き承認（R29 対応済み）、
  PR #10 マージ（main `18630f8`）、iPhone 簡易実機確認は
  全項目合格（2026-12-12 ユーザー報告）。Step C 後半へ移行
