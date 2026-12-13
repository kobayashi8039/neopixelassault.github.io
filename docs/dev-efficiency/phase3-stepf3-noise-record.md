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
`game.js` は 7,312 → 7,187 行。読込順序は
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
  `state` / `canvas` / `difficultyTable`（game-defs.js）、
  `fireAvatarRadial` / `spawnBossPattern` /
  `bossPatternInterval`（boss-core.js）、`playSfx`
  （game-audio.js）、`tickBossDesperation`（F-4 対象、
  未分割）、残留 game.js の `spawnParticles` / `addPopup` /
  `showCommsToast` / `clamp` / `spawnEnemy` / `drawRandom`。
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

- 上記は D-014・D-015 のいずれの閾値も超えるが、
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
