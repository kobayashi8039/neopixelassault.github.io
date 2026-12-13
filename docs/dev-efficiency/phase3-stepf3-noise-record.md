# Phase 3 Step F-3 実施記録（候補 6-noise `boss-noise.js`、26.0.10）

実施日: 2026-12-13。基点: main `cbb533d`（PR #16 マージ済み、
v26.0.9）。ブランチ: `muse/phase3-stepf-noise`。
決定記録: D-026（`decisions.md`、D-024 の 4 分割の第 3 段階）。
Step F-2 の iPhone 実機検証は合格（2026-12-13、ユーザー報告
「F-2実機合格」）し、Step F-2 は正式完了した
（`phase3-stepf2-core-record.md` §8）。

## 1. 実施内容

候補 6-noise（NOISE 本体、関数 7＋変数 2＝9 件）を新規
`boss-noise.js`（137 行）へ逐語移動し、版数を 26.0.9 →
26.0.10 に上げた（`BUILD_VERSION` / `CACHE_VERSION` 同時）。
`game.js` は 7,312 → 7,188 行（`wc -l`・`measure.mjs` とも 7,188。初版記録の 7,187 は計数誤りで、レビュー R35 で訂正）。読込順序は
boss-core.js → boss-noise.js → boss-meteoros.js → game.js
（`?v=` なし。実行時参照のみで順序依存はないが、core →
noise の駆動方向に合わせた）。必須プリキャッシュは
23 → 24 点（1 URL 1 行、R26）。census は 699 件不変
（索引のモジュール別件数合計で照合）。

宣言のみで、宣言／初期化分離は不要だった: 変数 2 件
（`NOISE_COMPRESSION_MAX` / `NOISE_COMPRESSION_RATE`）とも
数値リテラル初期化子で、初期化時依存はない。読み込み時
実行はなく、DOM 参照・`Math.random()` / `Date.now()` 消費は
ないため乱数消費順序は不変である。`state` / `canvas` は
実行時参照のみ。

## 2. 依存関係（双方向、全分割ファイル横断 grep で実参照名を確認）

- **noise → 外部**: 初期化時依存なし。実行時参照は
  `canvas`（game-defs.js）、`state` / `difficultyTable`
  （残留 game.js）、`fireAvatarRadial` / `spawnBossPattern` /
  `bossPatternInterval`（boss-core.js）、`playSfx`
  （game-audio.js）、`showCommsToast`（cutscenes.js）、
  `spawnEnemy`（enemy-defs.js）、`tickBossDesperation`
  （残留 game.js、F-4 対象）、残留 game.js の
  `spawnParticles` / `addPopup` / `clamp` / `drawRandom`。
  （定義先はレビュー R35 で grep 実測により訂正）
  boss-meteoros.js への参照は 0 件
- **外部 → noise**:
  - boss-core.js: `spawnNoiseCorePattern` の実行時参照
    （1 箇所、`spawnBossPattern` 内の noiseCore 分岐）
  - 残留 game.js: `updateNoiseCoreBoss` の実行時参照
    （1 箇所、ボス更新駆動）
  - noise-v4.js: 0 件（名前・フック衝突なし。R27 の
    教訓どおり実参照名で確認）
  - developer-portal.js: 0 件
  - enemy-defs.js: `updateNoiseCoreBoss` の言及は
    コメントのみ（実参照ではない）
  - セーブ互換性: NOISE 状態は `state` 内フィールドのみで、
    セーブキー・形状に候補 6-noise の宣言は含まれない

## 3. 移動の照合

- 移動対象は `phase3-move-lists.md` 候補 6-noise の 9 件と
  完全一致（抽出スクリプトが名前集合を機械的に assert。
  `hidden_files/extract-stepf3-noise.py`）
- 旧 `game.js` の 1 セグメント（Round 11 バナー〜
  `updateNoiseCoreBoss`、124 行）を逐語移動し、追加は
  ヘッダーコメント 12 行と空行 1 行のみ。関数本文・宣言とも
  バイト一致（抽出スクリプトによる機械的移動）
- 編集範囲外のバイトは冒頭コメント更新と版数変更を除き不変
- グローバル名・再代入可否は不変（2 変数とも `const` のまま）

## 4. 検証基盤の追従（分割と同一コミット）

- `index.html`: script タグ追加（boss-core.js の後・
  boss-meteoros.js の前、`?v=` なし）
- `sw.js`: 必須プリキャッシュへ `./boss-noise.js` 追加
  （1 URL 1 行）、`CACHE_VERSION` 26.0.10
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
  `hidden_files/harness-backup-stepf3-before/`
- ドキュメント: `AGENTS.md`、architecture、code-map、
  portal-dependencies、testing、move-lists（F-3 実施済み）、
  stepf2-core-record §8（実機合格・F-2 正式完了追記）、
  decisions D-026、`docs/pwa.md`（プリキャッシュ 24 点）

## 5. 検証結果

### 全件テスト

- 定型確認（全件実行前、R23＋Step D 前半レビュー指示）:
  コミット済み・作業ツリークリーン、`QA_VERSION_BASE=cbb533d`
  を明示、`/tmp` 512M 中 512M 空き、QA 残骸なし。
  ステージングは標準手順（`tools/stage-qa-env.mjs`、
  `NODE_PATH=~/qa-tools/node_modules`）で構築し `--check` 合格
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,866.2 秒。
  QA_VERSION_BASE=cbb533d。vm-harness-r23 147 件、
  rng-qa 19 件（厳密値不変）、pwa-qa8 40 件
  （実モジュール 10 本構成）、r23-browser-qa 27 件
  （ボスラッシュ実ブラウザ）を含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepf3-full.log`
  （SHA-256 `9eeaa5572fd15b9badb7c3e5f2c2ce65e0bf4319f89fcb164a6fb4792878e9d2`）
- 版数ゲート: `check-version-sync.js` と
  `check-pwa-version.mjs --base cbb533d` とも PASS

### 性能（D-014 正式基準 / D-015 早期警戒、R33 重点監視）

計測条件は Step 0 と同一（bench `--probe on`、iPhone
390×844 エミュレーション、3 回計測の中央値）。
基準は baseline.md §4.1。R33 に従い S2・S4・S5 と
初回起動を重点監視し、全シナリオ測定条件を維持した。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） |
|---|---|---|---|
| S2 通常 | 54.3（59.8） | 37.0（×2.16） | 2.787（×1.50） |
| S3 高密度 | 52.6（58.5） | 40.0（×2.15） | 4.867（×1.36） |
| S4 ボス戦 | 58.9（59.8） | 19.0（×1.13） | 1.877（×1.36） |
| S5 極太レーザー | 59.0（59.9） | 17.7（×1.05） | 1.508（×1.23） |
| S8 長時間（監視） | 48.3（57.5） | 41.9（×1.82） | 4.079（×1.50） |

- S5 は D-014 基準内・D-015 警戒抵触、S8 は監視対象で
  正式合否対象外（レビュー R34 で表現訂正）。S2・S3・S4 は
  D-014 閾値を超えるが、
  **同一環境で基点ツリー（main `cbb533d`、F-3 変更なし）を
  対照計測したところ同等に悪化していた**
  （`bench-stepf3-basecontrol.json`: S2 FPS 45.2・
  P95 45.8 ms・CPU 3.781 ms、S3 FPS 47.1・CPU 5.360 ms、
  S4 FPS 58.2・CPU 2.024 ms、S5 FPS 59.7・CPU 1.509 ms、
  S8 FPS 49.4・CPU 3.922 ms）。F-3 ツリーの再計測
  （`bench-stepf3-recheck1.json` / `recheck2.json`）も
  同水準であり、悪化は計測環境側の競合によるもので
  F-3 の変更に帰属しないと判断する。全件テスト wall も
  F-2 の 1,750.1 秒に対し 1,866.2 秒と環境側の遅延が
  一貫している。ただし環境要因のみと断定はせず、
  全測定を記録する。**D-014 の正式判定は環境回復後の
  再計測で確定させること**（レビュー申し送り事項。
  R33 の継続監視対象に本件を追加する）
- 初回起動 title-ready 中央値 **5,488 ms**（範囲
  5,051–8,602 ms、基準 3,697 ms の ×1.48）。再計測でも
  中央値 **5,070 ms**（×1.37）。上記と同様に環境側の
  遅延が疑われ、両測定を記録する。転送量は title-ready
  時点で約 1.34 MB（boss-noise.js 追加分のみ増加）

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepf3/`、コンタクトシート併置）。
レイアウト・HUD・UI・カットシーンに差異なし。差分は
アニメーション／敵配置のタイミングと設定画面の版数表示
（v26.0.0 → v26.0.10）のみ。pageerror なし。

### binding・NOISE 本体動作

実 Chromium で候補 6-noise の 9 件、developer-portal の
32 binding がすべて解決。`appVersionEl`=`v26.0.10`、
`PWA_KNOWN_KEYS`＝セーブキー 3 件一致（セーブ互換）、
`ctx` / `wavePool` 再代入可能、script 読込順序は
sprite-pipeline.js → … → boss-core.js → boss-noise.js →
boss-meteoros.js → game.js。
noise probe: `noiseCorePhase` の遷移（HP 比 1→1、0.8→1、
2/3→2、0.5→2、1/3→3、0.2→3）、
`NOISE_COMPRESSION_MAX`=55、`NOISE_COMPRESSION_RATE`=0.22、
フェーズ 3 パターン（放射 16 発 → 扇＋狙撃 14 発、
`attackPhase` 進行）を確認。core probe・メテオロス
probe・音声 probe も従来どおり正常。
BINDING VERIFY: PASS。

## 6. 環境インシデント

- 性能計測環境の競合（§5）: bench・初回起動・全件テスト
  wall が一貫して悪化し、基点ツリー対照でも再現した。
  テストの緩和・削除なし。D-014 正式判定は環境回復後の
  再計測待ち（未確認事項として明記）

## 7. 証跡

ゴールワークスペース
`~/workspace/goals/neo-pixel-assault-phase-3-module-split/hidden_files/`:

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepf3-full.log` | 全件テスト（851 PASS） | `9eeaa5572fd15b9badb7c3e5f2c2ce65e0bf4319f89fcb164a6fb4792878e9d2` |
| `bench-stepf3-run1.json` | bench 1 回目 | `e271c743652a6e898c2ac5875541e57bce20d943070249f575bcf1897a29854d` |
| `bench-stepf3-run2.json` | bench 2 回目 | `c0a941f39f48fb1a4bdddb38aede5dbc7f2e6d32f23f889d14906a8eeeacf0f5` |
| `bench-stepf3-run3.json` | bench 3 回目 | `cc8d2b02501a689bf17b2565d81efb076baa1bb29d4543d2c5210ad559a0bfaa` |
| `bench-stepf3-recheck1.json` | bench 再計測（全シナリオ） | `55dac98548b57a9b99fafb2a60491489042a89fe2c01afdaa6ea57f6584452e3` |
| `bench-stepf3-recheck2.json` | bench 再計測（S2/S4/S5） | `691bb941df19db2572cbadaf8c9fedc9161f917f82150deae9cffbbcc16d1dbc` |
| `bench-stepf3-basecontrol.json` | 基点ツリー対照計測 | `09129f3a3ddffb9d2ecd7e506d6396a841fc0da774c98444f9b528be16dac02a` |
| `first-load-stepf3.json` | 初回起動 3 回 | `2ac9e0e3a489cd10498e294ccb6b79d5a4d0fb38461a3b2a134a5b95f2e2b965` |
| `first-load-stepf3-recheck.json` | 初回起動再計測 3 回 | `9e391a9343885f5d28102ae298d0586f570c0eb824253daee7465cb73902e4ca` |
| `verify-stepf3-bindings.js` | binding・noise 動作検証スクリプト | `b481da0e07f05d45d9a3093a1f0b1e4eb9ad6b821f7d43817f8565cac7bd85cf` |
| `verify-stepf3-bindings.log` | binding・noise 動作検証結果 | `9da10734e7cc2340f04675a54db215f544fbc015605654f38d7b43cc458c11a3` |
| `extract-stepf3-noise.py` | 抽出・照合スクリプト | `d0cbba3b61c0b0ea1bad8eef280fc2bb8d2fba082d528de6d418d61a8c58a445` |
| `capture-stepf3-screenshots.js` | 5 画面撮影スクリプト | `47f9594d0cfcf93159a4df50341439957b7a71fba59659756468cabf1e7c52e3` |
| `screenshots-stepf3/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepf3-contact-sheet.png` | Step 0 との比較シート | `4ab14a6a54474c2dcea9aacab7ab3964708057dfc2f8d89fa1c69f42082a8bb3` |
| `harness-backup-stepf3-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更前 SHA-256（変更後は読込リストと
冒頭コメントのみ差分）:
r23 `51d0bec4a45665fb9e4a75d6e9c819cb35d82b89ac851d4d975332db7717bdf7`、
r24 `76f6d43aacc821a43170dedbb3e34dd97f056c2df1fd7af257ec9e07ddd73654`、
r24-regression `24863aa16f58ce0ce2d6b3bcc49fa3d83e471da9261eed0e86a9521e67cc5e94`。

## 8. 実機検証への申し送り

- Step F の実機検証は計画 §11-6 で必須。確認項目:
  26.0.9 からの更新提示と適用、設定画面のバージョン表示
  v26.0.10、通常戦闘、ボス戦（NOISE 本体のフェーズ遷移・
  圧縮・攻撃パターンを含む）、ボスラッシュ、セーブ・
  実績の維持、オフライン起動
- 性能 D-014 の正式判定は計測環境回復後の再計測で確定
  させる（§5・§6）。レビュー時にこの扱いの承認を得ること
- F-4（候補 6-support `boss-support.js`）は本 Step の
  レビュー承認・マージ・実機検証合格が済むまで着手しない

実機結果（2026-12-13）: チャッピー最終承認 97/100（R34/R35/R36
CLOSED）後、PR #17 を main へマージ（`4f388b0`）、Pages 26.0.10
反映確認済み。ユーザーが iPhone 実機検証（NOISE 戦・
フェーズ遷移・圧縮・ボスラッシュ・セーブ・オフライン）を
実施し「実機合格。つぎへ」と報告。Step F-3 正式完了。

## 9. レビュー対応 R34/R35/R36（2026-12-13、条件付き承認 92/100）

### R36 同一性確認
ローカル head `89351c2` とリモート head `d937488` の tree SHA は
ともに `72aa3f8f08f36f4ca6631b350d07e91a579a6a22` で完全一致、
`git diff` 差分なし。ランタイム変更はないため 851 件全件再実行は
不要（レビュー指示どおり）。

### R35 記録訂正
依存先を grep 実測で訂正（§2・D-026）: `canvas`=game-defs.js、
`state`/`difficultyTable`=残留 game.js、`showCommsToast`=
cutscenes.js、`spawnEnemy`=enemy-defs.js、
`tickBossDesperation`=残留 game.js（F-4 対象）。
`game.js` 行数は `wc -l`・`measure.mjs` とも 7,188 行に統一
（§1）。S5/S8 の表現も §5 で訂正済み。

### R34 性能再計測（基点/F-3 交互各 3 回）
環境確認: 計測開始時 VM 再起動後約 5 分、load average
2.27–4.32（計測中も 1.75–2.73）、メモリ使用約 7.1–7.4/8.0 GB、
残存 Chromium・QA プロセスなし、`/tmp` 512M 全空き。
条件は既存 bench（`--probe on`、全シナリオ）・first-load と同一、
Step 0 ベースライン不変。基点 `cbb533d` と F-3 `89351c2` を
交互に各 3 回測定した中央値:

| シナリオ | 基点 FPS/P95/CPU比 | F-3 FPS/P95/CPU比 |
|---|---|---|
| S2 | 54.1 / ×2.18 / ×1.42 | 55.7 / ×2.04 / ×1.38 |
| S3 | 51.0 / ×2.22 / ×1.42 | 49.9 / ×2.39 / ×1.41 |
| S4 | 59.1 / ×1.10 / ×1.37 | 59.4 / ×1.05 / ×1.31 |
| S5 | 59.7 / ×1.00 / ×1.21 | 58.8 / ×1.03 / ×1.37 |
| S8（監視） | 46.0 / ×1.80 / ×1.46 | 48.3 / ×1.85 / ×1.51 |

初回起動 title-ready 中央値: 基点 1,697 ms（×0.46）、
F-3 1,664 ms（×0.45）——双方 D-014/D-015 基準内。

判定: **D-014 は基点・F-3 とも不合格**（S2/S3 の FPS・P95・CPU、
S4/S5 の CPU が閾値超過）。F-3 は基点と同水準で、回帰の証拠は
ない（S2/S4 はむしろ基点より良好、S5 CPU 中央値は基点より
高いが 3 回の範囲は重なる）。初回起動のみ環境回復が見られる。
レビュー指示に従い、**環境調査を継続し、D-014 合格まで
PR #17 は Draft 維持**。性能改善・再設計は行わない。
生データ: `bench-r34-{base,f3}-run{1,2,3}.json`、
`first-load-r34-{base,f3}-run{1,2,3}.log`（hidden_files、
SHA-256 は各ファイルに併記可能な形で保存）。

### R34 方針変更対応（2026-12-13 16:19 JST レビュー指示）

コードレビュー・機能検証は完了扱い、R35・R36 は対応完了、
851 件再実行不要が確定した。以下は環境確認・予備計測・
正式再計測 1 セットの結果である。

**環境確認**（16:19 JST 頃、VM 再起動後約 13 分）:
load average 1.00/0.30/0.15（4 コア、CPU 割当は従来どおり）、
残存 Chromium・QA プロセスなし、`/tmp` 512M 全空き
（再起動で QA ステージングが消えていたため
`tools/stage-qa-env.mjs` で標準手順により復旧、--check 合格）。
メモリは available 約 0.3–0.4 GB・swap 使用ありと逼迫が
続くが、可視プロセスの RSS 合計は小さく、逼迫の主因は
このセッション外にある（特定はしていない）。
測定開始時点の load は前回 R34 計測時（1.75–4.32）より低い。

**初回起動 ×0.45 の理由確認**: `first-load.js` は毎 run
新規ブラウザ（Puppeteer 既定の一時プロファイル）で起動し、
配信サーバは `Cache-Control: no-cache`、title-ready 転送量は
基点 1,336,706 B・F-3 1,338,044 B で Step 0（約 1.33 MB）と
同等。Service Worker キャッシュの持ち越しや測定条件の
不整合は確認されなかった。今回の正式測定では初回起動
中央値が基点 3,848 ms（×1.04）・F-3 3,797 ms（×1.03）と
Step 0 水準に戻っており、前回 ×0.45 はキャッシュ要因では
なく環境側の速度変動と判断する（理由の完全な特定は
していない）。

**予備計測**（基点 `cbb533d`、S2・S5 のみ、--probe on）:
1 回目は S2 に 482 ms の単発スパイクがあり FPS 53.5・
CPU 3.108 ms（×1.67）、S5 は FPS 60.0・CPU 1.337 ms
（×1.09）。2 回目は S2 FPS 59.0・P95 19.9 ms・CPU
1.832 ms（×0.99）、S5 FPS 60.0・CPU 1.262 ms（×1.03）で
基準水準。環境正常化を確認し、正式測定を実施した。

**正式再計測 1 セット**（基点/F-3 交互各 3 回、全シナリオ
＋初回起動各 3 回、Step 0 ベースライン不変。16:23–16:52 JST。
定時ジョブとの重なり: feed-pulse 系（毎時 23 分 57 秒頃）は
round 1 基点計測中、heartbeat（30 分間隔）も計測窓内に
入った可能性がある。相関は未検証であり断定しない。
各 round 開始時 load は 1.36–2.45）:

| シナリオ | 基点 FPS/P95比/CPU比 | F-3 FPS/P95比/CPU比 |
|---|---|---|
| S2 | 58.5 / ×1.16 / ×1.02 | 58.8 / ×1.16 / ×1.05 |
| S3 | 59.2 / ×0.96 / ×1.02 | 59.3 / ×0.96 / ×1.00 |
| S4 | 59.8 / ×1.03 / ×1.21 | 59.8 / ×1.01 / ×1.12 |
| S5 | 59.9 / ×1.00 / ×1.10 | 59.9 / ×0.99 / ×1.09 |
| S8（監視） | 58.1 / ×0.90 / ×1.06 | 58.5 / ×0.90 / ×1.06 |
| 初回起動 | 3,848 ms（×1.04） | 3,797 ms（×1.03） |

判定: **D-014 は基点・F-3 とも合格**（CPU ≤×1.25、
P95 ≤×1.5、FPS 基準−2 以内、初回起動 ≤×1.2 を全て満たす）。
D-015 早期警戒（CPU +10%）には基点 S4（×1.21）・S5
（×1.10）と F-3 S4（×1.12）が触れるが、基点でも同等に
現れており F-3 固有の劣化とは言えない。継続確認対象の
S5 CPU は中央値で基点 1.341 ms に対し F-3 1.327 ms
（−1%）で、前回の基点比 +13.2% は再現しなかった。
生データ: `bench-r34-prelim-base{,2}.json`、
`bench-r34f-{base,f3}-run{1,2,3}.json`、
`first-load-r34f-{base,f3}-run{1,2,3}.json`（hidden_files）。

以上により R34 の性能ゲートは確定可能と判断する。
最終判定はレビュー側に委ね、PR #17 は判定まで Draft 維持。
