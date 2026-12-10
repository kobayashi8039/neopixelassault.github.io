# コードマップ（機能 → 実装場所 → テスト）

機能名から実装へ最短で辿るための索引。行番号は main `bb69d71`
（Phase 3 Step A 時点、v26.0.0）の目安で、正確な位置は
`index-functions.md`（自動生成）で関数名検索すること。
テスト列の略号: VM147/VM70/VM75 = VM ハーネス、RQ = rng-qa、
HQ = hz-qa、他はファイル名そのまま。

Phase 3 のモジュール分割候補との対応は末尾の
「game.js セクション境界と Phase 3 候補対応」と
`phase3-move-lists.md`（名前ベースの移動対象リスト）を参照。

## ゲームプレイ基幹

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| メインループ/固定ステップ | game.js L9721– | `frame`, `gameplayGateOpen` | HQ, RQ |
| エンティティ掃引 | game.js L4523 | `compactInPlace` | VM147 |
| 状態 | game.js L1342 | `state` | — |
| 難易度 | game.js L1241（state.settings） | `difficultyTable` | VM147 |
| ヒットストップ/スローモ | game.js L6033– | ボス撃破時のみ発生 | HQ |

## 浄化・グレイズ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 浄化メーター | game.js L179– / L4575– | `state.purification`, `PURIFY_BY_TYPE` | VM147 |
| 浄化背景（5段階） | game.js L8701– | `drawPurifiedBackground`（L8759） | bench S2 系 |
| グレイズ | game.js L4654– | 24px リング判定 | VM147 |
| NOISE の浄化抑制 | game.js L6844 | `state.purifySuppress` | VM147 |

## 戦闘・敵・ボス

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 機体 | game.js L1248 | `SHIPS` | VM147, R23 ブラウザ QA |
| 敵定義・出現 | game.js L3950 | `ENEMY_DEFS`, `wavePool` | VM147 |
| 敵攻撃パターン集 | game.js L6966– | `fireFan`, `fireRing`, `fireHomingOrb` 等 | VM147 |
| 敵弾種 | game.js L6934– | big orb / needle / homing | VM147 |
| ボス形態・HP | game.js L6183– / L158 | `BOSS_FORMS`, `BOSS_HP_MUL = 100/3` | VM147 |
| ボス部位（腕/ポッド/マザー） | game.js L6375 / L6520 / L6245 | `bossPartPos`, `bossBodyBox`, `motherPartBox` | VM147 |
| メテオロス | game.js L5182– | ポッド座標・主砲レーザー原点 | VM147 |
| NOISE 本体 | game.js L6732– | 3 フェイズ、COMPRESSION | VM147 |
| 捨て身攻撃 | game.js L4956– | 残 HP ≤30%、45f 予告 | VM147 |
| ボスラッシュ | game.js L7777– | `startBossRush`（L7819） | VM147, R23 ブラウザ QA |
| NOISE V4 拡張 | noise-v4.js | `NOISE_V4.install`、`installNoiseV4`（noise-v4.js 定義、game.js 初期化ブロック L10576 が typeof ガード付きで呼ぶ） | VM147 |

## システム・メタ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| アップグレード選択 | game.js L250 / L4695– | `UPGRADE_DEFS`, `sanitizeUpgrades` | VM147 |
| ミラ救済 | game.js L4944– | 致命傷回避・再充電 | VM147 |
| 実績（24件） | game.js L2537 / L2567 | `ACHIEVEMENTS`, `checkAchievements` | VM147 |
| 塗装 | game.js L2641– | パレット役割リマップ、AMETHYST コード | VM147 |
| デイリーミッション | game.js L2726– | 日付シード RNG | VM147 |
| プロフィール保存 | game.js L2475 / L2519 | `loadProfile`, `saveProfile` | pwa-qa3/5（入出力） |
| ランセーブ | game.js L114 / L3315– | `SAVE_KEY`, `saveProgress`, `loadProgress` | R23 ブラウザ QA |
| 紙芝居 | game.js L3516– | `PORTRAITS`（portraits.js、遅延読込） | — |
| デバッグモード | game.js L2936– | コード 8039 | VM147 |
| 開発者ポータル | developer-portal.js | IIFE、タイトル画面のみ | pwa-qa4 |
| ステージギミック | game.js L397 / L5705 / L5838 | 残骸・重力・暗黒（暗黒はミラの探照灯） | VM147 |

## オーディオ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| BGM 切替/クロスフェード | game.js L1856– / L2067 | `switchBgmTo`, `tickBgmFade`（L2098） | VM70, HQ（フェード） |
| 音量（WebAudio ゲイン） | game.js L1979 | `updateBgmVolumes` | audio-device-qa |
| バックグラウンド停止/復帰 | game.js L2005– / L2222– | `resumeBgmAfterBackground` | audio-device-qa, audio-resume-reject-qa |
| AudioContext 復帰 | game.js L2131 | `ensureAudio` | audio-resume-qa |
| SFX 合成 | game.js L2374（音量設定は L1512–） | `playSfx` | VM70 |

## 描画・品質・性能

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| スプライト前処理 | game.js L943– / sprites2.js | `SPRITES2_SRC`, `SPR2` | VM147 |
| 背景テーマ | game.js L8325– | AEGIS リング、crystal/abyss テーマ | bench |
| 適応品質 | game.js L1564– / L1595 | `QUALITY_PRESETS`, AUTO サンプラ | quality-qa |
| 性能プローブ | game.js L1763– | perfProbe、ポータルの性能計測タブ | profiler-qa |
| 描画専用 RNG | game.js L1320 / L1340 | `drawRandom` | RQ |
| オープニング | opening.js | Three.js、bloom、11 秒 | pwa-qa1（オフライン） |

## PWA

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| SW 登録・更新通知 | game.js L10744– | 強制更新なし | pwa-qa2 |
| 版数自己照合 | game.js L10903– / sw.js L243 | `BUILD_VERSION` × `CACHE_VERSION` | check-version-sync, pwa-qa6 |
| マルチタブ協調 | game.js L11005– | ハートビート＋BroadcastChannel | pwa-qa5 |
| 保存エクスポート/インポート | game.js L11130– | 検証・ロールバック・凍結 | pwa-qa3, pwa-qa5 |
| 世代フォールバック/ピン留め | sw.js | `matchShell`, `resultingClientId` | pwa-qa6, pwa-qa7 |
| 遅延読込 | game.js L10629– | `loadPortraitsDeferred`, `ensureDeveloperPortal` | deferred-load-qa |

## テスト基盤そのもの

| 対象 | 実装 |
|---|---|
| VM ハーネス（147/70/75） | ゴールワークスペース `hidden_files/round23-qa/`, `round24-qa/`（リポジトリ外） |
| ブラウザ QA 共通 | `tests/pwa/qa-lib.js`（perf スイートも共用） |
| ベンチマーク | `tests/perf/bench.js`, `tests/perf/results/` |
| 版数ゲート（CI） | `tools/check-pwa-version.mjs`, `.github/workflows/pwa-version-check.yml` |
| 全件ランナー | `tools/run-tests.mjs` |

## game.js セクション境界と Phase 3 候補対応

Step A（論理分割）で確定したセクション境界。境界はセクション
バナーコメントとトップレベル宣言の census から特定した。
「候補」列は `phase3-implementation-plan.md` §1 の候補番号で、
名前単位の移動対象は `phase3-move-lists.md` が正。
行範囲と候補が一致しない箇所（混在）は名前ベースで切り分ける。

| 行範囲 | セクション | 主要な関数・変数 | 候補 |
|---|---|---|---|
| L1–112 | DOM 参照・canvas/ctx | `canvas`, `ctx`（let）, HUD/パネル要素参照 | 1 |
| L114–126 | セーブキー・版数・凍結フラグ | `SAVE_KEY` / `BUILD_VERSION` / `pwaImportFrozen` | 1 / 残留 / 残留 |
| L127–178 | 出現・ボス HP・テーマ定数 | `WAVES_PER_STAGE`, `BOSS_HP_MUL`, `STAGE_THEMES` | 1 |
| L179–234 | 浄化・グレイズ・被弾定数 | `PURIFY_BY_TYPE`, `GRAZE_RANGE`, `PLAYER_HITBOX_W` | 1 |
| L235–396 | アップグレード・ミラ定義 | `UPGRADE_DEFS`, `MIRA_CHEERS` | 1 |
| L397–481 | ステージギミック定義 | `GIMMICK_DEFS`, `gimmicksForStage`, `GIMMICK_TOASTS` | 1 |
| L482–942 | スプライトデータ | `sprites`, `palette`, `playerSpriteMap` | 残留 |
| L943–1240 | スプライト前処理 | `SPR2`, `SHIP_SPR2`, `initSpritePipeline` | 3 |
| L1241–1511 | 難易度・機体・中核状態 | `difficultyTable`, `SHIPS`, `state`, `clamp`, `drawRandom`（`audioState` / `getAudioContext` のみ候補 5） | 残留 |
| L1512–1563 | 音量設定 | `volumeFactor`, `applyVolumeSettings` | 5 |
| L1564–1762 | 適応品質 | `QUALITY_PRESETS`, `qualityAutoTick` | 残留 |
| L1763–1855 | 性能プローブ | `perfProbe` | 残留 |
| L1856–2437 | マルチトラック BGM・SFX | `switchBgmTo`, `tickBgmFade`, `ensureAudio`, `playSfx` | 5 |
| L2438–3515 | プロフィール・実績・塗装・ミッション・デバッグ・HUD・セーブ | `profile`, `ACHIEVEMENTS`, `PAINTS`, `debugTools`, `saveProgress`, `updateHud` | 残留 |
| L3516–3846 | 紙芝居 | `SCENES`, `portraitFor`, `playScene` | 4 |
| L3847–3949 | ラン初期化 | `resetPlayerLoadout`, `resetGame`（中核） | 残留 |
| L3950–4574 | 敵定義・出現＋戦闘実行部 | `ENEMY_DEFS`, `wavePool`, `spawnWave` / `firePlayerBullets`, `detonateBomb`, `collide`（中核） | 2a＋残留 |
| L4575–4943 | 浄化・グレイズ・アップグレード実行部 | `addPurification`, `onGraze`, `openUpgradeChoice` | 残留 |
| L4944–5181 | ミラ救済・ボス捨て身 | `miraSupportToast`, `tickBossDesperation`, `spawnDesperationAttack` | 6-support |
| L5182–5704 | メテオロス | `updateMeteorosBoss`, `drawMeteorosBoss`, `METEOR_*` / `LASER_*` | 6-meteoros |
| L5705–6032 | ギミック実行部 | `updateGimmicks`, `drawDarkSector`, `drawDebrisBlocks` | 残留 |
| L6033–6182 | ヒットストップ＋戦闘実行部 | `triggerHitStop`, `triggerSlowMo` / `onEnemyKilled`, `playerHit` | 6-core＋残留 |
| L6183–6731 | ボス形態・部位・パターン | `BOSS_FORMS`, `bossPartPos`, `spawnBossPattern`, `MG_ARM` | 6-core |
| L6732–6926 | NOISE 本体 | `updateNoiseCoreBoss`, `NOISE_COMPRESSION_*`（`spawnMotherPattern` は 6-core、`updateDiver` は 2b） | 6-noise |
| L6927–7715 | 敵弾種・攻撃パターン・敵 updater | `EB_KINDS`, `fireFan`, `CUSTOM_UPDATERS` / `updateEntities`（中核）, `advanceAfterWaveClear` | 2b＋残留 |
| L7716–8324 | エンディング・ボスラッシュ・衝突解決・背景レイヤ | `startBossRush`, `resolveCollisions` / `drawStarLayers`〜`drawFarMoon` | 残留＋7 |
| L8325–9699 | 背景・浄化描画＋エンティティ描画 | `drawBackground`, `drawPurifiedBackground`, `bgPixCanvas` / 個別ボス描画（6-support）, `drawEntities`（中核） | 7＋残留＋6-support |
| L9700–10628 | 固定ステップ・メインループ・タイトル/設定/入力・初期化 | `STEP_MS` 群（中核）, `frame`, `backToTitle`, 初期化ブロック | 残留 |
| L10629–10702 | 遅延読込＋初期化後半 | `loadPortraitsDeferred`, `ensureDeveloperPortal` / タイトル初期化、`frame()` 呼び出し | 8＋残留 |
| L10703–11435 | PWA（SW 登録・更新・マルチタブ・保存入出力） | `pwaWritesFrozen`, `PWA_KNOWN_KEYS`, `performSaveImport` | 8 |

依存関係の要点（詳細は `phase3-move-lists.md` の制約照合）:
- noise-v4.js は game.js の 33 名を実行時参照する。名前と
  グローバル性を維持すれば所在の移動は可能。`wavePool` は
  再代入可能な binding のまま、`ctx` は `let` のまま維持する
- developer-portal.js は 32 binding を共有参照する
  （`portal-dependencies.md`）。候補 1 に 16 件が集中する
- 読み込み時実行は候補 1（DOM 取得）、候補 5（リスナー登録）、
  候補 8（多数）、残留初期化ブロックに限られる。他候補は宣言のみ
