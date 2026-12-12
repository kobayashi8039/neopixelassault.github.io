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
| noise-v4.js | `playSfx` | game-audio.js |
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
| enemy-defs.js | `SCENES` | cutscenes.js |
| enemy-defs.js | `SPAWN_CHUNK` | game-defs.js |
| enemy-defs.js | `SPAWN_CONCURRENT_CAP` | game-defs.js |
| enemy-defs.js | `SPAWN_INTERVAL_MAX` | game-defs.js |
| enemy-defs.js | `SPAWN_INTERVAL_MIN` | game-defs.js |
| enemy-defs.js | `SPR2` | sprite-pipeline.js |
| enemy-defs.js | `SPR2_SCALE` | sprite-pipeline.js |
| enemy-defs.js | `WAVES_PER_STAGE` | game-defs.js |
| enemy-defs.js | `WAVE_COUNT_MUL` | game-defs.js |
| enemy-defs.js | `bossFormForStage` | game.js |
| enemy-defs.js | `bossSceneLines` | cutscenes.js |
| enemy-defs.js | `canvas` | game-defs.js |
| enemy-defs.js | `difficultyTable` | game.js |
| enemy-defs.js | `playScene` | cutscenes.js |
| enemy-defs.js | `rushIntroLines` | game.js |
| enemy-defs.js | `setBanner` | game.js |
| enemy-defs.js | `showRareToast` | cutscenes.js |
| enemy-defs.js | `sprites` | game.js |
| enemy-defs.js | `state` | game.js |
| enemy-defs.js | `syncBgmPlayback` | game-audio.js |
| enemy-patterns.js | `ENEMY_FIRE_CROWD_MAX` | game-defs.js |
| enemy-patterns.js | `ENEMY_FIRE_CROWD_START` | game-defs.js |
| enemy-patterns.js | `PURIFY_DEFAULT` | game-defs.js |
| enemy-patterns.js | `addPopup` | game.js |
| enemy-patterns.js | `addPurification` | game.js |
| enemy-patterns.js | `canvas` | game-defs.js |
| enemy-patterns.js | `clamp` | game.js |
| enemy-patterns.js | `compactInPlace` | game.js |
| enemy-patterns.js | `difficultyTable` | game.js |
| enemy-patterns.js | `playSfx` | game-audio.js |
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
| cutscenes.js | `GIMMICK_BRIEFING_LINES` | game-defs.js |
| cutscenes.js | `PORTRAITS` | portraits.js |
| cutscenes.js | `commsToast` | game-defs.js |
| cutscenes.js | `commsToastPortrait` | game-defs.js |
| cutscenes.js | `commsToastText` | game-defs.js |
| cutscenes.js | `csName` | game-defs.js |
| cutscenes.js | `csPortrait` | game-defs.js |
| cutscenes.js | `csText` | game-defs.js |
| cutscenes.js | `cutsceneEl` | game-defs.js |
| cutscenes.js | `gimmicksForStage` | game-defs.js |
| cutscenes.js | `state` | game.js |
| game-audio.js | `BGM_FILE` | game-defs.js |
| game-audio.js | `clamp` | game.js |
| game-audio.js | `ctx` | game-defs.js |
| game-audio.js | `currentTheme` | game.js |
| game-audio.js | `drawRandom` | game.js |
| game-audio.js | `frameGf` | game.js |
| game-audio.js | `playing` | opening.js |
| game-audio.js | `profile` | game.js |
| game-audio.js | `saveProfile` | game.js |
| game-audio.js | `state` | game.js |
| game.js | `AOI_PURIFIED_LINE` | game-defs.js |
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
| game.js | `SCENES` | cutscenes.js |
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
| game.js | `advanceScene` | cutscenes.js |
| game.js | `aimedAngle` | enemy-patterns.js |
| game.js | `appVersionEl` | game-pwa.js |
| game.js | `applyVolumeSettings` | game-audio.js |
| game.js | `audioState` | game-audio.js |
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
| game.js | `briefingLines` | cutscenes.js |
| game.js | `cancelScene` | cutscenes.js |
| game.js | `canvas` | game-defs.js |
| game.js | `castAoi` | game-defs.js |
| game.js | `castGreeting` | game-defs.js |
| game.js | `castMira` | game-defs.js |
| game.js | `comboEl` | game-defs.js |
| game.js | `continueButton` | game-defs.js |
| game.js | `controlModeSelect` | game-defs.js |
| game.js | `csSkip` | game-defs.js |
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
| game.js | `endScene` | cutscenes.js |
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
| game.js | `ensureAudio` | game-audio.js |
| game.js | `ensureDeveloperPortal` | game-pwa.js |
| game.js | `exportSaveButton` | game-pwa.js |
| game.js | `exportSaveData` | game-pwa.js |
| game.js | `fireFan` | enemy-patterns.js |
| game.js | `fireHomingOrb` | enemy-patterns.js |
| game.js | `fireRing` | enemy-patterns.js |
| game.js | `fireSpiralPair` | enemy-patterns.js |
| game.js | `getBgmTrack` | game-audio.js |
| game.js | `getEnemyBounds` | enemy-defs.js |
| game.js | `gimmickLevelForStage` | game-defs.js |
| game.js | `gimmicksForStage` | game-defs.js |
| game.js | `grazeEl` | game-defs.js |
| game.js | `helpButton` | game-defs.js |
| game.js | `helpClose` | game-defs.js |
| game.js | `helpPanel` | game-defs.js |
| game.js | `hideRareToast` | cutscenes.js |
| game.js | `hitsEl` | game-defs.js |
| game.js | `importSaveButton` | game-pwa.js |
| game.js | `importSaveData` | game-pwa.js |
| game.js | `importSaveFile` | game-pwa.js |
| game.js | `initSpritePipeline` | sprite-pipeline.js |
| game.js | `installAppButton` | game-pwa.js |
| game.js | `installNoiseV4` | noise-v4.js |
| game.js | `invincibleModeInput` | game-defs.js |
| game.js | `iosInstallGuide` | game-pwa.js |
| game.js | `lastCommsToastAt` | cutscenes.js |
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
| game.js | `pauseBgmForBackground` | game-audio.js |
| game.js | `pendingEnemySpawns` | enemy-defs.js |
| game.js | `persistAudioSettings` | game-audio.js |
| game.js | `phantomRewardEl` | game-defs.js |
| game.js | `playScene` | cutscenes.js |
| game.js | `playSfx` | game-audio.js |
| game.js | `playerSkinSelect` | game-defs.js |
| game.js | `portraitFor` | cutscenes.js |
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
| game.js | `resumeBgmAfterBackground` | game-audio.js |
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
| game.js | `showCommsToast` | cutscenes.js |
| game.js | `soundEnabledInput` | game-defs.js |
| game.js | `spawnEnemy` | enemy-defs.js |
| game.js | `spawnWave` | enemy-defs.js |
| game.js | `spr2Draw` | sprite-pipeline.js |
| game.js | `spr2Flash` | sprite-pipeline.js |
| game.js | `stageEl` | game-defs.js |
| game.js | `stageTransitionLines` | cutscenes.js |
| game.js | `startBgm` | game-audio.js |
| game.js | `startBurst` | enemy-patterns.js |
| game.js | `startButton` | game-defs.js |
| game.js | `stickBase` | game-defs.js |
| game.js | `stickKnob` | game-defs.js |
| game.js | `stopBgm` | game-audio.js |
| game.js | `syncBgmPlayback` | game-audio.js |
| game.js | `tickBgmFade` | game-audio.js |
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

## cutscenes.js

トップレベル関数 15 件 / トップレベル変数 11 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `bossSceneLines` | 85 | 21 |
| `briefingLines` | 188 | 11 |
| `stageTransitionLines` | 200 | 9 |
| `portraitFor` | 210 | 4 |
| `playScene` | 219 | 11 |
| `startScene` | 231 | 7 |
| `showSceneLine` | 239 | 30 |
| `sceneTyping` | 270 | 3 |
| `completeSceneLine` | 274 | 7 |
| `advanceScene` | 282 | 6 |
| `endScene` | 289 | 14 |
| `cancelScene` | 306 | 7 |
| `showCommsToast` | 321 | 11 |
| `showRareToast` | 333 | 5 |
| `hideRareToast` | 339 | 4 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `SCENE_SPEAKERS` | 16 | const |
| `SCENES` | 21 | const |
| `MOTHER_FORESHADOW_LINES` | 81 | const |
| `STAGE_BRIEFINGS` | 106 | const |
| `STAGE_CLEAR_LINES` | 164 | const |
| `STAGE_CLEAR_LINES_LATE` | 172 | const |
| `RARE_TOAST_TEXT` | 186 | const |
| `sceneState` | 215 | let |
| `sceneQueue` | 216 | const |
| `rareToastTimer` | 217 | let |
| `lastCommsToastAt` | 319 | let |

## game-audio.js

トップレベル関数 23 件 / トップレベル変数 4 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `getAudioContext` | 20 | 4 |
| `volumeFactor` | 38 | 4 |
| `getSeGain` | 43 | 9 |
| `applyVolumeSettings` | 53 | 10 |
| `persistAudioSettings` | 67 | 9 |
| `bgmTargetVolume` | 125 | 3 |
| `getBgmMasterGain` | 133 | 9 |
| `routeBgmEntry` | 152 | 19 |
| `getBgmTrack` | 172 | 27 |
| `updateBgmVolumes` | 200 | 12 |
| `desiredBgmKey` | 213 | 8 |
| `playBgmEntry` | 231 | 56 |
| `switchBgmTo` | 288 | 27 |
| `tickBgmFade` | 319 | 18 |
| `ensureAudio` | 352 | 33 |
| `startSynthBgmFallback` | 387 | 24 |
| `pauseBgmForBackground` | 427 | 9 |
| `bgmResumeWanted` | 447 | 11 |
| `resumeBgmAfterBackground` | 480 | 23 |
| `stopBgm` | 504 | 24 |
| `syncBgmPlayback` | 529 | 22 |
| `startBgm` | 552 | 3 |
| `playSfx` | 556 | 63 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `audioState` | 18 | const |
| `BGM_BASE_VOLUME` | 36 | const |
| `BGM_TRACK_FILES` | 115 | const |
| `BGM_FADE_FRAMES` | 123 | const |

## game.js

トップレベル関数 259 件 / トップレベル変数 91 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `phantomBitPos` | 535 | 7 |
| `nearestHostile` | 546 | 15 |
| `currentShip` | 562 | 3 |
| `drawRandom` | 586 | 1 |
| `detectTouchDevice` | 735 | 3 |
| `isMobileControl` | 739 | 5 |
| `updateControlModeUI` | 745 | 6 |
| `qualityLevel` | 812 | 6 |
| `qualityPreset` | 818 | 3 |
| `perfLight` | 822 | 3 |
| `qualityDisplay` | 825 | 5 |
| `qualityDebug` | 830 | 9 |
| `setQualityMode` | 839 | 23 |
| `qualityAutoSwitch` | 862 | 10 |
| `qualityAutoTick` | 877 | 73 |
| `defaultProfile` | 1101 | 18 |
| `loadProfile` | 1120 | 41 |
| `saveProfile` | 1164 | 12 |
| `checkAchievements` | 1212 | 23 |
| `unlockedAchievementCount` | 1243 | 3 |
| `phantomUnlocked` | 1247 | 3 |
| `enqueueRecordToast` | 1261 | 4 |
| `drainRecordToasts` | 1266 | 19 |
| `paintDefFor` | 1316 | 3 |
| `paintUnlocked` | 1320 | 4 |
| `playerPalette` | 1327 | 7 |
| `selectPaint` | 1335 | 10 |
| `renderPaintSelector` | 1346 | 24 |
| `localDateKey` | 1389 | 4 |
| `seedFromString` | 1394 | 8 |
| `mulberry32` | 1403 | 9 |
| `generateDailyMissions` | 1413 | 14 |
| `ensureDaily` | 1428 | 8 |
| `addMissionProgress` | 1437 | 12 |
| `completeMission` | 1450 | 16 |
| `noteRunScore` | 1469 | 7 |
| `noteMaxCombo` | 1477 | 3 |
| `noteKill` | 1482 | 10 |
| `renderRecordsPanel` | 1493 | 82 |
| `openRecordsPanel` | 1576 | 4 |
| `debugActive` | 1608 | 3 |
| `feedDebugCodeDigit` | 1614 | 5 |
| `tryCodeInput` | 1630 | 15 |
| `applyCodeFromField` | 1656 | 5 |
| `unlockDebug` | 1662 | 21 |
| `unlockAmethystPaint` | 1688 | 11 |
| `updateDebugUI` | 1700 | 20 |
| `openDebugMenu` | 1723 | 11 |
| `closeDebugMenu` | 1735 | 7 |
| `renderDebugMenu` | 1743 | 39 |
| `stepDebugUpgrade` | 1786 | 12 |
| `startDebugStage` | 1805 | 20 |
| `noteStageReached` | 1828 | 6 |
| `drawBossPartBars` | 1838 | 18 |
| `drawBossHealthBar` | 1863 | 46 |
| `drawDebugHpNumbers` | 1914 | 31 |
| `sanitizeUpgrades` | 1951 | 8 |
| `saveProgress` | 1960 | 33 |
| `loadProgress` | 1994 | 11 |
| `updateContinueButton` | 2006 | 26 |
| `drawSprite` | 2033 | 21 |
| `spriteCenterDraw` | 2055 | 6 |
| `currentTheme` | 2062 | 7 |
| `hudText` | 2078 | 3 |
| `updateHud` | 2083 | 77 |
| `resetPlayerLoadout` | 2161 | 5 |
| `resetGame` | 2167 | 93 |
| `setBanner` | 2261 | 3 |
| `addEffect` | 2265 | 3 |
| `spawnParticles` | 2269 | 1 |
| `spawnExplosion` | 2294 | 6 |
| `addPopup` | 2300 | 4 |
| `firePlayerBullets` | 2305 | 71 |
| `queueSplitterMinis` | 2380 | 4 |
| `finalizeBombKill` | 2387 | 17 |
| `detonateBomb` | 2410 | 83 |
| `useBomb` | 2494 | 20 |
| `collide` | 2515 | 3 |
| `compactInPlace` | 2527 | 9 |
| `getPlayerBounds` | 2537 | 7 |
| `getPlayerSpriteBounds` | 2547 | 3 |
| `dropPowerup` | 2551 | 6 |
| `purificationTier` | 2562 | 3 |
| `renderPurification` | 2570 | 3 |
| `addPurification` | 2574 | 27 |
| `celebratePurified` | 2604 | 14 |
| `completePurification` | 2620 | 4 |
| `resetPurificationForStage` | 2628 | 8 |
| `onGraze` | 2644 | 33 |
| `upgradeLv` | 2679 | 3 |
| `upgradeDefFor` | 2683 | 3 |
| `bombCap` | 2689 | 3 |
| `grazeRange` | 2694 | 3 |
| `buildUpgradeOffers` | 2698 | 31 |
| `drawUpgradeIcon` | 2730 | 18 |
| `openUpgradeChoice` | 2749 | 58 |
| `closeUpgradeChoice` | 2808 | 12 |
| `applyUpgrade` | 2821 | 17 |
| `chooseUpgrade` | 2839 | 20 |
| `tickUpgradePacing` | 2868 | 38 |
| `finishUpgradeChoice` | 2907 | 19 |
| `miraSupportToast` | 2932 | 6 |
| `tickBossDesperation` | 2957 | 45 |
| `fireClawFan` | 3004 | 7 |
| `fireMotherPulseRing` | 3013 | 8 |
| `fireDesperationSpiralStep` | 3025 | 8 |
| `fireDesperationFollowup` | 3034 | 20 |
| `spawnDesperationAttack` | 3055 | 88 |
| `drawDesperationTelegraph` | 3147 | 17 |
| `meteorosLensPos` | 3188 | 7 |
| `meteorPodsAlive` | 3196 | 3 |
| `meteorIntervalFor` | 3203 | 7 |
| `laserIntervalFor` | 3211 | 5 |
| `launchMeteorBarrage` | 3230 | 29 |
| `meteorWarnOrigin` | 3263 | 7 |
| `spawnMeteorFromWarn` | 3271 | 13 |
| `destroyMeteor` | 3285 | 10 |
| `updateMeteors` | 3299 | 19 |
| `laserImpactPoint` | 3319 | 10 |
| `pointSegmentDistance` | 3330 | 7 |
| `updateMeteorosLaser` | 3342 | 53 |
| `updateMeteorosBoss` | 3396 | 52 |
| `drawMeteorTelegraphs` | 3452 | 42 |
| `drawMeteors` | 3497 | 42 |
| `drawMeteorosLaser` | 3544 | 57 |
| `drawMeteorosBoss` | 3607 | 80 |
| `setupGimmicksForStage` | 3694 | 15 |
| `gimmickActive` | 3712 | 3 |
| `spawnDebrisBlock` | 3716 | 19 |
| `debrisBlockBox` | 3736 | 3 |
| `destroyDebrisBlock` | 3744 | 12 |
| `updateGimmicks` | 3759 | 61 |
| `darkLightRadius` | 3825 | 4 |
| `drawDarkSector` | 3837 | 52 |
| `drawGravityWell` | 3894 | 24 |
| `drawShieldPlate` | 3926 | 37 |
| `drawMines` | 3967 | 12 |
| `drawDebrisBlocks` | 3980 | 35 |
| `triggerHitStop` | 4022 | 3 |
| `triggerSlowMo` | 4026 | 6 |
| `onEnemyKilled` | 4033 | 25 |
| `playerHit` | 4059 | 63 |
| `applyPowerup` | 4123 | 20 |
| `handleInputMovement` | 4144 | 21 |
| `bossFormForStage` | 4198 | 12 |
| `bossBodyBox` | 4211 | 6 |
| `bossPatternInterval` | 4218 | 9 |
| `motherPartPos` | 4235 | 3 |
| `motherPartBox` | 4239 | 5 |
| `destroyMotherPart` | 4245 | 16 |
| `bossPartBulletBox` | 4282 | 7 |
| `motherCenterBulletBox` | 4290 | 6 |
| `bossShieldedHit` | 4307 | 12 |
| `hitMotherWithBullet` | 4320 | 37 |
| `bossPartsAlive` | 4367 | 3 |
| `bossTotalMaxHp` | 4371 | 3 |
| `bossTotalHp` | 4377 | 9 |
| `bossArmHandPos` | 4387 | 7 |
| `bossPartPos` | 4395 | 8 |
| `bossArmBox` | 4404 | 9 |
| `bossPartBox` | 4414 | 11 |
| `destroyBossPart` | 4426 | 15 |
| `hitPartBossWithBullet` | 4446 | 24 |
| `updateMotherBoss` | 4471 | 31 |
| `mgArmOrigin` | 4530 | 9 |
| `bossArmBob` | 4540 | 3 |
| `bossArmPose` | 4547 | 5 |
| `bossHandPositions` | 4553 | 5 |
| `drawBossArms` | 4559 | 27 |
| `spawnBossPattern` | 4587 | 48 |
| `bossPodPositions` | 4636 | 9 |
| `spawnCruiserPattern` | 4653 | 33 |
| `fireAvatarRadial` | 4687 | 8 |
| `spawnAvatarPattern` | 4699 | 15 |
| `noiseCorePhase` | 4726 | 6 |
| `fireNoiseRadial` | 4733 | 8 |
| `fireNoiseFan` | 4742 | 6 |
| `fireNoiseAimed` | 4749 | 7 |
| `spawnNoiseCorePattern` | 4757 | 19 |
| `onNoisePhaseChange` | 4777 | 12 |
| `updateNoiseCoreBoss` | 4790 | 49 |
| `spawnMotherPattern` | 4843 | 22 |
| `updateEntities` | 4866 | 371 |
| `advanceAfterWaveClear` | 5238 | 44 |
| `startCampaignEnding` | 5295 | 25 |
| `formatPlayTime` | 5321 | 6 |
| `showEndingResults` | 5328 | 15 |
| `rushIntroLines` | 5382 | 3 |
| `startBossRush` | 5386 | 19 |
| `rushSpawnBoss` | 5406 | 20 |
| `rushOnBossDefeated` | 5427 | 20 |
| `rushFinish` | 5448 | 21 |
| `showRushResults` | 5470 | 22 |
| `resolveCollisions` | 5493 | 294 |
| `drawStarLayers` | 5788 | 27 |
| `getNebulaLayer` | 5818 | 16 |
| `drawNebulaPlanet` | 5837 | 16 |
| `getNebulaLayerFar` | 5857 | 19 |
| `drawFarMoon` | 5879 | 12 |
| `aegisHueIndex` | 5911 | 9 |
| `getAegisLayer` | 5921 | 100 |
| `drawAegisLayer` | 6022 | 12 |
| `drawNebulaBackground` | 6035 | 18 |
| `drawGridMoon` | 6056 | 18 |
| `drawGridBackground` | 6075 | 26 |
| `drawSunsetBackground` | 6102 | 31 |
| `getCrystalLayer` | 6141 | 38 |
| `drawCrystalBackground` | 6180 | 12 |
| `getGalaxyLayer` | 6200 | 41 |
| `drawAbyssBackground` | 6242 | 16 |
| `drawBackground` | 6259 | 8 |
| `drawPurificationGlitch` | 6294 | 22 |
| `drawSceneLayers` | 6317 | 8 |
| `drawPurifiedBackground` | 6326 | 49 |
| `drawDebris` | 6378 | 26 |
| `getDriftClusterLayer` | 6409 | 36 |
| `drawDriftClusters` | 6446 | 13 |
| `drawNearDebris` | 6462 | 27 |
| `drawDust` | 6492 | 21 |
| `drawFlashSprite` | 6514 | 9 |
| `drawPowerup` | 6530 | 36 |
| `drawBossNameLabel` | 6566 | 9 |
| `drawCruiserBoss` | 6576 | 41 |
| `drawAvatarBoss` | 6618 | 17 |
| `drawNoiseCoreBoss` | 6640 | 36 |
| `drawMotherBoss` | 6677 | 40 |
| `drawPlayerBullets` | 6721 | 30 |
| `drawEnemyBullets` | 6752 | 61 |
| `drawPlayerCore` | 6819 | 17 |
| `drawEntities` | 6837 | 227 |
| `drawScreenTexts` | 7065 | 174 |
| `updateDebugPanel` | 7240 | 20 |
| `gameplayGateOpen` | 7288 | 3 |
| `frame` | 7292 | 173 |
| `applyShipStats` | 7466 | 17 |
| `updateShipCards` | 7484 | 6 |
| `refreshPhantomCard` | 7496 | 15 |
| `selectShip` | 7512 | 15 |
| `renderShipPreviews` | 7528 | 28 |
| `rotateTitleGreeting` | 7566 | 7 |
| `fillTitleCastPortraits` | 7574 | 10 |
| `initTitleCast` | 7585 | 8 |
| `renderShipBars` | 7597 | 22 |
| `hexToRgb` | 7647 | 3 |
| `logoGradientColor` | 7651 | 14 |
| `drawLogoFrame` | 7666 | 44 |
| `initLogo` | 7711 | 17 |
| `applySettingsFromUI` | 7729 | 25 |
| `bindVolumeSlider` | 7759 | 10 |
| `setInGame` | 7780 | 3 |
| `startFromNewGame` | 7784 | 17 |
| `startFromSave` | 7802 | 20 |
| `startFromEndless` | 7826 | 13 |
| `restartFromGameOver` | 7840 | 14 |
| `backToTitle` | 7855 | 64 |
| `openSettings` | 7926 | 3 |
| `closeSettings` | 7929 | 4 |
| `handleStickPointer` | 8083 | 15 |
| `resetStick` | 8099 | 6 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `BUILD_VERSION` | 17 | const |
| `pwaImportFrozen` | 24 | var |
| `sprites` | 26 | const |
| `palette` | 462 | const |
| `playerSpriteMap` | 485 | const |
| `difficultyTable` | 487 | const |
| `SHIPS` | 494 | const |
| `PHANTOM_ORB_POWER_MUL` | 521 | const |
| `PHANTOM_BOLT_POWER_MUL` | 522 | const |
| `PHANTOM_ORB_TURN` | 523 | const |
| `PHANTOM_ORB_SPEED` | 524 | const |
| `PHANTOM_ORB_LIFE` | 525 | const |
| `PHANTOM_BOMB_ENEMY_DAMAGE` | 529 | const |
| `PHANTOM_BOMB_TANK_DAMAGE` | 530 | const |
| `drawRng` | 585 | const |
| `state` | 588 | const |
| `clamp` | 733 | const |
| `QUALITY_LEVELS` | 781 | const |
| `QUALITY_MODES` | 782 | const |
| `QUALITY_PRESETS` | 783 | const |
| `qualityEngine` | 789 | const |
| `QUALITY_AUTO` | 810 | const |
| `perfProbe` | 966 | const |
| `PROFILE_KEY` | 1090 | const |
| `STAT_DEFAULTS` | 1091 | const |
| `profile` | 1162 | const |
| `ACHIEVEMENTS` | 1182 | const |
| `PHANTOM_ACHIEVEMENTS_REQUIRED` | 1241 | const |
| `phantomWasUnlocked` | 1251 | let |
| `recordToastQueue` | 1258 | const |
| `recordToastBusy` | 1259 | let |
| `PAINTS` | 1292 | const |
| `playerPaletteCache` | 1325 | let |
| `MISSION_REWARD_SCORE` | 1378 | const |
| `MISSION_POOL` | 1379 | const |
| `DEBUG_UNLOCK_KEY` | 1592 | const |
| `DEBUG_CODE` | 1593 | const |
| `debugTools` | 1594 | const |
| `debugCodeBuffer` | 1612 | let |
| `SKIN_CODE` | 1623 | const |
| `CODE_FEEDBACK` | 1646 | const |
| `debugMenuResume` | 1721 | let |
| `hudMeterKeys` | 2081 | const |
| `MAX_PARTICLES` | 2268 | const |
| `DESPERATION_HP_FRAC` | 2949 | const |
| `DESPERATION_FIRST_DELAY` | 2950 | const |
| `DESPERATION_CHARGE_FRAMES` | 2951 | const |
| `DESPERATION_INTERVAL` | 2952 | const |
| `METEOR_TELEGRAPH_FRAMES` | 3173 | const |
| `METEOR_BARRAGE_INTERVAL` | 3174 | const |
| `METEOR_SPEED` | 3175 | const |
| `METEOR_HP` | 3176 | const |
| `METEOR_SCORE` | 3177 | const |
| `LASER_CHARGE_FRAMES` | 3178 | const |
| `LASER_LOCK_FRAMES` | 3179 | const |
| `LASER_FIRE_FRAMES` | 3180 | const |
| `LASER_INTERVAL` | 3181 | const |
| `LASER_HALF_WIDTH` | 3182 | const |
| `LASER_TURN_CHARGE` | 3183 | const |
| `LASER_TURN_FIRE` | 3184 | const |
| `LASER_CONE` | 3186 | const |
| `METEOROS_POD_CROP` | 3605 | const |
| `darkCanvas` | 3830 | let |
| `lastDarkRender` | 3831 | let |
| `BOSS_FORMS` | 4171 | const |
| `MG_ARM` | 4514 | const |
| `NOISE_COMPRESSION_MAX` | 4723 | const |
| `NOISE_COMPRESSION_RATE` | 4724 | const |
| `BOSS_RUSH_ORDER` | 5362 | const |
| `BOSS_RUSH_INTROS` | 5373 | const |
| `AEGIS_HUES` | 5901 | const |
| `aegisCache` | 5920 | let |
| `crystalCache` | 6140 | let |
| `galaxyCache` | 6199 | let |
| `bgPixCanvas` | 6291 | let |
| `bgPixCtx` | 6292 | let |
| `POWER_STYLE` | 6523 | const |
| `STEP_MS` | 7267 | const |
| `MAX_FRAME_MS` | 7268 | const |
| `MAX_STEPS_PER_FRAME` | 7269 | const |
| `frameLastTs` | 7270 | let |
| `frameGf` | 7279 | let |
| `TITLE_GREETINGS` | 7558 | const |
| `titleGreetingIdx` | 7564 | let |
| `LOGO_FONT` | 7625 | const |
| `LOGO_LINES` | 7639 | const |
| `LOGO_CELL` | 7643 | const |
| `LOGO_W_CELLS` | 7644 | const |
| `LOGO_H_CELLS` | 7645 | const |
| `setTouchShoot` | 8121 | const |
| `save` | 8130 | const |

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
| `safePut` | 194 | 7 |
| `fetchWithTimeout` | 202 | 9 |
| `trimRuntimeCache` | 212 | 11 |
| `scheduleRuntimeTrim` | 230 | 7 |
| `staticSnapshotOk` | 244 | 9 |
| `findRetainedStaticCache` | 267 | 14 |
| `pinShellClient` | 292 | 5 |
| `matchShell` | 308 | 14 |
| `isMainPage` | 531 | 4 |
| `serveMainNavigation` | 536 | 48 |
| `serveOtherNavigation` | 585 | 18 |
| `cdnCacheFirst` | 606 | 11 |
| `sameOriginCacheFirst` | 618 | 20 |
| `parseByteRange` | 652 | 18 |
| `serveMediaRange` | 671 | 39 |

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
| `MEDIA_WARMUP_URLS` | 172 | const |
| `CDN_WARMUP_URLS` | 174 | const |
| `CDN_ORIGIN` | 188 | const |
| `runtimeTrimScheduled` | 229 | let |
| `shellPins` | 291 | const |
