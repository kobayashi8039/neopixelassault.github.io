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
| noise-v4.js | `ENEMY_DEFS` | enemy-defs.js |
| noise-v4.js | `PURIFY_BY_TYPE` | game-defs.js |
| noise-v4.js | `SPR2` | sprite-pipeline.js |
| noise-v4.js | `SPR2_SCALE` | sprite-pipeline.js |
| noise-v4.js | `aimedAngle` | game.js |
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
| noise-v4.js | `enemyFireDensityScale` | game.js |
| noise-v4.js | `fireFan` | game.js |
| noise-v4.js | `fireHomingOrb` | game.js |
| noise-v4.js | `fireRing` | game.js |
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
| game.js | `AOI_PURIFIED_LINE` | game-defs.js |
| game.js | `BGM_FILE` | game-defs.js |
| game.js | `BOMB_ENEMY_DAMAGE` | game-defs.js |
| game.js | `BOMB_METER_SLOTS` | game-defs.js |
| game.js | `BOMB_TANK_DAMAGE` | game-defs.js |
| game.js | `BOSS_SCALE` | game-defs.js |
| game.js | `CACHE_VERSION` | sw.js |
| game.js | `CAMPAIGN_FINAL_STAGE` | game-defs.js |
| game.js | `DARK_LIGHT_BASE` | game-defs.js |
| game.js | `DARK_LIGHT_PER_PURIFY` | game-defs.js |
| game.js | `DEBRIS_CAP_BASE` | game-defs.js |
| game.js | `DEBRIS_HP_BASE` | game-defs.js |
| game.js | `DEBRIS_INTERVALS` | game-defs.js |
| game.js | `DEBRIS_PURIFY` | game-defs.js |
| game.js | `DEBRIS_SCORE` | game-defs.js |
| game.js | `ENEMY_FIRE_CROWD_MAX` | game-defs.js |
| game.js | `ENEMY_FIRE_CROWD_START` | game-defs.js |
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
| game.js | `difficultySelect` | game-defs.js |
| game.js | `endingPanel` | game-defs.js |
| game.js | `endingStatsEl` | game-defs.js |
| game.js | `endingTitleButton` | game-defs.js |
| game.js | `endlessButton` | game-defs.js |
| game.js | `enemyDispH` | enemy-defs.js |
| game.js | `enemyDrawSprite` | enemy-defs.js |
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

## game.js

トップレベル関数 352 件 / トップレベル変数 145 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `phantomBitPos` | 530 | 7 |
| `nearestHostile` | 541 | 15 |
| `currentShip` | 557 | 3 |
| `drawRandom` | 581 | 1 |
| `detectTouchDevice` | 731 | 3 |
| `isMobileControl` | 735 | 5 |
| `updateControlModeUI` | 741 | 6 |
| `getAudioContext` | 748 | 4 |
| `volumeFactor` | 766 | 4 |
| `getSeGain` | 771 | 9 |
| `applyVolumeSettings` | 781 | 10 |
| `persistAudioSettings` | 795 | 9 |
| `qualityLevel` | 865 | 6 |
| `qualityPreset` | 871 | 3 |
| `perfLight` | 875 | 3 |
| `qualityDisplay` | 878 | 5 |
| `qualityDebug` | 883 | 9 |
| `setQualityMode` | 892 | 23 |
| `qualityAutoSwitch` | 915 | 10 |
| `qualityAutoTick` | 930 | 73 |
| `bgmTargetVolume` | 1145 | 3 |
| `getBgmMasterGain` | 1153 | 9 |
| `routeBgmEntry` | 1172 | 19 |
| `getBgmTrack` | 1192 | 27 |
| `updateBgmVolumes` | 1220 | 12 |
| `desiredBgmKey` | 1233 | 8 |
| `playBgmEntry` | 1251 | 56 |
| `switchBgmTo` | 1308 | 27 |
| `tickBgmFade` | 1339 | 18 |
| `ensureAudio` | 1372 | 33 |
| `startSynthBgmFallback` | 1407 | 24 |
| `pauseBgmForBackground` | 1447 | 9 |
| `bgmResumeWanted` | 1467 | 11 |
| `resumeBgmAfterBackground` | 1500 | 23 |
| `stopBgm` | 1563 | 24 |
| `syncBgmPlayback` | 1588 | 22 |
| `startBgm` | 1611 | 3 |
| `playSfx` | 1615 | 63 |
| `defaultProfile` | 1697 | 18 |
| `loadProfile` | 1716 | 41 |
| `saveProfile` | 1760 | 12 |
| `checkAchievements` | 1808 | 23 |
| `unlockedAchievementCount` | 1839 | 3 |
| `phantomUnlocked` | 1843 | 3 |
| `enqueueRecordToast` | 1857 | 4 |
| `drainRecordToasts` | 1862 | 19 |
| `paintDefFor` | 1912 | 3 |
| `paintUnlocked` | 1916 | 4 |
| `playerPalette` | 1923 | 7 |
| `selectPaint` | 1931 | 10 |
| `renderPaintSelector` | 1942 | 24 |
| `localDateKey` | 1985 | 4 |
| `seedFromString` | 1990 | 8 |
| `mulberry32` | 1999 | 9 |
| `generateDailyMissions` | 2009 | 14 |
| `ensureDaily` | 2024 | 8 |
| `addMissionProgress` | 2033 | 12 |
| `completeMission` | 2046 | 16 |
| `noteRunScore` | 2065 | 7 |
| `noteMaxCombo` | 2073 | 3 |
| `noteKill` | 2078 | 10 |
| `renderRecordsPanel` | 2089 | 82 |
| `openRecordsPanel` | 2172 | 4 |
| `debugActive` | 2204 | 3 |
| `feedDebugCodeDigit` | 2210 | 5 |
| `tryCodeInput` | 2226 | 15 |
| `applyCodeFromField` | 2252 | 5 |
| `unlockDebug` | 2258 | 21 |
| `unlockAmethystPaint` | 2284 | 11 |
| `updateDebugUI` | 2296 | 20 |
| `openDebugMenu` | 2319 | 11 |
| `closeDebugMenu` | 2331 | 7 |
| `renderDebugMenu` | 2339 | 39 |
| `stepDebugUpgrade` | 2382 | 12 |
| `startDebugStage` | 2401 | 20 |
| `noteStageReached` | 2424 | 6 |
| `drawBossPartBars` | 2434 | 18 |
| `drawBossHealthBar` | 2459 | 46 |
| `drawDebugHpNumbers` | 2510 | 31 |
| `sanitizeUpgrades` | 2547 | 8 |
| `saveProgress` | 2556 | 33 |
| `loadProgress` | 2590 | 11 |
| `updateContinueButton` | 2602 | 26 |
| `drawSprite` | 2629 | 21 |
| `spriteCenterDraw` | 2651 | 6 |
| `currentTheme` | 2658 | 7 |
| `hudText` | 2674 | 3 |
| `updateHud` | 2679 | 77 |
| `bossSceneLines` | 2829 | 21 |
| `briefingLines` | 2932 | 11 |
| `stageTransitionLines` | 2944 | 9 |
| `portraitFor` | 2954 | 4 |
| `playScene` | 2963 | 11 |
| `startScene` | 2975 | 7 |
| `showSceneLine` | 2983 | 30 |
| `sceneTyping` | 3014 | 3 |
| `completeSceneLine` | 3018 | 7 |
| `advanceScene` | 3026 | 6 |
| `endScene` | 3033 | 14 |
| `cancelScene` | 3050 | 7 |
| `showCommsToast` | 3065 | 11 |
| `showRareToast` | 3077 | 5 |
| `hideRareToast` | 3083 | 4 |
| `resetPlayerLoadout` | 3088 | 5 |
| `resetGame` | 3094 | 93 |
| `setBanner` | 3188 | 3 |
| `addEffect` | 3192 | 3 |
| `spawnParticles` | 3196 | 1 |
| `spawnExplosion` | 3221 | 6 |
| `addPopup` | 3227 | 4 |
| `firePlayerBullets` | 3232 | 71 |
| `queueSplitterMinis` | 3307 | 4 |
| `finalizeBombKill` | 3314 | 17 |
| `detonateBomb` | 3337 | 83 |
| `useBomb` | 3421 | 20 |
| `collide` | 3442 | 3 |
| `compactInPlace` | 3454 | 9 |
| `getPlayerBounds` | 3464 | 7 |
| `getPlayerSpriteBounds` | 3474 | 3 |
| `dropPowerup` | 3478 | 6 |
| `purificationTier` | 3489 | 3 |
| `renderPurification` | 3497 | 3 |
| `addPurification` | 3501 | 27 |
| `celebratePurified` | 3531 | 14 |
| `completePurification` | 3547 | 4 |
| `resetPurificationForStage` | 3555 | 8 |
| `onGraze` | 3571 | 33 |
| `upgradeLv` | 3606 | 3 |
| `upgradeDefFor` | 3610 | 3 |
| `bombCap` | 3616 | 3 |
| `grazeRange` | 3621 | 3 |
| `buildUpgradeOffers` | 3625 | 31 |
| `drawUpgradeIcon` | 3657 | 18 |
| `openUpgradeChoice` | 3676 | 58 |
| `closeUpgradeChoice` | 3735 | 12 |
| `applyUpgrade` | 3748 | 17 |
| `chooseUpgrade` | 3766 | 20 |
| `tickUpgradePacing` | 3795 | 38 |
| `finishUpgradeChoice` | 3834 | 19 |
| `miraSupportToast` | 3859 | 6 |
| `tickBossDesperation` | 3884 | 45 |
| `fireClawFan` | 3931 | 7 |
| `fireMotherPulseRing` | 3940 | 8 |
| `fireDesperationSpiralStep` | 3952 | 8 |
| `fireDesperationFollowup` | 3961 | 20 |
| `spawnDesperationAttack` | 3982 | 88 |
| `drawDesperationTelegraph` | 4074 | 17 |
| `meteorosLensPos` | 4115 | 7 |
| `meteorPodsAlive` | 4123 | 3 |
| `meteorIntervalFor` | 4130 | 7 |
| `laserIntervalFor` | 4138 | 5 |
| `launchMeteorBarrage` | 4157 | 29 |
| `meteorWarnOrigin` | 4190 | 7 |
| `spawnMeteorFromWarn` | 4198 | 13 |
| `destroyMeteor` | 4212 | 10 |
| `updateMeteors` | 4226 | 19 |
| `laserImpactPoint` | 4246 | 10 |
| `pointSegmentDistance` | 4257 | 7 |
| `updateMeteorosLaser` | 4269 | 53 |
| `updateMeteorosBoss` | 4323 | 52 |
| `drawMeteorTelegraphs` | 4379 | 42 |
| `drawMeteors` | 4424 | 42 |
| `drawMeteorosLaser` | 4471 | 57 |
| `drawMeteorosBoss` | 4534 | 80 |
| `setupGimmicksForStage` | 4621 | 15 |
| `gimmickActive` | 4639 | 3 |
| `spawnDebrisBlock` | 4643 | 19 |
| `debrisBlockBox` | 4663 | 3 |
| `destroyDebrisBlock` | 4671 | 12 |
| `updateGimmicks` | 4686 | 61 |
| `darkLightRadius` | 4752 | 4 |
| `drawDarkSector` | 4764 | 52 |
| `drawGravityWell` | 4821 | 24 |
| `drawShieldPlate` | 4853 | 37 |
| `drawMines` | 4894 | 12 |
| `drawDebrisBlocks` | 4907 | 35 |
| `triggerHitStop` | 4949 | 3 |
| `triggerSlowMo` | 4953 | 6 |
| `onEnemyKilled` | 4960 | 25 |
| `playerHit` | 4986 | 63 |
| `applyPowerup` | 5050 | 20 |
| `handleInputMovement` | 5071 | 21 |
| `bossFormForStage` | 5125 | 12 |
| `bossBodyBox` | 5138 | 6 |
| `bossPatternInterval` | 5145 | 9 |
| `motherPartPos` | 5162 | 3 |
| `motherPartBox` | 5166 | 5 |
| `destroyMotherPart` | 5172 | 16 |
| `bossPartBulletBox` | 5209 | 7 |
| `motherCenterBulletBox` | 5217 | 6 |
| `bossShieldedHit` | 5234 | 12 |
| `hitMotherWithBullet` | 5247 | 37 |
| `bossPartsAlive` | 5294 | 3 |
| `bossTotalMaxHp` | 5298 | 3 |
| `bossTotalHp` | 5304 | 9 |
| `bossArmHandPos` | 5314 | 7 |
| `bossPartPos` | 5322 | 8 |
| `bossArmBox` | 5331 | 9 |
| `bossPartBox` | 5341 | 11 |
| `destroyBossPart` | 5353 | 15 |
| `hitPartBossWithBullet` | 5373 | 24 |
| `updateMotherBoss` | 5398 | 31 |
| `mgArmOrigin` | 5457 | 9 |
| `bossArmBob` | 5467 | 3 |
| `bossArmPose` | 5474 | 5 |
| `bossHandPositions` | 5480 | 5 |
| `drawBossArms` | 5486 | 27 |
| `spawnBossPattern` | 5514 | 48 |
| `bossPodPositions` | 5563 | 9 |
| `spawnCruiserPattern` | 5580 | 33 |
| `fireAvatarRadial` | 5614 | 8 |
| `spawnAvatarPattern` | 5626 | 15 |
| `noiseCorePhase` | 5653 | 6 |
| `fireNoiseRadial` | 5660 | 8 |
| `fireNoiseFan` | 5669 | 6 |
| `fireNoiseAimed` | 5676 | 7 |
| `spawnNoiseCorePattern` | 5684 | 19 |
| `onNoisePhaseChange` | 5704 | 12 |
| `updateNoiseCoreBoss` | 5717 | 49 |
| `spawnMotherPattern` | 5770 | 22 |
| `updateDiver` | 5797 | 39 |
| `enemyBulletKind` | 5863 | 3 |
| `enemyBulletHitSize` | 5867 | 3 |
| `enemyShot` | 5871 | 4 |
| `enemyFireDensityScale` | 5884 | 5 |
| `aimedAngle` | 5890 | 3 |
| `fireFan` | 5897 | 7 |
| `fireRing` | 5906 | 5 |
| `fireHomingOrb` | 5914 | 7 |
| `fireSpiralPair` | 5924 | 5 |
| `startBurst` | 5934 | 6 |
| `processBurst` | 5941 | 14 |
| `marginBounce` | 5956 | 6 |
| `updateKamikaze` | 5963 | 44 |
| `explodeKamikaze` | 6012 | 12 |
| `updateBat` | 6025 | 19 |
| `updateHopper` | 6045 | 20 |
| `updateOrbiter` | 6066 | 7 |
| `updateMineLayer` | 6074 | 13 |
| `updateTornado` | 6088 | 12 |
| `updateShieldMite` | 6101 | 5 |
| `updateJellyfish` | 6107 | 5 |
| `updateCrystalMoth` | 6113 | 5 |
| `updatePrismTurret` | 6119 | 24 |
| `updateCrabWalker` | 6144 | 17 |
| `updateCrystalSerpent` | 6162 | 17 |
| `updateMines` | 6190 | 7 |
| `destroyMine` | 6198 | 10 |
| `updateEntities` | 6209 | 371 |
| `advanceAfterWaveClear` | 6581 | 44 |
| `startCampaignEnding` | 6638 | 25 |
| `formatPlayTime` | 6664 | 6 |
| `showEndingResults` | 6671 | 15 |
| `rushIntroLines` | 6725 | 3 |
| `startBossRush` | 6729 | 19 |
| `rushSpawnBoss` | 6749 | 20 |
| `rushOnBossDefeated` | 6770 | 20 |
| `rushFinish` | 6791 | 21 |
| `showRushResults` | 6813 | 22 |
| `resolveCollisions` | 6836 | 294 |
| `drawStarLayers` | 7131 | 27 |
| `getNebulaLayer` | 7161 | 16 |
| `drawNebulaPlanet` | 7180 | 16 |
| `getNebulaLayerFar` | 7200 | 19 |
| `drawFarMoon` | 7222 | 12 |
| `aegisHueIndex` | 7254 | 9 |
| `getAegisLayer` | 7264 | 100 |
| `drawAegisLayer` | 7365 | 12 |
| `drawNebulaBackground` | 7378 | 18 |
| `drawGridMoon` | 7399 | 18 |
| `drawGridBackground` | 7418 | 26 |
| `drawSunsetBackground` | 7445 | 31 |
| `getCrystalLayer` | 7484 | 38 |
| `drawCrystalBackground` | 7523 | 12 |
| `getGalaxyLayer` | 7543 | 41 |
| `drawAbyssBackground` | 7585 | 16 |
| `drawBackground` | 7602 | 8 |
| `drawPurificationGlitch` | 7637 | 22 |
| `drawSceneLayers` | 7660 | 8 |
| `drawPurifiedBackground` | 7669 | 49 |
| `drawDebris` | 7721 | 26 |
| `getDriftClusterLayer` | 7752 | 36 |
| `drawDriftClusters` | 7789 | 13 |
| `drawNearDebris` | 7805 | 27 |
| `drawDust` | 7835 | 21 |
| `drawFlashSprite` | 7857 | 9 |
| `drawPowerup` | 7873 | 36 |
| `drawBossNameLabel` | 7909 | 9 |
| `drawCruiserBoss` | 7919 | 41 |
| `drawAvatarBoss` | 7961 | 17 |
| `drawNoiseCoreBoss` | 7983 | 36 |
| `drawMotherBoss` | 8020 | 40 |
| `drawPlayerBullets` | 8064 | 30 |
| `drawEnemyBullets` | 8095 | 61 |
| `drawPlayerCore` | 8162 | 17 |
| `drawEntities` | 8180 | 227 |
| `drawScreenTexts` | 8408 | 174 |
| `updateDebugPanel` | 8583 | 20 |
| `gameplayGateOpen` | 8631 | 3 |
| `frame` | 8635 | 173 |
| `applyShipStats` | 8809 | 17 |
| `updateShipCards` | 8827 | 6 |
| `refreshPhantomCard` | 8839 | 15 |
| `selectShip` | 8855 | 15 |
| `renderShipPreviews` | 8871 | 28 |
| `rotateTitleGreeting` | 8909 | 7 |
| `fillTitleCastPortraits` | 8917 | 10 |
| `initTitleCast` | 8928 | 8 |
| `renderShipBars` | 8940 | 22 |
| `hexToRgb` | 8990 | 3 |
| `logoGradientColor` | 8994 | 14 |
| `drawLogoFrame` | 9009 | 44 |
| `initLogo` | 9054 | 17 |
| `applySettingsFromUI` | 9072 | 25 |
| `bindVolumeSlider` | 9102 | 10 |
| `setInGame` | 9123 | 3 |
| `startFromNewGame` | 9127 | 17 |
| `startFromSave` | 9145 | 20 |
| `startFromEndless` | 9169 | 13 |
| `restartFromGameOver` | 9183 | 14 |
| `backToTitle` | 9198 | 64 |
| `openSettings` | 9269 | 3 |
| `closeSettings` | 9272 | 4 |
| `handleStickPointer` | 9426 | 15 |
| `resetStick` | 9442 | 6 |
| `loadPortraitsDeferred` | 9561 | 18 |
| `ensureDeveloperPortal` | 9582 | 13 |
| `setSaveDataFeedback` | 9638 | 3 |
| `pwaWritesFrozen` | 9650 | 3 |
| `pwaStartLocked` | 9667 | 3 |
| `setPwaStartButtonsDisabled` | 9681 | 5 |
| `releasePwaApplyLock` | 9687 | 8 |
| `pwaRunInProgress` | 9702 | 12 |
| `refreshPwaUpdateNotice` | 9715 | 10 |
| `pwaIsStandalone` | 9854 | 3 |
| `pwaIsIos` | 9858 | 4 |
| `refreshInstallButton` | 9863 | 7 |
| `pwaHeartbeatKey` | 9952 | 3 |
| `pwaWriteHeartbeat` | 9955 | 3 |
| `pwaClearHeartbeat` | 9958 | 3 |
| `pwaCountOtherLiveTabs` | 9964 | 20 |
| `pwaRollCall` | 9988 | 19 |
| `pwaOtherTabsPresent` | 10009 | 7 |
| `exportSaveData` | 10041 | 23 |
| `pwaIsPlainObject` | 10086 | 3 |
| `pwaIsIntInRange` | 10089 | 3 |
| `pwaIsNumberInRange` | 10092 | 3 |
| `validateImportedRunSave` | 10096 | 19 |
| `validateImportedProfile` | 10116 | 63 |
| `validateSaveImport` | 10184 | 31 |
| `performSaveImport` | 10227 | 80 |
| `importSaveData` | 10308 | 28 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `BUILD_VERSION` | 12 | const |
| `pwaImportFrozen` | 19 | var |
| `sprites` | 21 | const |
| `palette` | 457 | const |
| `playerSpriteMap` | 480 | const |
| `difficultyTable` | 482 | const |
| `SHIPS` | 489 | const |
| `PHANTOM_ORB_POWER_MUL` | 516 | const |
| `PHANTOM_BOLT_POWER_MUL` | 517 | const |
| `PHANTOM_ORB_TURN` | 518 | const |
| `PHANTOM_ORB_SPEED` | 519 | const |
| `PHANTOM_ORB_LIFE` | 520 | const |
| `PHANTOM_BOMB_ENEMY_DAMAGE` | 524 | const |
| `PHANTOM_BOMB_TANK_DAMAGE` | 525 | const |
| `drawRng` | 580 | const |
| `state` | 583 | const |
| `audioState` | 728 | const |
| `clamp` | 729 | const |
| `BGM_BASE_VOLUME` | 764 | const |
| `QUALITY_LEVELS` | 834 | const |
| `QUALITY_MODES` | 835 | const |
| `QUALITY_PRESETS` | 836 | const |
| `qualityEngine` | 842 | const |
| `QUALITY_AUTO` | 863 | const |
| `perfProbe` | 1019 | const |
| `BGM_TRACK_FILES` | 1135 | const |
| `BGM_FADE_FRAMES` | 1143 | const |
| `PROFILE_KEY` | 1686 | const |
| `STAT_DEFAULTS` | 1687 | const |
| `profile` | 1758 | const |
| `ACHIEVEMENTS` | 1778 | const |
| `PHANTOM_ACHIEVEMENTS_REQUIRED` | 1837 | const |
| `phantomWasUnlocked` | 1847 | let |
| `recordToastQueue` | 1854 | const |
| `recordToastBusy` | 1855 | let |
| `PAINTS` | 1888 | const |
| `playerPaletteCache` | 1921 | let |
| `MISSION_REWARD_SCORE` | 1974 | const |
| `MISSION_POOL` | 1975 | const |
| `DEBUG_UNLOCK_KEY` | 2188 | const |
| `DEBUG_CODE` | 2189 | const |
| `debugTools` | 2190 | const |
| `debugCodeBuffer` | 2208 | let |
| `SKIN_CODE` | 2219 | const |
| `CODE_FEEDBACK` | 2242 | const |
| `debugMenuResume` | 2317 | let |
| `hudMeterKeys` | 2677 | const |
| `SCENE_SPEAKERS` | 2760 | const |
| `SCENES` | 2765 | const |
| `MOTHER_FORESHADOW_LINES` | 2825 | const |
| `STAGE_BRIEFINGS` | 2850 | const |
| `STAGE_CLEAR_LINES` | 2908 | const |
| `STAGE_CLEAR_LINES_LATE` | 2916 | const |
| `RARE_TOAST_TEXT` | 2930 | const |
| `sceneState` | 2959 | let |
| `sceneQueue` | 2960 | const |
| `rareToastTimer` | 2961 | let |
| `lastCommsToastAt` | 3063 | let |
| `MAX_PARTICLES` | 3195 | const |
| `DESPERATION_HP_FRAC` | 3876 | const |
| `DESPERATION_FIRST_DELAY` | 3877 | const |
| `DESPERATION_CHARGE_FRAMES` | 3878 | const |
| `DESPERATION_INTERVAL` | 3879 | const |
| `METEOR_TELEGRAPH_FRAMES` | 4100 | const |
| `METEOR_BARRAGE_INTERVAL` | 4101 | const |
| `METEOR_SPEED` | 4102 | const |
| `METEOR_HP` | 4103 | const |
| `METEOR_SCORE` | 4104 | const |
| `LASER_CHARGE_FRAMES` | 4105 | const |
| `LASER_LOCK_FRAMES` | 4106 | const |
| `LASER_FIRE_FRAMES` | 4107 | const |
| `LASER_INTERVAL` | 4108 | const |
| `LASER_HALF_WIDTH` | 4109 | const |
| `LASER_TURN_CHARGE` | 4110 | const |
| `LASER_TURN_FIRE` | 4111 | const |
| `LASER_CONE` | 4113 | const |
| `METEOROS_POD_CROP` | 4532 | const |
| `darkCanvas` | 4757 | let |
| `lastDarkRender` | 4758 | let |
| `BOSS_FORMS` | 5098 | const |
| `MG_ARM` | 5441 | const |
| `NOISE_COMPRESSION_MAX` | 5650 | const |
| `NOISE_COMPRESSION_RATE` | 5651 | const |
| `EB_KINDS` | 5856 | const |
| `CUSTOM_UPDATERS` | 6180 | const |
| `BOSS_RUSH_ORDER` | 6705 | const |
| `BOSS_RUSH_INTROS` | 6716 | const |
| `AEGIS_HUES` | 7244 | const |
| `aegisCache` | 7263 | let |
| `crystalCache` | 7483 | let |
| `galaxyCache` | 7542 | let |
| `bgPixCanvas` | 7634 | let |
| `bgPixCtx` | 7635 | let |
| `POWER_STYLE` | 7866 | const |
| `STEP_MS` | 8610 | const |
| `MAX_FRAME_MS` | 8611 | const |
| `MAX_STEPS_PER_FRAME` | 8612 | const |
| `frameLastTs` | 8613 | let |
| `frameGf` | 8622 | let |
| `TITLE_GREETINGS` | 8901 | const |
| `titleGreetingIdx` | 8907 | let |
| `LOGO_FONT` | 8968 | const |
| `LOGO_LINES` | 8982 | const |
| `LOGO_CELL` | 8986 | const |
| `LOGO_W_CELLS` | 8987 | const |
| `LOGO_H_CELLS` | 8988 | const |
| `setTouchShoot` | 9464 | const |
| `save` | 9473 | const |
| `deferredPortraitsStarted` | 9559 | let |
| `deferredPortraitsLoaded` | 9560 | let |
| `deferredPortalStarted` | 9580 | let |
| `deferredPortalLoaded` | 9581 | let |
| `PWA_SAVE_FORMAT` | 9618 | const |
| `PWA_SAVE_FORMAT_VERSION` | 9619 | const |
| `PWA_KNOWN_KEYS` | 9623 | const |
| `appVersionEl` | 9625 | const |
| `installAppButton` | 9626 | const |
| `exportSaveButton` | 9627 | const |
| `importSaveButton` | 9628 | const |
| `importSaveFile` | 9629 | const |
| `saveDataFeedback` | 9630 | const |
| `pwaUpdateNotice` | 9631 | const |
| `pwaUpdateButton` | 9632 | const |
| `pwaUpdateDismiss` | 9633 | const |
| `iosInstallGuide` | 9634 | const |
| `pwaWaitingWorker` | 9659 | let |
| `pwaUpdateDismissed` | 9660 | let |
| `pwaReloadArmed` | 9661 | let |
| `pwaUpdateApplying` | 9666 | let |
| `PWA_APPLY_TIMEOUT_MS` | 9675 | const |
| `pwaApplyTimer` | 9676 | let |
| `pwaUpdateTextEl` | 9677 | const |
| `PWA_UPDATE_DEFAULT_TEXT` | 9678 | const |
| `pwaUpdateNoticeTextOverride` | 9679 | let |
| `pwaVersionWarningEl` | 9824 | const |
| `deferredInstallPrompt` | 9852 | let |
| `PWA_TAB_HEARTBEAT_PREFIX` | 9937 | const |
| `PWA_TAB_HEARTBEAT_MS` | 9938 | const |
| `PWA_TAB_STALE_MS` | 9939 | const |
| `PWA_TAB_PRUNE_MS` | 9940 | const |
| `PWA_ROLL_CALL_TIMEOUT_MS` | 9941 | const |
| `pwaTabId` | 9942 | const |
| `pwaChannel` | 9943 | let |
| `PWA_IMPORT_MAX_BYTES` | 10083 | const |
| `PWA_IMPORT_NUMBER_CAP` | 10084 | const |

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
| `safePut` | 190 | 7 |
| `fetchWithTimeout` | 198 | 9 |
| `trimRuntimeCache` | 208 | 11 |
| `scheduleRuntimeTrim` | 226 | 7 |
| `staticSnapshotOk` | 240 | 9 |
| `findRetainedStaticCache` | 263 | 14 |
| `pinShellClient` | 288 | 5 |
| `matchShell` | 304 | 14 |
| `isMainPage` | 527 | 4 |
| `serveMainNavigation` | 532 | 48 |
| `serveOtherNavigation` | 581 | 18 |
| `cdnCacheFirst` | 602 | 11 |
| `sameOriginCacheFirst` | 614 | 20 |
| `parseByteRange` | 648 | 18 |
| `serveMediaRange` | 667 | 39 |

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
| `MEDIA_WARMUP_URLS` | 168 | const |
| `CDN_WARMUP_URLS` | 170 | const |
| `CDN_ORIGIN` | 184 | const |
| `runtimeTrimScheduled` | 225 | let |
| `shellPins` | 287 | const |
