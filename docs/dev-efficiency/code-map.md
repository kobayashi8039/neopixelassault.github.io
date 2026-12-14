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
| メインループ/固定ステップ | game.js L8,630– | `frame`, `gameplayGateOpen` | HQ, RQ |
| エンティティ掃引 | game.js L3,763 | `compactInPlace` | VM147 |
| 状態 | game.js L582 | `state` | — |
| 難易度 | game.js L481（state.settings） | `difficultyTable` | VM147 |
| ヒットストップ/スローモ | game.js L4,942– | ボス撃破時のみ発生 | HQ |

## 浄化・グレイズ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 浄化メーター | game-defs.js L175– / game.js L3,484– | `state.purification`, `PURIFY_BY_TYPE` | VM147 |
| 浄化背景（5段階） | game.js L7,610– | `drawPurifiedBackground`（L7,999） | bench S2 系 |
| グレイズ | game.js L3,563– | 24px リング判定 | VM147 |
| NOISE の浄化抑制 | game.js L5,753 | `state.purifySuppress` | VM147 |

## 戦闘・敵・ボス

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 機体 | game.js L488 | `SHIPS` | VM147, R23 ブラウザ QA |
| 敵定義・出現 | game.js L3,190 | `ENEMY_DEFS`, `wavePool` | VM147 |
| 敵攻撃パターン集 | game.js L5,875– | `fireFan`, `fireRing`, `fireHomingOrb` 等 | VM147 |
| 敵弾種 | game.js L5,843– | big orb / needle / homing | VM147 |
| ボス形態・HP | game.js L5,092– / game-defs.js L154 | `BOSS_FORMS`, `BOSS_HP_MUL = 100/3` | VM147 |
| ボス部位（腕/ポッド/マザー） | game.js L5,284 / L5,760 / L5,485 | `bossPartPos`, `bossBodyBox`, `motherPartBox` | VM147 |
| メテオロス | game.js L4,091– | ポッド座標・主砲レーザー原点 | VM147 |
| NOISE 本体 | game.js L5,641– | 3 フェイズ、COMPRESSION | VM147 |
| 捨て身攻撃 | game.js L3,865– | 残 HP ≤30%、45f 予告 | VM147 |
| ボスラッシュ | game.js L6,686– | `startBossRush`（L7,059） | VM147, R23 ブラウザ QA |
| NOISE V4 拡張 | noise-v4.js | `NOISE_V4.install`、`installNoiseV4`（noise-v4.js 定義、game.js 初期化ブロック L9,486 が typeof ガード付きで呼ぶ） | VM147 |

## システム・メタ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| アップグレード選択 | game-defs.js L246 / game.js L3,604– | `UPGRADE_DEFS`, `sanitizeUpgrades` | VM147 |
| ミラ救済 | game.js L3,853– | 致命傷回避・再充電 | VM147 |
| 実績（24件） | game.js L1,777 / L1,807 | `ACHIEVEMENTS`, `checkAchievements` | VM147 |
| 塗装 | game.js L1,881– | パレット役割リマップ、AMETHYST コード | VM147 |
| デイリーミッション | game.js L1,966– | 日付シード RNG | VM147 |
| プロフィール保存 | game.js L1,715 / L1,759 | `loadProfile`, `saveProfile` | pwa-qa3/5（入出力） |
| ランセーブ | game-defs.js L121 / game.js L2,555– | `SAVE_KEY`, `saveProgress`, `loadProgress` | R23 ブラウザ QA |
| 紙芝居 | game.js L2,756– | `PORTRAITS`（portraits.js、遅延読込） | — |
| デバッグモード | game.js L2,176– | コード 8039 | VM147 |
| 開発者ポータル | developer-portal.js | IIFE、タイトル画面のみ | pwa-qa4 |
| ステージギミック | game-defs.js L393 / game.js L4,614 / L5,078 | 残骸・重力・暗黒（暗黒はミラの探照灯） | VM147 |

## オーディオ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| BGM 切替/クロスフェード | game.js L1,096– / L1,307 | `switchBgmTo`, `tickBgmFade`（L1,338） | VM70, HQ（フェード） |
| 音量（WebAudio ゲイン） | game.js L1,219 | `updateBgmVolumes` | audio-device-qa |
| バックグラウンド停止/復帰 | game.js L1,245– / L1,462– | `resumeBgmAfterBackground` | audio-device-qa, audio-resume-reject-qa |
| AudioContext 復帰 | game.js L1,371 | `ensureAudio` | audio-resume-qa |
| SFX 合成 | game.js L1,614（音量設定は L752–） | `playSfx` | VM70 |

## 描画・品質・性能

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| スプライト前処理 | sprite-pipeline.js / sprites2.js | `SPRITES2_SRC`, `SPR2` | VM147 |
| 背景テーマ | game.js L7,234– | AEGIS リング、crystal/abyss テーマ | bench |
| 適応品質 | game.js L804– / L835 | `QUALITY_PRESETS`, AUTO サンプラ | quality-qa |
| 性能プローブ | game.js L1,003– | perfProbe、ポータルの性能計測タブ | profiler-qa |
| 描画専用 RNG | game.js L560 / L580 | `drawRandom` | RQ |
| オープニング | opening.js | Three.js、bloom、11 秒 | pwa-qa1（オフライン） |

## PWA

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| SW 登録・更新通知 | game.js L9,653– | 強制更新なし | pwa-qa2 |
| 版数自己照合 | game.js L9,812– / sw.js L243 | `BUILD_VERSION` × `CACHE_VERSION` | check-version-sync, pwa-qa6 |
| マルチタブ協調 | game.js L9,914– | ハートビート＋BroadcastChannel | pwa-qa5 |
| 保存エクスポート/インポート | game.js L10,039– | 検証・ロールバック・凍結 | pwa-qa3, pwa-qa5 |
| 世代フォールバック/ピン留め | sw.js | `matchShell`, `resultingClientId` | pwa-qa6, pwa-qa7 |
| 遅延読込 | game.js L9,538– | `loadPortraitsDeferred`, `ensureDeveloperPortal` | deferred-load-qa |

## テスト基盤そのもの

| 対象 | 実装 |
|---|---|
| VM ハーネス（147/70/75） | ゴールワークスペース `hidden_files/round23-qa/`, `round24-qa/`（リポジトリ外） |
| ブラウザ QA 共通 | `tests/pwa/qa-lib.js`（perf スイートも共用） |
| ベンチマーク | `tests/perf/bench.js`, `tests/perf/results/` |
| 版数ゲート（CI） | `tools/check-pwa-version.mjs`, `.github/workflows/pwa-version-check.yml` |
| 全件ランナー | `tools/run-tests.mjs` |

## game-defs.js / sprite-pipeline.js / enemy-defs.js / enemy-patterns.js / game-pwa.js / cutscenes.js / game-audio.js / boss-core.js / boss-noise.js / boss-meteoros.js / boss-support.js / background.js / game.js セクション境界と Phase 3 候補対応

Step A（論理分割）で確定し、Step B-1 で候補 1、Step B-2 で
候補 3、Step C 前半で候補 2a、Step C 後半で候補 2b、Step D 前半で
候補 8（宣言／初期化分離）、Step D 後半で候補 4、Step E で候補 5（宣言／初期化分離）、Step F-1 で候補 6-meteoros を物理分割した後のセクション境界。境界はセクション
バナーコメントとトップレベル宣言の census から特定した。
「候補」列は `phase3-implementation-plan.md` §1 の候補番号で、
名前単位の移動対象は `phase3-move-lists.md` が正。
行範囲と候補が一致しない箇所（混在）は名前ベースで切り分ける。

| 行範囲 | セクション | 主要な関数・変数 | 候補 |
|---|---|---|---|
| game-defs.js L8–119 | DOM 参照・canvas/ctx | `canvas`, `ctx`（let）, HUD/パネル要素参照 | 1（実施済み） |
| game-defs.js L121 / game.js L11・L18 | セーブキー・版数・凍結フラグ | `SAVE_KEY` / `BUILD_VERSION` / `pwaImportFrozen` | 1（実施済み） / 残留 / 残留 |
| game-defs.js L123–174 | 出現・ボス HP・テーマ定数 | `WAVES_PER_STAGE`, `BOSS_HP_MUL`, `STAGE_THEMES` | 1（実施済み） |
| game-defs.js L175–230 | 浄化・グレイズ・被弾定数 | `PURIFY_BY_TYPE`, `GRAZE_RANGE`, `PLAYER_HITBOX_W` | 1（実施済み） |
| game-defs.js L231–392 | アップグレード・ミラ定義 | `UPGRADE_DEFS`, `MIRA_CHEERS` | 1（実施済み） |
| game-defs.js L393–476 | ステージギミック定義 | `GIMMICK_DEFS`, `gimmicksForStage`, `GIMMICK_TOASTS` | 1（実施済み） |
| game.js L20–480 | スプライトデータ | `sprites`, `palette`, `playerSpriteMap` | 残留 |
| sprite-pipeline.js L8–305 | スプライト前処理 | `SPR2`, `SHIP_SPR2`, `initSpritePipeline` | 3（実施済み） |
| L481–751 | 難易度・機体・中核状態 | `difficultyTable`, `SHIPS`, `state`, `clamp`, `drawRandom` | 残留 |
| game-audio.js | 音量設定・マルチトラック BGM・SFX | `volumeFactor`, `applyVolumeSettings`, `switchBgmTo`, `tickBgmFade`, `ensureAudio`, `playSfx` | 5（実施済み） |
| L804–1,002 | 適応品質 | `QUALITY_PRESETS`, `qualityAutoTick` | 残留 |
| L1,003–1,095 | 性能プローブ | `perfProbe` | 残留 |
| L1,678–2,755 | プロフィール・実績・塗装・ミッション・デバッグ・HUD・セーブ | `profile`, `ACHIEVEMENTS`, `PAINTS`, `debugTools`, `saveProgress`, `updateHud` | 残留 |
| cutscenes.js L13–342 | 紙芝居 | `SCENES`, `portraitFor`, `playScene` | 4（実施済み） |
| L3,087–3,189 | ラン初期化 | `resetPlayerLoadout`, `resetGame`（中核） | 残留 |
| enemy-defs.js L8–338 / game.js L3,188–3,483 | 敵定義・出現（enemy-defs.js）＋戦闘実行部 | `ENEMY_DEFS`, `wavePool`, `spawnWave` / `setBanner`, `firePlayerBullets`, `detonateBomb`, `collide`（中核） | 2a（実施済み）＋残留 |
| L3,484–3,852 | 浄化・グレイズ・アップグレード実行部 | `addPurification`, `onGraze`, `openUpgradeChoice` | 残留 |
| L3,853–4,090 | ミラ救済・ボス捨て身 | `miraSupportToast`, `tickBossDesperation`, `spawnDesperationAttack` | 6-support |
| boss-core.js | ボス形態・部位・パターン | `BOSS_FORMS`, `bossPartPos`, `spawnBossPattern`, `MG_ARM` | 6-core（実施済み） |
| boss-noise.js | NOISE 本体 | `updateNoiseCoreBoss`, `spawnNoiseCorePattern`, `NOISE_COMPRESSION_*` | 6-noise（実施済み） |
| boss-meteoros.js | メテオロス | `updateMeteorosBoss`, `drawMeteorosBoss`, `METEOR_*` / `LASER_*` | 6-meteoros（実施済み） |
| boss-support.js | ミラ救済・捨て身・個別ボス描画 | `miraSupportToast`, `tickBossDesperation`, `drawMotherBoss` | 6-support（実施済み） |
| background.js | 背景・浄化描画 | `drawPurifiedBackground`, `drawBackground`, `bgPixCanvas` | 7（実施済み） |
| L4,614–4,941 | ギミック実行部 | `updateGimmicks`, `drawDarkSector`, `drawDebrisBlocks` | 残留 |
| L4,942–5,091 | ヒットストップ＋戦闘実行部 | `triggerHitStop`, `triggerSlowMo` / `onEnemyKilled`, `playerHit` | 6-core＋残留 |
| L5,092–5,640 | ボス形態・部位・パターン | `BOSS_FORMS`, `bossPartPos`, `spawnBossPattern`, `MG_ARM` | 6-core |
| L5,642–5,793 | NOISE 本体 | `updateNoiseCoreBoss`, `NOISE_COMPRESSION_*`（`spawnMotherPattern` は 6-core） | 6-noise |
| enemy-patterns.js L8–422 / game.js L5,794–6,209 | 敵弾種・攻撃パターン・敵 updater（enemy-patterns.js）＋中核実行部 | `EB_KINDS`, `fireFan`, `CUSTOM_UPDATERS` / `updateEntities`（中核）, `advanceAfterWaveClear` | 2b（実施済み）＋残留 |
| L6,210–6,818 | エンディング・ボスラッシュ・衝突解決・背景レイヤ | `startBossRush`, `resolveCollisions` / `drawStarLayers`〜`drawFarMoon` | 残留＋7 |
| L6,819–8,193 | 背景・浄化描画＋エンティティ描画 | `drawBackground`, `drawPurifiedBackground`, `bgPixCanvas` / 個別ボス描画（6-support）, `drawEntities`（中核） | 7＋残留＋6-support |
| L8,194–9,122 | 固定ステップ・メインループ・タイトル/設定/入力・初期化 | `STEP_MS` 群（中核）, `frame`, `backToTitle`, 初期化ブロック | 残留 |
| game-pwa.js L22–606 / game.js L9,127–9,142 | 遅延読込宣言（game-pwa.js）＋初期化後半（game.js） | `loadPortraitsDeferred`, `ensureDeveloperPortal` / タイトル初期化、`frame()` 呼び出し | 8（実施済み）＋残留 |
| game-pwa.js（宣言）/ game.js L9,144–9,355 | PWA（SW 登録・更新・マルチタブ・保存入出力。宣言は game-pwa.js、初期化文は game.js 末尾） | `pwaWritesFrozen`, `PWA_KNOWN_KEYS`, `performSaveImport` | 8（実施済み） |

依存関係の要点（詳細は `phase3-move-lists.md` の制約照合）:
- noise-v4.js は game-defs.js / sprite-pipeline.js / enemy-defs.js / enemy-patterns.js / game-pwa.js / cutscenes.js / game-audio.js / boss-core.js / boss-noise.js / boss-meteoros.js / boss-support.js / background.js / game.js の
  33 名を実行時参照する。名前と
  グローバル性を維持すれば所在の移動は可能。`wavePool` は
  再代入可能な binding のまま、`ctx` は `let` のまま維持する
- developer-portal.js は 32 binding を共有参照する
  （`portal-dependencies.md`）。候補 1 の 16 件は Step B-1 で
  `game-defs.js` へ、候補 3 の 3 件は Step B-2 で
  `sprite-pipeline.js` へ、候補 2a の 2 件は Step C 前半で
  `enemy-defs.js` へ移動済み（候補 2b に portal 参照はない）
- 読み込み時実行は `game-defs.js`（DOM 取得＋R21 初期化文）、
  `game-pwa.js`（DOM 取得とリテラル初期化のみ。初期化文は
  game.js 末尾に残置）、`cutscenes.js`（データリテラルのみ）、
  `game-audio.js`（宣言のみ。背景リスナー登録は game.js 従来位置に残置）、
  `boss-core.js`（宣言のみ。MG_ARM は SPR2_SCALE を初期化時参照、sprite-pipeline.js 先行読込）、
  `boss-noise.js`（宣言のみ。初期化子は数値リテラルのみ）、
  `boss-meteoros.js`（宣言のみ。初期化子は全てリテラル）、
  `boss-support.js`（宣言のみ。初期化子は数値リテラルのみ）、
  `background.js`（宣言のみ。キャッシュ・tierバッファは遅延生成）、
  残留初期化ブロックに限られる。他候補は宣言のみ
