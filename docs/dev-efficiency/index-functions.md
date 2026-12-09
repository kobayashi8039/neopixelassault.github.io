# 関数・変数・依存関係 索引（自動生成）

> 生成: `node tools/index-functions.mjs`。
> このファイルは自動生成です。手で編集しないでください。
> 生成結果に日付等の実行依存値は含みません（再生成 diff は内容の差分だけを表します）。
> パースは簡易トークナイザ（コメント・文字列を除去）によるヒューリスティックです。
> 制約: 正規表現リテラルは認識しません（引用符・バッククォート・コメント開始記号を
> 含むリテラルは以降の走査をずらすことがあります）。テンプレートリテラルの
> `${ ... }` のネストは追跡しません（最初の未エスケープのバッククォートで終了）。
> 関数・変数の census は行頭の宣言と `const|let|var` の最初の宣言子のみが対象で、
> メソッド・getter・分割代入・2つ目以降の宣言子は取りこぼします。
> 「ファイル間依存」は名前一致による候補であり、偽陽性（同名ローカル等）と
> 偽陰性（動的アクセス等）を含みます。依存として扱う前に実コードで確認してください。
>
> 読み方の注意:
> - `opening.js` は ES モジュールです。そのトップレベル名はモジュールスコープであり
>   グローバルではありません。「ファイル間依存」で opening.js が利用側に挙がる項目は、
>   同名のモジュール内ローカルである可能性が高く、実依存ではありません。
> - `developer-portal.js` は全体が IIFE で包まれているため、トップレベル宣言は 0 件に
>   なります。game.js のグローバル lexical binding を共有して読む設計です（ファイル冒頭
>   コメント参照）。
> - `playing` のような一般的な語は同名ローカル変数でも一致します。依存として扱う前に
>   実コードで確認してください。

## ファイル間依存（他ファイルが定義するグローバルの利用）

| 利用側 | 名前 | 定義側 |
|---|---|---|
| noise-v4.js | `BOSS_FORMS` | game.js |
| noise-v4.js | `CUSTOM_UPDATERS` | game.js |
| noise-v4.js | `ENEMY_DEFS` | game.js |
| noise-v4.js | `PURIFY_BY_TYPE` | game.js |
| noise-v4.js | `SPR2` | game.js |
| noise-v4.js | `SPR2_SCALE` | game.js |
| noise-v4.js | `aimedAngle` | game.js |
| noise-v4.js | `bossBodyBox` | game.js |
| noise-v4.js | `bossPartPos` | game.js |
| noise-v4.js | `bossPodPositions` | game.js |
| noise-v4.js | `canvas` | game.js |
| noise-v4.js | `clamp` | game.js |
| noise-v4.js | `collide` | game.js |
| noise-v4.js | `ctx` | game.js |
| noise-v4.js | `difficultyTable` | game.js |
| noise-v4.js | `drawAvatarBoss` | game.js |
| noise-v4.js | `drawBossNameLabel` | game.js |
| noise-v4.js | `drawCruiserBoss` | game.js |
| noise-v4.js | `drawMotherBoss` | game.js |
| noise-v4.js | `drawNoiseCoreBoss` | game.js |
| noise-v4.js | `enemyDispW` | game.js |
| noise-v4.js | `enemyFireDensityScale` | game.js |
| noise-v4.js | `fireFan` | game.js |
| noise-v4.js | `fireHomingOrb` | game.js |
| noise-v4.js | `fireRing` | game.js |
| noise-v4.js | `motherPartBox` | game.js |
| noise-v4.js | `motherPartPos` | game.js |
| noise-v4.js | `palette` | game.js |
| noise-v4.js | `playSfx` | game.js |
| noise-v4.js | `save` | game.js |
| noise-v4.js | `spr2FlashOf` | game.js |
| noise-v4.js | `state` | game.js |
| noise-v4.js | `wavePool` | game.js |
| game.js | `CACHE_VERSION` | sw.js |
| game.js | `PORTRAITS` | portraits.js |
| game.js | `SPRITES2_SRC` | sprites2.js |
| game.js | `installNoiseV4` | noise-v4.js |
| game.js | `noiseV4BodyHit` | noise-v4.js |
| game.js | `noiseV4Installed` | noise-v4.js |
| game.js | `noiseV4MoveAvatar` | noise-v4.js |
| game.js | `playing` | opening.js |
| opening.js | `canvas` | game.js |
| opening.js | `clamp` | game.js |
| opening.js | `ctx` | game.js |
| opening.js | `frame` | game.js |
| opening.js | `mulberry32` | game.js |
| opening.js | `state` | game.js |
| developer-portal.js | `BOMB_ENEMY_DAMAGE` | game.js |
| developer-portal.js | `BOMB_TANK_DAMAGE` | game.js |
| developer-portal.js | `BOSS_FORMS` | game.js |
| developer-portal.js | `BOSS_HP_MUL` | game.js |
| developer-portal.js | `CAMPAIGN_FINAL_STAGE` | game.js |
| developer-portal.js | `ENEMY_DEFS` | game.js |
| developer-portal.js | `GIMMICK_DEFS` | game.js |
| developer-portal.js | `PURIFY_BY_TYPE` | game.js |
| developer-portal.js | `PURIFY_DEFAULT` | game.js |
| developer-portal.js | `SHIPS` | game.js |
| developer-portal.js | `SHIP_SPR2` | game.js |
| developer-portal.js | `SPAWN_CHUNK` | game.js |
| developer-portal.js | `SPAWN_CONCURRENT_CAP` | game.js |
| developer-portal.js | `SPAWN_INTERVAL_MAX` | game.js |
| developer-portal.js | `SPAWN_INTERVAL_MIN` | game.js |
| developer-portal.js | `SPR2` | game.js |
| developer-portal.js | `STAGE_THEMES` | game.js |
| developer-portal.js | `UPGRADE_DEFS` | game.js |
| developer-portal.js | `WAVES_PER_STAGE` | game.js |
| developer-portal.js | `WAVE_COUNT_MUL` | game.js |
| developer-portal.js | `bossFormForStage` | game.js |
| developer-portal.js | `debugTools` | game.js |
| developer-portal.js | `difficultyTable` | game.js |
| developer-portal.js | `frame` | game.js |
| developer-portal.js | `gimmicksForStage` | game.js |
| developer-portal.js | `legacySprEntry` | game.js |
| developer-portal.js | `noiseV4BossPreview` | noise-v4.js |
| developer-portal.js | `perfProbe` | game.js |
| developer-portal.js | `qualityDebug` | game.js |
| developer-portal.js | `qualityDisplay` | game.js |
| developer-portal.js | `sprites` | game.js |
| developer-portal.js | `state` | game.js |
| developer-portal.js | `wavePool` | game.js |
| sw.js | `BUILD_VERSION` | game.js |

## sprites2.js

トップレベル関数 0 件 / トップレベル変数 1 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `SPRITES2_SRC` | 5 | const |

## portraits.js

トップレベル関数 0 件 / トップレベル変数 1 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `PORTRAITS` | 3 | const |

## noise-v4.js

トップレベル関数 4 件 / トップレベル変数 2 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `installNoiseV4` | 219 | 1 |
| `noiseV4BossPreview` | 220 | 1 |
| `noiseV4MoveAvatar` | 221 | 1 |
| `noiseV4BodyHit` | 222 | 1 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `NOISE_V4` | 3 | const |
| `noiseV4Installed` | 218 | let |

## game.js

トップレベル関数 374 件 / トップレベル変数 325 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `gimmicksForStage` | 428 | 5 |
| `gimmickLevelForStage` | 434 | 3 |
| `spr2Shade` | 960 | 9 |
| `spr2Build2x` | 976 | 48 |
| `spr2FlashOf` | 1025 | 10 |
| `spr2RenderEntry` | 1036 | 15 |
| `spr2Crop` | 1052 | 9 |
| `spr2DarkOf` | 1063 | 10 |
| `spr2Draw` | 1110 | 1 |
| `spr2Flash` | 1126 | 8 |
| `shipSprEntry` | 1135 | 5 |
| `legacySprEntry` | 1144 | 19 |
| `initSpritePipeline` | 1164 | 77 |
| `phantomBitPos` | 1289 | 7 |
| `nearestHostile` | 1300 | 15 |
| `currentShip` | 1316 | 3 |
| `drawRandom` | 1340 | 1 |
| `detectTouchDevice` | 1490 | 3 |
| `isMobileControl` | 1494 | 5 |
| `updateControlModeUI` | 1500 | 6 |
| `getAudioContext` | 1507 | 4 |
| `volumeFactor` | 1525 | 4 |
| `getSeGain` | 1530 | 9 |
| `applyVolumeSettings` | 1540 | 10 |
| `persistAudioSettings` | 1554 | 9 |
| `qualityLevel` | 1624 | 6 |
| `qualityPreset` | 1630 | 3 |
| `perfLight` | 1634 | 3 |
| `qualityDisplay` | 1637 | 5 |
| `qualityDebug` | 1642 | 9 |
| `setQualityMode` | 1651 | 23 |
| `qualityAutoSwitch` | 1674 | 10 |
| `qualityAutoTick` | 1689 | 73 |
| `bgmTargetVolume` | 1904 | 3 |
| `getBgmMasterGain` | 1912 | 9 |
| `routeBgmEntry` | 1931 | 19 |
| `getBgmTrack` | 1951 | 27 |
| `updateBgmVolumes` | 1979 | 12 |
| `desiredBgmKey` | 1992 | 8 |
| `playBgmEntry` | 2010 | 56 |
| `switchBgmTo` | 2067 | 27 |
| `tickBgmFade` | 2098 | 18 |
| `ensureAudio` | 2131 | 33 |
| `startSynthBgmFallback` | 2166 | 24 |
| `pauseBgmForBackground` | 2206 | 9 |
| `bgmResumeWanted` | 2226 | 11 |
| `resumeBgmAfterBackground` | 2259 | 23 |
| `stopBgm` | 2322 | 24 |
| `syncBgmPlayback` | 2347 | 22 |
| `startBgm` | 2370 | 3 |
| `playSfx` | 2374 | 63 |
| `defaultProfile` | 2456 | 18 |
| `loadProfile` | 2475 | 41 |
| `saveProfile` | 2519 | 12 |
| `checkAchievements` | 2567 | 23 |
| `unlockedAchievementCount` | 2598 | 3 |
| `phantomUnlocked` | 2602 | 3 |
| `enqueueRecordToast` | 2616 | 4 |
| `drainRecordToasts` | 2621 | 19 |
| `paintDefFor` | 2671 | 3 |
| `paintUnlocked` | 2675 | 4 |
| `playerPalette` | 2682 | 7 |
| `selectPaint` | 2690 | 10 |
| `renderPaintSelector` | 2701 | 24 |
| `localDateKey` | 2744 | 4 |
| `seedFromString` | 2749 | 8 |
| `mulberry32` | 2758 | 9 |
| `generateDailyMissions` | 2768 | 14 |
| `ensureDaily` | 2783 | 8 |
| `addMissionProgress` | 2792 | 12 |
| `completeMission` | 2805 | 16 |
| `noteRunScore` | 2824 | 7 |
| `noteMaxCombo` | 2832 | 3 |
| `noteKill` | 2837 | 10 |
| `renderRecordsPanel` | 2848 | 82 |
| `openRecordsPanel` | 2931 | 4 |
| `debugActive` | 2963 | 3 |
| `feedDebugCodeDigit` | 2969 | 5 |
| `tryCodeInput` | 2985 | 15 |
| `applyCodeFromField` | 3011 | 5 |
| `unlockDebug` | 3017 | 21 |
| `unlockAmethystPaint` | 3043 | 11 |
| `updateDebugUI` | 3055 | 20 |
| `openDebugMenu` | 3078 | 11 |
| `closeDebugMenu` | 3090 | 7 |
| `renderDebugMenu` | 3098 | 39 |
| `stepDebugUpgrade` | 3141 | 12 |
| `startDebugStage` | 3160 | 20 |
| `noteStageReached` | 3183 | 6 |
| `drawBossPartBars` | 3193 | 18 |
| `drawBossHealthBar` | 3218 | 46 |
| `drawDebugHpNumbers` | 3269 | 31 |
| `sanitizeUpgrades` | 3306 | 8 |
| `saveProgress` | 3315 | 33 |
| `loadProgress` | 3349 | 11 |
| `updateContinueButton` | 3361 | 26 |
| `drawSprite` | 3388 | 21 |
| `spriteCenterDraw` | 3410 | 6 |
| `currentTheme` | 3417 | 7 |
| `hudText` | 3433 | 3 |
| `updateHud` | 3438 | 77 |
| `bossSceneLines` | 3588 | 21 |
| `briefingLines` | 3691 | 11 |
| `stageTransitionLines` | 3703 | 9 |
| `portraitFor` | 3713 | 4 |
| `playScene` | 3722 | 11 |
| `startScene` | 3734 | 7 |
| `showSceneLine` | 3742 | 30 |
| `sceneTyping` | 3773 | 3 |
| `completeSceneLine` | 3777 | 7 |
| `advanceScene` | 3785 | 6 |
| `endScene` | 3792 | 14 |
| `cancelScene` | 3809 | 7 |
| `showCommsToast` | 3824 | 11 |
| `showRareToast` | 3836 | 5 |
| `hideRareToast` | 3842 | 4 |
| `resetPlayerLoadout` | 3847 | 5 |
| `resetGame` | 3853 | 93 |
| `spawnEnemy` | 3985 | 47 |
| `setBanner` | 4033 | 3 |
| `wavePool` | 4038 | 17 |
| `pickWaveType` | 4056 | 10 |
| `spawnWave` | 4067 | 170 |
| `tickSpawnQueue` | 4244 | 16 |
| `addEffect` | 4261 | 3 |
| `spawnParticles` | 4265 | 1 |
| `spawnExplosion` | 4290 | 6 |
| `addPopup` | 4296 | 4 |
| `firePlayerBullets` | 4301 | 71 |
| `queueSplitterMinis` | 4376 | 4 |
| `finalizeBombKill` | 4383 | 17 |
| `detonateBomb` | 4406 | 83 |
| `useBomb` | 4490 | 20 |
| `collide` | 4511 | 3 |
| `compactInPlace` | 4523 | 9 |
| `enemyDispW` | 4535 | 4 |
| `enemyDispH` | 4539 | 4 |
| `getEnemyBounds` | 4544 | 3 |
| `enemyDrawSprite` | 4549 | 4 |
| `getPlayerBounds` | 4554 | 7 |
| `getPlayerSpriteBounds` | 4564 | 3 |
| `dropPowerup` | 4568 | 6 |
| `purificationTier` | 4579 | 3 |
| `renderPurification` | 4587 | 3 |
| `addPurification` | 4591 | 27 |
| `celebratePurified` | 4621 | 14 |
| `completePurification` | 4637 | 4 |
| `resetPurificationForStage` | 4645 | 8 |
| `onGraze` | 4661 | 33 |
| `upgradeLv` | 4696 | 3 |
| `upgradeDefFor` | 4700 | 3 |
| `bombCap` | 4706 | 3 |
| `grazeRange` | 4711 | 3 |
| `buildUpgradeOffers` | 4715 | 31 |
| `drawUpgradeIcon` | 4747 | 18 |
| `openUpgradeChoice` | 4766 | 58 |
| `closeUpgradeChoice` | 4825 | 12 |
| `applyUpgrade` | 4838 | 17 |
| `chooseUpgrade` | 4856 | 20 |
| `tickUpgradePacing` | 4885 | 38 |
| `finishUpgradeChoice` | 4924 | 19 |
| `miraSupportToast` | 4949 | 6 |
| `tickBossDesperation` | 4974 | 45 |
| `fireClawFan` | 5021 | 7 |
| `fireMotherPulseRing` | 5030 | 8 |
| `fireDesperationSpiralStep` | 5042 | 8 |
| `fireDesperationFollowup` | 5051 | 20 |
| `spawnDesperationAttack` | 5072 | 88 |
| `drawDesperationTelegraph` | 5164 | 17 |
| `meteorosLensPos` | 5205 | 7 |
| `meteorPodsAlive` | 5213 | 3 |
| `meteorIntervalFor` | 5220 | 7 |
| `laserIntervalFor` | 5228 | 5 |
| `launchMeteorBarrage` | 5247 | 29 |
| `meteorWarnOrigin` | 5280 | 7 |
| `spawnMeteorFromWarn` | 5288 | 13 |
| `destroyMeteor` | 5302 | 10 |
| `updateMeteors` | 5316 | 19 |
| `laserImpactPoint` | 5336 | 10 |
| `pointSegmentDistance` | 5347 | 7 |
| `updateMeteorosLaser` | 5359 | 53 |
| `updateMeteorosBoss` | 5413 | 52 |
| `drawMeteorTelegraphs` | 5469 | 42 |
| `drawMeteors` | 5514 | 42 |
| `drawMeteorosLaser` | 5561 | 57 |
| `drawMeteorosBoss` | 5624 | 80 |
| `setupGimmicksForStage` | 5711 | 15 |
| `gimmickActive` | 5729 | 3 |
| `spawnDebrisBlock` | 5733 | 19 |
| `debrisBlockBox` | 5753 | 3 |
| `destroyDebrisBlock` | 5761 | 12 |
| `updateGimmicks` | 5776 | 61 |
| `darkLightRadius` | 5842 | 4 |
| `drawDarkSector` | 5854 | 52 |
| `drawGravityWell` | 5911 | 24 |
| `drawShieldPlate` | 5943 | 37 |
| `drawMines` | 5984 | 12 |
| `drawDebrisBlocks` | 5997 | 35 |
| `triggerHitStop` | 6039 | 3 |
| `triggerSlowMo` | 6043 | 6 |
| `onEnemyKilled` | 6050 | 25 |
| `playerHit` | 6076 | 63 |
| `applyPowerup` | 6140 | 20 |
| `handleInputMovement` | 6161 | 21 |
| `bossFormForStage` | 6215 | 12 |
| `bossBodyBox` | 6228 | 6 |
| `bossPatternInterval` | 6235 | 9 |
| `motherPartPos` | 6252 | 3 |
| `motherPartBox` | 6256 | 5 |
| `destroyMotherPart` | 6262 | 16 |
| `bossPartBulletBox` | 6299 | 7 |
| `motherCenterBulletBox` | 6307 | 6 |
| `bossShieldedHit` | 6324 | 12 |
| `hitMotherWithBullet` | 6337 | 37 |
| `bossPartsAlive` | 6384 | 3 |
| `bossTotalMaxHp` | 6388 | 3 |
| `bossTotalHp` | 6394 | 9 |
| `bossArmHandPos` | 6404 | 7 |
| `bossPartPos` | 6412 | 8 |
| `bossArmBox` | 6421 | 9 |
| `bossPartBox` | 6431 | 11 |
| `destroyBossPart` | 6443 | 15 |
| `hitPartBossWithBullet` | 6463 | 24 |
| `updateMotherBoss` | 6488 | 31 |
| `mgArmOrigin` | 6547 | 9 |
| `bossArmBob` | 6557 | 3 |
| `bossArmPose` | 6564 | 5 |
| `bossHandPositions` | 6570 | 5 |
| `drawBossArms` | 6576 | 27 |
| `spawnBossPattern` | 6604 | 48 |
| `bossPodPositions` | 6653 | 9 |
| `spawnCruiserPattern` | 6670 | 33 |
| `fireAvatarRadial` | 6704 | 8 |
| `spawnAvatarPattern` | 6716 | 15 |
| `noiseCorePhase` | 6743 | 6 |
| `fireNoiseRadial` | 6750 | 8 |
| `fireNoiseFan` | 6759 | 6 |
| `fireNoiseAimed` | 6766 | 7 |
| `spawnNoiseCorePattern` | 6774 | 19 |
| `onNoisePhaseChange` | 6794 | 12 |
| `updateNoiseCoreBoss` | 6807 | 49 |
| `spawnMotherPattern` | 6860 | 22 |
| `updateDiver` | 6887 | 39 |
| `enemyBulletKind` | 6953 | 3 |
| `enemyBulletHitSize` | 6957 | 3 |
| `enemyShot` | 6961 | 4 |
| `enemyFireDensityScale` | 6974 | 5 |
| `aimedAngle` | 6980 | 3 |
| `fireFan` | 6987 | 7 |
| `fireRing` | 6996 | 5 |
| `fireHomingOrb` | 7004 | 7 |
| `fireSpiralPair` | 7014 | 5 |
| `startBurst` | 7024 | 6 |
| `processBurst` | 7031 | 14 |
| `marginBounce` | 7046 | 6 |
| `updateKamikaze` | 7053 | 44 |
| `explodeKamikaze` | 7102 | 12 |
| `updateBat` | 7115 | 19 |
| `updateHopper` | 7135 | 20 |
| `updateOrbiter` | 7156 | 7 |
| `updateMineLayer` | 7164 | 13 |
| `updateTornado` | 7178 | 12 |
| `updateShieldMite` | 7191 | 5 |
| `updateJellyfish` | 7197 | 5 |
| `updateCrystalMoth` | 7203 | 5 |
| `updatePrismTurret` | 7209 | 24 |
| `updateCrabWalker` | 7234 | 17 |
| `updateCrystalSerpent` | 7252 | 17 |
| `updateMines` | 7280 | 7 |
| `destroyMine` | 7288 | 10 |
| `updateEntities` | 7299 | 371 |
| `advanceAfterWaveClear` | 7671 | 44 |
| `startCampaignEnding` | 7728 | 25 |
| `formatPlayTime` | 7754 | 6 |
| `showEndingResults` | 7761 | 15 |
| `rushIntroLines` | 7815 | 3 |
| `startBossRush` | 7819 | 19 |
| `rushSpawnBoss` | 7839 | 20 |
| `rushOnBossDefeated` | 7860 | 20 |
| `rushFinish` | 7881 | 21 |
| `showRushResults` | 7903 | 22 |
| `resolveCollisions` | 7926 | 294 |
| `drawStarLayers` | 8221 | 27 |
| `getNebulaLayer` | 8251 | 16 |
| `drawNebulaPlanet` | 8270 | 16 |
| `getNebulaLayerFar` | 8290 | 19 |
| `drawFarMoon` | 8312 | 12 |
| `aegisHueIndex` | 8344 | 9 |
| `getAegisLayer` | 8354 | 100 |
| `drawAegisLayer` | 8455 | 12 |
| `drawNebulaBackground` | 8468 | 18 |
| `drawGridMoon` | 8489 | 18 |
| `drawGridBackground` | 8508 | 26 |
| `drawSunsetBackground` | 8535 | 31 |
| `getCrystalLayer` | 8574 | 38 |
| `drawCrystalBackground` | 8613 | 12 |
| `getGalaxyLayer` | 8633 | 41 |
| `drawAbyssBackground` | 8675 | 16 |
| `drawBackground` | 8692 | 8 |
| `drawPurificationGlitch` | 8727 | 22 |
| `drawSceneLayers` | 8750 | 8 |
| `drawPurifiedBackground` | 8759 | 49 |
| `drawDebris` | 8811 | 26 |
| `getDriftClusterLayer` | 8842 | 36 |
| `drawDriftClusters` | 8879 | 13 |
| `drawNearDebris` | 8895 | 27 |
| `drawDust` | 8925 | 21 |
| `drawFlashSprite` | 8947 | 9 |
| `drawPowerup` | 8963 | 36 |
| `drawBossNameLabel` | 8999 | 9 |
| `drawCruiserBoss` | 9009 | 41 |
| `drawAvatarBoss` | 9051 | 17 |
| `drawNoiseCoreBoss` | 9073 | 36 |
| `drawMotherBoss` | 9110 | 40 |
| `drawPlayerBullets` | 9154 | 30 |
| `drawEnemyBullets` | 9185 | 61 |
| `drawPlayerCore` | 9252 | 17 |
| `drawEntities` | 9270 | 227 |
| `drawScreenTexts` | 9498 | 174 |
| `updateDebugPanel` | 9673 | 20 |
| `gameplayGateOpen` | 9721 | 3 |
| `frame` | 9725 | 173 |
| `applyShipStats` | 9899 | 17 |
| `updateShipCards` | 9917 | 6 |
| `refreshPhantomCard` | 9929 | 15 |
| `selectShip` | 9945 | 15 |
| `renderShipPreviews` | 9961 | 28 |
| `rotateTitleGreeting` | 9999 | 7 |
| `fillTitleCastPortraits` | 10007 | 10 |
| `initTitleCast` | 10018 | 8 |
| `renderShipBars` | 10030 | 22 |
| `hexToRgb` | 10080 | 3 |
| `logoGradientColor` | 10084 | 14 |
| `drawLogoFrame` | 10099 | 44 |
| `initLogo` | 10144 | 17 |
| `applySettingsFromUI` | 10162 | 25 |
| `bindVolumeSlider` | 10192 | 10 |
| `setInGame` | 10213 | 3 |
| `startFromNewGame` | 10217 | 17 |
| `startFromSave` | 10235 | 20 |
| `startFromEndless` | 10259 | 13 |
| `restartFromGameOver` | 10273 | 14 |
| `backToTitle` | 10288 | 64 |
| `openSettings` | 10359 | 3 |
| `closeSettings` | 10362 | 4 |
| `handleStickPointer` | 10516 | 15 |
| `resetStick` | 10532 | 6 |
| `loadPortraitsDeferred` | 10651 | 18 |
| `ensureDeveloperPortal` | 10672 | 13 |
| `setSaveDataFeedback` | 10728 | 3 |
| `pwaWritesFrozen` | 10740 | 3 |
| `pwaStartLocked` | 10757 | 3 |
| `setPwaStartButtonsDisabled` | 10771 | 5 |
| `releasePwaApplyLock` | 10777 | 8 |
| `pwaRunInProgress` | 10792 | 12 |
| `refreshPwaUpdateNotice` | 10805 | 10 |
| `pwaIsStandalone` | 10944 | 3 |
| `pwaIsIos` | 10948 | 4 |
| `refreshInstallButton` | 10953 | 7 |
| `pwaHeartbeatKey` | 11042 | 3 |
| `pwaWriteHeartbeat` | 11045 | 3 |
| `pwaClearHeartbeat` | 11048 | 3 |
| `pwaCountOtherLiveTabs` | 11054 | 20 |
| `pwaRollCall` | 11078 | 19 |
| `pwaOtherTabsPresent` | 11099 | 7 |
| `exportSaveData` | 11131 | 23 |
| `pwaIsPlainObject` | 11176 | 3 |
| `pwaIsIntInRange` | 11179 | 3 |
| `pwaIsNumberInRange` | 11182 | 3 |
| `validateImportedRunSave` | 11186 | 19 |
| `validateImportedProfile` | 11206 | 63 |
| `validateSaveImport` | 11274 | 31 |
| `performSaveImport` | 11317 | 80 |
| `importSaveData` | 11398 | 28 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `canvas` | 1 | const |
| `ctx` | 5 | let |
| `scoreEl` | 7 | const |
| `livesEl` | 8 | const |
| `hitsEl` | 9 | const |
| `stageEl` | 10 | const |
| `waveEl` | 11 | const |
| `weaponEl` | 12 | const |
| `comboEl` | 13 | const |
| `bossBar` | 14 | const |
| `bossLabel` | 15 | const |
| `grazeEl` | 16 | const |
| `purifyBar` | 17 | const |
| `purifyPct` | 18 | const |
| `bombMeter` | 19 | const |
| `lifeMeter` | 20 | const |
| `menuPanel` | 22 | const |
| `startButton` | 23 | const |
| `continueButton` | 24 | const |
| `difficultySelect` | 26 | const |
| `controlModeSelect` | 27 | const |
| `autoFireInput` | 28 | const |
| `screenShakeInput` | 29 | const |
| `soundEnabledInput` | 30 | const |
| `bgmVolumeInput` | 32 | const |
| `seVolumeInput` | 33 | const |
| `bgmVolumeVal` | 34 | const |
| `seVolumeVal` | 35 | const |
| `qualityInput` | 36 | const |
| `debugCodeApply` | 37 | const |
| `debugCodeFeedback` | 38 | const |
| `playerSkinSelect` | 39 | const |
| `debugModeInput` | 40 | const |
| `invincibleModeInput` | 41 | const |
| `touchHud` | 43 | const |
| `stickBase` | 44 | const |
| `stickKnob` | 45 | const |
| `touchShoot` | 46 | const |
| `touchBomb` | 47 | const |
| `touchPause` | 48 | const |
| `touchRestart` | 49 | const |
| `touchTitle` | 50 | const |
| `debugPanel` | 51 | const |
| `backToTitleButton` | 52 | const |
| `shipCards` | 53 | const |
| `cutsceneEl` | 54 | const |
| `csPortrait` | 55 | const |
| `csName` | 56 | const |
| `csText` | 57 | const |
| `csSkip` | 58 | const |
| `commsToast` | 59 | const |
| `commsToastPortrait` | 60 | const |
| `commsToastText` | 61 | const |
| `miraSupportEl` | 62 | const |
| `upgradePanel` | 63 | const |
| `upgradeMiraEl` | 64 | const |
| `upgradeCardsEl` | 65 | const |
| `endingPanel` | 66 | const |
| `endingStatsEl` | 67 | const |
| `endingTitleButton` | 68 | const |
| `endlessButton` | 69 | const |
| `bossRushButton` | 71 | const |
| `rushPanel` | 72 | const |
| `rushTitleEl` | 73 | const |
| `rushSubEl` | 74 | const |
| `rushStatsEl` | 75 | const |
| `rushTitleButton` | 76 | const |
| `bossRushRewardEl` | 77 | const |
| `settingsButton` | 78 | const |
| `settingsPanel` | 79 | const |
| `settingsClose` | 80 | const |
| `helpButton` | 81 | const |
| `helpPanel` | 82 | const |
| `helpClose` | 83 | const |
| `recordsButton` | 84 | const |
| `recordsPanel` | 85 | const |
| `recordsClose` | 86 | const |
| `missionDateEl` | 87 | const |
| `missionListEl` | 88 | const |
| `achievementGridEl` | 89 | const |
| `achievementCountEl` | 90 | const |
| `paintRowEl` | 91 | const |
| `phantomRewardEl` | 92 | const |
| `achievementToastEl` | 93 | const |
| `achievementToastTitleEl` | 94 | const |
| `achievementToastTextEl` | 95 | const |
| `bossHpText` | 97 | const |
| `debugOpenButton` | 98 | const |
| `debugOpenButtonHud` | 99 | const |
| `debugCodeInput` | 100 | const |
| `debugCodeState` | 101 | const |
| `debugMenuPanel` | 102 | const |
| `debugMenuClose` | 103 | const |
| `dbgShowHpInput` | 104 | const |
| `dbgInvincibleInput` | 105 | const |
| `dbgInfBombsInput` | 106 | const |
| `dbgStageInput` | 107 | const |
| `dbgStageStart` | 108 | const |
| `dbgUpgradeList` | 109 | const |
| `castAoi` | 110 | const |
| `castMira` | 111 | const |
| `castGreeting` | 112 | const |
| `SAVE_KEY` | 114 | const |
| `BUILD_VERSION` | 119 | const |
| `pwaImportFrozen` | 126 | var |
| `WAVES_PER_STAGE` | 127 | const |
| `WAVE_COUNT_MUL` | 137 | const |
| `SPAWN_CHUNK` | 138 | const |
| `SPAWN_INTERVAL_MIN` | 139 | const |
| `SPAWN_INTERVAL_MAX` | 140 | const |
| `SPAWN_CONCURRENT_CAP` | 141 | const |
| `ENEMY_FIRE_CROWD_START` | 142 | const |
| `ENEMY_FIRE_CROWD_MAX` | 143 | const |
| `BOSS_HP_MUL` | 158 | const |
| `STAGE_THEMES` | 162 | const |
| `CAMPAIGN_FINAL_STAGE` | 166 | const |
| `PLAYER_SCALE` | 167 | const |
| `ENEMY_SCALE` | 168 | const |
| `BOSS_SCALE` | 169 | const |
| `BGM_FILE` | 170 | const |
| `OVERDRIVE_FRAMES` | 172 | const |
| `BOMB_ENEMY_DAMAGE` | 176 | const |
| `BOMB_TANK_DAMAGE` | 177 | const |
| `PURIFY_BY_TYPE` | 184 | const |
| `PURIFY_DEFAULT` | 185 | const |
| `PURIFY_GRAZE` | 186 | const |
| `PURIFY_BONUS_SCORE` | 187 | const |
| `PURIFY_TOASTS` | 190 | const |
| `PURIFY_TOAST_BITS` | 195 | const |
| `AOI_PURIFIED_LINE` | 196 | const |
| `PURIFY_BG_SCALES` | 199 | const |
| `PURIFY_STAR_FRAC` | 201 | const |
| `PURIFY_STAR_ALPHA` | 202 | const |
| `PURIFY_SWEEP_FRAMES` | 203 | const |
| `PURIFIED_BANNER_FRAMES` | 204 | const |
| `GRAZE_RANGE` | 207 | const |
| `GRAZE_CHAIN_CAP` | 208 | const |
| `PLAYER_HITBOX_W` | 216 | const |
| `PLAYER_HITBOX_H` | 217 | const |
| `PLAYER_CORE_RING_R` | 218 | const |
| `PLAYER_CORE_DOT_R` | 219 | const |
| `UPGRADE_BANNER_FRAMES` | 225 | const |
| `UPGRADE_INPUT_LOCK_FRAMES` | 226 | const |
| `UPGRADE_PICK_FRAMES` | 227 | const |
| `UPGRADE_READY_FRAMES` | 228 | const |
| `BOMB_METER_SLOTS` | 232 | const |
| `LIFE_METER_SLOTS` | 233 | const |
| `UPGRADE_DEFS` | 250 | const |
| `UPGRADE_FALLBACKS` | 342 | const |
| `UPGRADE_FALLBACK_SCORE` | 366 | const |
| `UPGRADE_MIRA_LINES` | 367 | const |
| `MIRA_CHARGE_MAX` | 377 | const |
| `MIRA_SAVE_INVINCIBLE` | 378 | const |
| `MIRA_SAVE_LINE` | 379 | const |
| `MIRA_WARN_DESPERATION` | 386 | const |
| `MIRA_CHEERS` | 387 | const |
| `MIRA_TOAST_GAP_MS` | 395 | const |
| `GIMMICK_DEFS` | 407 | const |
| `GIMMICK_TABLE` | 412 | const |
| `GIMMICK_ROTATION_DEEP` | 426 | const |
| `DEBRIS_HP_BASE` | 443 | const |
| `DEBRIS_SCORE` | 444 | const |
| `DEBRIS_PURIFY` | 445 | const |
| `DEBRIS_INTERVALS` | 446 | const |
| `DEBRIS_CAP_BASE` | 447 | const |
| `GRAVITY_RADIUS_BASE` | 456 | const |
| `GRAVITY_BULLET_ACCEL` | 457 | const |
| `GRAVITY_BULLET_SPEED_CAP` | 458 | const |
| `GRAVITY_PLAYER_PULL` | 459 | const |
| `DARK_ALPHAS` | 467 | const |
| `DARK_LIGHT_BASE` | 468 | const |
| `DARK_LIGHT_PER_PURIFY` | 469 | const |
| `GIMMICK_BRIEFING_LINES` | 471 | const |
| `GIMMICK_TOASTS` | 476 | const |
| `sprites` | 482 | const |
| `palette` | 918 | const |
| `playerSpriteMap` | 941 | const |
| `SPR2_SCALE` | 958 | const |
| `SPR2` | 1074 | const |
| `SHIP_SPR2_KEYS` | 1081 | const |
| `SHIP_PAINT_REMAPS` | 1082 | const |
| `SHIP_SPR2` | 1108 | const |
| `legacySprCache` | 1143 | const |
| `difficultyTable` | 1241 | const |
| `SHIPS` | 1248 | const |
| `PHANTOM_ORB_POWER_MUL` | 1275 | const |
| `PHANTOM_BOLT_POWER_MUL` | 1276 | const |
| `PHANTOM_ORB_TURN` | 1277 | const |
| `PHANTOM_ORB_SPEED` | 1278 | const |
| `PHANTOM_ORB_LIFE` | 1279 | const |
| `PHANTOM_BOMB_ENEMY_DAMAGE` | 1283 | const |
| `PHANTOM_BOMB_TANK_DAMAGE` | 1284 | const |
| `drawRng` | 1339 | const |
| `state` | 1342 | const |
| `audioState` | 1487 | const |
| `clamp` | 1488 | const |
| `BGM_BASE_VOLUME` | 1523 | const |
| `QUALITY_LEVELS` | 1593 | const |
| `QUALITY_MODES` | 1594 | const |
| `QUALITY_PRESETS` | 1595 | const |
| `qualityEngine` | 1601 | const |
| `QUALITY_AUTO` | 1622 | const |
| `perfProbe` | 1778 | const |
| `BGM_TRACK_FILES` | 1894 | const |
| `BGM_FADE_FRAMES` | 1902 | const |
| `PROFILE_KEY` | 2445 | const |
| `STAT_DEFAULTS` | 2446 | const |
| `profile` | 2517 | const |
| `ACHIEVEMENTS` | 2537 | const |
| `PHANTOM_ACHIEVEMENTS_REQUIRED` | 2596 | const |
| `phantomWasUnlocked` | 2606 | let |
| `recordToastQueue` | 2613 | const |
| `recordToastBusy` | 2614 | let |
| `PAINTS` | 2647 | const |
| `playerPaletteCache` | 2680 | let |
| `MISSION_REWARD_SCORE` | 2733 | const |
| `MISSION_POOL` | 2734 | const |
| `DEBUG_UNLOCK_KEY` | 2947 | const |
| `DEBUG_CODE` | 2948 | const |
| `debugTools` | 2949 | const |
| `debugCodeBuffer` | 2967 | let |
| `SKIN_CODE` | 2978 | const |
| `CODE_FEEDBACK` | 3001 | const |
| `debugMenuResume` | 3076 | let |
| `hudMeterKeys` | 3436 | const |
| `SCENE_SPEAKERS` | 3519 | const |
| `SCENES` | 3524 | const |
| `MOTHER_FORESHADOW_LINES` | 3584 | const |
| `STAGE_BRIEFINGS` | 3609 | const |
| `STAGE_CLEAR_LINES` | 3667 | const |
| `STAGE_CLEAR_LINES_LATE` | 3675 | const |
| `RARE_TOAST_TEXT` | 3689 | const |
| `sceneState` | 3718 | let |
| `sceneQueue` | 3719 | const |
| `rareToastTimer` | 3720 | let |
| `lastCommsToastAt` | 3822 | let |
| `ENEMY_DEFS` | 3950 | const |
| `pendingEnemySpawns` | 3983 | const |
| `MAX_PARTICLES` | 4264 | const |
| `DESPERATION_HP_FRAC` | 4966 | const |
| `DESPERATION_FIRST_DELAY` | 4967 | const |
| `DESPERATION_CHARGE_FRAMES` | 4968 | const |
| `DESPERATION_INTERVAL` | 4969 | const |
| `METEOR_TELEGRAPH_FRAMES` | 5190 | const |
| `METEOR_BARRAGE_INTERVAL` | 5191 | const |
| `METEOR_SPEED` | 5192 | const |
| `METEOR_HP` | 5193 | const |
| `METEOR_SCORE` | 5194 | const |
| `LASER_CHARGE_FRAMES` | 5195 | const |
| `LASER_LOCK_FRAMES` | 5196 | const |
| `LASER_FIRE_FRAMES` | 5197 | const |
| `LASER_INTERVAL` | 5198 | const |
| `LASER_HALF_WIDTH` | 5199 | const |
| `LASER_TURN_CHARGE` | 5200 | const |
| `LASER_TURN_FIRE` | 5201 | const |
| `LASER_CONE` | 5203 | const |
| `METEOROS_POD_CROP` | 5622 | const |
| `darkCanvas` | 5847 | let |
| `lastDarkRender` | 5848 | let |
| `BOSS_FORMS` | 6188 | const |
| `MG_ARM` | 6531 | const |
| `NOISE_COMPRESSION_MAX` | 6740 | const |
| `NOISE_COMPRESSION_RATE` | 6741 | const |
| `EB_KINDS` | 6946 | const |
| `CUSTOM_UPDATERS` | 7270 | const |
| `BOSS_RUSH_ORDER` | 7795 | const |
| `BOSS_RUSH_INTROS` | 7806 | const |
| `AEGIS_HUES` | 8334 | const |
| `aegisCache` | 8353 | let |
| `crystalCache` | 8573 | let |
| `galaxyCache` | 8632 | let |
| `bgPixCanvas` | 8724 | let |
| `bgPixCtx` | 8725 | let |
| `POWER_STYLE` | 8956 | const |
| `STEP_MS` | 9700 | const |
| `MAX_FRAME_MS` | 9701 | const |
| `MAX_STEPS_PER_FRAME` | 9702 | const |
| `frameLastTs` | 9703 | let |
| `frameGf` | 9712 | let |
| `TITLE_GREETINGS` | 9991 | const |
| `titleGreetingIdx` | 9997 | let |
| `LOGO_FONT` | 10058 | const |
| `LOGO_LINES` | 10072 | const |
| `LOGO_CELL` | 10076 | const |
| `LOGO_W_CELLS` | 10077 | const |
| `LOGO_H_CELLS` | 10078 | const |
| `setTouchShoot` | 10554 | const |
| `save` | 10563 | const |
| `deferredPortraitsStarted` | 10649 | let |
| `deferredPortraitsLoaded` | 10650 | let |
| `deferredPortalStarted` | 10670 | let |
| `deferredPortalLoaded` | 10671 | let |
| `PWA_SAVE_FORMAT` | 10708 | const |
| `PWA_SAVE_FORMAT_VERSION` | 10709 | const |
| `PWA_KNOWN_KEYS` | 10713 | const |
| `appVersionEl` | 10715 | const |
| `installAppButton` | 10716 | const |
| `exportSaveButton` | 10717 | const |
| `importSaveButton` | 10718 | const |
| `importSaveFile` | 10719 | const |
| `saveDataFeedback` | 10720 | const |
| `pwaUpdateNotice` | 10721 | const |
| `pwaUpdateButton` | 10722 | const |
| `pwaUpdateDismiss` | 10723 | const |
| `iosInstallGuide` | 10724 | const |
| `pwaWaitingWorker` | 10749 | let |
| `pwaUpdateDismissed` | 10750 | let |
| `pwaReloadArmed` | 10751 | let |
| `pwaUpdateApplying` | 10756 | let |
| `PWA_APPLY_TIMEOUT_MS` | 10765 | const |
| `pwaApplyTimer` | 10766 | let |
| `pwaUpdateTextEl` | 10767 | const |
| `PWA_UPDATE_DEFAULT_TEXT` | 10768 | const |
| `pwaUpdateNoticeTextOverride` | 10769 | let |
| `pwaVersionWarningEl` | 10914 | const |
| `deferredInstallPrompt` | 10942 | let |
| `PWA_TAB_HEARTBEAT_PREFIX` | 11027 | const |
| `PWA_TAB_HEARTBEAT_MS` | 11028 | const |
| `PWA_TAB_STALE_MS` | 11029 | const |
| `PWA_TAB_PRUNE_MS` | 11030 | const |
| `PWA_ROLL_CALL_TIMEOUT_MS` | 11031 | const |
| `pwaTabId` | 11032 | const |
| `pwaChannel` | 11033 | let |
| `PWA_IMPORT_MAX_BYTES` | 11173 | const |
| `PWA_IMPORT_NUMBER_CAP` | 11174 | const |

## opening.js

トップレベル関数 26 件 / トップレベル変数 15 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `clamp01` | 54 | 1 |
| `lerp` | 55 | 1 |
| `cubicBezier` | 57 | 23 |
| `makeTrack` | 93 | 16 |
| `phaseAt` | 121 | 10 |
| `bump` | 132 | 1 |
| `glitchAt` | 138 | 20 |
| `flashAt` | 169 | 5 |
| `bloomScaleAt` | 180 | 6 |
| `glowCapAt` | 196 | 5 |
| `titleStateAt` | 212 | 26 |
| `applyTitleState` | 249 | 22 |
| `mulberry32` | 275 | 9 |
| `removeEl` | 285 | 3 |
| `prefersReducedMotion` | 289 | 7 |
| `createAudio` | 304 | 116 |
| `makeRadialTexture` | 424 | 13 |
| `makePlanetTexture` | 438 | 29 |
| `buildShip` | 474 | 78 |
| `makePointsMaterial` | 734 | 11 |
| `makePointsGeometry` | 746 | 9 |
| `makeParametricPoints` | 826 | 32 |
| `ensureOverlay` | 863 | 16 |
| `fitBuffer` | 882 | 9 |
| `playOpening` | 895 | 675 |
| `armReplayButton` | 1571 | 7 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `EASE` | 81 | const |
| `TL` | 110 | const |
| `GLOW_HOVER_SCALE` | 194 | const |
| `GLOW_CAP` | 195 | const |
| `TITLE_SLAM_AT` | 211 | const |
| `TITLE_CLIPS` | 239 | const |
| `PLANET_VERT` | 560 | const |
| `PLANET_FRAG` | 592 | const |
| `GRADE_SHADER` | 645 | const |
| `POINTS_VERT` | 710 | const |
| `POINTS_FRAG` | 724 | const |
| `BITS_VERT` | 762 | const |
| `BURST_VERT` | 804 | const |
| `playing` | 892 | let |
| `everSucceeded` | 893 | let |

## developer-portal.js

トップレベル関数 0 件 / トップレベル変数 0 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|

### 変数

| 変数 | 行 | 種別 |
|---|---|---|

## sw.js

トップレベル関数 15 件 / トップレベル変数 16 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `safePut` | 187 | 7 |
| `fetchWithTimeout` | 195 | 9 |
| `trimRuntimeCache` | 205 | 11 |
| `scheduleRuntimeTrim` | 223 | 7 |
| `staticSnapshotOk` | 237 | 9 |
| `findRetainedStaticCache` | 260 | 14 |
| `pinShellClient` | 285 | 5 |
| `matchShell` | 301 | 14 |
| `isMainPage` | 524 | 4 |
| `serveMainNavigation` | 529 | 48 |
| `serveOtherNavigation` | 578 | 18 |
| `cdnCacheFirst` | 599 | 11 |
| `sameOriginCacheFirst` | 611 | 20 |
| `parseByteRange` | 645 | 18 |
| `serveMediaRange` | 664 | 39 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `CACHE_VERSION` | 69 | const |
| `STATIC_CACHE` | 70 | const |
| `RUNTIME_CACHE` | 71 | const |
| `KNOWN_CACHES` | 72 | const |
| `CACHE_PREFIX` | 73 | const |
| `ACTIVATED_MARKER_URL` | 81 | const |
| `INSTALL_STAGING_CACHE` | 88 | const |
| `INSTALL_SNAPSHOT_CACHE` | 99 | const |
| `CDN_FETCH_TIMEOUT_MS` | 115 | const |
| `RUNTIME_MAX_ENTRIES` | 122 | const |
| `REQUIRED_PRECACHE_URLS` | 133 | const |
| `MEDIA_WARMUP_URLS` | 165 | const |
| `CDN_WARMUP_URLS` | 167 | const |
| `CDN_ORIGIN` | 181 | const |
| `runtimeTrimScheduled` | 222 | let |
| `shellPins` | 284 | const |
