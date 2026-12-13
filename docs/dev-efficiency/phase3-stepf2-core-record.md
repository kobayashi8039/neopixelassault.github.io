# Phase 3 Step F-2 実施記録（候補 6-core `boss-core.js`、26.0.9）

実施日: 2026-12-12。基点: main `2debd3f`（PR #15 マージ済み、
v26.0.8）。ブランチ: `muse/phase3-stepf-core`。
決定記録: D-025（`decisions.md`、D-024 の 4 分割の第 2 段階）。
Step F-1 の iPhone 実機検証は合格（2026-12-12、ユーザー報告
「合格。次へ」）し、Step F-1 は正式完了した
（`phase3-stepf1-meteoros-record.md` §8）。

## 1. 実施内容

候補 6-core（ボス形態・部位・パターン、関数 33＋変数 2＝35 件）
を新規 `boss-core.js`（605 行）へ逐語移動し、版数を 26.0.8 →
26.0.9 に上げた（`BUILD_VERSION` / `CACHE_VERSION` 同時）。
`game.js` は 7,903 → 7,312 行（R32 で訂正）。読込順序は
game-audio.js → boss-core.js → boss-meteoros.js → game.js
（`?v=` なし）。必須プリキャッシュは 22 → 23 点
（1 URL 1 行、R26）。census は 699 件不変。

宣言のみで、宣言／初期化分離は不要だった: 初期化子は原則
リテラルだが、`MG_ARM` は `scale: SPR2_SCALE` と初期化時に
`SPR2_SCALE`（sprite-pipeline.js）を参照する初期化時依存が
ある（R31b）。boss-core.js は sprite-pipeline.js より後に
読み込まれるため解決され、binding probe で
`MG_ARM.scale === SPR2_SCALE`（1.5）を確認した。
読み込み時実行はこの定数参照のみで、DOM 参照・
`Math.random()` / `Date.now()` 消費はなく、乱数消費順序は
不変である。`state` / `canvas` / `ctx` は実行時参照のみ。

## 2. 依存関係（双方向、grep で実参照名を確認）

- **core → 外部**: 初期化時依存は `MG_ARM` → `SPR2_SCALE`
  のみ。その他は `state` / `canvas` / `ctx`、`difficultyTable`、
  `playSfx`（game-audio.js）、`SPR2` 系（sprite-pipeline.js）
  等の実行時参照。boss-meteoros.js への参照は 0 件。
  未分割群への実行時参照（R32 で追記）: F-3 対象
  `spawnNoiseCorePattern`（boss-core.js L459、`spawnBossPattern`
  内）、F-4 対象 `miraSupportToast`（L182）と
  `tickBossDesperation`（L361）
- **外部 → core**:
  - noise-v4.js: 6 件（`BOSS_FORMS` / `bossBodyBox` /
    `bossPartPos` / `bossPodPositions` / `motherPartBox` /
    `motherPartPos`。R27 の教訓どおり実参照名で確認）
  - developer-portal.js: 2 件（`BOSS_FORMS` /
    `bossFormForStage`）
  - boss-meteoros.js: `bossPartPos` の実行時参照（4 箇所）
  - enemy-defs.js: `bossFormForStage` / `BOSS_FORMS` の
    実行時参照（L138〜139、R32 で追記）
  - 残留 game.js: 形態・フェーズ遷移（`bossFormForStage` /
    `BOSS_FORMS`）、部位座標・部位破壊・当たり判定
    （`bossPartBox` / `destroyBossPart` /
    `hitPartBossWithBullet` / `hitMotherWithBullet` 等は
    残留 `resolveCollisions` から呼ばれる）、攻撃パターン
    （`spawnBossPattern` は残留 `updateEntities` 等から
    駆動され、`spawnCruiserPattern` / `spawnAvatarPattern` /
    `spawnMotherPattern` は `spawnBossPattern` 経由の間接
    呼び出しである（R32 で訂正）。乱数消費は逐語移動で
    不変）、ヒットストップ・スローモ
    （`triggerHitStop` / `triggerSlowMo`）、ボスラッシュ
    （残留 `rushSpawnBoss` 等が形態名で参照）
  - セーブ互換性: ボス状態は `state` 内フィールドのみで、
    セーブキー・形状に候補 6-core の宣言は含まれない

## 3. 移動の照合

- 移動対象は `phase3-move-lists.md` 候補 6-core の 35 件と
  完全一致（抽出スクリプトが名前集合を機械的に assert。
  `hidden_files/extract-stepf2-core.py`）
- 旧 `game.js` の 3 セグメント（Round 8 バナー〜
  `triggerSlowMo` 16 行、Boss forms バナー〜
  `spawnAvatarPattern` 548 行、Mother core コメント〜
  `spawnMotherPattern` 25 行、計 589 行）を逐語移動し、
  追加はヘッダーコメント 14 行とセグメント間の空行 2 行
  のみ。関数本文・宣言ともバイト一致（旧ツリーとの
  機械的照合で確認）
- 編集範囲外のバイトは冒頭コメント更新と版数変更を除き不変
- グローバル名・再代入可否は不変（2 変数とも `const` のまま）

## 4. 検証基盤の追従（分割と同一コミット）

- `index.html`: script タグ追加（game-audio.js の後・
  boss-meteoros.js の前、`?v=` なし）
- `sw.js`: 必須プリキャッシュへ `./boss-core.js` 追加
  （1 URL 1 行）、`CACHE_VERSION` 26.0.9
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
  `hidden_files/harness-backup-stepf2-before/`
- ドキュメント: `AGENTS.md`、architecture、code-map、
  portal-dependencies、testing、move-lists（F-2 実施済み）、
  stepf1-meteoros-record §8（実機合格・F-1 正式完了追記）、
  decisions D-025、`docs/pwa.md`（プリキャッシュ 23 点）

## 5. 検証結果

### 全件テスト

- 定型確認（全件実行前、R23＋Step D 前半レビュー指示）:
  コミット済み・作業ツリークリーン、`QA_VERSION_BASE=2debd3f`
  を明示、`/tmp` 512M 中 476M 空き、QA 残骸なし。
  ステージングは標準手順（`tools/stage-qa-env.mjs`）で構築し
  `--check` 合格
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,750.1 秒。
  QA_VERSION_BASE=2debd3f。vm-harness-r23 147 件、
  rng-qa 19 件（厳密値不変）、pwa-qa8 40 件
  （実モジュール 9 本構成）、r23-browser-qa 27 件
  （ボスラッシュ実ブラウザ）を含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepf2-full.log`
  （SHA-256 `1154c7659b0fb4711a5738d543a5dde64177bf0921b7055b1f161d1bdd1f4f1d`）
- 版数ゲート: `check-version-sync.js` と
  `check-pwa-version.mjs --base 2debd3f` とも PASS
  （run-tests 内の version-sync / pwa-version-gate）

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone
390×844 エミュレーション、3 回計測の中央値）。
基準は baseline.md §4.1。S2・S4・S5 は継続監視対象であり、
従来と同じ全シナリオ測定条件を維持した。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 59.2（59.8） | 19.8（×1.16） | 1.803（×0.97） | PASS | 警戒なし |
| S3 高密度 | 58.8（58.5） | 17.7（×0.95） | 3.551（×0.99） | PASS | 警戒なし |
| S4 ボス戦 | 59.9（59.8） | 16.9（×1.01） | 1.495（×1.08） | PASS | 警戒なし |
| S5 極太レーザー | 60.0（59.9） | 16.8（×0.99） | 1.225（×1.00） | PASS | 警戒なし |
| S8 長時間（監視） | 57.5（57.5） | 23.6（×1.03） | 2.787（×1.02） | 対象外 | 警戒なし |

- D-014 は全シナリオ PASS。D-015 は S2 P95 ×1.16
  （警戒閾値 +20% の内側）、S4 CPU ×1.08（+10% の内側）で
  警戒なし。S2 の P95 は各 run 20.0 / 17.8 / 19.8 ms と
  ばらつきがあり、S2 のみ再計測では FPS 56.4・P95 24.2 ms・
  CPU 2.112 ms とさらに悪化したため、環境側の変動が
  疑われるが、環境要因のみとは断定せず両測定を記録する
  （`bench-stepf2-s2-recheck.json`）。S2・S4・S5 の継続監視は
  F-3 でも同一条件で維持する。レビュー R33 でも、S4 CPU の
  F-1 106% → F-2 108% と初回起動の D-015 抵触を含め、
  次工程で S2・S4・S5・初回起動時間を重点監視し、警戒
  抵触時は同一条件で再測定するよう指示された（現時点で
  性能改善工程の追加は不要）
- 初回起動 title-ready 中央値 **4,081 ms**（範囲
  3,923–4,315 ms、基準 3,697 ms の ×1.104）。D-014
  （×1.2 以内）PASS。D-015（+10% 超）には僅かに触れたため
  再計測し、中央値 **3,982 ms**（×1.077）で警戒なしを
  確認した。両測定を記録する

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepf2/`、コンタクトシート併置）。
レイアウト・HUD・UI・カットシーンに差異なし。差分は
アニメーション／敵配置のタイミングと設定画面の版数表示
（v26.0.0 → v26.0.9）のみ。pageerror なし。

### binding・ボス core 動作

実 Chromium で候補 6-core の 35 件、developer-portal の
32 binding がすべて解決。`appVersionEl`=`v26.0.9`、
`PWA_KNOWN_KEYS`＝セーブキー 3 件一致（セーブ互換）、
`ctx` / `wavePool` 再代入可能、script 読込順序は
sprite-pipeline.js → … → game-audio.js → boss-core.js →
boss-meteoros.js → game.js。
core probe: `BOSS_FORMS` の形態 6 種
（avatar / cruiser / guardian / meteoros / mother /
noiseCore）、`bossFormForStage` の遷移
（1:guardian → 2:cruiser → 3:avatar → 4:mother →
5:meteoros → 8:mother）、`MG_ARM.scale === SPR2_SCALE`
（1.5、初期化時依存の解決）、`bossPartPos` / `bossBodyBox` /
`bossPodPositions` の計算値を確認。メテオロス probe・
音声 probe も従来どおり正常。BINDING VERIFY: PASS。

## 6. 環境インシデント

- なし（全件テストは単一 run で 851 PASS。テストの緩和・
  削除なし）。性能の S2 P95 と初回起動のばらつきは §5 に
  両測定を記録した

## 7. 証跡

ゴールワークスペース
`~/workspace/goals/neo-pixel-assault-phase-3-module-split/hidden_files/`:

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepf2-full.log` | 全件テスト（851 PASS） | `1154c7659b0fb4711a5738d543a5dde64177bf0921b7055b1f161d1bdd1f4f1d` |
| `bench-stepf2-run1.json` | bench 1 回目 | `565bdd4b1cb903a0f001dc2838ddcc72778206716d6ef4d0cbcea69b2d48ec0e` |
| `bench-stepf2-run2.json` | bench 2 回目 | `189448fac6fa13856fe5a6b5086d4ee574be71ae1b0a748787081a2ab62db885` |
| `bench-stepf2-run3.json` | bench 3 回目 | `8e8371973a19515e9be7420a6556529e6da981a0d77a7633538e5b024898f35f` |
| `bench-stepf2-s2-recheck.json` | S2 再計測 | `d9e3fc98a281a47ac50df9d316675e49768f8cf616a42da89dc199208a35db21` |
| `first-load-stepf2.json` | 初回起動 3 回 | `c4c5cd8b0365d6b9950f38aab588595be6917c8e8c622bdef51944f186cdcb8a` |
| `first-load-stepf2-recheck.json` | 初回起動再計測 3 回 | `35ac9e65ed7a26097cafb1460a3edfaa2c0b7f270be46ade943ca6f78be79ff1` |
| `verify-stepf2-bindings.js` | binding・core 動作検証スクリプト | `26093b7b055edb1b7c329443d115a8c45f21e4ffc7664d473fa6c67a1915c6d5` |
| `verify-stepf2-bindings.log` | binding・core 動作検証結果 | `3d16c9dc21f52b1d8529ff3e4d6db574b1027e0ff8df46556c11d4d84a64c356` |
| `extract-stepf2-core.py` | 抽出・照合スクリプト | `80139f908ea4954a5223022df3371b6cbbc50fe42f29e7a4f4a744e6c2fb0d36` |
| `capture-stepf2-screenshots.js` | 5 画面撮影スクリプト | `d9e3f2644d417dc7a276c090399e737a9193cb230ed78c3fd264ec342a080469` |
| `screenshots-stepf2/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepf2-contact-sheet.png` | Step 0 との比較シート | `1abdc1d87be6011c175a7de94eb71742b417abbd70a50b446b442cb781c99467` |
| `harness-backup-stepf2-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更前 SHA-256（変更後は読込リストと
冒頭コメントのみ差分）:
r23 `fc0d966143e6eddc18b8ca8aaa92648c8c5c274e37efde149ac15a69482267e5`、
r24 `6697bbcc3f6fcffd6d565ab5cdbf16fc9c599c2eae2f7f08e1ab539858b7644c`、
r24-regression `279ffda34a2164e6091c76445d08a9797ed7d0d76a1047dc4b9091c7a5280cae`。

## 8. 実機検証への申し送り

- Step F の実機検証は計画 §11-6 で必須。確認項目:
  26.0.8 からの更新提示と適用、設定画面のバージョン表示
  v26.0.9、通常戦闘、ボス戦（ガーディアン／クルーザー／
  アバター／マザーコアの形態・部位破壊・当たり判定、
  メテオロス戦を含む）、ボスラッシュ、セーブ・実績の維持、
  オフライン起動
- F-3（候補 6-noise `boss-noise.js`）は本 Step のレビュー
  承認・マージ・実機検証合格が済むまで着手しない
- **実機検証結果: 合格**（2026-12-13、ユーザー報告
  「F-2実機合格」）。Step F-2 は正式完了し、F-3 への
  移行ゲートが開いた
