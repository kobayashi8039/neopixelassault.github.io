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
game.js 7,188 → 6,799 行（wc -l・measure.mjs とも 6,799。R38 で再確認し訂正）。census 699 件不変（索引件数合計で照合）。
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
  game-audio.js（`playSfx`）、enemy-patterns.js（`enemyShot`
  定義 L86、boss-support.js L215 から呼出。R38 実測）、
  残留 game.js（`state` /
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
| `bench-stepf4-prelim-base4.json` | 基点予備計測 4 | `33ad4397c5ae50f2e2c4beedc0870e5226bc22b4cf3603b23d666070a16be8bb` |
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
- 性能 D-014 は R37 正式測定で基点・F-4 とも合格（§7）
- Step G（候補 7 背景・浄化）は本 Step のレビュー承認・
  マージ・実機検証合格が済むまで着手しない

## 7. レビュー対応（R37/R38/R39、2026-12-13）

チャッピー条件付き承認 95/100（コード修正必須 0 件）への対応。

- R39: ローカル `2682532` とリモート `bd470e2` の tree SHA は
  ともに `694be2178a1ec161fd5287160650ab03ac8b970d` で完全一致、
  diff なし。851 件再テスト不要。
- R38: `enemyShot` の定義先は enemy-patterns.js L86
  （boss-support.js L215 から呼出、`playSfx('enemyShot')` は
  game-audio.js の効果音名）。game.js は 6,799 行
  （wc -l・measure.mjs 一致、§1 訂正）。予備計測 4 回目の
  SHA-256 を §5 証拠表に追加。
- R37: VM 再起動後（uptime 約 8 分）の環境確認
  （2026-12-13 19:42 JST 頃）: load 0.57/0.38/0.21、
  メモリ available 約 0.47GB、残存 Chromium・QA プロセスなし、
  /tmp 空き 498MB。QA ステージングは再起動で消えていたため
  `tools/stage-qa-env.mjs` 標準手順で復旧。
  基点（`4f388b0`）S2/S5 予備計測 2 回:
  1 回目 S2 FPS 59.1 / P95 16.9 / CPU 1.701、S5 60.0 / 16.8 / 1.163。
  2 回目 S2 59.7 / 16.9 / 2.346、S5 59.9 / 16.8 / 1.116。
  FPS・P95・S5 CPU は Step 0 ベースライン水準で環境正常化と
  判断し、正式な交互測定 1 セットを実施した
  （19:45–20:14 JST、基点/F-4 交互各 3 回、全シナリオ
  `--probe on`＋初回起動各 3 回。feed-pulse 定時ジョブ
  20:23 JST とは重なっていない。heartbeat との重なりは
  未確認で、相関は断定しない）。

  中央値（Step 0 ベースライン比）:

  | | 基点 FPS/P95比/CPU比 | F-4 FPS/P95比/CPU比 |
  |---|---|---|
  | S2 | 59.1 / ×1.08 / ×1.05 | 59.5 / ×1.02 / ×1.03 |
  | S3 | 59.5 / ×0.91 / ×0.94 | 59.3 / ×0.96 / ×0.99 |
  | S4 | 59.9 / ×1.00 / ×1.10 | 60.0 / ×1.01 / ×1.18 |
  | S5 | 59.9 / ×1.00 / ×1.08 | 59.9 / ×0.99 / ×1.04 |
  | S8（監視） | 58.4 / ×0.93 / ×1.02 | 58.8 / ×0.81 / ×1.06 |
  | 初回起動 | 3,792ms ×1.03 | 3,897ms ×1.05 |

  **判定: D-014 は基点・F-4 とも合格**（CPU ≤×1.25、
  P95 ≤×1.5、FPS −2 以内、初回起動 ≤×1.2 の全基準内）。
  D-015 警戒（CPU +10%）には F-4 S4（×1.18）が触れ、
  基点 S4 も ×1.10 と同傾向で、記録・継続監視で対応する。
  S5 CPU は F-4 ×1.04 で警戒水準から回復した。
  生データ: `bench-r37-{prelim-base1,prelim-base2,base-run1..3,
  f4-run1..3}.json`、`first-load-r37-{base,f4}.json`
  （hidden_files、SHA-256 は下表）。

  | ファイル | SHA-256 |
  |---|---|
  | `bench-r37-prelim-base1.json` | `e9184db13f375fc0849c882d700ab632c30b240448e0052641bff776a1ca4734` |
  | `bench-r37-prelim-base2.json` | `84786daa602a5513f922f2ed11a919d0819384e4bfccc115abc4fbb1080c505d` |
  | `bench-r37-base-run1.json` | `ee94e18f9f6b7834cefc5498f58349d6cc837f57c6079fb9f9667aec944aa37f` |
  | `bench-r37-base-run2.json` | `ba4ace997fcc6fd3b106c8a9f94492b6a75e21a65f04f3e6510eb69bb515f69a` |
  | `bench-r37-base-run3.json` | `9d58db3c47a6b975cf3c837941d038b3938f74e523bdb14d1b2582389c379ed8` |
  | `bench-r37-f4-run1.json` | `5f01f42c7e7e8209e9559ce0d9897efbf28626edf080bc8c2690be1a4a3d99c7` |
  | `bench-r37-f4-run2.json` | `5651b733acd2c5cb548fec2503654c6c4a35dd46f5a960cb613f779ee1023603` |
  | `bench-r37-f4-run3.json` | `ac598e578ca7ffdc004afebfe6d75f46364251e28ca01ebb16124d4c36d2b80d` |
  | `first-load-r37-base.json` | `dcec6205e8ed2434607c89b4c1f5039fd53badf9837d3030c6a91f41bcf0a5bb` |
  | `first-load-r37-f4.json` | `b36b4276ae9dd7e159c787ae7eb3dc499718ef15854c3ba7721e9431f1b4bd7f` |

## 8. 実機結果と Step F 正式完了

実機結果（2026-12-13）: チャッピー最終承認 98/100（R37/R38/R39
CLOSED）後、main の個人情報除去・再発防止ルール（`6ab7166`）を
保持したまま PR #18 を main へマージ（`e5b19d2`、競合なし・
ドキュメントのみの取り込み、実行コード差分なし）、Pages
26.0.11 反映確認済み。オーナーが iPhone 実機検証（捨て身予告〜
発動、ミラ救済・トースト、noise-v4 描画、ボス撃破・部位破壊・
フェーズ遷移、ボスラッシュ、セーブ、オフライン）を実施し
「実機合格。次へ」と報告。Step F-4 正式完了をもって
**Step F（ボス群 92 項目、F-1〜F-4）正式完了**。
