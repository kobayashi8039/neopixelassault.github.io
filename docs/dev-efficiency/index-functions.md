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
| game.js | `initSpritePipeline` | sprite-pipeline.js |
| game.js | `installNoiseV4` | noise-v4.js |
| game.js | `invincibleModeInput` | game-defs.js |
| game.js | `legacySprEntry` | sprite-pipeline.js |
| game.js | `lifeMeter` | game-defs.js |
| game.js | `livesEl` | game-defs.js |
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
| game.js | `qualityInput` | game-defs.js |
| game.js | `recordsButton` | game-defs.js |
| game.js | `recordsClose` | game-defs.js |
| game.js | `recordsPanel` | game-defs.js |
| game.js | `rushPanel` | game-defs.js |
| game.js | `rushStatsEl` | game-defs.js |
| game.js | `rushSubEl` | game-defs.js |
| game.js | `rushTitleButton` | game-defs.js |
| game.js | `rushTitleEl` | game-defs.js |
| game.js | `scoreEl` | game-defs.js |
| game.js | `screenShakeInput` | game-defs.js |
| game.js | `seVolumeInput` | game-defs.js |
| game.js | `seVolumeVal` | game-defs.js |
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

## game.js

トップレベル関数 324 件 / トップレベル変数 143 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `phantomBitPos` | 531 | 7 |
| `nearestHostile` | 542 | 15 |
| `currentShip` | 558 | 3 |
| `drawRandom` | 582 | 1 |
| `detectTouchDevice` | 732 | 3 |
| `isMobileControl` | 736 | 5 |
| `updateControlModeUI` | 742 | 6 |
| `getAudioContext` | 749 | 4 |
| `volumeFactor` | 767 | 4 |
| `getSeGain` | 772 | 9 |
| `applyVolumeSettings` | 782 | 10 |
| `persistAudioSettings` | 796 | 9 |
| `qualityLevel` | 866 | 6 |
| `qualityPreset` | 872 | 3 |
| `perfLight` | 876 | 3 |
| `qualityDisplay` | 879 | 5 |
| `qualityDebug` | 884 | 9 |
| `setQualityMode` | 893 | 23 |
| `qualityAutoSwitch` | 916 | 10 |
| `qualityAutoTick` | 931 | 73 |
| `bgmTargetVolume` | 1146 | 3 |
| `getBgmMasterGain` | 1154 | 9 |
| `routeBgmEntry` | 1173 | 19 |
| `getBgmTrack` | 1193 | 27 |
| `updateBgmVolumes` | 1221 | 12 |
| `desiredBgmKey` | 1234 | 8 |
| `playBgmEntry` | 1252 | 56 |
| `switchBgmTo` | 1309 | 27 |
| `tickBgmFade` | 1340 | 18 |
| `ensureAudio` | 1373 | 33 |
| `startSynthBgmFallback` | 1408 | 24 |
| `pauseBgmForBackground` | 1448 | 9 |
| `bgmResumeWanted` | 1468 | 11 |
| `resumeBgmAfterBackground` | 1501 | 23 |
| `stopBgm` | 1564 | 24 |
| `syncBgmPlayback` | 1589 | 22 |
| `startBgm` | 1612 | 3 |
| `playSfx` | 1616 | 63 |
| `defaultProfile` | 1698 | 18 |
| `loadProfile` | 1717 | 41 |
| `saveProfile` | 1761 | 12 |
| `checkAchievements` | 1809 | 23 |
| `unlockedAchievementCount` | 1840 | 3 |
| `phantomUnlocked` | 1844 | 3 |
| `enqueueRecordToast` | 1858 | 4 |
| `drainRecordToasts` | 1863 | 19 |
| `paintDefFor` | 1913 | 3 |
| `paintUnlocked` | 1917 | 4 |
| `playerPalette` | 1924 | 7 |
| `selectPaint` | 1932 | 10 |
| `renderPaintSelector` | 1943 | 24 |
| `localDateKey` | 1986 | 4 |
| `seedFromString` | 1991 | 8 |
| `mulberry32` | 2000 | 9 |
| `generateDailyMissions` | 2010 | 14 |
| `ensureDaily` | 2025 | 8 |
| `addMissionProgress` | 2034 | 12 |
| `completeMission` | 2047 | 16 |
| `noteRunScore` | 2066 | 7 |
| `noteMaxCombo` | 2074 | 3 |
| `noteKill` | 2079 | 10 |
| `renderRecordsPanel` | 2090 | 82 |
| `openRecordsPanel` | 2173 | 4 |
| `debugActive` | 2205 | 3 |
| `feedDebugCodeDigit` | 2211 | 5 |
| `tryCodeInput` | 2227 | 15 |
| `applyCodeFromField` | 2253 | 5 |
| `unlockDebug` | 2259 | 21 |
| `unlockAmethystPaint` | 2285 | 11 |
| `updateDebugUI` | 2297 | 20 |
| `openDebugMenu` | 2320 | 11 |
| `closeDebugMenu` | 2332 | 7 |
| `renderDebugMenu` | 2340 | 39 |
| `stepDebugUpgrade` | 2383 | 12 |
| `startDebugStage` | 2402 | 20 |
| `noteStageReached` | 2425 | 6 |
| `drawBossPartBars` | 2435 | 18 |
| `drawBossHealthBar` | 2460 | 46 |
| `drawDebugHpNumbers` | 2511 | 31 |
| `sanitizeUpgrades` | 2548 | 8 |
| `saveProgress` | 2557 | 33 |
| `loadProgress` | 2591 | 11 |
| `updateContinueButton` | 2603 | 26 |
| `drawSprite` | 2630 | 21 |
| `spriteCenterDraw` | 2652 | 6 |
| `currentTheme` | 2659 | 7 |
| `hudText` | 2675 | 3 |
| `updateHud` | 2680 | 77 |
| `bossSceneLines` | 2830 | 21 |
| `briefingLines` | 2933 | 11 |
| `stageTransitionLines` | 2945 | 9 |
| `portraitFor` | 2955 | 4 |
| `playScene` | 2964 | 11 |
| `startScene` | 2976 | 7 |
| `showSceneLine` | 2984 | 30 |
| `sceneTyping` | 3015 | 3 |
| `completeSceneLine` | 3019 | 7 |
| `advanceScene` | 3027 | 6 |
| `endScene` | 3034 | 14 |
| `cancelScene` | 3051 | 7 |
| `showCommsToast` | 3066 | 11 |
| `showRareToast` | 3078 | 5 |
| `hideRareToast` | 3084 | 4 |
| `resetPlayerLoadout` | 3089 | 5 |
| `resetGame` | 3095 | 93 |
| `setBanner` | 3189 | 3 |
| `addEffect` | 3193 | 3 |
| `spawnParticles` | 3197 | 1 |
| `spawnExplosion` | 3222 | 6 |
| `addPopup` | 3228 | 4 |
| `firePlayerBullets` | 3233 | 71 |
| `queueSplitterMinis` | 3308 | 4 |
| `finalizeBombKill` | 3315 | 17 |
| `detonateBomb` | 3338 | 83 |
| `useBomb` | 3422 | 20 |
| `collide` | 3443 | 3 |
| `compactInPlace` | 3455 | 9 |
| `getPlayerBounds` | 3465 | 7 |
| `getPlayerSpriteBounds` | 3475 | 3 |
| `dropPowerup` | 3479 | 6 |
| `purificationTier` | 3490 | 3 |
| `renderPurification` | 3498 | 3 |
| `addPurification` | 3502 | 27 |
| `celebratePurified` | 3532 | 14 |
| `completePurification` | 3548 | 4 |
| `resetPurificationForStage` | 3556 | 8 |
| `onGraze` | 3572 | 33 |
| `upgradeLv` | 3607 | 3 |
| `upgradeDefFor` | 3611 | 3 |
| `bombCap` | 3617 | 3 |
| `grazeRange` | 3622 | 3 |
| `buildUpgradeOffers` | 3626 | 31 |
| `drawUpgradeIcon` | 3658 | 18 |
| `openUpgradeChoice` | 3677 | 58 |
| `closeUpgradeChoice` | 3736 | 12 |
| `applyUpgrade` | 3749 | 17 |
| `chooseUpgrade` | 3767 | 20 |
| `tickUpgradePacing` | 3796 | 38 |
| `finishUpgradeChoice` | 3835 | 19 |
| `miraSupportToast` | 3860 | 6 |
| `tickBossDesperation` | 3885 | 45 |
| `fireClawFan` | 3932 | 7 |
| `fireMotherPulseRing` | 3941 | 8 |
| `fireDesperationSpiralStep` | 3953 | 8 |
| `fireDesperationFollowup` | 3962 | 20 |
| `spawnDesperationAttack` | 3983 | 88 |
| `drawDesperationTelegraph` | 4075 | 17 |
| `meteorosLensPos` | 4116 | 7 |
| `meteorPodsAlive` | 4124 | 3 |
| `meteorIntervalFor` | 4131 | 7 |
| `laserIntervalFor` | 4139 | 5 |
| `launchMeteorBarrage` | 4158 | 29 |
| `meteorWarnOrigin` | 4191 | 7 |
| `spawnMeteorFromWarn` | 4199 | 13 |
| `destroyMeteor` | 4213 | 10 |
| `updateMeteors` | 4227 | 19 |
| `laserImpactPoint` | 4247 | 10 |
| `pointSegmentDistance` | 4258 | 7 |
| `updateMeteorosLaser` | 4270 | 53 |
| `updateMeteorosBoss` | 4324 | 52 |
| `drawMeteorTelegraphs` | 4380 | 42 |
| `drawMeteors` | 4425 | 42 |
| `drawMeteorosLaser` | 4472 | 57 |
| `drawMeteorosBoss` | 4535 | 80 |
| `setupGimmicksForStage` | 4622 | 15 |
| `gimmickActive` | 4640 | 3 |
| `spawnDebrisBlock` | 4644 | 19 |
| `debrisBlockBox` | 4664 | 3 |
| `destroyDebrisBlock` | 4672 | 12 |
| `updateGimmicks` | 4687 | 61 |
| `darkLightRadius` | 4753 | 4 |
| `drawDarkSector` | 4765 | 52 |
| `drawGravityWell` | 4822 | 24 |
| `drawShieldPlate` | 4854 | 37 |
| `drawMines` | 4895 | 12 |
| `drawDebrisBlocks` | 4908 | 35 |
| `triggerHitStop` | 4950 | 3 |
| `triggerSlowMo` | 4954 | 6 |
| `onEnemyKilled` | 4961 | 25 |
| `playerHit` | 4987 | 63 |
| `applyPowerup` | 5051 | 20 |
| `handleInputMovement` | 5072 | 21 |
| `bossFormForStage` | 5126 | 12 |
| `bossBodyBox` | 5139 | 6 |
| `bossPatternInterval` | 5146 | 9 |
| `motherPartPos` | 5163 | 3 |
| `motherPartBox` | 5167 | 5 |
| `destroyMotherPart` | 5173 | 16 |
| `bossPartBulletBox` | 5210 | 7 |
| `motherCenterBulletBox` | 5218 | 6 |
| `bossShieldedHit` | 5235 | 12 |
| `hitMotherWithBullet` | 5248 | 37 |
| `bossPartsAlive` | 5295 | 3 |
| `bossTotalMaxHp` | 5299 | 3 |
| `bossTotalHp` | 5305 | 9 |
| `bossArmHandPos` | 5315 | 7 |
| `bossPartPos` | 5323 | 8 |
| `bossArmBox` | 5332 | 9 |
| `bossPartBox` | 5342 | 11 |
| `destroyBossPart` | 5354 | 15 |
| `hitPartBossWithBullet` | 5374 | 24 |
| `updateMotherBoss` | 5399 | 31 |
| `mgArmOrigin` | 5458 | 9 |
| `bossArmBob` | 5468 | 3 |
| `bossArmPose` | 5475 | 5 |
| `bossHandPositions` | 5481 | 5 |
| `drawBossArms` | 5487 | 27 |
| `spawnBossPattern` | 5515 | 48 |
| `bossPodPositions` | 5564 | 9 |
| `spawnCruiserPattern` | 5581 | 33 |
| `fireAvatarRadial` | 5615 | 8 |
| `spawnAvatarPattern` | 5627 | 15 |
| `noiseCorePhase` | 5654 | 6 |
| `fireNoiseRadial` | 5661 | 8 |
| `fireNoiseFan` | 5670 | 6 |
| `fireNoiseAimed` | 5677 | 7 |
| `spawnNoiseCorePattern` | 5685 | 19 |
| `onNoisePhaseChange` | 5705 | 12 |
| `updateNoiseCoreBoss` | 5718 | 49 |
| `spawnMotherPattern` | 5771 | 22 |
| `updateEntities` | 5794 | 371 |
| `advanceAfterWaveClear` | 6166 | 44 |
| `startCampaignEnding` | 6223 | 25 |
| `formatPlayTime` | 6249 | 6 |
| `showEndingResults` | 6256 | 15 |
| `rushIntroLines` | 6310 | 3 |
| `startBossRush` | 6314 | 19 |
| `rushSpawnBoss` | 6334 | 20 |
| `rushOnBossDefeated` | 6355 | 20 |
| `rushFinish` | 6376 | 21 |
| `showRushResults` | 6398 | 22 |
| `resolveCollisions` | 6421 | 294 |
| `drawStarLayers` | 6716 | 27 |
| `getNebulaLayer` | 6746 | 16 |
| `drawNebulaPlanet` | 6765 | 16 |
| `getNebulaLayerFar` | 6785 | 19 |
| `drawFarMoon` | 6807 | 12 |
| `aegisHueIndex` | 6839 | 9 |
| `getAegisLayer` | 6849 | 100 |
| `drawAegisLayer` | 6950 | 12 |
| `drawNebulaBackground` | 6963 | 18 |
| `drawGridMoon` | 6984 | 18 |
| `drawGridBackground` | 7003 | 26 |
| `drawSunsetBackground` | 7030 | 31 |
| `getCrystalLayer` | 7069 | 38 |
| `drawCrystalBackground` | 7108 | 12 |
| `getGalaxyLayer` | 7128 | 41 |
| `drawAbyssBackground` | 7170 | 16 |
| `drawBackground` | 7187 | 8 |
| `drawPurificationGlitch` | 7222 | 22 |
| `drawSceneLayers` | 7245 | 8 |
| `drawPurifiedBackground` | 7254 | 49 |
| `drawDebris` | 7306 | 26 |
| `getDriftClusterLayer` | 7337 | 36 |
| `drawDriftClusters` | 7374 | 13 |
| `drawNearDebris` | 7390 | 27 |
| `drawDust` | 7420 | 21 |
| `drawFlashSprite` | 7442 | 9 |
| `drawPowerup` | 7458 | 36 |
| `drawBossNameLabel` | 7494 | 9 |
| `drawCruiserBoss` | 7504 | 41 |
| `drawAvatarBoss` | 7546 | 17 |
| `drawNoiseCoreBoss` | 7568 | 36 |
| `drawMotherBoss` | 7605 | 40 |
| `drawPlayerBullets` | 7649 | 30 |
| `drawEnemyBullets` | 7680 | 61 |
| `drawPlayerCore` | 7747 | 17 |
| `drawEntities` | 7765 | 227 |
| `drawScreenTexts` | 7993 | 174 |
| `updateDebugPanel` | 8168 | 20 |
| `gameplayGateOpen` | 8216 | 3 |
| `frame` | 8220 | 173 |
| `applyShipStats` | 8394 | 17 |
| `updateShipCards` | 8412 | 6 |
| `refreshPhantomCard` | 8424 | 15 |
| `selectShip` | 8440 | 15 |
| `renderShipPreviews` | 8456 | 28 |
| `rotateTitleGreeting` | 8494 | 7 |
| `fillTitleCastPortraits` | 8502 | 10 |
| `initTitleCast` | 8513 | 8 |
| `renderShipBars` | 8525 | 22 |
| `hexToRgb` | 8575 | 3 |
| `logoGradientColor` | 8579 | 14 |
| `drawLogoFrame` | 8594 | 44 |
| `initLogo` | 8639 | 17 |
| `applySettingsFromUI` | 8657 | 25 |
| `bindVolumeSlider` | 8687 | 10 |
| `setInGame` | 8708 | 3 |
| `startFromNewGame` | 8712 | 17 |
| `startFromSave` | 8730 | 20 |
| `startFromEndless` | 8754 | 13 |
| `restartFromGameOver` | 8768 | 14 |
| `backToTitle` | 8783 | 64 |
| `openSettings` | 8854 | 3 |
| `closeSettings` | 8857 | 4 |
| `handleStickPointer` | 9011 | 15 |
| `resetStick` | 9027 | 6 |
| `loadPortraitsDeferred` | 9146 | 18 |
| `ensureDeveloperPortal` | 9167 | 13 |
| `setSaveDataFeedback` | 9223 | 3 |
| `pwaWritesFrozen` | 9235 | 3 |
| `pwaStartLocked` | 9252 | 3 |
| `setPwaStartButtonsDisabled` | 9266 | 5 |
| `releasePwaApplyLock` | 9272 | 8 |
| `pwaRunInProgress` | 9287 | 12 |
| `refreshPwaUpdateNotice` | 9300 | 10 |
| `pwaIsStandalone` | 9439 | 3 |
| `pwaIsIos` | 9443 | 4 |
| `refreshInstallButton` | 9448 | 7 |
| `pwaHeartbeatKey` | 9537 | 3 |
| `pwaWriteHeartbeat` | 9540 | 3 |
| `pwaClearHeartbeat` | 9543 | 3 |
| `pwaCountOtherLiveTabs` | 9549 | 20 |
| `pwaRollCall` | 9573 | 19 |
| `pwaOtherTabsPresent` | 9594 | 7 |
| `exportSaveData` | 9626 | 23 |
| `pwaIsPlainObject` | 9671 | 3 |
| `pwaIsIntInRange` | 9674 | 3 |
| `pwaIsNumberInRange` | 9677 | 3 |
| `validateImportedRunSave` | 9681 | 19 |
| `validateImportedProfile` | 9701 | 63 |
| `validateSaveImport` | 9769 | 31 |
| `performSaveImport` | 9812 | 80 |
| `importSaveData` | 9893 | 28 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `BUILD_VERSION` | 13 | const |
| `pwaImportFrozen` | 20 | var |
| `sprites` | 22 | const |
| `palette` | 458 | const |
| `playerSpriteMap` | 481 | const |
| `difficultyTable` | 483 | const |
| `SHIPS` | 490 | const |
| `PHANTOM_ORB_POWER_MUL` | 517 | const |
| `PHANTOM_BOLT_POWER_MUL` | 518 | const |
| `PHANTOM_ORB_TURN` | 519 | const |
| `PHANTOM_ORB_SPEED` | 520 | const |
| `PHANTOM_ORB_LIFE` | 521 | const |
| `PHANTOM_BOMB_ENEMY_DAMAGE` | 525 | const |
| `PHANTOM_BOMB_TANK_DAMAGE` | 526 | const |
| `drawRng` | 581 | const |
| `state` | 584 | const |
| `audioState` | 729 | const |
| `clamp` | 730 | const |
| `BGM_BASE_VOLUME` | 765 | const |
| `QUALITY_LEVELS` | 835 | const |
| `QUALITY_MODES` | 836 | const |
| `QUALITY_PRESETS` | 837 | const |
| `qualityEngine` | 843 | const |
| `QUALITY_AUTO` | 864 | const |
| `perfProbe` | 1020 | const |
| `BGM_TRACK_FILES` | 1136 | const |
| `BGM_FADE_FRAMES` | 1144 | const |
| `PROFILE_KEY` | 1687 | const |
| `STAT_DEFAULTS` | 1688 | const |
| `profile` | 1759 | const |
| `ACHIEVEMENTS` | 1779 | const |
| `PHANTOM_ACHIEVEMENTS_REQUIRED` | 1838 | const |
| `phantomWasUnlocked` | 1848 | let |
| `recordToastQueue` | 1855 | const |
| `recordToastBusy` | 1856 | let |
| `PAINTS` | 1889 | const |
| `playerPaletteCache` | 1922 | let |
| `MISSION_REWARD_SCORE` | 1975 | const |
| `MISSION_POOL` | 1976 | const |
| `DEBUG_UNLOCK_KEY` | 2189 | const |
| `DEBUG_CODE` | 2190 | const |
| `debugTools` | 2191 | const |
| `debugCodeBuffer` | 2209 | let |
| `SKIN_CODE` | 2220 | const |
| `CODE_FEEDBACK` | 2243 | const |
| `debugMenuResume` | 2318 | let |
| `hudMeterKeys` | 2678 | const |
| `SCENE_SPEAKERS` | 2761 | const |
| `SCENES` | 2766 | const |
| `MOTHER_FORESHADOW_LINES` | 2826 | const |
| `STAGE_BRIEFINGS` | 2851 | const |
| `STAGE_CLEAR_LINES` | 2909 | const |
| `STAGE_CLEAR_LINES_LATE` | 2917 | const |
| `RARE_TOAST_TEXT` | 2931 | const |
| `sceneState` | 2960 | let |
| `sceneQueue` | 2961 | const |
| `rareToastTimer` | 2962 | let |
| `lastCommsToastAt` | 3064 | let |
| `MAX_PARTICLES` | 3196 | const |
| `DESPERATION_HP_FRAC` | 3877 | const |
| `DESPERATION_FIRST_DELAY` | 3878 | const |
| `DESPERATION_CHARGE_FRAMES` | 3879 | const |
| `DESPERATION_INTERVAL` | 3880 | const |
| `METEOR_TELEGRAPH_FRAMES` | 4101 | const |
| `METEOR_BARRAGE_INTERVAL` | 4102 | const |
| `METEOR_SPEED` | 4103 | const |
| `METEOR_HP` | 4104 | const |
| `METEOR_SCORE` | 4105 | const |
| `LASER_CHARGE_FRAMES` | 4106 | const |
| `LASER_LOCK_FRAMES` | 4107 | const |
| `LASER_FIRE_FRAMES` | 4108 | const |
| `LASER_INTERVAL` | 4109 | const |
| `LASER_HALF_WIDTH` | 4110 | const |
| `LASER_TURN_CHARGE` | 4111 | const |
| `LASER_TURN_FIRE` | 4112 | const |
| `LASER_CONE` | 4114 | const |
| `METEOROS_POD_CROP` | 4533 | const |
| `darkCanvas` | 4758 | let |
| `lastDarkRender` | 4759 | let |
| `BOSS_FORMS` | 5099 | const |
| `MG_ARM` | 5442 | const |
| `NOISE_COMPRESSION_MAX` | 5651 | const |
| `NOISE_COMPRESSION_RATE` | 5652 | const |
| `BOSS_RUSH_ORDER` | 6290 | const |
| `BOSS_RUSH_INTROS` | 6301 | const |
| `AEGIS_HUES` | 6829 | const |
| `aegisCache` | 6848 | let |
| `crystalCache` | 7068 | let |
| `galaxyCache` | 7127 | let |
| `bgPixCanvas` | 7219 | let |
| `bgPixCtx` | 7220 | let |
| `POWER_STYLE` | 7451 | const |
| `STEP_MS` | 8195 | const |
| `MAX_FRAME_MS` | 8196 | const |
| `MAX_STEPS_PER_FRAME` | 8197 | const |
| `frameLastTs` | 8198 | let |
| `frameGf` | 8207 | let |
| `TITLE_GREETINGS` | 8486 | const |
| `titleGreetingIdx` | 8492 | let |
| `LOGO_FONT` | 8553 | const |
| `LOGO_LINES` | 8567 | const |
| `LOGO_CELL` | 8571 | const |
| `LOGO_W_CELLS` | 8572 | const |
| `LOGO_H_CELLS` | 8573 | const |
| `setTouchShoot` | 9049 | const |
| `save` | 9058 | const |
| `deferredPortraitsStarted` | 9144 | let |
| `deferredPortraitsLoaded` | 9145 | let |
| `deferredPortalStarted` | 9165 | let |
| `deferredPortalLoaded` | 9166 | let |
| `PWA_SAVE_FORMAT` | 9203 | const |
| `PWA_SAVE_FORMAT_VERSION` | 9204 | const |
| `PWA_KNOWN_KEYS` | 9208 | const |
| `appVersionEl` | 9210 | const |
| `installAppButton` | 9211 | const |
| `exportSaveButton` | 9212 | const |
| `importSaveButton` | 9213 | const |
| `importSaveFile` | 9214 | const |
| `saveDataFeedback` | 9215 | const |
| `pwaUpdateNotice` | 9216 | const |
| `pwaUpdateButton` | 9217 | const |
| `pwaUpdateDismiss` | 9218 | const |
| `iosInstallGuide` | 9219 | const |
| `pwaWaitingWorker` | 9244 | let |
| `pwaUpdateDismissed` | 9245 | let |
| `pwaReloadArmed` | 9246 | let |
| `pwaUpdateApplying` | 9251 | let |
| `PWA_APPLY_TIMEOUT_MS` | 9260 | const |
| `pwaApplyTimer` | 9261 | let |
| `pwaUpdateTextEl` | 9262 | const |
| `PWA_UPDATE_DEFAULT_TEXT` | 9263 | const |
| `pwaUpdateNoticeTextOverride` | 9264 | let |
| `pwaVersionWarningEl` | 9409 | const |
| `deferredInstallPrompt` | 9437 | let |
| `PWA_TAB_HEARTBEAT_PREFIX` | 9522 | const |
| `PWA_TAB_HEARTBEAT_MS` | 9523 | const |
| `PWA_TAB_STALE_MS` | 9524 | const |
| `PWA_TAB_PRUNE_MS` | 9525 | const |
| `PWA_ROLL_CALL_TIMEOUT_MS` | 9526 | const |
| `pwaTabId` | 9527 | const |
| `pwaChannel` | 9528 | let |
| `PWA_IMPORT_MAX_BYTES` | 9668 | const |
| `PWA_IMPORT_NUMBER_CAP` | 9669 | const |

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
| `safePut` | 191 | 7 |
| `fetchWithTimeout` | 199 | 9 |
| `trimRuntimeCache` | 209 | 11 |
| `scheduleRuntimeTrim` | 227 | 7 |
| `staticSnapshotOk` | 241 | 9 |
| `findRetainedStaticCache` | 264 | 14 |
| `pinShellClient` | 289 | 5 |
| `matchShell` | 305 | 14 |
| `isMainPage` | 528 | 4 |
| `serveMainNavigation` | 533 | 48 |
| `serveOtherNavigation` | 582 | 18 |
| `cdnCacheFirst` | 603 | 11 |
| `sameOriginCacheFirst` | 615 | 20 |
| `parseByteRange` | 649 | 18 |
| `serveMediaRange` | 668 | 39 |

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
| `MEDIA_WARMUP_URLS` | 169 | const |
| `CDN_WARMUP_URLS` | 171 | const |
| `CDN_ORIGIN` | 185 | const |
| `runtimeTrimScheduled` | 226 | let |
| `shellPins` | 288 | const |
