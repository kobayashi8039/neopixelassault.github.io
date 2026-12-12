# Phase 3 Step C 後半 実施記録（候補 2b の物理分割）

## 1. 概要

- 実施日: 2026-12-12
- 基点: main `18630f853608bc4a0216d73d3beaaa997ec551ed`
  （PR #10 マージ後、Step C 前半の iPhone 簡易実機確認
  合格を受けて着手。ブランチは基点から作成し、作業
  ツリーがクリーンであることを確認した）
- ブランチ: `muse/phase3-stepc2b`
- 内容: 候補 2b（敵攻撃パターン）30 件を `game.js` から
  新規 `enemy-patterns.js` へ物理分割し、検証基盤の
  追従を同一コミットに含めた。版数は 26.0.3 → **26.0.4**
  （`BUILD_VERSION` / `CACHE_VERSION` 同時バンプ）
- ゲーム仕様・難易度・操作・演出・バランス・当たり判定・
  スコア・ボス部位挙動・ストーリー・セーブ互換性は不変

## 2. 物理分割の内容

- 移動対象は `phase3-move-lists.md` の候補 2b の 30 件
  （関数 28 件: `updateDiver` / `enemyBulletKind` /
  `enemyBulletHitSize` / `enemyShot` /
  `enemyFireDensityScale` / `aimedAngle` / `fireFan` /
  `fireRing` / `fireHomingOrb` / `fireSpiralPair` /
  `startBurst` / `processBurst` / `marginBounce` /
  `updateKamikaze` / `explodeKamikaze` / `updateBat` /
  `updateHopper` / `updateOrbiter` / `updateMineLayer` /
  `updateTornado` / `updateShieldMite` /
  `updateJellyfish` / `updateCrystalMoth` /
  `updatePrismTurret` / `updateCrabWalker` /
  `updateCrystalSerpent` / `updateMines` / `destroyMine`、
  変数 2 件: `EB_KINDS` / `CUSTOM_UPDATERS`）に
  限定した。索引 census で `enemy-patterns.js` =
  関数 28 / 変数 2、`game-defs.js` = 関数 2 / 変数 172、
  `sprite-pipeline.js` = 関数 11 / 変数 6、
  `enemy-defs.js` = 関数 9 / 変数 2、`game.js` =
  関数 324 / 変数 143 となり、合計 699 件
  （関数 374 / 変数 325）は不変
- 移動したコード本文は原文のまま。候補 2b は基点
  `game.js` L5,793–6,207 の連続 415 行（先頭の
  `updateDiver` 説明コメントを含む）で、残留項目の
  混在はない（`updateEntities` は直後 L6,209 からで
  残留）。本文がバイト単位で原文に含まれることを
  機械照合した。追加したのは新規ファイル冒頭の
  説明コメント 7 行と、`game.js` 冒頭コメントの
  所在更新のみ。`'use strict'` は元々なく、新規追加も
  していない（実行モード不変）
- 読込順序は `enemy-defs.js` の後・`game.js` の前と
  した。読み込み時実行は `EB_KINDS` と
  `CUSTOM_UPDATERS` のオブジェクト初期化のみで、
  `CUSTOM_UPDATERS` の初期化子が参照する update*
  関数宣言は同一モジュール内にあり、script 評価時に
  登録されるため初期化順序は変わらない
  （実ブラウザ検証で 17 キーすべて関数として構築
  されることを確認、§4）
- 範囲の前後に隣接する残留項目（`spawnMotherPattern`、
  `updateEntities`、`advanceAfterWaveClear`）は移動
  対象リストどおり `game.js` に残した
- 規模: `enemy-patterns.js` 422 行、`game.js`
  10,344 → 9,930 行。ランタイム合計（measure 対象
  14 ファイル）は 19,148 → 19,157 行（説明コメントと
  script / precache 追加分）

## 3. 検証基盤の追従（一体更新）

- `index.html`: `enemy-patterns.js` の script タグを
  `enemy-defs.js` の後・`game.js` の直前に追加
  （`?v=` なし）
- `sw.js`: `REQUIRED_PRECACHE_URLS` に
  `./enemy-patterns.js` を追加（必須プリキャッシュ
  17 → 18 件、**1 URL 1 行を維持**（R26））、
  `CACHE_VERSION` 26.0.4
- `tests/pwa/qa-lib.js` / `tools/stage-qa-env.mjs`:
  `SITE_FILES` に追加
- `tools/run-tests.mjs`: `HARNESS_FALLBACK_FILES` /
  `FINGERPRINT_FILES` に追加、serveRoot 配信バイト
  照合に `/enemy-patterns.js` を追加
- `tools/measure.mjs` / `tools/index-functions.mjs`:
  対象ファイルに追加し、索引を再生成
- `tools/check-pwa-version.mjs`: フォールバックの
  プリキャッシュ一覧にも追加（通常は sw.js から
  パースする）
- `tests/dev-efficiency/stage-qa-env-qa.mjs` /
  `tools-qa.mjs`: 期待ファイル一覧と stale ハーネス
  フィクスチャの読込リストを追従（件数は不変）
- 外部 VM ハーネス 3 本（r23 / r24 / r24-regression）の
  読込リストに `enemy-patterns.js` を追加。変更前に
  バックアップと SHA-256 マニフェストを保存した（§7）
- 現行文書の追従: `AGENTS.md`、`architecture.md`、
  `code-map.md`（行番号シフトと候補 2b の所在）、
  `portal-dependencies.md`（定義場所の更新）、
  `testing.md`、`docs/pwa.md`、
  `phase3-move-lists.md`（候補 2b 実施済み表記）、
  `phase3-stepc2a-record.md` §8（簡易実機合格の記録）、
  `decisions.md` に D-020 を追記

## 4. binding・世代整合性・ポータル互換性

- 実ブラウザ検証（証跡 `verify-stepc2b-bindings.js` /
  `.log`）: 候補 2b の 30 件すべてが解決し、
  developer-portal の 32 binding すべてが解決し、
  noise-v4 の候補 2b 直接 binding 参照（`CUSTOM_UPDATERS` /
  `aimedAngle` / `enemyFireDensityScale` / `fireFan` /
  `fireHomingOrb` / `fireRing` の 6 件。`enemyShot` は
  `playSfx('enemyShot')` の文字列であり関数への直接参照では
  ない。レビュー R30 で訂正）も解決した。
  `CUSTOM_UPDATERS` は noise-v4 追加分を含め 17 キー
  すべて関数として構築され、ポータルのボタンが
  表示され、`ctx` / `wavePool` の再代入可能性も
  維持されていた。pageerror なし
- 世代整合性は全件テストの pwa-qa8（実 `game-defs.js`
  と実 `sprite-pipeline.js` と実 `enemy-defs.js` と
  実 `enemy-patterns.js` が存在する構成のフェーズ 2 を
  含む 40 件）で検証した（§5）
- VM ハーネス 3 本は全件テスト内でも 147 / 70 / 75 件
  すべて合格。rng-qa（厳密値一致を含む 19 件）も合格

## 5. 品質ゲート

### 全件テスト

- R23 定型確認（全件実行前）: 着手時は `/tmp` 消失で
  QA ステージングが無く、標準手順
  （`tools/stage-qa-env.mjs`）で再構築した。再構築後は
  `/tmp` 512M 中 475M 空き、管理対象ステージング
  （BGM 4.4M / CDN ミラー 33M）以外の残骸なし。
  `stage-qa-env.mjs --check` は完全ステージングを確認
  （実 `enemy-patterns.js` を含む 20 ファイル同期済み）
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,748.7 秒。
  QA_VERSION_BASE=18630f8。vm-harness-r23 147 件、
  rng-qa 19 件、pwa-qa8 40 件を含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepc2b-full.log`
  （SHA-256 `81644375b74cb54083e2637fd5a493c703ed76f26528be3224ba835b1669a2d8`）

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone
390×844 エミュレーション、3 回計測の中央値）。
基準は baseline.md §4.1。S2・S4 は D-019（R29）の
継続監視対象。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 59.4（59.8） | 18.0（×1.05） | 1.878（×1.01） | PASS | 警戒なし |
| S3 高密度 | 59.4（58.5） | 17.2（×0.92） | 3.552（×1.00） | PASS | 警戒なし |
| S4 ボス戦 | 59.9（59.8） | 16.8（×1.00） | 1.374（×0.99） | PASS | 警戒なし |
| S5 極太レーザー | 60.0（59.9） | 16.9（×1.00） | 1.166（×0.95） | PASS | 警戒なし |
| S8 長時間（監視） | 58.7（57.5） | 19.3（×0.84） | 2.762（×1.01） | 対象外 | 警戒なし |

- D-014 は全シナリオ PASS。D-015 早期警戒にも
  触れていない。前 Step で警戒に触れた S2（CPU
  ×1.01、FPS −0.4）と S4（CPU ×0.99）は今回
  基準水準に戻っており、継続監視の観測として記録する
- 初回起動 title-ready 中央値 **3,801 ms**（範囲
  3,583–3,876 ms、基準 3,697 ms の ×1.03）。
  D-014（×1.2 以内）PASS、D-015（+10% 超）も警戒なし

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepc2b/`、コンタクトシート併置）。
レイアウト・HUD・UI に差異なし。通常戦闘の敵出現・
敵弾・スプライト描画、ボス戦表示も同一。差分は
アニメーション／敵配置のタイミングによるものと、
設定画面の版数表示（v26.0.0 → v26.0.4）のみ。
pageerror なし。

## 6. 環境インシデント

- 着手時の QA ステージング確認で `/tmp` 消失により
  ステージング全体が無い状態を検出し、標準手順
  （`tools/stage-qa-env.mjs`）で再構築して解消した。
  製品コード・テストコードの問題ではない
- 全件テスト・性能計測とも単一実行で完了し、
  中断・再実行はなかった。テスト側の緩和・削除は
  行っていない

## 7. 証跡（ゴールワークスペース hidden_files/）

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepc2b-full.log` | 全件テスト（PASS） | `81644375b74cb54083e2637fd5a493c703ed76f26528be3224ba835b1669a2d8` |
| `bench-stepc2b-run1.json` | bench 1 回目 | `49933e50d8482d0ff1513396591d10b5047cda144322e0db04712993a91a5caa` |
| `bench-stepc2b-run2.json` | bench 2 回目 | `4e76561b90170795ba65d5b442850488ce47f0e5b03efa94c3cd150864279961` |
| `bench-stepc2b-run3.json` | bench 3 回目 | `0aa7d487fc6463e39bcee3299c80f4c9580865d0c0ae661374dc59eeead6b1d6` |
| `first-load-stepc2b.json` | 初回起動 3 回 | `8c6963165721dbdfb06612c1403064a9ae8ab255fbda02debd42d8047dcc0f97` |
| `verify-stepc2b-bindings.js` | binding・ポータル検証スクリプト | `39a5404fc7a9b08600b1b5f40860d5225133c7ada4f1bcbf3ed93836df00d84a` |
| `verify-stepc2b-bindings.log` | binding・ポータル検証結果 | `13a91902b9cd0291963fab6a9e8851d279f787f4f81b088d649165e160caa52b` |
| `screenshots-stepc2b/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepc2b-contact-sheet.png` | Step 0 との比較シート | `57e96e8b902a4adf5ced36c6ec0f67f6163af75fd1da7df2adcd496cea6326b0` |
| `harness-backup-stepc2b-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更後 SHA-256:
r23 `c2ac72e727b5aeb4e55ab55fc435100702ea8772182054852572b84e74a303e8`、
r24 `2032266bb8d30a6a688f5bbeb7c4bf017cd4661aebe2ce62076d0b2b1ba84ea6`、
r24-regression `a412b08dabc2259d0c2248aa1725c967600918c7a4901bde2c2a490072c89969`。
差分は読込リストと冒頭コメントのみ。

## 8. 実機検証への申し送り

- Step C は簡易プレイ確認必須（R15）。確認項目:
  26.0.3 からの更新提示と適用、タイトル表示、通常戦闘の
  簡易プレイ（敵の攻撃パターン・ウェーブ進行）、
  ボス戦、設定画面のバージョン表示 v26.0.4、
  オフライン起動、セーブ・実績の維持、開発者ポータル
  （デバッグ解放時）の表示
- Step D（候補 4 紙芝居・候補 8 PWA）は本 Step の
  レビュー承認・マージ・簡易実機確認が済むまで
  着手しない
- **簡易実機確認: 合格**（2026-12-12、ユーザー報告
  「合格。次へ進めて」）。Step C 完了。Step D 前半
  （候補 8 `game-pwa.js`）へ移行した
