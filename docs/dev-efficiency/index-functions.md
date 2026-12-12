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
| boss-meteoros.js | `SPR2` | sprite-pipeline.js |
| boss-meteoros.js | `addPopup` | game.js |
| boss-meteoros.js | `bossPartPos` | game.js |
| boss-meteoros.js | `canvas` | game-defs.js |
| boss-meteoros.js | `clamp` | game.js |
| boss-meteoros.js | `compactInPlace` | game.js |
| boss-meteoros.js | `ctx` | game-defs.js |
| boss-meteoros.js | `difficultyTable` | game.js |
| boss-meteoros.js | `enemyShot` | enemy-patterns.js |
| boss-meteoros.js | `getPlayerBounds` | game.js |
| boss-meteoros.js | `playSfx` | game-audio.js |
| boss-meteoros.js | `playerHit` | game.js |
| boss-meteoros.js | `qualityPreset` | game.js |
| boss-meteoros.js | `save` | game.js |
| boss-meteoros.js | `spawnEnemy` | enemy-defs.js |
| boss-meteoros.js | `spawnExplosion` | game.js |
| boss-meteoros.js | `spawnParticles` | game.js |
| boss-meteoros.js | `spr2Draw` | sprite-pipeline.js |
| boss-meteoros.js | `spr2Flash` | sprite-pipeline.js |
| boss-meteoros.js | `state` | game.js |
| boss-meteoros.js | `tickBossDesperation` | game.js |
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
| game.js | `destroyMeteor` | boss-meteoros.js |
| game.js | `destroyMine` | enemy-patterns.js |
| game.js | `difficultySelect` | game-defs.js |
| game.js | `drawMeteorTelegraphs` | boss-meteoros.js |
| game.js | `drawMeteorosBoss` | boss-meteoros.js |
| game.js | `drawMeteors` | boss-meteoros.js |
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
| game.js | `launchMeteorBarrage` | boss-meteoros.js |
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
| game.js | `updateMeteorosBoss` | boss-meteoros.js |
| game.js | `updateMeteors` | boss-meteoros.js |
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

## boss-meteoros.js

トップレベル関数 17 件 / トップレベル変数 14 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `meteorosLensPos` | 37 | 7 |
| `meteorPodsAlive` | 45 | 3 |
| `meteorIntervalFor` | 52 | 7 |
| `laserIntervalFor` | 60 | 5 |
| `launchMeteorBarrage` | 79 | 29 |
| `meteorWarnOrigin` | 112 | 7 |
| `spawnMeteorFromWarn` | 120 | 13 |
| `destroyMeteor` | 134 | 10 |
| `updateMeteors` | 148 | 19 |
| `laserImpactPoint` | 168 | 10 |
| `pointSegmentDistance` | 179 | 7 |
| `updateMeteorosLaser` | 191 | 53 |
| `updateMeteorosBoss` | 245 | 52 |
| `drawMeteorTelegraphs` | 301 | 42 |
| `drawMeteors` | 346 | 42 |
| `drawMeteorosLaser` | 393 | 57 |
| `drawMeteorosBoss` | 456 | 80 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `METEOR_TELEGRAPH_FRAMES` | 22 | const |
| `METEOR_BARRAGE_INTERVAL` | 23 | const |
| `METEOR_SPEED` | 24 | const |
| `METEOR_HP` | 25 | const |
| `METEOR_SCORE` | 26 | const |
| `LASER_CHARGE_FRAMES` | 27 | const |
| `LASER_LOCK_FRAMES` | 28 | const |
| `LASER_FIRE_FRAMES` | 29 | const |
| `LASER_INTERVAL` | 30 | const |
| `LASER_HALF_WIDTH` | 31 | const |
| `LASER_TURN_CHARGE` | 32 | const |
| `LASER_TURN_FIRE` | 33 | const |
| `LASER_CONE` | 35 | const |
| `METEOROS_POD_CROP` | 454 | const |

## game.js

トップレベル関数 242 件 / トップレベル変数 77 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `phantomBitPos` | 536 | 7 |
| `nearestHostile` | 547 | 15 |
| `currentShip` | 563 | 3 |
| `drawRandom` | 587 | 1 |
| `detectTouchDevice` | 736 | 3 |
| `isMobileControl` | 740 | 5 |
| `updateControlModeUI` | 746 | 6 |
| `qualityLevel` | 813 | 6 |
| `qualityPreset` | 819 | 3 |
| `perfLight` | 823 | 3 |
| `qualityDisplay` | 826 | 5 |
| `qualityDebug` | 831 | 9 |
| `setQualityMode` | 840 | 23 |
| `qualityAutoSwitch` | 863 | 10 |
| `qualityAutoTick` | 878 | 73 |
| `defaultProfile` | 1102 | 18 |
| `loadProfile` | 1121 | 41 |
| `saveProfile` | 1165 | 12 |
| `checkAchievements` | 1213 | 23 |
| `unlockedAchievementCount` | 1244 | 3 |
| `phantomUnlocked` | 1248 | 3 |
| `enqueueRecordToast` | 1262 | 4 |
| `drainRecordToasts` | 1267 | 19 |
| `paintDefFor` | 1317 | 3 |
| `paintUnlocked` | 1321 | 4 |
| `playerPalette` | 1328 | 7 |
| `selectPaint` | 1336 | 10 |
| `renderPaintSelector` | 1347 | 24 |
| `localDateKey` | 1390 | 4 |
| `seedFromString` | 1395 | 8 |
| `mulberry32` | 1404 | 9 |
| `generateDailyMissions` | 1414 | 14 |
| `ensureDaily` | 1429 | 8 |
| `addMissionProgress` | 1438 | 12 |
| `completeMission` | 1451 | 16 |
| `noteRunScore` | 1470 | 7 |
| `noteMaxCombo` | 1478 | 3 |
| `noteKill` | 1483 | 10 |
| `renderRecordsPanel` | 1494 | 82 |
| `openRecordsPanel` | 1577 | 4 |
| `debugActive` | 1609 | 3 |
| `feedDebugCodeDigit` | 1615 | 5 |
| `tryCodeInput` | 1631 | 15 |
| `applyCodeFromField` | 1657 | 5 |
| `unlockDebug` | 1663 | 21 |
| `unlockAmethystPaint` | 1689 | 11 |
| `updateDebugUI` | 1701 | 20 |
| `openDebugMenu` | 1724 | 11 |
| `closeDebugMenu` | 1736 | 7 |
| `renderDebugMenu` | 1744 | 39 |
| `stepDebugUpgrade` | 1787 | 12 |
| `startDebugStage` | 1806 | 20 |
| `noteStageReached` | 1829 | 6 |
| `drawBossPartBars` | 1839 | 18 |
| `drawBossHealthBar` | 1864 | 46 |
| `drawDebugHpNumbers` | 1915 | 31 |
| `sanitizeUpgrades` | 1952 | 8 |
| `saveProgress` | 1961 | 33 |
| `loadProgress` | 1995 | 11 |
| `updateContinueButton` | 2007 | 26 |
| `drawSprite` | 2034 | 21 |
| `spriteCenterDraw` | 2056 | 6 |
| `currentTheme` | 2063 | 7 |
| `hudText` | 2079 | 3 |
| `updateHud` | 2084 | 77 |
| `resetPlayerLoadout` | 2162 | 5 |
| `resetGame` | 2168 | 93 |
| `setBanner` | 2262 | 3 |
| `addEffect` | 2266 | 3 |
| `spawnParticles` | 2270 | 1 |
| `spawnExplosion` | 2295 | 6 |
| `addPopup` | 2301 | 4 |
| `firePlayerBullets` | 2306 | 71 |
| `queueSplitterMinis` | 2381 | 4 |
| `finalizeBombKill` | 2388 | 17 |
| `detonateBomb` | 2411 | 83 |
| `useBomb` | 2495 | 20 |
| `collide` | 2516 | 3 |
| `compactInPlace` | 2528 | 9 |
| `getPlayerBounds` | 2538 | 7 |
| `getPlayerSpriteBounds` | 2548 | 3 |
| `dropPowerup` | 2552 | 6 |
| `purificationTier` | 2563 | 3 |
| `renderPurification` | 2571 | 3 |
| `addPurification` | 2575 | 27 |
| `celebratePurified` | 2605 | 14 |
| `completePurification` | 2621 | 4 |
| `resetPurificationForStage` | 2629 | 8 |
| `onGraze` | 2645 | 33 |
| `upgradeLv` | 2680 | 3 |
| `upgradeDefFor` | 2684 | 3 |
| `bombCap` | 2690 | 3 |
| `grazeRange` | 2695 | 3 |
| `buildUpgradeOffers` | 2699 | 31 |
| `drawUpgradeIcon` | 2731 | 18 |
| `openUpgradeChoice` | 2750 | 58 |
| `closeUpgradeChoice` | 2809 | 12 |
| `applyUpgrade` | 2822 | 17 |
| `chooseUpgrade` | 2840 | 20 |
| `tickUpgradePacing` | 2869 | 38 |
| `finishUpgradeChoice` | 2908 | 19 |
| `miraSupportToast` | 2933 | 6 |
| `tickBossDesperation` | 2958 | 45 |
| `fireClawFan` | 3005 | 7 |
| `fireMotherPulseRing` | 3014 | 8 |
| `fireDesperationSpiralStep` | 3026 | 8 |
| `fireDesperationFollowup` | 3035 | 20 |
| `spawnDesperationAttack` | 3056 | 88 |
| `drawDesperationTelegraph` | 3148 | 17 |
| `setupGimmicksForStage` | 3172 | 15 |
| `gimmickActive` | 3190 | 3 |
| `spawnDebrisBlock` | 3194 | 19 |
| `debrisBlockBox` | 3214 | 3 |
| `destroyDebrisBlock` | 3222 | 12 |
| `updateGimmicks` | 3237 | 61 |
| `darkLightRadius` | 3303 | 4 |
| `drawDarkSector` | 3315 | 52 |
| `drawGravityWell` | 3372 | 24 |
| `drawShieldPlate` | 3404 | 37 |
| `drawMines` | 3445 | 12 |
| `drawDebrisBlocks` | 3458 | 35 |
| `triggerHitStop` | 3500 | 3 |
| `triggerSlowMo` | 3504 | 6 |
| `onEnemyKilled` | 3511 | 25 |
| `playerHit` | 3537 | 63 |
| `applyPowerup` | 3601 | 20 |
| `handleInputMovement` | 3622 | 21 |
| `bossFormForStage` | 3676 | 12 |
| `bossBodyBox` | 3689 | 6 |
| `bossPatternInterval` | 3696 | 9 |
| `motherPartPos` | 3713 | 3 |
| `motherPartBox` | 3717 | 5 |
| `destroyMotherPart` | 3723 | 16 |
| `bossPartBulletBox` | 3760 | 7 |
| `motherCenterBulletBox` | 3768 | 6 |
| `bossShieldedHit` | 3785 | 12 |
| `hitMotherWithBullet` | 3798 | 37 |
| `bossPartsAlive` | 3845 | 3 |
| `bossTotalMaxHp` | 3849 | 3 |
| `bossTotalHp` | 3855 | 9 |
| `bossArmHandPos` | 3865 | 7 |
| `bossPartPos` | 3873 | 8 |
| `bossArmBox` | 3882 | 9 |
| `bossPartBox` | 3892 | 11 |
| `destroyBossPart` | 3904 | 15 |
| `hitPartBossWithBullet` | 3924 | 24 |
| `updateMotherBoss` | 3949 | 31 |
| `mgArmOrigin` | 4008 | 9 |
| `bossArmBob` | 4018 | 3 |
| `bossArmPose` | 4025 | 5 |
| `bossHandPositions` | 4031 | 5 |
| `drawBossArms` | 4037 | 27 |
| `spawnBossPattern` | 4065 | 48 |
| `bossPodPositions` | 4114 | 9 |
| `spawnCruiserPattern` | 4131 | 33 |
| `fireAvatarRadial` | 4165 | 8 |
| `spawnAvatarPattern` | 4177 | 15 |
| `noiseCorePhase` | 4204 | 6 |
| `fireNoiseRadial` | 4211 | 8 |
| `fireNoiseFan` | 4220 | 6 |
| `fireNoiseAimed` | 4227 | 7 |
| `spawnNoiseCorePattern` | 4235 | 19 |
| `onNoisePhaseChange` | 4255 | 12 |
| `updateNoiseCoreBoss` | 4268 | 49 |
| `spawnMotherPattern` | 4321 | 22 |
| `updateEntities` | 4344 | 371 |
| `advanceAfterWaveClear` | 4716 | 44 |
| `startCampaignEnding` | 4773 | 25 |
| `formatPlayTime` | 4799 | 6 |
| `showEndingResults` | 4806 | 15 |
| `rushIntroLines` | 4860 | 3 |
| `startBossRush` | 4864 | 19 |
| `rushSpawnBoss` | 4884 | 20 |
| `rushOnBossDefeated` | 4905 | 20 |
| `rushFinish` | 4926 | 21 |
| `showRushResults` | 4948 | 22 |
| `resolveCollisions` | 4971 | 294 |
| `drawStarLayers` | 5266 | 27 |
| `getNebulaLayer` | 5296 | 16 |
| `drawNebulaPlanet` | 5315 | 16 |
| `getNebulaLayerFar` | 5335 | 19 |
| `drawFarMoon` | 5357 | 12 |
| `aegisHueIndex` | 5389 | 9 |
| `getAegisLayer` | 5399 | 100 |
| `drawAegisLayer` | 5500 | 12 |
| `drawNebulaBackground` | 5513 | 18 |
| `drawGridMoon` | 5534 | 18 |
| `drawGridBackground` | 5553 | 26 |
| `drawSunsetBackground` | 5580 | 31 |
| `getCrystalLayer` | 5619 | 38 |
| `drawCrystalBackground` | 5658 | 12 |
| `getGalaxyLayer` | 5678 | 41 |
| `drawAbyssBackground` | 5720 | 16 |
| `drawBackground` | 5737 | 8 |
| `drawPurificationGlitch` | 5772 | 22 |
| `drawSceneLayers` | 5795 | 8 |
| `drawPurifiedBackground` | 5804 | 49 |
| `drawDebris` | 5856 | 26 |
| `getDriftClusterLayer` | 5887 | 36 |
| `drawDriftClusters` | 5924 | 13 |
| `drawNearDebris` | 5940 | 27 |
| `drawDust` | 5970 | 21 |
| `drawFlashSprite` | 5992 | 9 |
| `drawPowerup` | 6008 | 36 |
| `drawBossNameLabel` | 6044 | 9 |
| `drawCruiserBoss` | 6054 | 41 |
| `drawAvatarBoss` | 6096 | 17 |
| `drawNoiseCoreBoss` | 6118 | 36 |
| `drawMotherBoss` | 6155 | 40 |
| `drawPlayerBullets` | 6199 | 30 |
| `drawEnemyBullets` | 6230 | 61 |
| `drawPlayerCore` | 6297 | 17 |
| `drawEntities` | 6315 | 227 |
| `drawScreenTexts` | 6543 | 174 |
| `updateDebugPanel` | 6718 | 20 |
| `gameplayGateOpen` | 6766 | 3 |
| `frame` | 6770 | 173 |
| `applyShipStats` | 6944 | 17 |
| `updateShipCards` | 6962 | 6 |
| `refreshPhantomCard` | 6974 | 15 |
| `selectShip` | 6990 | 15 |
| `renderShipPreviews` | 7006 | 28 |
| `rotateTitleGreeting` | 7044 | 7 |
| `fillTitleCastPortraits` | 7052 | 10 |
| `initTitleCast` | 7063 | 8 |
| `renderShipBars` | 7075 | 22 |
| `hexToRgb` | 7125 | 3 |
| `logoGradientColor` | 7129 | 14 |
| `drawLogoFrame` | 7144 | 44 |
| `initLogo` | 7189 | 17 |
| `applySettingsFromUI` | 7207 | 25 |
| `bindVolumeSlider` | 7237 | 10 |
| `setInGame` | 7258 | 3 |
| `startFromNewGame` | 7262 | 17 |
| `startFromSave` | 7280 | 20 |
| `startFromEndless` | 7304 | 13 |
| `restartFromGameOver` | 7318 | 14 |
| `backToTitle` | 7333 | 64 |
| `openSettings` | 7404 | 3 |
| `closeSettings` | 7407 | 4 |
| `handleStickPointer` | 7561 | 15 |
| `resetStick` | 7577 | 6 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `BUILD_VERSION` | 18 | const |
| `pwaImportFrozen` | 25 | var |
| `sprites` | 27 | const |
| `palette` | 463 | const |
| `playerSpriteMap` | 486 | const |
| `difficultyTable` | 488 | const |
| `SHIPS` | 495 | const |
| `PHANTOM_ORB_POWER_MUL` | 522 | const |
| `PHANTOM_BOLT_POWER_MUL` | 523 | const |
| `PHANTOM_ORB_TURN` | 524 | const |
| `PHANTOM_ORB_SPEED` | 525 | const |
| `PHANTOM_ORB_LIFE` | 526 | const |
| `PHANTOM_BOMB_ENEMY_DAMAGE` | 530 | const |
| `PHANTOM_BOMB_TANK_DAMAGE` | 531 | const |
| `drawRng` | 586 | const |
| `state` | 589 | const |
| `clamp` | 734 | const |
| `QUALITY_LEVELS` | 782 | const |
| `QUALITY_MODES` | 783 | const |
| `QUALITY_PRESETS` | 784 | const |
| `qualityEngine` | 790 | const |
| `QUALITY_AUTO` | 811 | const |
| `perfProbe` | 967 | const |
| `PROFILE_KEY` | 1091 | const |
| `STAT_DEFAULTS` | 1092 | const |
| `profile` | 1163 | const |
| `ACHIEVEMENTS` | 1183 | const |
| `PHANTOM_ACHIEVEMENTS_REQUIRED` | 1242 | const |
| `phantomWasUnlocked` | 1252 | let |
| `recordToastQueue` | 1259 | const |
| `recordToastBusy` | 1260 | let |
| `PAINTS` | 1293 | const |
| `playerPaletteCache` | 1326 | let |
| `MISSION_REWARD_SCORE` | 1379 | const |
| `MISSION_POOL` | 1380 | const |
| `DEBUG_UNLOCK_KEY` | 1593 | const |
| `DEBUG_CODE` | 1594 | const |
| `debugTools` | 1595 | const |
| `debugCodeBuffer` | 1613 | let |
| `SKIN_CODE` | 1624 | const |
| `CODE_FEEDBACK` | 1647 | const |
| `debugMenuResume` | 1722 | let |
| `hudMeterKeys` | 2082 | const |
| `MAX_PARTICLES` | 2269 | const |
| `DESPERATION_HP_FRAC` | 2950 | const |
| `DESPERATION_FIRST_DELAY` | 2951 | const |
| `DESPERATION_CHARGE_FRAMES` | 2952 | const |
| `DESPERATION_INTERVAL` | 2953 | const |
| `darkCanvas` | 3308 | let |
| `lastDarkRender` | 3309 | let |
| `BOSS_FORMS` | 3649 | const |
| `MG_ARM` | 3992 | const |
| `NOISE_COMPRESSION_MAX` | 4201 | const |
| `NOISE_COMPRESSION_RATE` | 4202 | const |
| `BOSS_RUSH_ORDER` | 4840 | const |
| `BOSS_RUSH_INTROS` | 4851 | const |
| `AEGIS_HUES` | 5379 | const |
| `aegisCache` | 5398 | let |
| `crystalCache` | 5618 | let |
| `galaxyCache` | 5677 | let |
| `bgPixCanvas` | 5769 | let |
| `bgPixCtx` | 5770 | let |
| `POWER_STYLE` | 6001 | const |
| `STEP_MS` | 6745 | const |
| `MAX_FRAME_MS` | 6746 | const |
| `MAX_STEPS_PER_FRAME` | 6747 | const |
| `frameLastTs` | 6748 | let |
| `frameGf` | 6757 | let |
| `TITLE_GREETINGS` | 7036 | const |
| `titleGreetingIdx` | 7042 | let |
| `LOGO_FONT` | 7103 | const |
| `LOGO_LINES` | 7117 | const |
| `LOGO_CELL` | 7121 | const |
| `LOGO_W_CELLS` | 7122 | const |
| `LOGO_H_CELLS` | 7123 | const |
| `setTouchShoot` | 7599 | const |
| `save` | 7608 | const |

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
| `safePut` | 195 | 7 |
| `fetchWithTimeout` | 203 | 9 |
| `trimRuntimeCache` | 213 | 11 |
| `scheduleRuntimeTrim` | 231 | 7 |
| `staticSnapshotOk` | 245 | 9 |
| `findRetainedStaticCache` | 268 | 14 |
| `pinShellClient` | 293 | 5 |
| `matchShell` | 309 | 14 |
| `isMainPage` | 532 | 4 |
| `serveMainNavigation` | 537 | 48 |
| `serveOtherNavigation` | 586 | 18 |
| `cdnCacheFirst` | 607 | 11 |
| `sameOriginCacheFirst` | 619 | 20 |
| `parseByteRange` | 653 | 18 |
| `serveMediaRange` | 672 | 39 |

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
| `MEDIA_WARMUP_URLS` | 173 | const |
| `CDN_WARMUP_URLS` | 175 | const |
| `CDN_ORIGIN` | 189 | const |
| `runtimeTrimScheduled` | 230 | let |
| `shellPins` | 292 | const |
