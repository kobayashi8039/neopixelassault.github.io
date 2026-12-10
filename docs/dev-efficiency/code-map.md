# コードマップ（機能 → 実装場所 → テスト）

機能名から実装へ最短で辿るための索引。行番号は Phase 3 Step B-1 実施後
（v26.0.1）の目安で、正確な位置は
`index-functions.md`（自動生成）で関数名検索すること。
テスト列の略号: VM147/VM70/VM75 = VM ハーネス、RQ = rng-qa、
HQ = hz-qa、他はファイル名そのまま。

Phase 3 のモジュール分割候補との対応は末尾の
「game.js セクション境界と Phase 3 候補対応」と
`phase3-move-lists.md`（名前ベースの移動対象リスト）を参照。

## ゲームプレイ基幹

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| メインループ/固定ステップ | game.js L9,258– | `frame`, `gameplayGateOpen` | HQ, RQ |
| エンティティ掃引 | game.js L4,060 | `compactInPlace` | VM147 |
| 状態 | game.js L879 | `state` | — |
| 難易度 | game.js L778（state.settings） | `difficultyTable` | VM147 |
| ヒットストップ/スローモ | game.js L5,570– | ボス撃破時のみ発生 | HQ |

## 浄化・グレイズ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 浄化メーター | game-defs.js L175– / game.js L4,112– | `state.purification`, `PURIFY_BY_TYPE` | VM147 |
| 浄化背景（5段階） | game.js L8,238– | `drawPurifiedBackground`（L8,296） | bench S2 系 |
| グレイズ | game.js L4,191– | 24px リング判定 | VM147 |
| NOISE の浄化抑制 | game.js L6,381 | `state.purifySuppress` | VM147 |

## 戦闘・敵・ボス

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 機体 | game.js L785 | `SHIPS` | VM147, R23 ブラウザ QA |
| 敵定義・出現 | game.js L3,487 | `ENEMY_DEFS`, `wavePool` | VM147 |
| 敵攻撃パターン集 | game.js L6,503– | `fireFan`, `fireRing`, `fireHomingOrb` 等 | VM147 |
| 敵弾種 | game.js L6,471– | big orb / needle / homing | VM147 |
| ボス形態・HP | game.js L5,720– / game-defs.js L154 | `BOSS_FORMS`, `BOSS_HP_MUL = 100/3` | VM147 |
| ボス部位（腕/ポッド/マザー） | game.js L5,912 / L6,057 / L5,782 | `bossPartPos`, `bossBodyBox`, `motherPartBox` | VM147 |
| メテオロス | game.js L4,719– | ポッド座標・主砲レーザー原点 | VM147 |
| NOISE 本体 | game.js L6,269– | 3 フェイズ、COMPRESSION | VM147 |
| 捨て身攻撃 | game.js L4,493– | 残 HP ≤30%、45f 予告 | VM147 |
| ボスラッシュ | game.js L7,314– | `startBossRush`（L7,356） | VM147, R23 ブラウザ QA |
| NOISE V4 拡張 | noise-v4.js | `NOISE_V4.install`、`installNoiseV4`（noise-v4.js 定義、game.js 初期化ブロック L10,113 が typeof ガード付きで呼ぶ） | VM147 |

## システム・メタ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| アップグレード選択 | game-defs.js L246 / game.js L4,232– | `UPGRADE_DEFS`, `sanitizeUpgrades` | VM147 |
| ミラ救済 | game.js L4,481– | 致命傷回避・再充電 | VM147 |
| 実績（24件） | game.js L2,074 / L2,104 | `ACHIEVEMENTS`, `checkAchievements` | VM147 |
| 塗装 | game.js L2,178– | パレット役割リマップ、AMETHYST コード | VM147 |
| デイリーミッション | game.js L2,263– | 日付シード RNG | VM147 |
| プロフィール保存 | game.js L2,012 / L2,056 | `loadProfile`, `saveProfile` | pwa-qa3/5（入出力） |
| ランセーブ | game-defs.js L121 / game.js L2,852– | `SAVE_KEY`, `saveProgress`, `loadProgress` | R23 ブラウザ QA |
| 紙芝居 | game.js L3,053– | `PORTRAITS`（portraits.js、遅延読込） | — |
| デバッグモード | game.js L2,473– | コード 8039 | VM147 |
| 開発者ポータル | developer-portal.js | IIFE、タイトル画面のみ | pwa-qa4 |
| ステージギミック | game-defs.js L393 / game.js L5,242 / L5,375 | 残骸・重力・暗黒（暗黒はミラの探照灯） | VM147 |

## オーディオ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| BGM 切替/クロスフェード | game.js L1,393– / L1,604 | `switchBgmTo`, `tickBgmFade`（L1,635） | VM70, HQ（フェード） |
| 音量（WebAudio ゲイン） | game.js L1,516 | `updateBgmVolumes` | audio-device-qa |
| バックグラウンド停止/復帰 | game.js L1,542– / L1,759– | `resumeBgmAfterBackground` | audio-device-qa, audio-resume-reject-qa |
| AudioContext 復帰 | game.js L1,668 | `ensureAudio` | audio-resume-qa |
| SFX 合成 | game.js L1,911（音量設定は L1,049–） | `playSfx` | VM70 |

## 描画・品質・性能

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| スプライト前処理 | game.js L480– / sprites2.js | `SPRITES2_SRC`, `SPR2` | VM147 |
| 背景テーマ | game.js L7,862– | AEGIS リング、crystal/abyss テーマ | bench |
| 適応品質 | game.js L1,101– / L1,132 | `QUALITY_PRESETS`, AUTO サンプラ | quality-qa |
| 性能プローブ | game.js L1,300– | perfProbe、ポータルの性能計測タブ | profiler-qa |
| 描画専用 RNG | game.js L857 / L877 | `drawRandom` | RQ |
| オープニング | opening.js | Three.js、bloom、11 秒 | pwa-qa1（オフライン） |

## PWA

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| SW 登録・更新通知 | game.js L10,281– | 強制更新なし | pwa-qa2 |
| 版数自己照合 | game.js L10,440– / sw.js L243 | `BUILD_VERSION` × `CACHE_VERSION` | check-version-sync, pwa-qa6 |
| マルチタブ協調 | game.js L10,542– | ハートビート＋BroadcastChannel | pwa-qa5 |
| 保存エクスポート/インポート | game.js L10,667– | 検証・ロールバック・凍結 | pwa-qa3, pwa-qa5 |
| 世代フォールバック/ピン留め | sw.js | `matchShell`, `resultingClientId` | pwa-qa6, pwa-qa7 |
| 遅延読込 | game.js L10,166– | `loadPortraitsDeferred`, `ensureDeveloperPortal` | deferred-load-qa |

## テスト基盤そのもの

| 対象 | 実装 |
|---|---|
| VM ハーネス（147/70/75） | ゴールワークスペース `hidden_files/round23-qa/`, `round24-qa/`（リポジトリ外） |
| ブラウザ QA 共通 | `tests/pwa/qa-lib.js`（perf スイートも共用） |
| ベンチマーク | `tests/perf/bench.js`, `tests/perf/results/` |
| 版数ゲート（CI） | `tools/check-pwa-version.mjs`, `.github/workflows/pwa-version-check.yml` |
| 全件ランナー | `tools/run-tests.mjs` |

## game-defs.js / game.js セクション境界と Phase 3 候補対応

Step A（論理分割）で確定し、Step B-1 で候補 1 を物理分割した
後のセクション境界。境界はセクション
バナーコメントとトップレベル宣言の census から特定した。
「候補」列は `phase3-implementation-plan.md` §1 の候補番号で、
名前単位の移動対象は `phase3-move-lists.md` が正。
行範囲と候補が一致しない箇所（混在）は名前ベースで切り分ける。

| 行範囲 | セクション | 主要な関数・変数 | 候補 |
|---|---|---|---|
| game-defs.js L8–119 | DOM 参照・canvas/ctx | `canvas`, `ctx`（let）, HUD/パネル要素参照 | 1（実施済み） |
| game-defs.js L121 / game.js L10・L17 | セーブキー・版数・凍結フラグ | `SAVE_KEY` / `BUILD_VERSION` / `pwaImportFrozen` | 1（実施済み） / 残留 / 残留 |
| game-defs.js L123–174 | 出現・ボス HP・テーマ定数 | `WAVES_PER_STAGE`, `BOSS_HP_MUL`, `STAGE_THEMES` | 1（実施済み） |
| game-defs.js L175–230 | 浄化・グレイズ・被弾定数 | `PURIFY_BY_TYPE`, `GRAZE_RANGE`, `PLAYER_HITBOX_W` | 1（実施済み） |
| game-defs.js L231–392 | アップグレード・ミラ定義 | `UPGRADE_DEFS`, `MIRA_CHEERS` | 1（実施済み） |
| game-defs.js L393–476 | ステージギミック定義 | `GIMMICK_DEFS`, `gimmicksForStage`, `GIMMICK_TOASTS` | 1（実施済み） |
| game.js L19–479 | スプライトデータ | `sprites`, `palette`, `playerSpriteMap` | 残留 |
| L480–777 | スプライト前処理 | `SPR2`, `SHIP_SPR2`, `initSpritePipeline` | 3 |
| L778–1,048 | 難易度・機体・中核状態 | `difficultyTable`, `SHIPS`, `state`, `clamp`, `drawRandom`（`audioState` / `getAudioContext` のみ候補 5） | 残留 |
| L1,049–1,100 | 音量設定 | `volumeFactor`, `applyVolumeSettings` | 5 |
| L1,101–1,299 | 適応品質 | `QUALITY_PRESETS`, `qualityAutoTick` | 残留 |
| L1,300–1,392 | 性能プローブ | `perfProbe` | 残留 |
| L1,393–1,974 | マルチトラック BGM・SFX | `switchBgmTo`, `tickBgmFade`, `ensureAudio`, `playSfx` | 5 |
| L1,975–3,052 | プロフィール・実績・塗装・ミッション・デバッグ・HUD・セーブ | `profile`, `ACHIEVEMENTS`, `PAINTS`, `debugTools`, `saveProgress`, `updateHud` | 残留 |
| L3,053–3,383 | 紙芝居 | `SCENES`, `portraitFor`, `playScene` | 4 |
| L3,384–3,486 | ラン初期化 | `resetPlayerLoadout`, `resetGame`（中核） | 残留 |
| L3,487–4,111 | 敵定義・出現＋戦闘実行部 | `ENEMY_DEFS`, `wavePool`, `spawnWave` / `firePlayerBullets`, `detonateBomb`, `collide`（中核） | 2a＋残留 |
| L4,112–4,480 | 浄化・グレイズ・アップグレード実行部 | `addPurification`, `onGraze`, `openUpgradeChoice` | 残留 |
| L4,481–4,718 | ミラ救済・ボス捨て身 | `miraSupportToast`, `tickBossDesperation`, `spawnDesperationAttack` | 6-support |
| L4,719–5,241 | メテオロス | `updateMeteorosBoss`, `drawMeteorosBoss`, `METEOR_*` / `LASER_*` | 6-meteoros |
| L5,242–5,569 | ギミック実行部 | `updateGimmicks`, `drawDarkSector`, `drawDebrisBlocks` | 残留 |
| L5,570–5,719 | ヒットストップ＋戦闘実行部 | `triggerHitStop`, `triggerSlowMo` / `onEnemyKilled`, `playerHit` | 6-core＋残留 |
| L5,720–6,268 | ボス形態・部位・パターン | `BOSS_FORMS`, `bossPartPos`, `spawnBossPattern`, `MG_ARM` | 6-core |
| L6,269–6,463 | NOISE 本体 | `updateNoiseCoreBoss`, `NOISE_COMPRESSION_*`（`spawnMotherPattern` は 6-core、`updateDiver` は 2b） | 6-noise |
| L6,464–7,252 | 敵弾種・攻撃パターン・敵 updater | `EB_KINDS`, `fireFan`, `CUSTOM_UPDATERS` / `updateEntities`（中核）, `advanceAfterWaveClear` | 2b＋残留 |
| L7,253–7,861 | エンディング・ボスラッシュ・衝突解決・背景レイヤ | `startBossRush`, `resolveCollisions` / `drawStarLayers`〜`drawFarMoon` | 残留＋7 |
| L7,862–9,236 | 背景・浄化描画＋エンティティ描画 | `drawBackground`, `drawPurifiedBackground`, `bgPixCanvas` / 個別ボス描画（6-support）, `drawEntities`（中核） | 7＋残留＋6-support |
| L9,237–10,165 | 固定ステップ・メインループ・タイトル/設定/入力・初期化 | `STEP_MS` 群（中核）, `frame`, `backToTitle`, 初期化ブロック | 残留 |
| L10,166–10,239 | 遅延読込＋初期化後半 | `loadPortraitsDeferred`, `ensureDeveloperPortal` / タイトル初期化、`frame()` 呼び出し | 8＋残留 |
| L10,240–10,972 | PWA（SW 登録・更新・マルチタブ・保存入出力） | `pwaWritesFrozen`, `PWA_KNOWN_KEYS`, `performSaveImport` | 8 |

依存関係の要点（詳細は `phase3-move-lists.md` の制約照合）:
- noise-v4.js は game-defs.js / game.js の 33 名を実行時参照する。名前と
  グローバル性を維持すれば所在の移動は可能。`wavePool` は
  再代入可能な binding のまま、`ctx` は `let` のまま維持する
- developer-portal.js は 32 binding を共有参照する
  （`portal-dependencies.md`）。候補 1 の 16 件は Step B-1 で
  `game-defs.js` へ移動済み
- 読み込み時実行は `game-defs.js`（DOM 取得＋R21 初期化文）、
  候補 5（リスナー登録）、
  候補 8（多数）、残留初期化ブロックに限られる。他候補は宣言のみ
