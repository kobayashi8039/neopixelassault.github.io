# Phase 3 Step F-1 実施記録（候補 6-meteoros `boss-meteoros.js`、26.0.8）

実施日: 2026-12-12。基点: main `d93b045`（PR #14 マージ済み、
v26.0.7）。ブランチ: `muse/phase3-stepf-meteoros`。
決定記録: D-024（`decisions.md`）。
Step E の iPhone 実機検証は合格（2026-12-12、ユーザー報告
「合格。次へ」）し、Step E は正式完了した
（`phase3-step-e-audio-record.md` §8）。

## 1. 実施内容

候補 6-meteoros（メテオロス、関数 17＋変数 14＝31 件）を新規
`boss-meteoros.js`（535 行）へ逐語移動し、版数を 26.0.7 →
26.0.8 に上げた（`BUILD_VERSION` / `CACHE_VERSION` 同時）。
`game.js` は 8,425 → 7,903 行（R31c で訂正）。読込順序は
game-audio.js → boss-meteoros.js → game.js（`?v=` なし）。
必須プリキャッシュは 21 → 22 点（1 URL 1 行、R26）。
census は 699 件不変（boss-meteoros.js 17＋14、
game.js 242＋77）。

宣言のみで、宣言／初期化分離は不要だった: 初期化子は全て
リテラル（`METEOR_*` / `LASER_*` 定数と
`METEOROS_POD_CROP` オブジェクト）であり、読み込み時実行は
なく、`Math.random()` / `Date.now()` 消費を含まないため
乱数消費順序は不変である。`state` / `canvas` / `ctx` と
ボス基盤ヘルパーは実行時参照のみ。

## 2. Step F 依存関係分析（候補 6 の 92 件）

レビュー指示「依存関係分析を先行させ分割単位を確定、大規模な
一括分割は避け、個別 PR・独立リリース・品質ゲート維持」に
基づき、着手前に候補 6 全件を分析した。

- **セグメント構成**: 4 群とも連続セグメントを成す。
  meteoros 31 件は 1 セグメント（旧 game.js の Round 20
  バナーからギミック実行部の直前まで、522 行）、noise 9 件も
  1 セグメント。core 35 件は 3 セグメント
  （`triggerHitStop` / `triggerSlowMo` の対、形態・部位・
  パターン本体 32 件、noise 群の後ろにある
  `spawnMotherPattern` 1 件）、support 17 件は 2 セグメント
  （ミラ救済・捨て身 12 件と個別ボス描画 5 件）。
  群の間に残留コードが挟まる箇所はセグメント境界のみで、
  群内部に残留宣言は混在しない
- **初期化・読み込み時実行**: 初期化子は原則リテラルだが、
  例外として F-2 の `MG_ARM` は `scale: SPR2_SCALE` と
  初期化時に `SPR2_SCALE`（sprite-pipeline.js）を参照する
  （R31b で訂正）。sprite-pipeline.js はボス群より先に
  読み込まれるため現行方針で問題はないが、初期化時依存
  として明記する。その他に読み込み時実行・DOM 参照・
  乱数消費はなく、宣言／初期化分離は Step F 全体で不要
- **群間・残留との相互参照**: 全て実行時参照である。
  形態・フェーズ遷移（`BOSS_FORMS` / `bossFormForStage` /
  `noiseCorePhase` / `onNoisePhaseChange`）、部位破壊・
  当たり判定（`bossPartBox` / `destroyBossPart` /
  `hitPartBossWithBullet` / `hitMotherWithBullet` 等は
  残留 `resolveCollisions` から呼ばれる）、攻撃パターン
  （`spawn*Pattern` 群は残留 `updateEntities` から駆動され、
  乱数消費は逐語移動で不変）、極太レーザー
  （`updateMeteorosLaser`、S5 シナリオで検証）、
  ボスラッシュ（残留 `rushSpawnBoss` 等が形態名で参照）、
  セーブ互換性（ボス状態は `state` 内フィールドのみで、
  セーブキー・形状に候補 6 の宣言は含まれない）
- **noise-v4 フック**: 実参照は core 6 件（`BOSS_FORMS` /
  `bossBodyBox` / `bossPartPos` / `bossPodPositions` /
  `motherPartBox` / `motherPartPos`）と support 描画 5 件
  （`drawAvatarBoss` / `drawBossNameLabel` /
  `drawCruiserBoss` / `drawMotherBoss` /
  `drawNoiseCoreBoss`）のみ。meteoros と noise への参照は
  0 件（31 名・9 名全件を grep で確認。R27 の教訓どおり
  実参照名で確認し推測していない）
- **developer-portal**: core の `BOSS_FORMS` /
  `bossFormForStage` の 2 件のみ。他群は 0 件

**分割単位の確定（D-024）**: F-1 `boss-meteoros.js`
（31 件）→ F-2 `boss-core.js`（35 件）→ F-3
`boss-noise.js`（9 件）→ F-4 `boss-support.js`（17 件）。
F-1 を最初にするのは、1 セグメント完結・外部参照 0 件で
最も自己完結しており、極太レーザー（S5）を含む性能
シナリオで直接検証できるため。core は noise-v4・portal の
参照先であるため F-2 で扱い、noise は `spawnMotherPattern`
（core）の直前に位置する関係を F-3 で、support は描画 5 件の
noise-v4 参照を含めて F-4 で扱う。

## 3. 移動の照合

- 移動対象は `phase3-move-lists.md` 候補 6-meteoros の
  31 件と完全一致（抽出スクリプトが名前集合を機械的に
  assert。`hidden_files/extract-stepf-meteoros.py`）
- 旧 `game.js` の 1 セグメント（Round 20 バナーコメント〜
  `drawMeteorosBoss`、522 行）を逐語移動し、追加は
  ヘッダーコメント 13 行のみ。関数本文・宣言ともバイト一致
  （旧ツリーとの機械的照合で確認）
- 編集範囲外のバイトは冒頭コメント更新と版数変更を除き不変
- グローバル名・再代入可否は不変（14 変数とも `const` のまま）
- noise-v4.js / developer-portal.js の候補 6-meteoros
  実参照は 0 件（31 名全件を grep で確認）
- 残留側からの参照は 7 関数・10 箇所の実行時呼び出し
  （R31a で訂正）: `destroyMeteor`、`launchMeteorBarrage`、
  `updateMeteorosBoss`、`updateMeteors`、
  `drawMeteorTelegraphs`、`drawMeteorosBoss`、`drawMeteors`

## 4. 検証基盤の追従（分割と同一コミット）

- `index.html`: script タグ追加（game-audio.js の後・
  game.js の前、`?v=` なし）
- `sw.js`: 必須プリキャッシュへ `./boss-meteoros.js` 追加
  （1 URL 1 行）、`CACHE_VERSION` 26.0.8
- `tests/pwa/qa-lib.js` `SITE_FILES`、
  `tools/stage-qa-env.mjs` 同期リスト、
  `tools/run-tests.mjs` `HARNESS_FALLBACK_FILES` /
  `FINGERPRINT_FILES` / serveRoot バイト比較、
  `tools/measure.mjs`、`tools/index-functions.mjs`
  （索引再生成）、`tools/check-pwa-version.mjs`
  フォールバック一覧、
  `tests/dev-efficiency/tools-qa.mjs` /
  `stage-qa-env-qa.mjs` のフィクスチャ・同期リスト
- VM ハーネス 3 本（r23 / r24 / r24-regression）の読込
  リストへ追加。変更前バックアップ＋`SHA256SUMS` は
  `hidden_files/harness-backup-stepf1-before/`
- ドキュメント: `AGENTS.md`、architecture、code-map、
  portal-dependencies、testing、move-lists（候補 6 の
  小分け確定と F-1 実施済み）、step-e-audio-record §8
  （実機合格・Step E 正式完了追記）、decisions D-024、
  `docs/pwa.md`（プリキャッシュ 22 点）

## 5. 検証結果

### 全件テスト

- 定型確認（全件実行前、R23＋Step D 前半レビュー指示）:
  コミット済み・作業ツリークリーン、`QA_VERSION_BASE=d93b045`
  を明示、`/tmp` 512M 中 512M 空き、QA 残骸なし。
  ステージングは標準手順（`tools/stage-qa-env.mjs`）で構築
  （BGM ステージング不足を検出し再構築後に `--check` 合格）
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,740.7 秒。
  QA_VERSION_BASE=d93b045。vm-harness-r23 147 件、
  rng-qa 19 件（厳密値不変）、pwa-qa8 40 件
  （実モジュール 8 本構成）、r23-browser-qa 27 件
  （ボスラッシュ実ブラウザ）を含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepf1-full.log`
  （SHA-256 `500688e1b04e63fff22556a3177a85ea6149455d53a4d853b69e1a8e325a3550`）
- 版数ゲート: `check-version-sync.js` と
  `check-pwa-version.mjs --base d93b045` とも PASS
  （run-tests 内の version-sync / pwa-version-gate）

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone
390×844 エミュレーション、3 回計測の中央値）。
基準は baseline.md §4.1。S2・S4 は継続監視対象であり、
従来と同じ全シナリオ測定条件を維持した。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 59.3（59.8） | 17.1（×1.00） | 1.881（×1.01） | PASS | 警戒なし |
| S3 高密度 | 59.0（58.5） | 17.0（×0.91） | 3.152（×0.88） | PASS | 警戒なし |
| S4 ボス戦 | 59.7（59.8） | 16.9（×1.01） | 1.468（×1.06） | PASS | 警戒なし |
| S5 極太レーザー | 60.0（59.9） | 16.8（×0.99） | 1.188（×0.97） | PASS | 警戒なし |
| S8 長時間（監視） | 58.8（57.5） | 19.2（×0.83） | 2.741（×1.01） | 対象外 | 警戒なし |

- D-014 は全シナリオ PASS、D-015 警戒なし。継続監視の
  S2 CPU ×1.01・S4 CPU ×1.06 とも基準水準
  （S4 は D-015 警戒閾値 +10% の内側）
- 初回起動 title-ready 中央値 **3,844 ms**（範囲
  3,561–3,954 ms、基準 3,697 ms の ×1.04）。D-014
  （×1.2 以内）PASS、D-015（+10% 超）も警戒なし

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepf1/`、コンタクトシート併置）。
レイアウト・HUD・UI・カットシーンに差異なし。差分は
アニメーション／敵配置のタイミングと設定画面の版数表示
（v26.0.0 → v26.0.8）のみ。pageerror なし。

### binding・メテオロス動作

実 Chromium で候補 6-meteoros の 31 件、developer-portal の
32 binding がすべて解決。`appVersionEl`=`v26.0.8`、
`PWA_KNOWN_KEYS`＝セーブキー 3 件一致（セーブ互換）、
`ctx` / `wavePool` 再代入可能、script 読込順序は
game-audio.js → boss-meteoros.js → game.js。
メテオロス probe: 定数群（`METEOR_TELEGRAPH_FRAMES`=54、
`LASER_CONE`=0.85 等）と `METEOROS_POD_CROP` は不変、
`pointSegmentDistance` の計算値、`updateMeteorosBoss` /
`drawMeteorosBoss` / `updateMeteorosLaser` の解決を確認。
音声 probe も従来どおり正常。BINDING VERIFY: PASS。

## 6. 環境インシデント

- なし（全件テストは単一 run で 851 PASS。テストの緩和・
  削除なし）

## 7. 証跡

ゴールワークスペース
`~/workspace/goals/neo-pixel-assault-phase-3-module-split/hidden_files/`:

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepf1-full.log` | 全件テスト（851 PASS） | `500688e1b04e63fff22556a3177a85ea6149455d53a4d853b69e1a8e325a3550` |
| `bench-stepf1-run1.json` | bench 1 回目 | `ea9d1a81dac78401773264b008bee049c51f0f2059219259e79e997679f16714` |
| `bench-stepf1-run2.json` | bench 2 回目 | `d06289d69d4ad895e7d252ecbab81cdd6106adb73e992990651c1ea89cb687d6` |
| `bench-stepf1-run3.json` | bench 3 回目 | `c9e853cc06a7e41ccc4c73b014d26f5c1344b1d8d16af5084bb9425c189264cd` |
| `first-load-stepf1.json` | 初回起動 3 回 | `78d4ba7680b86e0c48f54692779ca5b077afa67ed704eb9013235a41cf22119d` |
| `verify-stepf1-bindings.js` | binding・メテオロス動作検証スクリプト | `3cfccfba715b5ee8b4a6d479a3de155b920181b967016ee9be19358d97597c06` |
| `verify-stepf1-bindings.log` | binding・メテオロス動作検証結果 | `d2f247959b409fc6f61addd8e2e306668701efb5247b47afa445b240efe79e4b` |
| `extract-stepf-meteoros.py` | 抽出・照合スクリプト | `cb439f5e230d0105405c484249f3944fc67014bd266d6a40854638c41cf8aa3b` |
| `capture-stepf1-screenshots.js` | 5 画面撮影スクリプト | `eb38ff3ffa566594df86f584ae6c56814afd483a786ff1f9c715305d7ebed028` |
| `screenshots-stepf1/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepf1-contact-sheet.png` | Step 0 との比較シート | `493436c0829092fa1e2d9f23474dd55ab6fd7f9b538549fa0d83171afd947b61` |
| `harness-backup-stepf1-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更前 SHA-256（変更後は読込リストと
冒頭コメントのみ差分）:
r23 `9ea990e0bb9abf203e3c78bdaa2f463bc90530ad051ef7fe27849c3893c241db`、
r24 `c425150669069a60c1af5cbc19ffb8e47335f032861c22a16bcf580080168c17`、
r24-regression `20a928ff9de340e893f749c294772fec546c8711d12dc4017c09d9c41e023be2`。

## 8. 実機検証への申し送り

- Step F の実機検証は計画 §11-6 で必須。確認項目:
  26.0.7 からの更新提示と適用、設定画面のバージョン表示
  v26.0.8、通常戦闘、ボス戦（メテオロス戦の隕石弾幕・
  極太レーザーの予告と発射を含む）、ボスラッシュ、
  セーブ・実績の維持、オフライン起動
- F-2（候補 6-core `boss-core.js`）は本 Step のレビュー
  承認・マージ・実機検証合格が済むまで着手しない

### 実機検証結果（2026-12-12）

iPhone 実機検証は合格（ユーザー報告「合格。次へ」）。
Step F-1 は正式完了し、F-2（候補 6-core `boss-core.js`）へ
着手した。
