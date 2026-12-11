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
| noise-v4.js | `spr2FlashOf` | sprite-pipeline.js |
| noise-v4.js | `state` | game.js |
| noise-v4.js | `wavePool` | game.js |
| sprite-pipeline.js | `PAINTS` | game.js |
| sprite-pipeline.js | `SPRITES2_SRC` | sprites2.js |
| sprite-pipeline.js | `ctx` | game-defs.js |
| sprite-pipeline.js | `palette` | game.js |
| sprite-pipeline.js | `save` | game.js |
| sprite-pipeline.js | `sprites` | game.js |
| sprite-pipeline.js | `state` | game.js |
| game.js | `AOI_PURIFIED_LINE` | game-defs.js |
| game.js | `BGM_FILE` | game-defs.js |
| game.js | `BOMB_ENEMY_DAMAGE` | game-defs.js |
| game.js | `BOMB_METER_SLOTS` | game-defs.js |
| game.js | `BOMB_TANK_DAMAGE` | game-defs.js |
| game.js | `BOSS_HP_MUL` | game-defs.js |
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
| game.js | `GIMMICK_DEFS` | game-defs.js |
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
| game.js | `SPAWN_CHUNK` | game-defs.js |
| game.js | `SPAWN_CONCURRENT_CAP` | game-defs.js |
| game.js | `SPAWN_INTERVAL_MAX` | game-defs.js |
| game.js | `SPAWN_INTERVAL_MIN` | game-defs.js |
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
| game.js | `WAVE_COUNT_MUL` | game-defs.js |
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
| game.js | `spr2Draw` | sprite-pipeline.js |
| game.js | `spr2Flash` | sprite-pipeline.js |
| game.js | `stageEl` | game-defs.js |
| game.js | `startButton` | game-defs.js |
| game.js | `stickBase` | game-defs.js |
| game.js | `stickKnob` | game-defs.js |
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
| developer-portal.js | `ENEMY_DEFS` | game.js |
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

## game.js

トップレベル関数 361 件 / トップレベル変数 147 件。

### 関数

| 関数 | 開始行 | 行数 |
|---|---|---|
| `phantomBitPos` | 529 | 7 |
| `nearestHostile` | 540 | 15 |
| `currentShip` | 556 | 3 |
| `drawRandom` | 580 | 1 |
| `detectTouchDevice` | 730 | 3 |
| `isMobileControl` | 734 | 5 |
| `updateControlModeUI` | 740 | 6 |
| `getAudioContext` | 747 | 4 |
| `volumeFactor` | 765 | 4 |
| `getSeGain` | 770 | 9 |
| `applyVolumeSettings` | 780 | 10 |
| `persistAudioSettings` | 794 | 9 |
| `qualityLevel` | 864 | 6 |
| `qualityPreset` | 870 | 3 |
| `perfLight` | 874 | 3 |
| `qualityDisplay` | 877 | 5 |
| `qualityDebug` | 882 | 9 |
| `setQualityMode` | 891 | 23 |
| `qualityAutoSwitch` | 914 | 10 |
| `qualityAutoTick` | 929 | 73 |
| `bgmTargetVolume` | 1144 | 3 |
| `getBgmMasterGain` | 1152 | 9 |
| `routeBgmEntry` | 1171 | 19 |
| `getBgmTrack` | 1191 | 27 |
| `updateBgmVolumes` | 1219 | 12 |
| `desiredBgmKey` | 1232 | 8 |
| `playBgmEntry` | 1250 | 56 |
| `switchBgmTo` | 1307 | 27 |
| `tickBgmFade` | 1338 | 18 |
| `ensureAudio` | 1371 | 33 |
| `startSynthBgmFallback` | 1406 | 24 |
| `pauseBgmForBackground` | 1446 | 9 |
| `bgmResumeWanted` | 1466 | 11 |
| `resumeBgmAfterBackground` | 1499 | 23 |
| `stopBgm` | 1562 | 24 |
| `syncBgmPlayback` | 1587 | 22 |
| `startBgm` | 1610 | 3 |
| `playSfx` | 1614 | 63 |
| `defaultProfile` | 1696 | 18 |
| `loadProfile` | 1715 | 41 |
| `saveProfile` | 1759 | 12 |
| `checkAchievements` | 1807 | 23 |
| `unlockedAchievementCount` | 1838 | 3 |
| `phantomUnlocked` | 1842 | 3 |
| `enqueueRecordToast` | 1856 | 4 |
| `drainRecordToasts` | 1861 | 19 |
| `paintDefFor` | 1911 | 3 |
| `paintUnlocked` | 1915 | 4 |
| `playerPalette` | 1922 | 7 |
| `selectPaint` | 1930 | 10 |
| `renderPaintSelector` | 1941 | 24 |
| `localDateKey` | 1984 | 4 |
| `seedFromString` | 1989 | 8 |
| `mulberry32` | 1998 | 9 |
| `generateDailyMissions` | 2008 | 14 |
| `ensureDaily` | 2023 | 8 |
| `addMissionProgress` | 2032 | 12 |
| `completeMission` | 2045 | 16 |
| `noteRunScore` | 2064 | 7 |
| `noteMaxCombo` | 2072 | 3 |
| `noteKill` | 2077 | 10 |
| `renderRecordsPanel` | 2088 | 82 |
| `openRecordsPanel` | 2171 | 4 |
| `debugActive` | 2203 | 3 |
| `feedDebugCodeDigit` | 2209 | 5 |
| `tryCodeInput` | 2225 | 15 |
| `applyCodeFromField` | 2251 | 5 |
| `unlockDebug` | 2257 | 21 |
| `unlockAmethystPaint` | 2283 | 11 |
| `updateDebugUI` | 2295 | 20 |
| `openDebugMenu` | 2318 | 11 |
| `closeDebugMenu` | 2330 | 7 |
| `renderDebugMenu` | 2338 | 39 |
| `stepDebugUpgrade` | 2381 | 12 |
| `startDebugStage` | 2400 | 20 |
| `noteStageReached` | 2423 | 6 |
| `drawBossPartBars` | 2433 | 18 |
| `drawBossHealthBar` | 2458 | 46 |
| `drawDebugHpNumbers` | 2509 | 31 |
| `sanitizeUpgrades` | 2546 | 8 |
| `saveProgress` | 2555 | 33 |
| `loadProgress` | 2589 | 11 |
| `updateContinueButton` | 2601 | 26 |
| `drawSprite` | 2628 | 21 |
| `spriteCenterDraw` | 2650 | 6 |
| `currentTheme` | 2657 | 7 |
| `hudText` | 2673 | 3 |
| `updateHud` | 2678 | 77 |
| `bossSceneLines` | 2828 | 21 |
| `briefingLines` | 2931 | 11 |
| `stageTransitionLines` | 2943 | 9 |
| `portraitFor` | 2953 | 4 |
| `playScene` | 2962 | 11 |
| `startScene` | 2974 | 7 |
| `showSceneLine` | 2982 | 30 |
| `sceneTyping` | 3013 | 3 |
| `completeSceneLine` | 3017 | 7 |
| `advanceScene` | 3025 | 6 |
| `endScene` | 3032 | 14 |
| `cancelScene` | 3049 | 7 |
| `showCommsToast` | 3064 | 11 |
| `showRareToast` | 3076 | 5 |
| `hideRareToast` | 3082 | 4 |
| `resetPlayerLoadout` | 3087 | 5 |
| `resetGame` | 3093 | 93 |
| `spawnEnemy` | 3225 | 47 |
| `setBanner` | 3273 | 3 |
| `wavePool` | 3278 | 17 |
| `pickWaveType` | 3296 | 10 |
| `spawnWave` | 3307 | 170 |
| `tickSpawnQueue` | 3484 | 16 |
| `addEffect` | 3501 | 3 |
| `spawnParticles` | 3505 | 1 |
| `spawnExplosion` | 3530 | 6 |
| `addPopup` | 3536 | 4 |
| `firePlayerBullets` | 3541 | 71 |
| `queueSplitterMinis` | 3616 | 4 |
| `finalizeBombKill` | 3623 | 17 |
| `detonateBomb` | 3646 | 83 |
| `useBomb` | 3730 | 20 |
| `collide` | 3751 | 3 |
| `compactInPlace` | 3763 | 9 |
| `enemyDispW` | 3775 | 4 |
| `enemyDispH` | 3779 | 4 |
| `getEnemyBounds` | 3784 | 3 |
| `enemyDrawSprite` | 3789 | 4 |
| `getPlayerBounds` | 3794 | 7 |
| `getPlayerSpriteBounds` | 3804 | 3 |
| `dropPowerup` | 3808 | 6 |
| `purificationTier` | 3819 | 3 |
| `renderPurification` | 3827 | 3 |
| `addPurification` | 3831 | 27 |
| `celebratePurified` | 3861 | 14 |
| `completePurification` | 3877 | 4 |
| `resetPurificationForStage` | 3885 | 8 |
| `onGraze` | 3901 | 33 |
| `upgradeLv` | 3936 | 3 |
| `upgradeDefFor` | 3940 | 3 |
| `bombCap` | 3946 | 3 |
| `grazeRange` | 3951 | 3 |
| `buildUpgradeOffers` | 3955 | 31 |
| `drawUpgradeIcon` | 3987 | 18 |
| `openUpgradeChoice` | 4006 | 58 |
| `closeUpgradeChoice` | 4065 | 12 |
| `applyUpgrade` | 4078 | 17 |
| `chooseUpgrade` | 4096 | 20 |
| `tickUpgradePacing` | 4125 | 38 |
| `finishUpgradeChoice` | 4164 | 19 |
| `miraSupportToast` | 4189 | 6 |
| `tickBossDesperation` | 4214 | 45 |
| `fireClawFan` | 4261 | 7 |
| `fireMotherPulseRing` | 4270 | 8 |
| `fireDesperationSpiralStep` | 4282 | 8 |
| `fireDesperationFollowup` | 4291 | 20 |
| `spawnDesperationAttack` | 4312 | 88 |
| `drawDesperationTelegraph` | 4404 | 17 |
| `meteorosLensPos` | 4445 | 7 |
| `meteorPodsAlive` | 4453 | 3 |
| `meteorIntervalFor` | 4460 | 7 |
| `laserIntervalFor` | 4468 | 5 |
| `launchMeteorBarrage` | 4487 | 29 |
| `meteorWarnOrigin` | 4520 | 7 |
| `spawnMeteorFromWarn` | 4528 | 13 |
| `destroyMeteor` | 4542 | 10 |
| `updateMeteors` | 4556 | 19 |
| `laserImpactPoint` | 4576 | 10 |
| `pointSegmentDistance` | 4587 | 7 |
| `updateMeteorosLaser` | 4599 | 53 |
| `updateMeteorosBoss` | 4653 | 52 |
| `drawMeteorTelegraphs` | 4709 | 42 |
| `drawMeteors` | 4754 | 42 |
| `drawMeteorosLaser` | 4801 | 57 |
| `drawMeteorosBoss` | 4864 | 80 |
| `setupGimmicksForStage` | 4951 | 15 |
| `gimmickActive` | 4969 | 3 |
| `spawnDebrisBlock` | 4973 | 19 |
| `debrisBlockBox` | 4993 | 3 |
| `destroyDebrisBlock` | 5001 | 12 |
| `updateGimmicks` | 5016 | 61 |
| `darkLightRadius` | 5082 | 4 |
| `drawDarkSector` | 5094 | 52 |
| `drawGravityWell` | 5151 | 24 |
| `drawShieldPlate` | 5183 | 37 |
| `drawMines` | 5224 | 12 |
| `drawDebrisBlocks` | 5237 | 35 |
| `triggerHitStop` | 5279 | 3 |
| `triggerSlowMo` | 5283 | 6 |
| `onEnemyKilled` | 5290 | 25 |
| `playerHit` | 5316 | 63 |
| `applyPowerup` | 5380 | 20 |
| `handleInputMovement` | 5401 | 21 |
| `bossFormForStage` | 5455 | 12 |
| `bossBodyBox` | 5468 | 6 |
| `bossPatternInterval` | 5475 | 9 |
| `motherPartPos` | 5492 | 3 |
| `motherPartBox` | 5496 | 5 |
| `destroyMotherPart` | 5502 | 16 |
| `bossPartBulletBox` | 5539 | 7 |
| `motherCenterBulletBox` | 5547 | 6 |
| `bossShieldedHit` | 5564 | 12 |
| `hitMotherWithBullet` | 5577 | 37 |
| `bossPartsAlive` | 5624 | 3 |
| `bossTotalMaxHp` | 5628 | 3 |
| `bossTotalHp` | 5634 | 9 |
| `bossArmHandPos` | 5644 | 7 |
| `bossPartPos` | 5652 | 8 |
| `bossArmBox` | 5661 | 9 |
| `bossPartBox` | 5671 | 11 |
| `destroyBossPart` | 5683 | 15 |
| `hitPartBossWithBullet` | 5703 | 24 |
| `updateMotherBoss` | 5728 | 31 |
| `mgArmOrigin` | 5787 | 9 |
| `bossArmBob` | 5797 | 3 |
| `bossArmPose` | 5804 | 5 |
| `bossHandPositions` | 5810 | 5 |
| `drawBossArms` | 5816 | 27 |
| `spawnBossPattern` | 5844 | 48 |
| `bossPodPositions` | 5893 | 9 |
| `spawnCruiserPattern` | 5910 | 33 |
| `fireAvatarRadial` | 5944 | 8 |
| `spawnAvatarPattern` | 5956 | 15 |
| `noiseCorePhase` | 5983 | 6 |
| `fireNoiseRadial` | 5990 | 8 |
| `fireNoiseFan` | 5999 | 6 |
| `fireNoiseAimed` | 6006 | 7 |
| `spawnNoiseCorePattern` | 6014 | 19 |
| `onNoisePhaseChange` | 6034 | 12 |
| `updateNoiseCoreBoss` | 6047 | 49 |
| `spawnMotherPattern` | 6100 | 22 |
| `updateDiver` | 6127 | 39 |
| `enemyBulletKind` | 6193 | 3 |
| `enemyBulletHitSize` | 6197 | 3 |
| `enemyShot` | 6201 | 4 |
| `enemyFireDensityScale` | 6214 | 5 |
| `aimedAngle` | 6220 | 3 |
| `fireFan` | 6227 | 7 |
| `fireRing` | 6236 | 5 |
| `fireHomingOrb` | 6244 | 7 |
| `fireSpiralPair` | 6254 | 5 |
| `startBurst` | 6264 | 6 |
| `processBurst` | 6271 | 14 |
| `marginBounce` | 6286 | 6 |
| `updateKamikaze` | 6293 | 44 |
| `explodeKamikaze` | 6342 | 12 |
| `updateBat` | 6355 | 19 |
| `updateHopper` | 6375 | 20 |
| `updateOrbiter` | 6396 | 7 |
| `updateMineLayer` | 6404 | 13 |
| `updateTornado` | 6418 | 12 |
| `updateShieldMite` | 6431 | 5 |
| `updateJellyfish` | 6437 | 5 |
| `updateCrystalMoth` | 6443 | 5 |
| `updatePrismTurret` | 6449 | 24 |
| `updateCrabWalker` | 6474 | 17 |
| `updateCrystalSerpent` | 6492 | 17 |
| `updateMines` | 6520 | 7 |
| `destroyMine` | 6528 | 10 |
| `updateEntities` | 6539 | 371 |
| `advanceAfterWaveClear` | 6911 | 44 |
| `startCampaignEnding` | 6968 | 25 |
| `formatPlayTime` | 6994 | 6 |
| `showEndingResults` | 7001 | 15 |
| `rushIntroLines` | 7055 | 3 |
| `startBossRush` | 7059 | 19 |
| `rushSpawnBoss` | 7079 | 20 |
| `rushOnBossDefeated` | 7100 | 20 |
| `rushFinish` | 7121 | 21 |
| `showRushResults` | 7143 | 22 |
| `resolveCollisions` | 7166 | 294 |
| `drawStarLayers` | 7461 | 27 |
| `getNebulaLayer` | 7491 | 16 |
| `drawNebulaPlanet` | 7510 | 16 |
| `getNebulaLayerFar` | 7530 | 19 |
| `drawFarMoon` | 7552 | 12 |
| `aegisHueIndex` | 7584 | 9 |
| `getAegisLayer` | 7594 | 100 |
| `drawAegisLayer` | 7695 | 12 |
| `drawNebulaBackground` | 7708 | 18 |
| `drawGridMoon` | 7729 | 18 |
| `drawGridBackground` | 7748 | 26 |
| `drawSunsetBackground` | 7775 | 31 |
| `getCrystalLayer` | 7814 | 38 |
| `drawCrystalBackground` | 7853 | 12 |
| `getGalaxyLayer` | 7873 | 41 |
| `drawAbyssBackground` | 7915 | 16 |
| `drawBackground` | 7932 | 8 |
| `drawPurificationGlitch` | 7967 | 22 |
| `drawSceneLayers` | 7990 | 8 |
| `drawPurifiedBackground` | 7999 | 49 |
| `drawDebris` | 8051 | 26 |
| `getDriftClusterLayer` | 8082 | 36 |
| `drawDriftClusters` | 8119 | 13 |
| `drawNearDebris` | 8135 | 27 |
| `drawDust` | 8165 | 21 |
| `drawFlashSprite` | 8187 | 9 |
| `drawPowerup` | 8203 | 36 |
| `drawBossNameLabel` | 8239 | 9 |
| `drawCruiserBoss` | 8249 | 41 |
| `drawAvatarBoss` | 8291 | 17 |
| `drawNoiseCoreBoss` | 8313 | 36 |
| `drawMotherBoss` | 8350 | 40 |
| `drawPlayerBullets` | 8394 | 30 |
| `drawEnemyBullets` | 8425 | 61 |
| `drawPlayerCore` | 8492 | 17 |
| `drawEntities` | 8510 | 227 |
| `drawScreenTexts` | 8738 | 174 |
| `updateDebugPanel` | 8913 | 20 |
| `gameplayGateOpen` | 8961 | 3 |
| `frame` | 8965 | 173 |
| `applyShipStats` | 9139 | 17 |
| `updateShipCards` | 9157 | 6 |
| `refreshPhantomCard` | 9169 | 15 |
| `selectShip` | 9185 | 15 |
| `renderShipPreviews` | 9201 | 28 |
| `rotateTitleGreeting` | 9239 | 7 |
| `fillTitleCastPortraits` | 9247 | 10 |
| `initTitleCast` | 9258 | 8 |
| `renderShipBars` | 9270 | 22 |
| `hexToRgb` | 9320 | 3 |
| `logoGradientColor` | 9324 | 14 |
| `drawLogoFrame` | 9339 | 44 |
| `initLogo` | 9384 | 17 |
| `applySettingsFromUI` | 9402 | 25 |
| `bindVolumeSlider` | 9432 | 10 |
| `setInGame` | 9453 | 3 |
| `startFromNewGame` | 9457 | 17 |
| `startFromSave` | 9475 | 20 |
| `startFromEndless` | 9499 | 13 |
| `restartFromGameOver` | 9513 | 14 |
| `backToTitle` | 9528 | 64 |
| `openSettings` | 9599 | 3 |
| `closeSettings` | 9602 | 4 |
| `handleStickPointer` | 9756 | 15 |
| `resetStick` | 9772 | 6 |
| `loadPortraitsDeferred` | 9891 | 18 |
| `ensureDeveloperPortal` | 9912 | 13 |
| `setSaveDataFeedback` | 9968 | 3 |
| `pwaWritesFrozen` | 9980 | 3 |
| `pwaStartLocked` | 9997 | 3 |
| `setPwaStartButtonsDisabled` | 10011 | 5 |
| `releasePwaApplyLock` | 10017 | 8 |
| `pwaRunInProgress` | 10032 | 12 |
| `refreshPwaUpdateNotice` | 10045 | 10 |
| `pwaIsStandalone` | 10184 | 3 |
| `pwaIsIos` | 10188 | 4 |
| `refreshInstallButton` | 10193 | 7 |
| `pwaHeartbeatKey` | 10282 | 3 |
| `pwaWriteHeartbeat` | 10285 | 3 |
| `pwaClearHeartbeat` | 10288 | 3 |
| `pwaCountOtherLiveTabs` | 10294 | 20 |
| `pwaRollCall` | 10318 | 19 |
| `pwaOtherTabsPresent` | 10339 | 7 |
| `exportSaveData` | 10371 | 23 |
| `pwaIsPlainObject` | 10416 | 3 |
| `pwaIsIntInRange` | 10419 | 3 |
| `pwaIsNumberInRange` | 10422 | 3 |
| `validateImportedRunSave` | 10426 | 19 |
| `validateImportedProfile` | 10446 | 63 |
| `validateSaveImport` | 10514 | 31 |
| `performSaveImport` | 10557 | 80 |
| `importSaveData` | 10638 | 28 |

### 変数

| 変数 | 行 | 種別 |
|---|---|---|
| `BUILD_VERSION` | 11 | const |
| `pwaImportFrozen` | 18 | var |
| `sprites` | 20 | const |
| `palette` | 456 | const |
| `playerSpriteMap` | 479 | const |
| `difficultyTable` | 481 | const |
| `SHIPS` | 488 | const |
| `PHANTOM_ORB_POWER_MUL` | 515 | const |
| `PHANTOM_BOLT_POWER_MUL` | 516 | const |
| `PHANTOM_ORB_TURN` | 517 | const |
| `PHANTOM_ORB_SPEED` | 518 | const |
| `PHANTOM_ORB_LIFE` | 519 | const |
| `PHANTOM_BOMB_ENEMY_DAMAGE` | 523 | const |
| `PHANTOM_BOMB_TANK_DAMAGE` | 524 | const |
| `drawRng` | 579 | const |
| `state` | 582 | const |
| `audioState` | 727 | const |
| `clamp` | 728 | const |
| `BGM_BASE_VOLUME` | 763 | const |
| `QUALITY_LEVELS` | 833 | const |
| `QUALITY_MODES` | 834 | const |
| `QUALITY_PRESETS` | 835 | const |
| `qualityEngine` | 841 | const |
| `QUALITY_AUTO` | 862 | const |
| `perfProbe` | 1018 | const |
| `BGM_TRACK_FILES` | 1134 | const |
| `BGM_FADE_FRAMES` | 1142 | const |
| `PROFILE_KEY` | 1685 | const |
| `STAT_DEFAULTS` | 1686 | const |
| `profile` | 1757 | const |
| `ACHIEVEMENTS` | 1777 | const |
| `PHANTOM_ACHIEVEMENTS_REQUIRED` | 1836 | const |
| `phantomWasUnlocked` | 1846 | let |
| `recordToastQueue` | 1853 | const |
| `recordToastBusy` | 1854 | let |
| `PAINTS` | 1887 | const |
| `playerPaletteCache` | 1920 | let |
| `MISSION_REWARD_SCORE` | 1973 | const |
| `MISSION_POOL` | 1974 | const |
| `DEBUG_UNLOCK_KEY` | 2187 | const |
| `DEBUG_CODE` | 2188 | const |
| `debugTools` | 2189 | const |
| `debugCodeBuffer` | 2207 | let |
| `SKIN_CODE` | 2218 | const |
| `CODE_FEEDBACK` | 2241 | const |
| `debugMenuResume` | 2316 | let |
| `hudMeterKeys` | 2676 | const |
| `SCENE_SPEAKERS` | 2759 | const |
| `SCENES` | 2764 | const |
| `MOTHER_FORESHADOW_LINES` | 2824 | const |
| `STAGE_BRIEFINGS` | 2849 | const |
| `STAGE_CLEAR_LINES` | 2907 | const |
| `STAGE_CLEAR_LINES_LATE` | 2915 | const |
| `RARE_TOAST_TEXT` | 2929 | const |
| `sceneState` | 2958 | let |
| `sceneQueue` | 2959 | const |
| `rareToastTimer` | 2960 | let |
| `lastCommsToastAt` | 3062 | let |
| `ENEMY_DEFS` | 3190 | const |
| `pendingEnemySpawns` | 3223 | const |
| `MAX_PARTICLES` | 3504 | const |
| `DESPERATION_HP_FRAC` | 4206 | const |
| `DESPERATION_FIRST_DELAY` | 4207 | const |
| `DESPERATION_CHARGE_FRAMES` | 4208 | const |
| `DESPERATION_INTERVAL` | 4209 | const |
| `METEOR_TELEGRAPH_FRAMES` | 4430 | const |
| `METEOR_BARRAGE_INTERVAL` | 4431 | const |
| `METEOR_SPEED` | 4432 | const |
| `METEOR_HP` | 4433 | const |
| `METEOR_SCORE` | 4434 | const |
| `LASER_CHARGE_FRAMES` | 4435 | const |
| `LASER_LOCK_FRAMES` | 4436 | const |
| `LASER_FIRE_FRAMES` | 4437 | const |
| `LASER_INTERVAL` | 4438 | const |
| `LASER_HALF_WIDTH` | 4439 | const |
| `LASER_TURN_CHARGE` | 4440 | const |
| `LASER_TURN_FIRE` | 4441 | const |
| `LASER_CONE` | 4443 | const |
| `METEOROS_POD_CROP` | 4862 | const |
| `darkCanvas` | 5087 | let |
| `lastDarkRender` | 5088 | let |
| `BOSS_FORMS` | 5428 | const |
| `MG_ARM` | 5771 | const |
| `NOISE_COMPRESSION_MAX` | 5980 | const |
| `NOISE_COMPRESSION_RATE` | 5981 | const |
| `EB_KINDS` | 6186 | const |
| `CUSTOM_UPDATERS` | 6510 | const |
| `BOSS_RUSH_ORDER` | 7035 | const |
| `BOSS_RUSH_INTROS` | 7046 | const |
| `AEGIS_HUES` | 7574 | const |
| `aegisCache` | 7593 | let |
| `crystalCache` | 7813 | let |
| `galaxyCache` | 7872 | let |
| `bgPixCanvas` | 7964 | let |
| `bgPixCtx` | 7965 | let |
| `POWER_STYLE` | 8196 | const |
| `STEP_MS` | 8940 | const |
| `MAX_FRAME_MS` | 8941 | const |
| `MAX_STEPS_PER_FRAME` | 8942 | const |
| `frameLastTs` | 8943 | let |
| `frameGf` | 8952 | let |
| `TITLE_GREETINGS` | 9231 | const |
| `titleGreetingIdx` | 9237 | let |
| `LOGO_FONT` | 9298 | const |
| `LOGO_LINES` | 9312 | const |
| `LOGO_CELL` | 9316 | const |
| `LOGO_W_CELLS` | 9317 | const |
| `LOGO_H_CELLS` | 9318 | const |
| `setTouchShoot` | 9794 | const |
| `save` | 9803 | const |
| `deferredPortraitsStarted` | 9889 | let |
| `deferredPortraitsLoaded` | 9890 | let |
| `deferredPortalStarted` | 9910 | let |
| `deferredPortalLoaded` | 9911 | let |
| `PWA_SAVE_FORMAT` | 9948 | const |
| `PWA_SAVE_FORMAT_VERSION` | 9949 | const |
| `PWA_KNOWN_KEYS` | 9953 | const |
| `appVersionEl` | 9955 | const |
| `installAppButton` | 9956 | const |
| `exportSaveButton` | 9957 | const |
| `importSaveButton` | 9958 | const |
| `importSaveFile` | 9959 | const |
| `saveDataFeedback` | 9960 | const |
| `pwaUpdateNotice` | 9961 | const |
| `pwaUpdateButton` | 9962 | const |
| `pwaUpdateDismiss` | 9963 | const |
| `iosInstallGuide` | 9964 | const |
| `pwaWaitingWorker` | 9989 | let |
| `pwaUpdateDismissed` | 9990 | let |
| `pwaReloadArmed` | 9991 | let |
| `pwaUpdateApplying` | 9996 | let |
| `PWA_APPLY_TIMEOUT_MS` | 10005 | const |
| `pwaApplyTimer` | 10006 | let |
| `pwaUpdateTextEl` | 10007 | const |
| `PWA_UPDATE_DEFAULT_TEXT` | 10008 | const |
| `pwaUpdateNoticeTextOverride` | 10009 | let |
| `pwaVersionWarningEl` | 10154 | const |
| `deferredInstallPrompt` | 10182 | let |
| `PWA_TAB_HEARTBEAT_PREFIX` | 10267 | const |
| `PWA_TAB_HEARTBEAT_MS` | 10268 | const |
| `PWA_TAB_STALE_MS` | 10269 | const |
| `PWA_TAB_PRUNE_MS` | 10270 | const |
| `PWA_ROLL_CALL_TIMEOUT_MS` | 10271 | const |
| `pwaTabId` | 10272 | const |
| `pwaChannel` | 10273 | let |
| `PWA_IMPORT_MAX_BYTES` | 10413 | const |
| `PWA_IMPORT_NUMBER_CAP` | 10414 | const |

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
| `safePut` | 189 | 7 |
| `fetchWithTimeout` | 197 | 9 |
| `trimRuntimeCache` | 207 | 11 |
| `scheduleRuntimeTrim` | 225 | 7 |
| `staticSnapshotOk` | 239 | 9 |
| `findRetainedStaticCache` | 262 | 14 |
| `pinShellClient` | 287 | 5 |
| `matchShell` | 303 | 14 |
| `isMainPage` | 526 | 4 |
| `serveMainNavigation` | 531 | 48 |
| `serveOtherNavigation` | 580 | 18 |
| `cdnCacheFirst` | 601 | 11 |
| `sameOriginCacheFirst` | 613 | 20 |
| `parseByteRange` | 647 | 18 |
| `serveMediaRange` | 666 | 39 |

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
| `MEDIA_WARMUP_URLS` | 167 | const |
| `CDN_WARMUP_URLS` | 169 | const |
| `CDN_ORIGIN` | 183 | const |
| `runtimeTrimScheduled` | 224 | let |
| `shellPins` | 286 | const |
