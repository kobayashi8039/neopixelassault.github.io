# Phase 3 Step F-4 実施記録（boss-support.js、26.0.11）

実施: 2026-12-13。基点 main `4f388b0`（F-3 マージ、26.0.10、
実機合格済み）。決定は decisions.md D-027。

## 1. 移動対象

候補 6-support 17 件（関数 13＋変数 4）を名前リストで再特定し、
抽出スクリプトが名前集合（トップレベル宣言が 17 件と完全一致）を
機械的に assert した上で `boss-support.js`（407 行、ヘッダー
コメント 18 行＋空行含む）へ逐語移動。2 セグメント構成:
セグメント A「ミラ救済・捨て身」237 行、セグメント B「個別ボス
描画」151 行。追加はヘッダーコメントとセグメント間の空行のみ。
game.js 7,188 → 6,798 行。census 699 件不変（索引件数合計で照合）。
描画 4 関数は関数宣言のまま移動（noise-v4.js 再代入維持のため）。

## 2. 依存関係（全分割ファイル横断 grep 実測）

- 外部 → support: noise-v4.js `install()` 内で
  `drawCruiserBoss` / `drawAvatarBoss` / `drawMotherBoss` /
  `drawNoiseCoreBoss` を再代入し `drawBossNameLabel` を呼ぶ
  （描画系 5 参照）。boss-core.js `miraSupportToast` L182・
  `tickBossDesperation` L361、boss-meteoros.js
  `tickBossDesperation` L256、boss-noise.js
  `tickBossDesperation` L131、残留 game.js
  `miraSupportToast` 2 箇所・`tickBossDesperation` 1 箇所・
  `drawDesperationTelegraph` 1 箇所・個別ボス描画 4 箇所。
  developer-portal.js 参照 0 件。DESPERATION_* 4 定数は
  セグメント A 内部のみ。
- support → 外部: 初期化時依存なし（関数宣言 13＋数値リテラル
  定数 4 のみ、宣言／初期化分離不要）。実行時参照は boss-core.js
  （`BOSS_FORMS` / `bossBodyBox` / `bossHandPositions` /
  `bossPodPositions` / `bossTotalHp` / `bossTotalMaxHp` /
  `motherPartPos`）、boss-meteoros.js（`launchMeteorBarrage`）、
  game-defs.js（`canvas` / `ctx` / `BOSS_SCALE` /
  `MIRA_TOAST_GAP_MS` / `MIRA_WARN_DESPERATION`）、
  cutscenes.js（`showCommsToast` / `lastCommsToastAt`）、
  game-audio.js（`playSfx`）、残留 game.js（`state` /
  `difficultyTable` / `clamp` / `qualityPreset` / `addPopup` /
  `spawnParticles` / `spriteCenterDraw` / `sprites` /
  `drawFlashSprite`）。
- 読込順序: boss-meteoros.js の後・game.js 直前（ボス群最後）。
  noise-v4 の再代入は game.js 内 install 呼び出し時点で効く。

## 3. 追従箇所（同一コミット）

- `index.html` script タグ、`sw.js` 必須プリキャッシュへ
  `./boss-support.js` 追加（1 URL 1 行、24→25 点）、
  `CACHE_VERSION` / `BUILD_VERSION` 26.0.11 同時更新
- `tests/pwa/qa-lib.js` SITE_FILES、`tools/stage-qa-env.mjs`、
  `tools/run-tests.mjs` HARNESS_FALLBACK_FILES /
  FINGERPRINT_FILES / serveRoot バイト比較、`tools/measure.mjs`、
  `tools/index-functions.mjs`（索引再生成）、
  `tools/check-pwa-version.mjs`、
  `tests/dev-efficiency/tools-qa.mjs` / `stage-qa-env-qa.mjs`
- VM ハーネス 3 本（r23 / r24 / r24-regression）の読込リストへ
  追加。変更前バックアップ＋`SHA256SUMS` は
  `hidden_files/harness-backup-stepf4-before/`
- ドキュメント: `AGENTS.md`、architecture、code-map、
  portal-dependencies、testing、move-lists（F-4 実施済み）、
  stepf3-noise-record §8（実機合格・F-3 正式完了追記）、
  decisions D-027、`docs/pwa.md`（プリキャッシュ 25 点）

## 4. 検証結果

### 全件テスト

- 定型確認（全件実行前、R23）: コミット済み・作業ツリー
  クリーン、`QA_VERSION_BASE=4f388b0` 明示、`/tmp` 512M 中
  512M 空き、QA 残骸なし。ステージングは標準手順
  （`tools/stage-qa-env.mjs`）で構築し `--check` 合格
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,850.0 秒。
  QA_VERSION_BASE=4f388b0。vm-harness-r23 147 件、
  rng-qa 19 件（厳密値不変）、pwa-qa8 40 件
  （実モジュール 11 本構成）、r23-browser-qa 27 件を含む
  全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepf4-full.log`
  （SHA-256 `78e482ca564a104688c6c008316fb3f536cbda981031120f17b08875142d4c9b`）

### binding・support 動作

実 Chromium で候補 6-support の 17 件、developer-portal の
32 binding がすべて解決。`appVersionEl`=`v26.0.11`、
`PWA_KNOWN_KEYS`＝セーブキー 3 件一致（セーブ互換）。
support probe: DESPERATION 定数（0.3 / 150 / 45 / 480）正常、
noise-v4 install() による描画 4 関数の再代入成立
（再代入後ソースが `drawBossNameLabel` を含むことを確認）、
`miraSupportToast` ゲート動作、`drawDesperationTelegraph`
描画正常。pageerror なし。
ログ: `hidden_files/verify-stepf4-bindings.log`
（SHA-256 `6124f5591733b52dd52734a0d8e4982dfb519446f21d13b8e6c23a57d8eccce3`）

### 5 画面比較

Step F-3 の 5 画面と同じ手順で撮影（`screenshots-stepf4/`）。
差分ピクセル率: title 0.79%、gameplay 6.09%、boss 2.42%、
cutscene 0.92%、settings 0.01%（版数表示 v26.0.10→v26.0.11
のみ）。アニメーション／敵配置タイミング差の範囲で、
レイアウト・HUD・UI に差異なし。pageerror なし。

### 性能（D-014 / D-015、R33、新方針）

チャッピー新方針に従い、計測前に簡易環境確認と基点
（`4f388b0`）S2/S5 予備計測を実施した。環境確認
（2026-12-13 18:34 JST 頃）: load average 3.48/3.67/3.30、
メモリ available 約 0.69GB、残存 Chromium・QA プロセスなし。

基点予備計測（bench `--only S2,S5 --probe on`、4 回）:

| 回 | S2 FPS / P95 ms / CPU ms | S5 FPS / P95 ms / CPU ms |
|---|---|---|
| 1 | 54.7 / 39.4 / 2.456 | 59.3 / 17.6 / 1.528 |
| 2 | 52.5 / 40.2 / 2.514 | 59.7 / 16.9 / 1.409 |
| 3 | 52.3 / 39.7 / 2.418 | 59.3 / 17.0 / 1.460 |
| 4 | 53.6 / 33.8 / 3.917 | 59.8 / 17.0 / 1.530 |

Step 0 ベースライン（S2 FPS 59.8 / P95 17.1 / CPU 1.859、
S5 FPS 59.9 / P95 16.9 / CPU 1.223）に対し、基点 S2 が
一貫して大きく悪化しており、**環境正常化を確認できなかった**。
新方針（正常化確認後にのみ正式測定 1 セット、無制限に
繰り返さない）に従い、正式な交互測定は実施していない。
D-014 の正式判定は未確定であり、環境回復後の予備計測で
正常化を確認してから正式測定 1 セットで確定させること。
S5 CPU は基点予備計測で 1.41–1.53 ms（基準比 ×1.15–1.25）
と警戒水準が続いており、正式測定時の継続確認対象とする。
生データ: `bench-stepf4-prelim-base{,2,3,4}.json`
（hidden_files）。

## 5. 証拠

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepf4-full.log` | 全件テスト | `78e482ca564a104688c6c008316fb3f536cbda981031120f17b08875142d4c9b` |
| `verify-stepf4-bindings.log` | binding・probe | `6124f5591733b52dd52734a0d8e4982dfb519446f21d13b8e6c23a57d8eccce3` |
| `bench-stepf4-prelim-base.json` | 基点予備計測 1 | `5dd6a094a1678935eb98c155ca90fd340186d5768fd3ce43abd2a4f390ad4ab7` |
| `bench-stepf4-prelim-base2.json` | 基点予備計測 2 | `29075afb7dae04604c455bab50609bcde2281530a25193505947bf6fee8d5706` |
| `bench-stepf4-prelim-base3.json` | 基点予備計測 3 | `190800fa419567c798e24c039cd091a278949ec967459c62aff7aafb6a838fa2` |
| `harness-backup-stepf4-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更前 SHA-256（変更後は読込リストと冒頭
コメントのみ差分）:
r23 `c355f64ecee7baeab41fefd438e4e7423a01ffc63011273491bb5a09654eda9c`、
r24 `7591f1365c6b806a8beffc1c1fb8e951e71f003726a623e926e51901cb44c2f5`、
r24-regression `8a096b499ed1833de91bcb3eebd5091e5756014bb0c66389bcc880aa1389bdfa`。

## 6. 実機検証への申し送り

- Step F の実機検証は計画 §11-6 で必須。確認項目:
  26.0.10 からの更新提示と適用、設定画面のバージョン表示
  v26.0.11、通常戦闘、各ボス形態の描画（noise-v4 版）と
  名前ラベル、捨て身攻撃の予告〜発動（可能なら HP30% 以下
  まで）、ミラトースト表示、ボスラッシュ、セーブ・実績の
  維持、オフライン起動
- 性能 D-014 の正式判定は環境回復後の正式測定 1 セットで
  確定させる（§4）。レビュー時にこの扱いの承認を得ること
- Step G（候補 7 背景・浄化）は本 Step のレビュー承認・
  マージ・実機検証合格が済むまで着手しない
