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
| noise-v4.js | `CUSTOM_UPDATERS` | enemy-patterns.js |
| noise-v4.js | `ENEMY_DEFS` | enemy-defs.js |
| noise-v4.js | `PURIFY_BY_TYPE` | game-defs.js |
| noise-v4.js | `SPR2` | sprite-pipeline.js |
| noise-v4.js | `SPR2_SCALE` | sprite-pipeline.js |
| noise-v4.js | `aimedAngle` | enemy-patterns.js |
| noise-v4.js | `bossBodyBox` | game.js |
| noise-v4.js | `bossPartPos` | game.js |
| noise-v4.js | `bossPodPositions` | game.js |
| noise-v4.js | `canvas` | game-defs.js |
| noise-v4.js | `clamp` | game.js |
| noise-v4.js | `collide` | game.js |
| noise-v4.js | `ctx` | game-defs.js |
| noise-v4.js | `difficultyTable` | game.js |
| noise-v4.js | `drawAvatarBoss` | game.js |
| noise-v4.js | `drawBossNameLabel` | game.js |
| noise-v4.js | `drawCruiserBoss` | game.js |
| noise-v4.js | `drawMotherBoss` | game.js |
| noise-v4.js | `drawNoiseCoreBoss` | game.js |
| noise-v4.js | `enemyDispW` | enemy-defs.js |
| noise-v4.js | `enemyFireDensityScale` | enemy-patterns.js |
| noise-v4.js | `fireFan` | enemy-patterns.js |
| noise-v4.js | `fireHomingOrb` | enemy-patterns.js |
| noise-v4.js | `fireRing` | enemy-patterns.js |
| noise-v4.js | `motherPartBox` | game.js |
| noise-v4.js | `motherPartPos` | game.js |
| noise-v4.js | `palette` | game.js |
| noise-v4.js | `playSfx` | game.js |
| noise-v4.js | `save` | game.js |
| noise-v4.js | `spr2FlashOf` | sprite-pipeline.js |
| noise-v4.js | `state` | game.js |
| noise-v4.js | `wavePool` | enemy-defs.js |
| sprite-pipeline.js | `PAINTS` | game.js |
| sprite-pipeline.js | `SPRITES2_SRC` | sprites2.js |
| sprite-pipeline.js | `ctx` | game-defs.js |
| sprite-pipeline.js | `palette` | game.js |
| sprite-pipeline.js | `save` | game.js |
| sprite-pipeline.js | `sprites` | game.js |
| sprite-pipeline.js | `state` | game.js |
| enemy-defs.js | `BOSS_FORMS` | game.js |
| enemy-defs.js | `BOSS_HP_MUL` | game-defs.js |
| enemy-defs.js | `ENEMY_SCALE` | game-defs.js |
| enemy-defs.js | `GIMMICK_DEFS` | game-defs.js |
| enemy-defs.js | `SCENES` | game.js |
| enemy-defs.js | `SPAWN_CHUNK` | game-defs.js |
| enemy-defs.js | `SPAWN_CONCURRENT_CAP` | game-defs.js |
| enemy-defs.js | `SPAWN_INTERVAL_MAX` | game-defs.js |
| enemy-defs.js | `SPAWN_INTERVAL_MIN` | game-defs.js |
| enemy-defs.js | `SPR2` | sprite-pipeline.js |
| enemy-defs.js | `SPR2_SCALE` | sprite-pipeline.js |
| enemy-defs.js | `WAVES_PER_STAGE` | game-defs.js |
| enemy-defs.js | `WAVE_COUNT_MUL` | game-defs.js |
| enemy-defs.js | `bossFormForStage` | game.js |
| enemy-defs.js | `bossSceneLines` | game.js |
| enemy-defs.js | `canvas` | game-defs.js |
| enemy-defs.js | `difficultyTable` | game.js |
| enemy-defs.js | `playScene` | game.js |
| enemy-defs.js | `rushIntroLines` | game.js |
| enemy-defs.js | `setBanner` | game.js |
| enemy-defs.js | `showRareToast` | game.js |
| enemy-defs.js | `sprites` | game.js |
| enemy-defs.js | `state` | game.js |
| enemy-defs.js | `syncBgmPlayback` | game.js |
| enemy-patterns.js | `ENEMY_FIRE_CROWD_MAX` | game-defs.js |
| enemy-patterns.js | `ENEMY_FIRE_CROWD_START` | game-defs.js |
| enemy-patterns.js | `PURIFY_DEFAULT` | game-defs.js |
| enemy-patterns.js | `addPopup` | game.js |
| enemy-patterns.js | `addPurification` | game.js |
| enemy-patterns.js | `canvas` | game-defs.js |
| enemy-patterns.js | `clamp` | game.js |
| enemy-patterns.js | `compactInPlace` | game.js |
| enemy-patterns.js | `difficultyTable` | game.js |
| enemy-patterns.js | `playSfx` | game.js |
| enemy-patterns.js | `playerHit` | game.js |
| enemy-patterns.js | `spawnExplosion` | game.js |
| enemy-patterns.js | `state` | game.js |
| game-pwa.js | `DEBUG_UNLOCK_KEY` | game.js |
| game-pwa.js | `MISSION_POOL` | game.js |
| game-pwa.js | `PAINTS` | game.js |
| game-pwa.js | `PROFILE_KEY` | game.js |
| game-pwa.js | `QUALITY_MODES` | game.js |
| game-pwa.js | `SAVE_KEY` | game-defs.js |
| game-pwa.js | `SHIPS` | game.js |
| game-pwa.js | `UPGRADE_DEFS` | game-defs.js |
| game-pwa.js | `bossRushButton` | game-defs.js |
| game-pwa.js | `continueButton` | game-defs.js |
| game-pwa.js | `debugTools` | game.js |
| game-pwa.js | `endlessButton` | game-defs.js |
| game-pwa.js | `fillTitleCastPortraits` | game.js |
| game-pwa.js | `pwaImportFrozen` | game.js |
| game-pwa.js | `save` | game.js |
| game-pwa.js | `startButton` | game-defs.js |
| game-pwa.js | `state` | game.js |
| game.js | `AOI_PURIFIED_LINE` | game-defs.js |
| game.js | `BGM_FILE` | game-defs.js |
| game.js | `BOMB_ENEMY_DAMAGE` | game-defs.js |
| game.js | `BOMB_METER_SLOTS` | game-defs.js |
| game.js | `BOMB_TANK_DAMAGE` | game-defs.js |
| game.js | `BOSS_SCALE` | game-defs.js |
| game.js | `CACHE_VERSION` | sw.js |
| game.js | `CAMPAIGN_FINAL_STAGE` | game-defs.js |
| game.js | `CUSTOM_UPDATERS` | enemy-patterns.js |
| game.js | `DARK_LIGHT_BASE` | game-defs.js |
| game.js | `DARK_LIGHT_PER_PURIFY` | game-defs.js |
| game.js | `DEBRIS_CAP_BASE` | game-defs.js |
| game.js | `DEBRIS_HP_BASE` | game-defs.js |
| game.js | `DEBRIS_INTERVALS` | game-defs.js |
| game.js | `DEBRIS_PURIFY` | game-defs.js |
| game.js | `DEBRIS_SCORE` | game-defs.js |
| game.js | `ENEMY_SCALE` | game-defs.js |
| game.js | `GIMMICK_BRIEFING_LINES` | game-defs.js |
| game.js | `GIMMICK_TOASTS` | game-defs.js |
| game.js | `GRAVITY_BULLET_ACCEL` | game-defs.js |
| game.js | `GRAVITY_BULLET_SPEED_CAP` | game-defs.js |
| game.js | `GRAVITY_PLAYER_PULL` | game-defs.js |
| game.js | `GRAVITY_RADIUS_BASE` | game-defs.js |
| game.js | `GRAZE_CHAIN_CAP` | game-defs.js |
| game.js | `GRAZE_RANGE` | game-defs.js |
| game.js | `LIFE_METER_SLOTS` | game-defs.js |
| game.js | `MIRA_CHARGE_MAX` | game-defs.js |
| game.js | `MIRA_CHEERS` | game-defs.js |
| game.js | `MIRA_SAVE_INVINCIBLE` | game-defs.js |
| game.js | `MIRA_SAVE_LINE` | game-defs.js |
| game.js | `MIRA_TOAST_GAP_MS` | game-defs.js |
| game.js | `MIRA_WARN_DESPERATION` | game-defs.js |
| game.js | `OVERDRIVE_FRAMES` | game-defs.js |
| game.js | `PLAYER_CORE_DOT_R` | game-defs.js |
| game.js | `PLAYER_CORE_RING_R` | game-defs.js |
| game.js | `PLAYER_HITBOX_H` | game-defs.js |
| game.js | `PLAYER_HITBOX_W` | game-defs.js |
| game.js | `PLAYER_SCALE` | game-defs.js |
| game.js | `PORTRAITS` | portraits.js |
| game.js | `PURIFIED_BANNER_FRAMES` | game-defs.js |
| game.js | `PURIFY_BG_SCALES` | game-defs.js |
| game.js | `PURIFY_BONUS_SCORE` | game-defs.js |
| game.js | `PURIFY_BY_TYPE` | game-defs.js |
| game.js | `PURIFY_DEFAULT` | game-defs.js |
| game.js | `PURIFY_GRAZE` | game-defs.js |
| game.js | `PURIFY_STAR_ALPHA` | game-defs.js |
| game.js | `PURIFY_STAR_FRAC` | game-defs.js |
| game.js | `PURIFY_SWEEP_FRAMES` | game-defs.js |
| game.js | `PURIFY_TOASTS` | game-defs.js |
| game.js | `PURIFY_TOAST_BITS` | game-defs.js |
| game.js | `PWA_APPLY_TIMEOUT_MS` | game-pwa.js |
| game.js | `PWA_KNOWN_KEYS` | game-pwa.js |
| game.js | `PWA_TAB_HEARTBEAT_MS` | game-pwa.js |
| game.js | `SAVE_KEY` | game-defs.js |
| game.js | `SHIP_SPR2` | sprite-pipeline.js |
| game.js | `SPR2` | sprite-pipeline.js |
| game.js | `SPR2_SCALE` | sprite-pipeline.js |
| game.js | `STAGE_THEMES` | game-defs.js |
| game.js | `UPGRADE_BANNER_FRAMES` | game-defs.js |
| game.js | `UPGRADE_DEFS` | game-defs.js |
| game.js | `UPGRADE_FALLBACKS` | game-defs.js |
| game.js | `UPGRADE_FALLBACK_SCORE` | game-defs.js |
| game.js | `UPGRADE_INPUT_LOCK_FRAMES` | game-defs.js |
| game.js | `UPGRADE_MIRA_LINES` | game-defs.js |
| game.js | `UPGRADE_PICK_FRAMES` | game-defs.js |
| game.js | `UPGRADE_READY_FRAMES` | game-defs.js |
| game.js | `WAVES_PER_STAGE` | game-defs.js |
| game.js | `achievementCountEl` | game-defs.js |
| game.js | `achievementGridEl` | game-defs.js |
| game.js | `achievementToastEl` | game-defs.js |
| game.js | `achievementToastTextEl` | game-defs.js |
| game.js | `achievementToastTitleEl` | game-defs.js |
| game.js | `aimedAngle` | enemy-patterns.js |
| game.js | `appVersionEl` | game-pwa.js |
| game.js | `autoFireInput` | game-defs.js |
| game.js | `backToTitleButton` | game-defs.js |
| game.js | `bgmVolumeInput` | game-defs.js |
| game.js | `bgmVolumeVal` | game-defs.js |
| game.js | `bombMeter` | game-defs.js |
| game.js | `bossBar` | game-defs.js |
| game.js | `bossHpText` | game-defs.js |
| game.js | `bossLabel` | game-defs.js |
| game.js | `bossRushButton` | game-defs.js |
| game.js | `bossRushRewardEl` | game-defs.js |
| game.js | `canvas` | game-defs.js |
| game.js | `castAoi` | game-defs.js |
| game.js | `castGreeting` | game-defs.js |
| game.js | `castMira` | game-defs.js |
| game.js | `comboEl` | game-defs.js |
| game.js | `commsToast` | game-defs.js |
| game.js | `commsToastPortrait` | game-defs.js |
| game.js | `commsToastText` | game-defs.js |
| game.js | `continueButton` | game-defs.js |
| game.js | `controlModeSelect` | game-defs.js |
| game.js | `csName` | game-defs.js |
| game.js | `csPortrait` | game-defs.js |
| game.js | `csSkip` | game-defs.js |
| game.js | `csText` | game-defs.js |
| game.js | `ctx` | game-defs.js |
| game.js | `cutsceneEl` | game-defs.js |
| game.js | `dbgInfBombsInput` | game-defs.js |
| game.js | `dbgInvincibleInput` | game-defs.js |
| game.js | `dbgShowHpInput` | game-defs.js |
| game.js | `dbgStageInput` | game-defs.js |
| game.js | `dbgStageStart` | game-defs.js |
| game.js | `dbgUpgradeList` | game-defs.js |
| game.js | `debugCodeApply` | game-defs.js |
| game.js | `debugCodeFeedback` | game-defs.js |
| game.js | `debugCodeInput` | game-defs.js |
| game.js | `debugCodeState` | game-defs.js |
| game.js | `debugMenuClose` | game-defs.js |
| game.js | `debugMenuPanel` | game-defs.js |
| game.js | `debugModeInput` | game-defs.js |
| game.js | `debugOpenButton` | game-defs.js |
| game.js | `debugOpenButtonHud` | game-defs.js |
| game.js | `debugPanel` | game-defs.js |
| game.js | `deferredInstallPrompt` | game-pwa.js |
| game.js | `destroyMine` | enemy-patterns.js |
| game.js | `difficultySelect` | game-defs.js |
| game.js | `endingPanel` | game-defs.js |
| game.js | `endingStatsEl` | game-defs.js |
| game.js | `endingTitleButton` | game-defs.js |
| game.js | `endlessButton` | game-defs.js |
| game.js | `enemyBulletHitSize` | enemy-patterns.js |
| game.js | `enemyBulletKind` | enemy-patterns.js |
| game.js | `enemyDispH` | enemy-defs.js |
| game.js | `enemyDrawSprite` | enemy-defs.js |
| game.js | `enemyFireDensityScale` | enemy-patterns.js |
| game.js | `enemyShot` | enemy-patterns.js |
| game.js | `ensureDeveloperPortal` | game-pwa.js |
| game.js | `exportSaveButton` | game-pwa.js |
| game.js | `exportSaveData` | game-pwa.js |
| game.js | `fireFan` | enemy-patterns.js |
| game.js | `fireHomingOrb` | enemy-patterns.js |
| game.js | `fireRing` | enemy-patterns.js |
| game.js | `fireSpiralPair` | enemy-patterns.js |
| game.js | `getEnemyBounds` | enemy-defs.js |
| game.js | `gimmickLevelForStage` | game-defs.js |
| game.js | `gimmicksForStage` | game-defs.js |
| game.js | `grazeEl` | game-defs.js |
| game.js | `helpButton` | game-defs.js |
| game.js | `helpClose` | game-defs.js |
| game.js | `helpPanel` | game-defs.js |
| game.js | `hitsEl` | game-defs.js |
| game.js | `importSaveButton` | game-pwa.js |
| game.js | `importSaveData` | game-pwa.js |
| game.js | `importSaveFile` | game-pwa.js |
| game.js | `initSpritePipeline` | sprite-pipeline.js |
| game.js | `installAppButton` | game-pwa.js |
| game.js | `installNoiseV4` | noise-v4.js |
| game.js | `invincibleModeInput` | game-defs.js |
| game.js | `iosInstallGuide` | game-pwa.js |
| game.js | `legacySprEntry` | sprite-pipeline.js |
| game.js | `lifeMeter` | game-defs.js |
| game.js | `livesEl` | game-defs.js |
| game.js | `loadPortraitsDeferred` | game-pwa.js |
| game.js | `menuPanel` | game-defs.js |
| game.js | `miraSupportEl` | game-defs.js |
| game.js | `missionDateEl` | game-defs.js |
| game.js | `missionListEl` | game-defs.js |
| game.js | `noiseV4BodyHit` | noise-v4.js |
| game.js | `noiseV4Installed` | noise-v4.js |
| game.js | `noiseV4MoveAvatar` | noise-v4.js |
| game.js | `paintRowEl` | game-defs.js |
| game.js | `pendingEnemySpawns` | enemy-defs.js |
| game.js | `phantomRewardEl` | game-defs.js |
| game.js | `playerSkinSelect` | game-defs.js |
| game.js | `playing` | opening.js |
| game.js | `processBurst` | enemy-patterns.js |
| game.js | `purifyBar` | game-defs.js |
| game.js | `purifyPct` | game-defs.js |
| game.js | `pwaApplyTimer` | game-pwa.js |
| game.js | `pwaChannel` | game-pwa.js |
| game.js | `pwaClearHeartbeat` | game-pwa.js |
| game.js | `pwaIsIos` | game-pwa.js |
| game.js | `pwaReloadArmed` | game-pwa.js |
| game.js | `pwaRunInProgress` | game-pwa.js |
| game.js | `pwaStartLocked` | game-pwa.js |
| game.js | `pwaTabId` | game-pwa.js |
| game.js | `pwaUpdateApplying` | game-pwa.js |
| game.js | `pwaUpdateButton` | game-pwa.js |
| game.js | `pwaUpdateDismiss` | game-pwa.js |
| game.js | `pwaUpdateDismissed` | game-pwa.js |
| game.js | `pwaUpdateNoticeTextOverride` | game-pwa.js |
| game.js | `pwaVersionWarningEl` | game-pwa.js |
| game.js | `pwaWaitingWorker` | game-pwa.js |
| game.js | `pwaWriteHeartbeat` | game-pwa.js |
| game.js | `pwaWritesFrozen` | game-pwa.js |
| game.js | `qualityInput` | game-defs.js |
| game.js | `recordsButton` | game-defs.js |
| game.js | `recordsClose` | game-defs.js |
| game.js | `recordsPanel` | game-defs.js |
| game.js | `refreshInstallButton` | game-pwa.js |
| game.js | `refreshPwaUpdateNotice` | game-pwa.js |
| game.js | `releasePwaApplyLock` | game-pwa.js |
| game.js | `rushPanel` | game-defs.js |
| game.js | `rushStatsEl` | game-defs.js |
| game.js | `rushSubEl` | game-defs.js |
| game.js | `rushTitleButton` | game-defs.js |
| game.js | `rushTitleEl` | game-defs.js |
| game.js | `scoreEl` | game-defs.js |
| game.js | `screenShakeInput` | game-defs.js |
| game.js | `seVolumeInput` | game-defs.js |
| game.js | `seVolumeVal` | game-defs.js |
| game.js | `setPwaStartButtonsDisabled` | game-pwa.js |
| game.js | `setSaveDataFeedback` | game-pwa.js |
| game.js | `settingsButton` | game-defs.js |
| game.js | `settingsClose` | game-defs.js |
| game.js | `settingsPanel` | game-defs.js |
| game.js | `shipCards` | game-defs.js |
| game.js | `shipSprEntry` | sprite-pipeline.js |
| game.js | `soundEnabledInput` | game-defs.js |
| game.js | `spawnEnemy` | enemy-defs.js |
| game.js | `spawnWave` | enemy-defs.js |
| game.js | `spr2Draw` | sprite-pipeline.js |
| game.js | `spr2Flash` | sprite-pipeline.js |
| game.js | `stageEl` | game-defs.js |
| game.js | `startBurst` | enemy-patterns.js |
| game.js | `startButton` | game-defs.js |
| game.js | `stickBase` | game-defs.js |
| game.js | `stickKnob` | game-defs.js |
| game.js | `tickSpawnQueue` | enemy-defs.js |
| game.js | `touchBomb` | game-defs.js |
| game.js | `touchHud` | game-defs.js |
| game.js | `touchPause` | game-defs.js |
| game.js | `touchRestart` | game-defs.js |
| game.js | `touchShoot` | game-defs.js |
| game.js | `touchTitle` | game-defs.js |
| game.js | `updateDiver` | enemy-patterns.js |
| game.js | `updateMines` | enemy-patterns.js |
| game.js | `upgradeCardsEl` | game-defs.js |
| game.js | `upgradeMiraEl` | game-defs.js |
| game.js | `upgradePanel` | game-defs.js |
| game.js | `waveEl` | game-defs.js |
| game.js | `weaponEl` | game-defs.js |
| opening.js | `canvas` | game-defs.js |
| opening.js | `clamp` | game.js |
| opening.js | `ctx` | game-defs.js |
| opening.js | `frame` | game.js |
| opening.js | `mulberry32` | game.js |
| opening.js | `state` | game.js |
| developer-portal.js | `BOMB_ENEMY_DAMAGE` | game-defs.js |
| developer-portal.js | `BOMB_TANK_DAMAGE` | game-defs.js |
| developer-portal.js | `BOSS_FORMS` | game.js |
| developer-portal.js | `BOSS_HP_MUL` | game-defs.js |
| developer-portal.js | `CAMPAIGN_FINAL_STAGE` | game-defs.js |
| developer-portal.js | `ENEMY_DEFS` | enemy-defs.js |
| developer-portal.js | `GIMMICK_DEFS` | game-defs.js |
| developer-portal.js | `PURIFY_BY_TYPE` | game-defs.js |
| developer-portal.js | `PURIFY_DEFAULT` | game-defs.js |
| developer-portal.js | `SHIPS` | game.js |
| developer-portal.js | `SHIP_SPR2` | sprite-pipeline.js |
| developer-portal.js | `SPAWN_CHUNK` | game-defs.js |
| developer-portal.js | `SPAWN_CONCURRENT_CAP` | game-defs.js |
| developer-portal.js | `SPAWN_INTERVAL_MAX` | game-defs.js |
| developer-portal.js | `SPAWN_INTERVAL_MIN` | game-defs.js |
| developer-portal.js | `SPR2` | sprite-pipeline.js |
| developer-portal.js | `STAGE_THEMES` | game-defs.js |
| developer-portal.js | `UPGRADE_DEFS` | game-defs.js |
| developer-portal.js | `WAVES_PER_STAGE` | game-defs.js |
| developer-portal.js | `WAVE_COUNT_MUL` | game-defs.js |
| developer-portal.js | `bossFormForStage` | game.js |
| developer-portal.js | `debugTools` | game.js |
| developer-portal.js | `difficultyTable` | game.js |
| developer-portal.js | `frame` | game.js |
| developer-portal.js | `gimmicksForStage` | game-defs.js |
| developer-portal.js | `legacySprEntry` | sprite-pipeline.js |
| developer-portal.js | `noiseV4BossPreview` | noise-v4.js |
| developer-portal.js | `perfProbe` | game.js |
| developer-portal.js | `qualityDebug` | game.js |
| developer-portal.js | `qualityDisplay` | game.js |
| developer-portal.js | `sprites` | game.js |
| developer-portal.js | `state` | game.js |
| developer-portal.js | `wavePool` | enemy-defs.js |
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

## game-defs.js

トップレベル関数 2 件 / トップレベル変数 172 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `gimmicksForStage` | 424 | 5 |
| `gimmickLevelForStage` | 430 | 3 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `canvas` | 8 | const |
| `ctx` | 12 | let |
| `scoreEl` | 14 | const |
| `livesEl` | 15 | const |
| `hitsEl` | 16 | const |
| `stageEl` | 17 | const |
| `waveEl` | 18 | const |
| `weaponEl` | 19 | const |
| `comboEl` | 20 | const |
| `bossBar` | 21 | const |
| `bossLabel` | 22 | const |
| `grazeEl` | 23 | const |
| `purifyBar` | 24 | const |
| `purifyPct` | 25 | const |
| `bombMeter` | 26 | const |
| `lifeMeter` | 27 | const |
| `menuPanel` | 29 | const |
| `startButton` | 30 | const |
| `continueButton` | 31 | const |
| `difficultySelect` | 33 | const |
| `controlModeSelect` | 34 | const |
| `autoFireInput` | 35 | const |
| `screenShakeInput` | 36 | const |
| `soundEnabledInput` | 37 | const |
| `bgmVolumeInput` | 39 | const |
| `seVolumeInput` | 40 | const |
| `bgmVolumeVal` | 41 | const |
| `seVolumeVal` | 42 | const |
| `qualityInput` | 43 | const |
| `debugCodeApply` | 44 | const |
| `debugCodeFeedback` | 45 | const |
| `playerSkinSelect` | 46 | const |
| `debugModeInput` | 47 | const |
| `invincibleModeInput` | 48 | const |
| `touchHud` | 50 | const |
| `stickBase` | 51 | const |
| `stickKnob` | 52 | const |
| `touchShoot` | 53 | const |
| `touchBomb` | 54 | const |
| `touchPause` | 55 | const |
| `touchRestart` | 56 | const |
| `touchTitle` | 57 | const |
| `debugPanel` | 58 | const |
| `backToTitleButton` | 59 | const |
| `shipCards` | 60 | const |
| `cutsceneEl` | 61 | const |
| `csPortrait` | 62 | const |
| `csName` | 63 | const |
| `csText` | 64 | const |
| `csSkip` | 65 | const |
| `commsToast` | 66 | const |
| `commsToastPortrait` | 67 | const |
| `commsToastText` | 68 | const |
| `miraSupportEl` | 69 | const |
| `upgradePanel` | 70 | const |
| `upgradeMiraEl` | 71 | const |
| `upgradeCardsEl` | 72 | const |
| `endingPanel` | 73 | const |
| `endingStatsEl` | 74 | const |
| `endingTitleButton` | 75 | const |
| `endlessButton` | 76 | const |
| `bossRushButton` | 78 | const |
| `rushPanel` | 79 | const |
| `rushTitleEl` | 80 | const |
| `rushSubEl` | 81 | const |
| `rushStatsEl` | 82 | const |
| `rushTitleButton` | 83 | const |
| `bossRushRewardEl` | 84 | const |
| `settingsButton` | 85 | const |
| `settingsPanel` | 86 | const |
| `settingsClose` | 87 | const |
| `helpButton` | 88 | const |
| `helpPanel` | 89 | const |
| `helpClose` | 90 | const |
| `recordsButton` | 91 | const |
| `recordsPanel` | 92 | const |
| `recordsClose` | 93 | const |
| `missionDateEl` | 94 | const |
| `missionListEl` | 95 | const |
| `achievementGridEl` | 96 | const |
| `achievementCountEl` | 97 | const |
| `paintRowEl` | 98 | const |
| `phantomRewardEl` | 99 | const |
| `achievementToastEl` | 100 | const |
| `achievementToastTitleEl` | 101 | const |
| `achievementToastTextEl` | 102 | const |
| `bossHpText` | 104 | const |
| `debugOpenButton` | 105 | const |
| `debugOpenButtonHud` | 106 | const |
| `debugCodeInput` | 107 | const |
| `debugCodeState` | 108 | const |
| `debugMenuPanel` | 109 | const |
| `debugMenuClose` | 110 | const |
| `dbgShowHpInput` | 111 | const |
| `dbgInvincibleInput` | 112 | const |
| `dbgInfBombsInput` | 113 | const |
| `dbgStageInput` | 114 | const |
| `dbgStageStart` | 115 | const |
| `dbgUpgradeList` | 116 | const |
| `castAoi` | 117 | const |
| `castMira` | 118 | const |
| `castGreeting` | 119 | const |
| `SAVE_KEY` | 121 | const |
| `WAVES_PER_STAGE` | 123 | const |
| `WAVE_COUNT_MUL` | 133 | const |
| `SPAWN_CHUNK` | 134 | const |
| `SPAWN_INTERVAL_MIN` | 135 | const |
| `SPAWN_INTERVAL_MAX` | 136 | const |
| `SPAWN_CONCURRENT_CAP` | 137 | const |
| `ENEMY_FIRE_CROWD_START` | 138 | const |
| `ENEMY_FIRE_CROWD_MAX` | 139 | const |
| `BOSS_HP_MUL` | 154 | const |
| `STAGE_THEMES` | 158 | const |
| `CAMPAIGN_FINAL_STAGE` | 162 | const |
| `PLAYER_SCALE` | 163 | const |
| `ENEMY_SCALE` | 164 | const |
| `BOSS_SCALE` | 165 | const |
| `BGM_FILE` | 166 | const |
| `OVERDRIVE_FRAMES` | 168 | const |
| `BOMB_ENEMY_DAMAGE` | 172 | const |
| `BOMB_TANK_DAMAGE` | 173 | const |
| `PURIFY_BY_TYPE` | 180 | const |
| `PURIFY_DEFAULT` | 181 | const |
| `PURIFY_GRAZE` | 182 | const |
| `PURIFY_BONUS_SCORE` | 183 | const |
| `PURIFY_TOASTS` | 186 | const |
| `PURIFY_TOAST_BITS` | 191 | const |
| `AOI_PURIFIED_LINE` | 192 | const |
| `PURIFY_BG_SCALES` | 195 | const |
| `PURIFY_STAR_FRAC` | 197 | const |
| `PURIFY_STAR_ALPHA` | 198 | const |
| `PURIFY_SWEEP_FRAMES` | 199 | const |
| `PURIFIED_BANNER_FRAMES` | 200 | const |
| `GRAZE_RANGE` | 203 | const |
| `GRAZE_CHAIN_CAP` | 204 | const |
| `PLAYER_HITBOX_W` | 212 | const |
| `PLAYER_HITBOX_H` | 213 | const |
| `PLAYER_CORE_RING_R` | 214 | const |
| `PLAYER_CORE_DOT_R` | 215 | const |
| `UPGRADE_BANNER_FRAMES` | 221 | const |
| `UPGRADE_INPUT_LOCK_FRAMES` | 222 | const |
| `UPGRADE_PICK_FRAMES` | 223 | const |
| `UPGRADE_READY_FRAMES` | 224 | const |
| `BOMB_METER_SLOTS` | 228 | const |
| `LIFE_METER_SLOTS` | 229 | const |
| `UPGRADE_DEFS` | 246 | const |
| `UPGRADE_FALLBACKS` | 338 | const |
| `UPGRADE_FALLBACK_SCORE` | 362 | const |
| `UPGRADE_MIRA_LINES` | 363 | const |
| `MIRA_CHARGE_MAX` | 373 | const |
| `MIRA_SAVE_INVINCIBLE` | 374 | const |
| `MIRA_SAVE_LINE` | 375 | const |
| `MIRA_WARN_DESPERATION` | 382 | const |
| `MIRA_CHEERS` | 383 | const |
| `MIRA_TOAST_GAP_MS` | 391 | const |
| `GIMMICK_DEFS` | 403 | const |
| `GIMMICK_TABLE` | 408 | const |
| `GIMMICK_ROTATION_DEEP` | 422 | const |
| `DEBRIS_HP_BASE` | 439 | const |
| `DEBRIS_SCORE` | 440 | const |
| `DEBRIS_PURIFY` | 441 | const |
| `DEBRIS_INTERVALS` | 442 | const |
| `DEBRIS_CAP_BASE` | 443 | const |
| `GRAVITY_RADIUS_BASE` | 452 | const |
| `GRAVITY_BULLET_ACCEL` | 453 | const |
| `GRAVITY_BULLET_SPEED_CAP` | 454 | const |
| `GRAVITY_PLAYER_PULL` | 455 | const |
| `DARK_ALPHAS` | 463 | const |
| `DARK_LIGHT_BASE` | 464 | const |
| `DARK_LIGHT_PER_PURIFY` | 465 | const |
| `GIMMICK_BRIEFING_LINES` | 467 | const |
| `GIMMICK_TOASTS` | 472 | const |

## sprite-pipeline.js

トップレベル関数 11 件 / トップレベル変数 6 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `spr2Shade` | 25 | 9 |
| `spr2Build2x` | 41 | 48 |
| `spr2FlashOf` | 90 | 10 |
| `spr2RenderEntry` | 101 | 15 |
| `spr2Crop` | 117 | 9 |
| `spr2DarkOf` | 128 | 10 |
| `spr2Draw` | 175 | 1 |
| `spr2Flash` | 191 | 8 |
| `shipSprEntry` | 200 | 5 |
| `legacySprEntry` | 209 | 19 |
| `initSpritePipeline` | 229 | 77 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `SPR2_SCALE` | 23 | const |
| `SPR2` | 139 | const |
| `SHIP_SPR2_KEYS` | 146 | const |
| `SHIP_PAINT_REMAPS` | 147 | const |
| `SHIP_SPR2` | 173 | const |
| `legacySprCache` | 208 | const |

## enemy-defs.js

トップレベル関数 9 件 / トップレベル変数 2 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `spawnEnemy` | 46 | 47 |
| `wavePool` | 96 | 17 |
| `pickWaveType` | 114 | 10 |
| `spawnWave` | 125 | 170 |
| `tickSpawnQueue` | 302 | 16 |
| `enemyDispW` | 321 | 4 |
| `enemyDispH` | 325 | 4 |
| `getEnemyBounds` | 330 | 3 |
| `enemyDrawSprite` | 335 | 4 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `ENEMY_DEFS` | 11 | const |
| `pendingEnemySpawns` | 44 | const |

## enemy-patterns.js

トップレベル関数 28 件 / トップレベル変数 2 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `updateDiver` | 12 | 39 |
| `enemyBulletKind` | 78 | 3 |
| `enemyBulletHitSize` | 82 | 3 |
| `enemyShot` | 86 | 4 |
| `enemyFireDensityScale` | 99 | 5 |
| `aimedAngle` | 105 | 3 |
| `fireFan` | 112 | 7 |
| `fireRing` | 121 | 5 |
| `fireHomingOrb` | 129 | 7 |
| `fireSpiralPair` | 139 | 5 |
| `startBurst` | 149 | 6 |
| `processBurst` | 156 | 14 |
| `marginBounce` | 171 | 6 |
| `updateKamikaze` | 178 | 44 |
| `explodeKamikaze` | 227 | 12 |
| `updateBat` | 240 | 19 |
| `updateHopper` | 260 | 20 |
| `updateOrbiter` | 281 | 7 |
| `updateMineLayer` | 289 | 13 |
| `updateTornado` | 303 | 12 |
| `updateShieldMite` | 316 | 5 |
| `updateJellyfish` | 322 | 5 |
| `updateCrystalMoth` | 328 | 5 |
| `updatePrismTurret` | 334 | 24 |
| `updateCrabWalker` | 359 | 17 |
| `updateCrystalSerpent` | 377 | 17 |
| `updateMines` | 405 | 7 |
| `destroyMine` | 413 | 10 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `EB_KINDS` | 71 | const |
| `CUSTOM_UPDATERS` | 395 | const |

## game-pwa.js

トップレベル関数 27 件 / トップレベル変数 37 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `loadPortraitsDeferred` | 43 | 18 |
| `ensureDeveloperPortal` | 64 | 13 |
| `setSaveDataFeedback` | 97 | 3 |
| `pwaWritesFrozen` | 109 | 3 |
| `pwaStartLocked` | 125 | 3 |
| `setPwaStartButtonsDisabled` | 139 | 5 |
| `releasePwaApplyLock` | 145 | 8 |
| `pwaRunInProgress` | 160 | 12 |
| `refreshPwaUpdateNotice` | 173 | 10 |
| `pwaIsStandalone` | 197 | 3 |
| `pwaIsIos` | 201 | 4 |
| `refreshInstallButton` | 206 | 7 |
| `pwaHeartbeatKey` | 246 | 3 |
| `pwaWriteHeartbeat` | 249 | 3 |
| `pwaClearHeartbeat` | 252 | 3 |
| `pwaCountOtherLiveTabs` | 258 | 20 |
| `pwaRollCall` | 282 | 19 |
| `pwaOtherTabsPresent` | 303 | 7 |
| `exportSaveData` | 312 | 23 |
| `pwaIsPlainObject` | 357 | 3 |
| `pwaIsIntInRange` | 360 | 3 |
| `pwaIsNumberInRange` | 363 | 3 |
| `validateImportedRunSave` | 367 | 19 |
| `validateImportedProfile` | 387 | 63 |
| `validateSaveImport` | 455 | 31 |
| `performSaveImport` | 498 | 80 |
| `importSaveData` | 579 | 28 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `deferredPortraitsStarted` | 41 | let |
| `deferredPortraitsLoaded` | 42 | let |
| `deferredPortalStarted` | 62 | let |
| `deferredPortalLoaded` | 63 | let |
| `PWA_SAVE_FORMAT` | 78 | const |
| `PWA_SAVE_FORMAT_VERSION` | 79 | const |
| `PWA_KNOWN_KEYS` | 84 | let |
| `appVersionEl` | 86 | const |
| `installAppButton` | 87 | const |
| `exportSaveButton` | 88 | const |
| `importSaveButton` | 89 | const |
| `importSaveFile` | 90 | const |
| `saveDataFeedback` | 91 | const |
| `pwaUpdateNotice` | 92 | const |
| `pwaUpdateButton` | 93 | const |
| `pwaUpdateDismiss` | 94 | const |
| `iosInstallGuide` | 95 | const |
| `pwaWaitingWorker` | 117 | let |
| `pwaUpdateDismissed` | 118 | let |
| `pwaReloadArmed` | 119 | let |
| `pwaUpdateApplying` | 124 | let |
| `PWA_APPLY_TIMEOUT_MS` | 133 | const |
| `pwaApplyTimer` | 134 | let |
| `pwaUpdateTextEl` | 135 | const |
| `PWA_UPDATE_DEFAULT_TEXT` | 136 | const |
| `pwaUpdateNoticeTextOverride` | 137 | let |
| `pwaVersionWarningEl` | 184 | const |
| `deferredInstallPrompt` | 195 | let |
| `PWA_TAB_HEARTBEAT_PREFIX` | 236 | const |
| `PWA_TAB_HEARTBEAT_MS` | 237 | const |
| `PWA_TAB_STALE_MS` | 238 | const |
| `PWA_TAB_PRUNE_MS` | 239 | const |
| `PWA_ROLL_CALL_TIMEOUT_MS` | 240 | const |
| `pwaTabId` | 242 | let |
| `pwaChannel` | 244 | let |
| `PWA_IMPORT_MAX_BYTES` | 354 | const |
| `PWA_IMPORT_NUMBER_CAP` | 355 | const |

## game.js

トップレベル関数 297 件 / トップレベル変数 106 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `phantomBitPos` | 533 | 7 |
| `nearestHostile` | 544 | 15 |
| `currentShip` | 560 | 3 |
| `drawRandom` | 584 | 1 |
| `detectTouchDevice` | 734 | 3 |
| `isMobileControl` | 738 | 5 |
| `updateControlModeUI` | 744 | 6 |
| `getAudioContext` | 751 | 4 |
| `volumeFactor` | 769 | 4 |
| `getSeGain` | 774 | 9 |
| `applyVolumeSettings` | 784 | 10 |
| `persistAudioSettings` | 798 | 9 |
| `qualityLevel` | 868 | 6 |
| `qualityPreset` | 874 | 3 |
| `perfLight` | 878 | 3 |
| `qualityDisplay` | 881 | 5 |
| `qualityDebug` | 886 | 9 |
| `setQualityMode` | 895 | 23 |
| `qualityAutoSwitch` | 918 | 10 |
| `qualityAutoTick` | 933 | 73 |
| `bgmTargetVolume` | 1148 | 3 |
| `getBgmMasterGain` | 1156 | 9 |
| `routeBgmEntry` | 1175 | 19 |
| `getBgmTrack` | 1195 | 27 |
| `updateBgmVolumes` | 1223 | 12 |
| `desiredBgmKey` | 1236 | 8 |
| `playBgmEntry` | 1254 | 56 |
| `switchBgmTo` | 1311 | 27 |
| `tickBgmFade` | 1342 | 18 |
| `ensureAudio` | 1375 | 33 |
| `startSynthBgmFallback` | 1410 | 24 |
| `pauseBgmForBackground` | 1450 | 9 |
| `bgmResumeWanted` | 1470 | 11 |
| `resumeBgmAfterBackground` | 1503 | 23 |
| `stopBgm` | 1566 | 24 |
| `syncBgmPlayback` | 1591 | 22 |
| `startBgm` | 1614 | 3 |
| `playSfx` | 1618 | 63 |
| `defaultProfile` | 1700 | 18 |
| `loadProfile` | 1719 | 41 |
| `saveProfile` | 1763 | 12 |
| `checkAchievements` | 1811 | 23 |
| `unlockedAchievementCount` | 1842 | 3 |
| `phantomUnlocked` | 1846 | 3 |
| `enqueueRecordToast` | 1860 | 4 |
| `drainRecordToasts` | 1865 | 19 |
| `paintDefFor` | 1915 | 3 |
| `paintUnlocked` | 1919 | 4 |
| `playerPalette` | 1926 | 7 |
| `selectPaint` | 1934 | 10 |
| `renderPaintSelector` | 1945 | 24 |
| `localDateKey` | 1988 | 4 |
| `seedFromString` | 1993 | 8 |
| `mulberry32` | 2002 | 9 |
| `generateDailyMissions` | 2012 | 14 |
| `ensureDaily` | 2027 | 8 |
| `addMissionProgress` | 2036 | 12 |
| `completeMission` | 2049 | 16 |
| `noteRunScore` | 2068 | 7 |
| `noteMaxCombo` | 2076 | 3 |
| `noteKill` | 2081 | 10 |
| `renderRecordsPanel` | 2092 | 82 |
| `openRecordsPanel` | 2175 | 4 |
| `debugActive` | 2207 | 3 |
| `feedDebugCodeDigit` | 2213 | 5 |
| `tryCodeInput` | 2229 | 15 |
| `applyCodeFromField` | 2255 | 5 |
| `unlockDebug` | 2261 | 21 |
| `unlockAmethystPaint` | 2287 | 11 |
| `updateDebugUI` | 2299 | 20 |
| `openDebugMenu` | 2322 | 11 |
| `closeDebugMenu` | 2334 | 7 |
| `renderDebugMenu` | 2342 | 39 |
| `stepDebugUpgrade` | 2385 | 12 |
| `startDebugStage` | 2404 | 20 |
| `noteStageReached` | 2427 | 6 |
| `drawBossPartBars` | 2437 | 18 |
| `drawBossHealthBar` | 2462 | 46 |
| `drawDebugHpNumbers` | 2513 | 31 |
| `sanitizeUpgrades` | 2550 | 8 |
| `saveProgress` | 2559 | 33 |
| `loadProgress` | 2593 | 11 |
| `updateContinueButton` | 2605 | 26 |
| `drawSprite` | 2632 | 21 |
| `spriteCenterDraw` | 2654 | 6 |
| `currentTheme` | 2661 | 7 |
| `hudText` | 2677 | 3 |
| `updateHud` | 2682 | 77 |
| `bossSceneLines` | 2832 | 21 |
| `briefingLines` | 2935 | 11 |
| `stageTransitionLines` | 2947 | 9 |
| `portraitFor` | 2957 | 4 |
| `playScene` | 2966 | 11 |
| `startScene` | 2978 | 7 |
| `showSceneLine` | 2986 | 30 |
| `sceneTyping` | 3017 | 3 |
| `completeSceneLine` | 3021 | 7 |
| `advanceScene` | 3029 | 6 |
| `endScene` | 3036 | 14 |
| `cancelScene` | 3053 | 7 |
| `showCommsToast` | 3068 | 11 |
| `showRareToast` | 3080 | 5 |
| `hideRareToast` | 3086 | 4 |
| `resetPlayerLoadout` | 3091 | 5 |
| `resetGame` | 3097 | 93 |
| `setBanner` | 3191 | 3 |
| `addEffect` | 3195 | 3 |
| `spawnParticles` | 3199 | 1 |
| `spawnExplosion` | 3224 | 6 |
| `addPopup` | 3230 | 4 |
| `firePlayerBullets` | 3235 | 71 |
| `queueSplitterMinis` | 3310 | 4 |
| `finalizeBombKill` | 3317 | 17 |
| `detonateBomb` | 3340 | 83 |
| `useBomb` | 3424 | 20 |
| `collide` | 3445 | 3 |
| `compactInPlace` | 3457 | 9 |
| `getPlayerBounds` | 3467 | 7 |
| `getPlayerSpriteBounds` | 3477 | 3 |
| `dropPowerup` | 3481 | 6 |
| `purificationTier` | 3492 | 3 |
| `renderPurification` | 3500 | 3 |
| `addPurification` | 3504 | 27 |
| `celebratePurified` | 3534 | 14 |
| `completePurification` | 3550 | 4 |
| `resetPurificationForStage` | 3558 | 8 |
| `onGraze` | 3574 | 33 |
| `upgradeLv` | 3609 | 3 |
| `upgradeDefFor` | 3613 | 3 |
| `bombCap` | 3619 | 3 |
| `grazeRange` | 3624 | 3 |
| `buildUpgradeOffers` | 3628 | 31 |
| `drawUpgradeIcon` | 3660 | 18 |
| `openUpgradeChoice` | 3679 | 58 |
| `closeUpgradeChoice` | 3738 | 12 |
| `applyUpgrade` | 3751 | 17 |
| `chooseUpgrade` | 3769 | 20 |
| `tickUpgradePacing` | 3798 | 38 |
| `finishUpgradeChoice` | 3837 | 19 |
| `miraSupportToast` | 3862 | 6 |
| `tickBossDesperation` | 3887 | 45 |
| `fireClawFan` | 3934 | 7 |
| `fireMotherPulseRing` | 3943 | 8 |
| `fireDesperationSpiralStep` | 3955 | 8 |
| `fireDesperationFollowup` | 3964 | 20 |
| `spawnDesperationAttack` | 3985 | 88 |
| `drawDesperationTelegraph` | 4077 | 17 |
| `meteorosLensPos` | 4118 | 7 |
| `meteorPodsAlive` | 4126 | 3 |
| `meteorIntervalFor` | 4133 | 7 |
| `laserIntervalFor` | 4141 | 5 |
| `launchMeteorBarrage` | 4160 | 29 |
| `meteorWarnOrigin` | 4193 | 7 |
| `spawnMeteorFromWarn` | 4201 | 13 |
| `destroyMeteor` | 4215 | 10 |
| `updateMeteors` | 4229 | 19 |
| `laserImpactPoint` | 4249 | 10 |
| `pointSegmentDistance` | 4260 | 7 |
| `updateMeteorosLaser` | 4272 | 53 |
| `updateMeteorosBoss` | 4326 | 52 |
| `drawMeteorTelegraphs` | 4382 | 42 |
| `drawMeteors` | 4427 | 42 |
| `drawMeteorosLaser` | 4474 | 57 |
| `drawMeteorosBoss` | 4537 | 80 |
| `setupGimmicksForStage` | 4624 | 15 |
| `gimmickActive` | 4642 | 3 |
| `spawnDebrisBlock` | 4646 | 19 |
| `debrisBlockBox` | 4666 | 3 |
| `destroyDebrisBlock` | 4674 | 12 |
| `updateGimmicks` | 4689 | 61 |
| `darkLightRadius` | 4755 | 4 |
| `drawDarkSector` | 4767 | 52 |
| `drawGravityWell` | 4824 | 24 |
| `drawShieldPlate` | 4856 | 37 |
| `drawMines` | 4897 | 12 |
| `drawDebrisBlocks` | 4910 | 35 |
| `triggerHitStop` | 4952 | 3 |
| `triggerSlowMo` | 4956 | 6 |
| `onEnemyKilled` | 4963 | 25 |
| `playerHit` | 4989 | 63 |
| `applyPowerup` | 5053 | 20 |
| `handleInputMovement` | 5074 | 21 |
| `bossFormForStage` | 5128 | 12 |
| `bossBodyBox` | 5141 | 6 |
| `bossPatternInterval` | 5148 | 9 |
| `motherPartPos` | 5165 | 3 |
| `motherPartBox` | 5169 | 5 |
| `destroyMotherPart` | 5175 | 16 |
| `bossPartBulletBox` | 5212 | 7 |
| `motherCenterBulletBox` | 5220 | 6 |
| `bossShieldedHit` | 5237 | 12 |
| `hitMotherWithBullet` | 5250 | 37 |
| `bossPartsAlive` | 5297 | 3 |
| `bossTotalMaxHp` | 5301 | 3 |
| `bossTotalHp` | 5307 | 9 |
| `bossArmHandPos` | 5317 | 7 |
| `bossPartPos` | 5325 | 8 |
| `bossArmBox` | 5334 | 9 |
| `bossPartBox` | 5344 | 11 |
| `destroyBossPart` | 5356 | 15 |
| `hitPartBossWithBullet` | 5376 | 24 |
| `updateMotherBoss` | 5401 | 31 |
| `mgArmOrigin` | 5460 | 9 |
| `bossArmBob` | 5470 | 3 |
| `bossArmPose` | 5477 | 5 |
| `bossHandPositions` | 5483 | 5 |
| `drawBossArms` | 5489 | 27 |
| `spawnBossPattern` | 5517 | 48 |
| `bossPodPositions` | 5566 | 9 |
| `spawnCruiserPattern` | 5583 | 33 |
| `fireAvatarRadial` | 5617 | 8 |
| `spawnAvatarPattern` | 5629 | 15 |
| `noiseCorePhase` | 5656 | 6 |
| `fireNoiseRadial` | 5663 | 8 |
| `fireNoiseFan` | 5672 | 6 |
| `fireNoiseAimed` | 5679 | 7 |
| `spawnNoiseCorePattern` | 5687 | 19 |
| `onNoisePhaseChange` | 5707 | 12 |
| `updateNoiseCoreBoss` | 5720 | 49 |
| `spawnMotherPattern` | 5773 | 22 |
| `updateEntities` | 5796 | 371 |
| `advanceAfterWaveClear` | 6168 | 44 |
| `startCampaignEnding` | 6225 | 25 |
| `formatPlayTime` | 6251 | 6 |
| `showEndingResults` | 6258 | 15 |
| `rushIntroLines` | 6312 | 3 |
| `startBossRush` | 6316 | 19 |
| `rushSpawnBoss` | 6336 | 20 |
| `rushOnBossDefeated` | 6357 | 20 |
| `rushFinish` | 6378 | 21 |
| `showRushResults` | 6400 | 22 |
| `resolveCollisions` | 6423 | 294 |
| `drawStarLayers` | 6718 | 27 |
| `getNebulaLayer` | 6748 | 16 |
| `drawNebulaPlanet` | 6767 | 16 |
| `getNebulaLayerFar` | 6787 | 19 |
| `drawFarMoon` | 6809 | 12 |
| `aegisHueIndex` | 6841 | 9 |
| `getAegisLayer` | 6851 | 100 |
| `drawAegisLayer` | 6952 | 12 |
| `drawNebulaBackground` | 6965 | 18 |
| `drawGridMoon` | 6986 | 18 |
| `drawGridBackground` | 7005 | 26 |
| `drawSunsetBackground` | 7032 | 31 |
| `getCrystalLayer` | 7071 | 38 |
| `drawCrystalBackground` | 7110 | 12 |
| `getGalaxyLayer` | 7130 | 41 |
| `drawAbyssBackground` | 7172 | 16 |
| `drawBackground` | 7189 | 8 |
| `drawPurificationGlitch` | 7224 | 22 |
| `drawSceneLayers` | 7247 | 8 |
| `drawPurifiedBackground` | 7256 | 49 |
| `drawDebris` | 7308 | 26 |
| `getDriftClusterLayer` | 7339 | 36 |
| `drawDriftClusters` | 7376 | 13 |
| `drawNearDebris` | 7392 | 27 |
| `drawDust` | 7422 | 21 |
| `drawFlashSprite` | 7444 | 9 |
| `drawPowerup` | 7460 | 36 |
| `drawBossNameLabel` | 7496 | 9 |
| `drawCruiserBoss` | 7506 | 41 |
| `drawAvatarBoss` | 7548 | 17 |
| `drawNoiseCoreBoss` | 7570 | 36 |
| `drawMotherBoss` | 7607 | 40 |
| `drawPlayerBullets` | 7651 | 30 |
| `drawEnemyBullets` | 7682 | 61 |
| `drawPlayerCore` | 7749 | 17 |
| `drawEntities` | 7767 | 227 |
| `drawScreenTexts` | 7995 | 174 |
| `updateDebugPanel` | 8170 | 20 |
| `gameplayGateOpen` | 8218 | 3 |
| `frame` | 8222 | 173 |
| `applyShipStats` | 8396 | 17 |
| `updateShipCards` | 8414 | 6 |
| `refreshPhantomCard` | 8426 | 15 |
| `selectShip` | 8442 | 15 |
| `renderShipPreviews` | 8458 | 28 |
| `rotateTitleGreeting` | 8496 | 7 |
| `fillTitleCastPortraits` | 8504 | 10 |
| `initTitleCast` | 8515 | 8 |
| `renderShipBars` | 8527 | 22 |
| `hexToRgb` | 8577 | 3 |
| `logoGradientColor` | 8581 | 14 |
| `drawLogoFrame` | 8596 | 44 |
| `initLogo` | 8641 | 17 |
| `applySettingsFromUI` | 8659 | 25 |
| `bindVolumeSlider` | 8689 | 10 |
| `setInGame` | 8710 | 3 |
| `startFromNewGame` | 8714 | 17 |
| `startFromSave` | 8732 | 20 |
| `startFromEndless` | 8756 | 13 |
| `restartFromGameOver` | 8770 | 14 |
| `backToTitle` | 8785 | 64 |
| `openSettings` | 8856 | 3 |
| `closeSettings` | 8859 | 4 |
| `handleStickPointer` | 9013 | 15 |
| `resetStick` | 9029 | 6 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `BUILD_VERSION` | 15 | const |
| `pwaImportFrozen` | 22 | var |
| `sprites` | 24 | const |
| `palette` | 460 | const |
| `playerSpriteMap` | 483 | const |
| `difficultyTable` | 485 | const |
| `SHIPS` | 492 | const |
| `PHANTOM_ORB_POWER_MUL` | 519 | const |
| `PHANTOM_BOLT_POWER_MUL` | 520 | const |
| `PHANTOM_ORB_TURN` | 521 | const |
| `PHANTOM_ORB_SPEED` | 522 | const |
| `PHANTOM_ORB_LIFE` | 523 | const |
| `PHANTOM_BOMB_ENEMY_DAMAGE` | 527 | const |
| `PHANTOM_BOMB_TANK_DAMAGE` | 528 | const |
| `drawRng` | 583 | const |
| `state` | 586 | const |
| `audioState` | 731 | const |
| `clamp` | 732 | const |
| `BGM_BASE_VOLUME` | 767 | const |
| `QUALITY_LEVELS` | 837 | const |
| `QUALITY_MODES` | 838 | const |
| `QUALITY_PRESETS` | 839 | const |
| `qualityEngine` | 845 | const |
| `QUALITY_AUTO` | 866 | const |
| `perfProbe` | 1022 | const |
| `BGM_TRACK_FILES` | 1138 | const |
| `BGM_FADE_FRAMES` | 1146 | const |
| `PROFILE_KEY` | 1689 | const |
| `STAT_DEFAULTS` | 1690 | const |
| `profile` | 1761 | const |
| `ACHIEVEMENTS` | 1781 | const |
| `PHANTOM_ACHIEVEMENTS_REQUIRED` | 1840 | const |
| `phantomWasUnlocked` | 1850 | let |
| `recordToastQueue` | 1857 | const |
| `recordToastBusy` | 1858 | let |
| `PAINTS` | 1891 | const |
| `playerPaletteCache` | 1924 | let |
| `MISSION_REWARD_SCORE` | 1977 | const |
| `MISSION_POOL` | 1978 | const |
| `DEBUG_UNLOCK_KEY` | 2191 | const |
| `DEBUG_CODE` | 2192 | const |
| `debugTools` | 2193 | const |
| `debugCodeBuffer` | 2211 | let |
| `SKIN_CODE` | 2222 | const |
| `CODE_FEEDBACK` | 2245 | const |
| `debugMenuResume` | 2320 | let |
| `hudMeterKeys` | 2680 | const |
| `SCENE_SPEAKERS` | 2763 | const |
| `SCENES` | 2768 | const |
| `MOTHER_FORESHADOW_LINES` | 2828 | const |
| `STAGE_BRIEFINGS` | 2853 | const |
| `STAGE_CLEAR_LINES` | 2911 | const |
| `STAGE_CLEAR_LINES_LATE` | 2919 | const |
| `RARE_TOAST_TEXT` | 2933 | const |
| `sceneState` | 2962 | let |
| `sceneQueue` | 2963 | const |
| `rareToastTimer` | 2964 | let |
| `lastCommsToastAt` | 3066 | let |
| `MAX_PARTICLES` | 3198 | const |
| `DESPERATION_HP_FRAC` | 3879 | const |
| `DESPERATION_FIRST_DELAY` | 3880 | const |
| `DESPERATION_CHARGE_FRAMES` | 3881 | const |
| `DESPERATION_INTERVAL` | 3882 | const |
| `METEOR_TELEGRAPH_FRAMES` | 4103 | const |
| `METEOR_BARRAGE_INTERVAL` | 4104 | const |
| `METEOR_SPEED` | 4105 | const |
| `METEOR_HP` | 4106 | const |
| `METEOR_SCORE` | 4107 | const |
| `LASER_CHARGE_FRAMES` | 4108 | const |
| `LASER_LOCK_FRAMES` | 4109 | const |
| `LASER_FIRE_FRAMES` | 4110 | const |
| `LASER_INTERVAL` | 4111 | const |
| `LASER_HALF_WIDTH` | 4112 | const |
| `LASER_TURN_CHARGE` | 4113 | const |
| `LASER_TURN_FIRE` | 4114 | const |
| `LASER_CONE` | 4116 | const |
| `METEOROS_POD_CROP` | 4535 | const |
| `darkCanvas` | 4760 | let |
| `lastDarkRender` | 4761 | let |
| `BOSS_FORMS` | 5101 | const |
| `MG_ARM` | 5444 | const |
| `NOISE_COMPRESSION_MAX` | 5653 | const |
| `NOISE_COMPRESSION_RATE` | 5654 | const |
| `BOSS_RUSH_ORDER` | 6292 | const |
| `BOSS_RUSH_INTROS` | 6303 | const |
| `AEGIS_HUES` | 6831 | const |
| `aegisCache` | 6850 | let |
| `crystalCache` | 7070 | let |
| `galaxyCache` | 7129 | let |
| `bgPixCanvas` | 7221 | let |
| `bgPixCtx` | 7222 | let |
| `POWER_STYLE` | 7453 | const |
| `STEP_MS` | 8197 | const |
| `MAX_FRAME_MS` | 8198 | const |
| `MAX_STEPS_PER_FRAME` | 8199 | const |
| `frameLastTs` | 8200 | let |
| `frameGf` | 8209 | let |
| `TITLE_GREETINGS` | 8488 | const |
| `titleGreetingIdx` | 8494 | let |
| `LOGO_FONT` | 8555 | const |
| `LOGO_LINES` | 8569 | const |
| `LOGO_CELL` | 8573 | const |
| `LOGO_W_CELLS` | 8574 | const |
| `LOGO_H_CELLS` | 8575 | const |
| `setTouchShoot` | 9051 | const |
| `save` | 9060 | const |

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
| `safePut` | 192 | 7 |
| `fetchWithTimeout` | 200 | 9 |
| `trimRuntimeCache` | 210 | 11 |
| `scheduleRuntimeTrim` | 228 | 7 |
| `staticSnapshotOk` | 242 | 9 |
| `findRetainedStaticCache` | 265 | 14 |
| `pinShellClient` | 290 | 5 |
| `matchShell` | 306 | 14 |
| `isMainPage` | 529 | 4 |
| `serveMainNavigation` | 534 | 48 |
| `serveOtherNavigation` | 583 | 18 |
| `cdnCacheFirst` | 604 | 11 |
| `sameOriginCacheFirst` | 616 | 20 |
| `parseByteRange` | 650 | 18 |
| `serveMediaRange` | 669 | 39 |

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
| `MEDIA_WARMUP_URLS` | 170 | const |
| `CDN_WARMUP_URLS` | 172 | const |
| `CDN_ORIGIN` | 186 | const |
| `runtimeTrimScheduled` | 227 | let |
| `shellPins` | 289 | const |
