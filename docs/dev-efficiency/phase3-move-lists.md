# Phase 3 移動対象リスト（名前ベース、Step A で確定）

計画書 §1「移動対象の確定方法（R02 対応）」に基づく、候補モジュール
ごとの移動対象一覧。行範囲ではなく**関数名・変数名**で特定する。
各 Step の PR は本書の一覧と索引再生成 diff（旧所在から消え新所在に
現れること、総数不変）を照合してレビューする。

- 基準: main `bb69d71`（Step 0 マージ後）、game.js 11,435 行
- 対象母集団: game.js のトップレベル関数 374 件＋変数 325 件＝**699 件**
  （`index-functions.md` の census。列0宣言の grep と件数一致を確認済みで、
  多重宣言子の取りこぼしなし）
- 本書は 699 件すべてを候補または残留のいずれかに割り当て済みで、
  未割り当て・重複はない（Step A 記録 §3 の検証手順）
- 行番号は基準時点の所在を示す参考値。移動の単位は名前である
- **Step B-1 実施済み（2026-12-10）**: 候補 1 の 174 件を
  `game-defs.js` へ移動し、版数を 26.0.1 へバンプした。
  実施記録は `phase3-stepb1-record.md`。以下の候補 1 の行番号は
  移動前の基準時点のものである
- **Step B-2 実施済み（2026-12-11）**: 候補 3 の 17 件を
  `sprite-pipeline.js` へ移動し、版数を 26.0.2 へバンプした。
  実施記録は `phase3-stepb2-record.md`。以下の候補 3 の行番号は
  移動前の基準時点のものである
- 候補 6 の小分け（core / meteoros / noise / support）は Step A 時点の案。
  Step F 着手前の依存分析（D-024）で確定し、順序は
  F-1 meteoros → F-2 core → F-3 noise → F-4 support とする
- **Step F-1 実施済み（2026-12-12）**: 候補 6-meteoros の 31 件を
  `boss-meteoros.js` へ移動し、版数を 26.0.8 へバンプした。
  実施記録は `phase3-stepf1-meteoros-record.md`

## 割り当てサマリ

| 候補 | 新ファイル（案） | Step | 関数 | 変数 | 合計 |
|---|---|---|---|---|---|
| 1 定数・定義 | `game-defs.js` | B-1（実施済み） | 2 | 172 | 174 |
| 3 スプライト前処理 | `sprite-pipeline.js` | B-2（実施済み） | 11 | 6 | 17 |
| 2a 敵定義・出現 | `enemy-defs.js` | C 前半（実施済み） | 9 | 2 | 11 |
| 2b 敵攻撃パターン | `enemy-patterns.js` | C 後半（実施済み） | 28 | 2 | 30 |
| 4 紙芝居 | `cutscenes.js` | D 後半（実施済み） | 15 | 11 | 26 |
| 5 オーディオ | `game-audio.js` | E（実施済み） | 23 | 4 | 27 |
| 6 メテオロス | `boss-meteoros.js` | F-1（実施済み） | 17 | 14 | 31 |
| 6 ボス基盤 | `boss-core.js` | F-2 | 33 | 2 | 35 |
| 6 NOISE 本体 | `boss-noise.js` | F-3 | 7 | 2 | 9 |
| 6 救済・捨て身・描画 | `boss-support.js` | F-4 | 13 | 4 | 17 |
| 7 背景・浄化描画 | `background.js` | G | 25 | 6 | 31 |
| 8 遅延読込＋PWA | `game-pwa.js` | D 前半（実施済み） | 27 | 37 | 64 |
| 残留（game.js） | — | — | 164 | 63 | 227 |
| **合計** | | | **374** | **325** | **699** |

## 候補 1: 定数・定義 → `game-defs.js`（Step B-1）

- 関数 2 件: `gimmicksForStage` (L428)、`gimmickLevelForStage` (L434)
- 変数 172 件: `canvas` (L1)、`ctx` (L5)、`scoreEl` (L7)、`livesEl` (L8)、`hitsEl` (L9)、`stageEl` (L10)、`waveEl` (L11)、`weaponEl` (L12)、`comboEl` (L13)、`bossBar` (L14)、`bossLabel` (L15)、`grazeEl` (L16)、`purifyBar` (L17)、`purifyPct` (L18)、`bombMeter` (L19)、`lifeMeter` (L20)、`menuPanel` (L22)、`startButton` (L23)、`continueButton` (L24)、`difficultySelect` (L26)、`controlModeSelect` (L27)、`autoFireInput` (L28)、`screenShakeInput` (L29)、`soundEnabledInput` (L30)、`bgmVolumeInput` (L32)、`seVolumeInput` (L33)、`bgmVolumeVal` (L34)、`seVolumeVal` (L35)、`qualityInput` (L36)、`debugCodeApply` (L37)、`debugCodeFeedback` (L38)、`playerSkinSelect` (L39)、`debugModeInput` (L40)、`invincibleModeInput` (L41)、`touchHud` (L43)、`stickBase` (L44)、`stickKnob` (L45)、`touchShoot` (L46)、`touchBomb` (L47)、`touchPause` (L48)、`touchRestart` (L49)、`touchTitle` (L50)、`debugPanel` (L51)、`backToTitleButton` (L52)、`shipCards` (L53)、`cutsceneEl` (L54)、`csPortrait` (L55)、`csName` (L56)、`csText` (L57)、`csSkip` (L58)、`commsToast` (L59)、`commsToastPortrait` (L60)、`commsToastText` (L61)、`miraSupportEl` (L62)、`upgradePanel` (L63)、`upgradeMiraEl` (L64)、`upgradeCardsEl` (L65)、`endingPanel` (L66)、`endingStatsEl` (L67)、`endingTitleButton` (L68)、`endlessButton` (L69)、`bossRushButton` (L71)、`rushPanel` (L72)、`rushTitleEl` (L73)、`rushSubEl` (L74)、`rushStatsEl` (L75)、`rushTitleButton` (L76)、`bossRushRewardEl` (L77)、`settingsButton` (L78)、`settingsPanel` (L79)、`settingsClose` (L80)、`helpButton` (L81)、`helpPanel` (L82)、`helpClose` (L83)、`recordsButton` (L84)、`recordsPanel` (L85)、`recordsClose` (L86)、`missionDateEl` (L87)、`missionListEl` (L88)、`achievementGridEl` (L89)、`achievementCountEl` (L90)、`paintRowEl` (L91)、`phantomRewardEl` (L92)、`achievementToastEl` (L93)、`achievementToastTitleEl` (L94)、`achievementToastTextEl` (L95)、`bossHpText` (L97)、`debugOpenButton` (L98)、`debugOpenButtonHud` (L99)、`debugCodeInput` (L100)、`debugCodeState` (L101)、`debugMenuPanel` (L102)、`debugMenuClose` (L103)、`dbgShowHpInput` (L104)、`dbgInvincibleInput` (L105)、`dbgInfBombsInput` (L106)、`dbgStageInput` (L107)、`dbgStageStart` (L108)、`dbgUpgradeList` (L109)、`castAoi` (L110)、`castMira` (L111)、`castGreeting` (L112)、`SAVE_KEY` (L114)、`WAVES_PER_STAGE` (L127)、`WAVE_COUNT_MUL` (L137)、`SPAWN_CHUNK` (L138)、`SPAWN_INTERVAL_MIN` (L139)、`SPAWN_INTERVAL_MAX` (L140)、`SPAWN_CONCURRENT_CAP` (L141)、`ENEMY_FIRE_CROWD_START` (L142)、`ENEMY_FIRE_CROWD_MAX` (L143)、`BOSS_HP_MUL` (L158)、`STAGE_THEMES` (L162)、`CAMPAIGN_FINAL_STAGE` (L166)、`PLAYER_SCALE` (L167)、`ENEMY_SCALE` (L168)、`BOSS_SCALE` (L169)、`BGM_FILE` (L170)、`OVERDRIVE_FRAMES` (L172)、`BOMB_ENEMY_DAMAGE` (L176)、`BOMB_TANK_DAMAGE` (L177)、`PURIFY_BY_TYPE` (L184)、`PURIFY_DEFAULT` (L185)、`PURIFY_GRAZE` (L186)、`PURIFY_BONUS_SCORE` (L187)、`PURIFY_TOASTS` (L190)、`PURIFY_TOAST_BITS` (L195)、`AOI_PURIFIED_LINE` (L196)、`PURIFY_BG_SCALES` (L199)、`PURIFY_STAR_FRAC` (L201)、`PURIFY_STAR_ALPHA` (L202)、`PURIFY_SWEEP_FRAMES` (L203)、`PURIFIED_BANNER_FRAMES` (L204)、`GRAZE_RANGE` (L207)、`GRAZE_CHAIN_CAP` (L208)、`PLAYER_HITBOX_W` (L216)、`PLAYER_HITBOX_H` (L217)、`PLAYER_CORE_RING_R` (L218)、`PLAYER_CORE_DOT_R` (L219)、`UPGRADE_BANNER_FRAMES` (L225)、`UPGRADE_INPUT_LOCK_FRAMES` (L226)、`UPGRADE_PICK_FRAMES` (L227)、`UPGRADE_READY_FRAMES` (L228)、`BOMB_METER_SLOTS` (L232)、`LIFE_METER_SLOTS` (L233)、`UPGRADE_DEFS` (L250)、`UPGRADE_FALLBACKS` (L342)、`UPGRADE_FALLBACK_SCORE` (L366)、`UPGRADE_MIRA_LINES` (L367)、`MIRA_CHARGE_MAX` (L377)、`MIRA_SAVE_INVINCIBLE` (L378)、`MIRA_SAVE_LINE` (L379)、`MIRA_WARN_DESPERATION` (L386)、`MIRA_CHEERS` (L387)、`MIRA_TOAST_GAP_MS` (L395)、`GIMMICK_DEFS` (L407)、`GIMMICK_TABLE` (L412)、`GIMMICK_ROTATION_DEEP` (L426)、`DEBRIS_HP_BASE` (L443)、`DEBRIS_SCORE` (L444)、`DEBRIS_PURIFY` (L445)、`DEBRIS_INTERVALS` (L446)、`DEBRIS_CAP_BASE` (L447)、`GRAVITY_RADIUS_BASE` (L456)、`GRAVITY_BULLET_ACCEL` (L457)、`GRAVITY_BULLET_SPEED_CAP` (L458)、`GRAVITY_PLAYER_PULL` (L459)、`DARK_ALPHAS` (L467)、`DARK_LIGHT_BASE` (L468)、`DARK_LIGHT_PER_PURIFY` (L469)、`GIMMICK_BRIEFING_LINES` (L471)、`GIMMICK_TOASTS` (L476)

- 除外（範囲内だが残留）: `BUILD_VERSION`（L119、計画書 §5。sw.js と
  check-version-sync が game.js のテキストから抽出する）、
  `pwaImportFrozen`（L126。意味的には候補 8 の状態であり、起動順序の
  ため `var` で先頭宣言されている。Step D の宣言／初期化分離で扱いを決める）
- 計画書の行範囲（L1–470）より後ろの `GIMMICK_BRIEFING_LINES`（L471）と
  `GIMMICK_TOASTS`（L476）はギミック定義の一部として候補 1 に含める
- 読み込み時実行: DOM 参照取得（`document.getElementById` 群）と定数初期化。
  script タグが `</body>` 直前にある現行配置を変えない限り安全。
  初期化子が他ファイルの宣言を参照するものはない（候補内参照のみ）
- `ctx`（L5）は `let` のまま維持すること。`drawPurifiedBackground`
  （候補 7）が浄化バッファ描画時に一時的に差し替えて戻すため、
  `const` 化すると壊れる
- developer-portal 参照 16 件がここに集中する（portal-dependencies.md）
- **R21 補足（Step A レビュー指摘、Step B-1 で実施）**: 候補 1 の
  174 件に加え、無名の初期化文
  `UPGRADE_FALLBACKS.fbBomb.glyph = UPGRADE_DEFS.find((d) => d.id === 'bomb').glyph;`
  （基準時点 game.js L365）を、両定義（`UPGRADE_DEFS` /
  `UPGRADE_FALLBACKS`）と一体で `game-defs.js` へ移動した。
  評価順序は移動前と同一（両定義の後、`UPGRADE_FALLBACK_SCORE`
  の前）であり、宣言のみ原則の明示的な例外である

## 候補 3: スプライト前処理 → `sprite-pipeline.js`（Step B-2、実施済み）

- 関数 11 件: `spr2Shade` (L960)、`spr2Build2x` (L976)、`spr2FlashOf` (L1025)、`spr2RenderEntry` (L1036)、`spr2Crop` (L1052)、`spr2DarkOf` (L1063)、`spr2Draw` (L1110)、`spr2Flash` (L1126)、`shipSprEntry` (L1135)、`legacySprEntry` (L1144)、`initSpritePipeline` (L1164)
- 変数 6 件: `SPR2_SCALE` (L958)、`SPR2` (L1074)、`SHIP_SPR2_KEYS` (L1081)、`SHIP_PAINT_REMAPS` (L1082)、`SHIP_SPR2` (L1108)、`legacySprCache` (L1143)

- 除外（範囲内だが残留）: `difficultyTable`（L1241。機体・設定まわりで
  スプライト前処理ではない。portal-dependencies.md の注意 2）
- `SPR2` / `SHIP_SPR2` は宣言のみで、構築は `initSpritePipeline()` が
  game.js 初期化ブロック（L10575）から呼ばれる現行方式を維持する。
  `SPRITES2_SRC`（sprites2.js）の消費は初期化時であり読み込み時ではない
- `SHIP_PAINT_REMAPS` の参照は `initSpritePipeline` 内のみ（L1200）
- developer-portal 参照: `SPR2`、`SHIP_SPR2`、`legacySprEntry`

## 候補 2a: 敵定義・出現 → `enemy-defs.js`（Step C 前半、実施済み）

- 関数 9 件: `spawnEnemy` (L3985)、`wavePool` (L4038)、`pickWaveType` (L4056)、`spawnWave` (L4067)、`tickSpawnQueue` (L4244)、`enemyDispW` (L4535)、`enemyDispH` (L4539)、`getEnemyBounds` (L4544)、`enemyDrawSprite` (L4549)
- 変数 2 件: `ENEMY_DEFS` (L3950)、`pendingEnemySpawns` (L3983)

- 計画書の行範囲（L3950–4574）には戦闘実行部が混在するため、名前で
  絞った。次は範囲内だが**残留**とする:
  `setBanner`（アップグレード選択からも使う汎用 UI）、
  `MAX_PARTICLES` / `addEffect` / `spawnParticles` / `spawnExplosion` /
  `addPopup`（全域で使うエフェクト基盤）、
  `firePlayerBullets` / `queueSplitterMinis` / `finalizeBombKill` /
  `detonateBomb` / `useBomb`（自機側の戦闘実行部）、
  `collide`（中核関数、移動禁止）、`compactInPlace`（掃引基盤）、
  `getPlayerBounds` / `getPlayerSpriteBounds` / `dropPowerup`（自機・
  ドロップ実行部）
- 敵幾何ヘルパー（`enemyDispW` / `enemyDispH` / `getEnemyBounds` /
  `enemyDrawSprite`）は `ENEMY_DEFS` の寸法解釈と一体のため候補 2a に含める
- **`wavePool` は再代入可能な binding のまま維持する**（関数宣言のまま。
  noise-v4.js:198 が再代入で差し替える。`const` 化禁止）
- developer-portal 参照: `ENEMY_DEFS`、`wavePool`

## 候補 2b: 敵攻撃パターン → `enemy-patterns.js`（Step C 後半、実施済み）

- 関数 28 件: `updateDiver` (L6887)、`enemyBulletKind` (L6953)、`enemyBulletHitSize` (L6957)、`enemyShot` (L6961)、`enemyFireDensityScale` (L6974)、`aimedAngle` (L6980)、`fireFan` (L6987)、`fireRing` (L6996)、`fireHomingOrb` (L7004)、`fireSpiralPair` (L7014)、`startBurst` (L7024)、`processBurst` (L7031)、`marginBounce` (L7046)、`updateKamikaze` (L7053)、`explodeKamikaze` (L7102)、`updateBat` (L7115)、`updateHopper` (L7135)、`updateOrbiter` (L7156)、`updateMineLayer` (L7164)、`updateTornado` (L7178)、`updateShieldMite` (L7191)、`updateJellyfish` (L7197)、`updateCrystalMoth` (L7203)、`updatePrismTurret` (L7209)、`updateCrabWalker` (L7234)、`updateCrystalSerpent` (L7252)、`updateMines` (L7280)、`destroyMine` (L7288)
- 変数 2 件: `EB_KINDS` (L6946)、`CUSTOM_UPDATERS` (L7270)

- `updateDiver`（L6887）は候補 6 の行範囲内にあるが敵 updater であり、
  呼び出しは `updateEntities`（残留）から。意味的に候補 2b に含める
- 除外（範囲内だが残留）: `updateEntities`（中核関数、移動禁止）、
  `advanceAfterWaveClear`（ステージ進行管理）
- `CUSTOM_UPDATERS` の初期化子は同一モジュール内の update* 関数宣言を
  参照する。関数宣言は script 評価時に登録されるため、ファイル内の
  順序は問わない
- noise-v4 参照: `fireFan` / `fireRing` / `fireHomingOrb` / `aimedAngle` /
  `enemyFireDensityScale` / `CUSTOM_UPDATERS`

## 候補 4: 紙芝居 → `cutscenes.js`（Step D）

- 関数 15 件: `bossSceneLines` (L3588)、`briefingLines` (L3691)、`stageTransitionLines` (L3703)、`portraitFor` (L3713)、`playScene` (L3722)、`startScene` (L3734)、`showSceneLine` (L3742)、`sceneTyping` (L3773)、`completeSceneLine` (L3777)、`advanceScene` (L3785)、`endScene` (L3792)、`cancelScene` (L3809)、`showCommsToast` (L3824)、`showRareToast` (L3836)、`hideRareToast` (L3842)
- 変数 11 件: `SCENE_SPEAKERS` (L3519)、`SCENES` (L3524)、`MOTHER_FORESHADOW_LINES` (L3584)、`STAGE_BRIEFINGS` (L3609)、`STAGE_CLEAR_LINES` (L3667)、`STAGE_CLEAR_LINES_LATE` (L3675)、`RARE_TOAST_TEXT` (L3689)、`sceneState` (L3718)、`sceneQueue` (L3719)、`rareToastTimer` (L3720)、`lastCommsToastAt` (L3822)

- 除外（範囲内だが残留）: `resetPlayerLoadout`（L3847）、
  `resetGame`（L3853、中核関数、移動禁止）
- DOM 参照（`cutsceneEl` 等）は候補 1 側にあり、実行時参照する
- `PORTRAITS`（portraits.js・遅延読込）は `typeof` ガード経由の
  現行方式（`portraitFor`）を維持する

## 候補 5: オーディオ → `game-audio.js`（Step E）

- 関数 23 件: `getAudioContext` (L1507)、`volumeFactor` (L1525)、`getSeGain` (L1530)、`applyVolumeSettings` (L1540)、`persistAudioSettings` (L1554)、`bgmTargetVolume` (L1904)、`getBgmMasterGain` (L1912)、`routeBgmEntry` (L1931)、`getBgmTrack` (L1951)、`updateBgmVolumes` (L1979)、`desiredBgmKey` (L1992)、`playBgmEntry` (L2010)、`switchBgmTo` (L2067)、`tickBgmFade` (L2098)、`ensureAudio` (L2131)、`startSynthBgmFallback` (L2166)、`pauseBgmForBackground` (L2206)、`bgmResumeWanted` (L2226)、`resumeBgmAfterBackground` (L2259)、`stopBgm` (L2322)、`syncBgmPlayback` (L2347)、`startBgm` (L2370)、`playSfx` (L2374)
- 変数 4 件: `audioState` (L1487)、`BGM_BASE_VOLUME` (L1523)、`BGM_TRACK_FILES` (L1894)、`BGM_FADE_FRAMES` (L1902)

- `audioState`（L1487）と `getAudioContext`（L1507）は計画書の行範囲
  （L1512–1563＋L1856–2437）の外（残留領域）にあるが、参照は候補 5
  内部のみであることを実測確認したため、名前ベースで候補 5 に含める
- 除外: 適応品質（`QUALITY_*` / `qualityEngine` / quality* 関数群）と
  `perfProbe` は含めない（計画書の明示）。`bindVolumeSlider`（L10192）
  は設定 UI の配線であり残留。`BGM_FILE` は候補 1 の定義を参照する
- 読み込み時実行: `visibilitychange` / `pagehide` / `pageshow`
  リスナー登録（L2298–2320）。ハンドラは同一モジュール内の関数であり、
  登録のみで副作用はない。宣言のみ原則の例外として明記する

## 候補 6: ボス群（Step F、小分けは依存分析で確定。D-024）

### 6-core: 形態・部位・パターン → `boss-core.js`（F-2、実施済み）

- 関数 33 件: `triggerHitStop` (L6039)、`triggerSlowMo` (L6043)、`bossFormForStage` (L6215)、`bossBodyBox` (L6228)、`bossPatternInterval` (L6235)、`motherPartPos` (L6252)、`motherPartBox` (L6256)、`destroyMotherPart` (L6262)、`bossPartBulletBox` (L6299)、`motherCenterBulletBox` (L6307)、`bossShieldedHit` (L6324)、`hitMotherWithBullet` (L6337)、`bossPartsAlive` (L6384)、`bossTotalMaxHp` (L6388)、`bossTotalHp` (L6394)、`bossArmHandPos` (L6404)、`bossPartPos` (L6412)、`bossArmBox` (L6421)、`bossPartBox` (L6431)、`destroyBossPart` (L6443)、`hitPartBossWithBullet` (L6463)、`updateMotherBoss` (L6488)、`mgArmOrigin` (L6547)、`bossArmBob` (L6557)、`bossArmPose` (L6564)、`bossHandPositions` (L6570)、`drawBossArms` (L6576)、`spawnBossPattern` (L6604)、`bossPodPositions` (L6653)、`spawnCruiserPattern` (L6670)、`fireAvatarRadial` (L6704)、`spawnAvatarPattern` (L6716)、`spawnMotherPattern` (L6860)
- 変数 2 件: `BOSS_FORMS` (L6188)、`MG_ARM` (L6531)

- `triggerHitStop` / `triggerSlowMo`（L6033–）は計画書 §3 のとおり
  boss-core。状態は `state` 内のフィールドのみで、モジュール状態はない。
  呼び出しは `resolveCollisions`（残留）から
- `spawnMotherPattern`（L6860）は NOISE 範囲内だがマザーのパターン
  であり core に含める。`spawnBossPattern` / `spawnCruiserPattern` /
  `spawnAvatarPattern` 等の個別パターンも、形態・部位と一体のため
  core 案とする（Step F の依存分析で再配分可）
- `drawBossArms` は部位描画のため core 案（support への再配分可）

### 6-meteoros: メテオロス → `boss-meteoros.js`（F-1、実施済み）

- 関数 17 件: `meteorosLensPos` (L5205)、`meteorPodsAlive` (L5213)、`meteorIntervalFor` (L5220)、`laserIntervalFor` (L5228)、`launchMeteorBarrage` (L5247)、`meteorWarnOrigin` (L5280)、`spawnMeteorFromWarn` (L5288)、`destroyMeteor` (L5302)、`updateMeteors` (L5316)、`laserImpactPoint` (L5336)、`pointSegmentDistance` (L5347)、`updateMeteorosLaser` (L5359)、`updateMeteorosBoss` (L5413)、`drawMeteorTelegraphs` (L5469)、`drawMeteors` (L5514)、`drawMeteorosLaser` (L5561)、`drawMeteorosBoss` (L5624)
- 変数 14 件: `METEOR_TELEGRAPH_FRAMES` (L5190)、`METEOR_BARRAGE_INTERVAL` (L5191)、`METEOR_SPEED` (L5192)、`METEOR_HP` (L5193)、`METEOR_SCORE` (L5194)、`LASER_CHARGE_FRAMES` (L5195)、`LASER_LOCK_FRAMES` (L5196)、`LASER_FIRE_FRAMES` (L5197)、`LASER_INTERVAL` (L5198)、`LASER_HALF_WIDTH` (L5199)、`LASER_TURN_CHARGE` (L5200)、`LASER_TURN_FIRE` (L5201)、`LASER_CONE` (L5203)、`METEOROS_POD_CROP` (L5622)

### 6-noise: NOISE 本体 → `boss-noise.js`（F-3、実施済み）

- 関数 7 件: `noiseCorePhase` (L6743)、`fireNoiseRadial` (L6750)、`fireNoiseFan` (L6759)、`fireNoiseAimed` (L6766)、`spawnNoiseCorePattern` (L6774)、`onNoisePhaseChange` (L6794)、`updateNoiseCoreBoss` (L6807)
- 変数 2 件: `NOISE_COMPRESSION_MAX` (L6740)、`NOISE_COMPRESSION_RATE` (L6741)

### 6-support: ミラ救済・捨て身・個別ボス描画 → `boss-support.js`（F-4、実施済み）

- 関数 13 件: `miraSupportToast` (L4949)、`tickBossDesperation` (L4974)、`fireClawFan` (L5021)、`fireMotherPulseRing` (L5030)、`fireDesperationSpiralStep` (L5042)、`fireDesperationFollowup` (L5051)、`spawnDesperationAttack` (L5072)、`drawDesperationTelegraph` (L5164)、`drawBossNameLabel` (L8999)、`drawCruiserBoss` (L9009)、`drawAvatarBoss` (L9051)、`drawNoiseCoreBoss` (L9073)、`drawMotherBoss` (L9110)
- 変数 4 件: `DESPERATION_HP_FRAC` (L4966)、`DESPERATION_FIRST_DELAY` (L4967)、`DESPERATION_CHARGE_FRAMES` (L4968)、`DESPERATION_INTERVAL` (L4969)

- 個別ボス描画 5 件（L8999–9153）は候補 7 の行範囲内にあるが、
  計画書 §3 のとおり boss-support に含める
- 除外（候補 6 の行範囲内だが残留）: ギミック実行部一式
  （`setupGimmicksForStage` / `gimmickActive` / `spawnDebrisBlock` /
  `debrisBlockBox` / `destroyDebrisBlock` / `updateGimmicks` /
  `darkCanvas` / `lastDarkRender` / `darkLightRadius` /
  `drawDarkSector` / `drawGravityWell` / `drawShieldPlate` /
  `drawMines` / `drawDebrisBlocks`。定義は候補 1、実行部は浄化実行部と
  同じく残留）、`onEnemyKilled` / `playerHit` / `applyPowerup` /
  `handleInputMovement`（戦闘・入力の実行部）、`updateDiver`（候補 2b）
- noise-v4 参照: `BOSS_FORMS` / `bossBodyBox` / `bossPartPos` /
  `bossPodPositions` / `motherPartBox` / `motherPartPos`（core）、
  個別ボス描画 5 件（support）
- developer-portal 参照: `BOSS_FORMS`、`bossFormForStage`

## 候補 7: 背景・浄化描画 → `background.js`（Step G、実施済み）

- 関数 25 件: `drawStarLayers` (L8221)、`getNebulaLayer` (L8251)、`drawNebulaPlanet` (L8270)、`getNebulaLayerFar` (L8290)、`drawFarMoon` (L8312)、`aegisHueIndex` (L8344)、`getAegisLayer` (L8354)、`drawAegisLayer` (L8455)、`drawNebulaBackground` (L8468)、`drawGridMoon` (L8489)、`drawGridBackground` (L8508)、`drawSunsetBackground` (L8535)、`getCrystalLayer` (L8574)、`drawCrystalBackground` (L8613)、`getGalaxyLayer` (L8633)、`drawAbyssBackground` (L8675)、`drawBackground` (L8692)、`drawPurificationGlitch` (L8727)、`drawSceneLayers` (L8750)、`drawPurifiedBackground` (L8759)、`drawDebris` (L8811)、`getDriftClusterLayer` (L8842)、`drawDriftClusters` (L8879)、`drawNearDebris` (L8895)、`drawDust` (L8925)
- 変数 6 件: `AEGIS_HUES` (L8334)、`aegisCache` (L8353)、`crystalCache` (L8573)、`galaxyCache` (L8632)、`bgPixCanvas` (L8724)、`bgPixCtx` (L8725)

- `drawStarLayers`〜`drawFarMoon`（L8221–8324）は計画書の行範囲
  （L8325–）より前にあるが背景レイヤ描画であり、名前ベースで含める
- `drawDebris` / `drawDriftClusters` / `drawNearDebris` / `drawDust` は
  背景シーンの環境レイヤ（`drawSceneLayers` が呼ぶ）として含める
- 除外（範囲内だが残留）: `drawFlashSprite`（ボス描画と
  `drawEntities` の双方が使う汎用描画ヘルパー）、`POWER_STYLE` /
  `drawPowerup` / `drawPlayerBullets` / `drawEnemyBullets` /
  `drawPlayerCore` / `drawScreenTexts` / `updateDebugPanel`
  （エンティティ・HUD 描画）、個別ボス描画 5 件（候補 6-support）、
  `drawEntities`（中核関数、移動禁止）、固定タイムステップ定数群
  `STEP_MS` / `MAX_FRAME_MS` / `MAX_STEPS_PER_FRAME` / `frameLastTs` /
  `frameGf`（中核、移動禁止）
- ティアバッファ（`bgPixCanvas` / `bgPixCtx`）の初期化は
  `drawPurifiedBackground` 内の遅延生成（L8772–8777）であり、
  読み込み時実行はない（計画書 §2.4-3 の要確認事項は解消。
  Step G の順序依存は実行時参照のみ）

## 候補 8: 遅延読込＋PWA → `game-pwa.js`（Step D 前半、実施済み）

- 実施結果（2026-12-12、26.0.5）: 64 件全件を宣言として
  `game-pwa.js` へ移動。初期化文は全て従来位置・従来順序で
  `game.js` 末尾に残置（宣言／初期化分離）。例外は
  `PWA_KNOWN_KEYS` と `pwaTabId` の 2 件で、宣言は
  `let … = null;` として移動し、代入文を従来の宣言位置に
  残置した（TDZ 回避と乱数消費タイミング維持。
  `phase3-stepd-pwa-record.md` §3）

- 関数 27 件: `loadPortraitsDeferred` (L10651)、`ensureDeveloperPortal` (L10672)、`setSaveDataFeedback` (L10728)、`pwaWritesFrozen` (L10740)、`pwaStartLocked` (L10757)、`setPwaStartButtonsDisabled` (L10771)、`releasePwaApplyLock` (L10777)、`pwaRunInProgress` (L10792)、`refreshPwaUpdateNotice` (L10805)、`pwaIsStandalone` (L10944)、`pwaIsIos` (L10948)、`refreshInstallButton` (L10953)、`pwaHeartbeatKey` (L11042)、`pwaWriteHeartbeat` (L11045)、`pwaClearHeartbeat` (L11048)、`pwaCountOtherLiveTabs` (L11054)、`pwaRollCall` (L11078)、`pwaOtherTabsPresent` (L11099)、`exportSaveData` (L11131)、`pwaIsPlainObject` (L11176)、`pwaIsIntInRange` (L11179)、`pwaIsNumberInRange` (L11182)、`validateImportedRunSave` (L11186)、`validateImportedProfile` (L11206)、`validateSaveImport` (L11274)、`performSaveImport` (L11317)、`importSaveData` (L11398)
- 変数 37 件: `deferredPortraitsStarted` (L10649)、`deferredPortraitsLoaded` (L10650)、`deferredPortalStarted` (L10670)、`deferredPortalLoaded` (L10671)、`PWA_SAVE_FORMAT` (L10708)、`PWA_SAVE_FORMAT_VERSION` (L10709)、`PWA_KNOWN_KEYS` (L10713)、`appVersionEl` (L10715)、`installAppButton` (L10716)、`exportSaveButton` (L10717)、`importSaveButton` (L10718)、`importSaveFile` (L10719)、`saveDataFeedback` (L10720)、`pwaUpdateNotice` (L10721)、`pwaUpdateButton` (L10722)、`pwaUpdateDismiss` (L10723)、`iosInstallGuide` (L10724)、`pwaWaitingWorker` (L10749)、`pwaUpdateDismissed` (L10750)、`pwaReloadArmed` (L10751)、`pwaUpdateApplying` (L10756)、`PWA_APPLY_TIMEOUT_MS` (L10765)、`pwaApplyTimer` (L10766)、`pwaUpdateTextEl` (L10767)、`PWA_UPDATE_DEFAULT_TEXT` (L10768)、`pwaUpdateNoticeTextOverride` (L10769)、`pwaVersionWarningEl` (L10914)、`deferredInstallPrompt` (L10942)、`PWA_TAB_HEARTBEAT_PREFIX` (L11027)、`PWA_TAB_HEARTBEAT_MS` (L11028)、`PWA_TAB_STALE_MS` (L11029)、`PWA_TAB_PRUNE_MS` (L11030)、`PWA_ROLL_CALL_TIMEOUT_MS` (L11031)、`pwaTabId` (L11032)、`pwaChannel` (L11033)、`PWA_IMPORT_MAX_BYTES` (L11173)、`PWA_IMPORT_NUMBER_CAP` (L11174)

- 計画書・コードマップが言及する `loadDeferredScript` という関数は
  現行コードに存在しない。実態は `loadPortraitsDeferred` と
  `ensureDeveloperPortal` の 2 ローダーである（Step A で確認）
- **読み込み時実行の棚卸し**（Step D の宣言／初期化分離の対象）:
  `online` リスナー登録（L10688）、`loadPortraitsDeferred()` /
  `ensureDeveloperPortal()` の即時呼び出し（L10693–10694。ただし
  残留側の初期化後半 L10695–10701 と混在しており、切り分けが要る）、
  `appVersionEl.textContent` 代入（L10726）、更新ボタン等の
  リスナー登録（L10817–）、SW 登録ブロック（L10866–10902）、
  版数自己照合の `load` リスナー（L10915）、インストール案内
  リスナー（L10961–10966）、`refreshInstallButton()`（L11003）、
  ハートビート開始＋`pagehide` / `beforeunload` リスナー
  （L11125–11128）
- **game.js より前に読み込むと壊れる読み込み時依存**（Step D で要対処）:
  `PWA_KNOWN_KEYS` の初期化子（L10713）が `SAVE_KEY`（候補 1）と
  `PROFILE_KEY` / `DEBUG_UNLOCK_KEY`（残留）を参照する。
  `appVersionEl.textContent` 代入が `BUILD_VERSION`（残留）を参照する。
  計画書 §4 の順序（game-pwa.js は game.js より前）では、残留側の
  `const` は TDZ になるため、初期化の遅延（関数化して初期化ブロック
  から呼ぶ等）かキー定数の扱いの変更が必須
- 起動時依存: `ensureDaily`（残留）→ `saveProfile`（残留）→
  `pwaWritesFrozen`（候補 8）→ `pwaImportFrozen`（残留 `var`）。
  関数宣言は評価時に登録されるため、宣言部が game.js より前にあれば
  解決する（計画書 §2.4-5 のとおり）

## 残留（game.js に残す）

- 関数 164 件: `phantomBitPos` (L1289)、`nearestHostile` (L1300)、`currentShip` (L1316)、`drawRandom` (L1340)、`detectTouchDevice` (L1490)、`isMobileControl` (L1494)、`updateControlModeUI` (L1500)、`qualityLevel` (L1624)、`qualityPreset` (L1630)、`perfLight` (L1634)、`qualityDisplay` (L1637)、`qualityDebug` (L1642)、`setQualityMode` (L1651)、`qualityAutoSwitch` (L1674)、`qualityAutoTick` (L1689)、`defaultProfile` (L2456)、`loadProfile` (L2475)、`saveProfile` (L2519)、`checkAchievements` (L2567)、`unlockedAchievementCount` (L2598)、`phantomUnlocked` (L2602)、`enqueueRecordToast` (L2616)、`drainRecordToasts` (L2621)、`paintDefFor` (L2671)、`paintUnlocked` (L2675)、`playerPalette` (L2682)、`selectPaint` (L2690)、`renderPaintSelector` (L2701)、`localDateKey` (L2744)、`seedFromString` (L2749)、`mulberry32` (L2758)、`generateDailyMissions` (L2768)、`ensureDaily` (L2783)、`addMissionProgress` (L2792)、`completeMission` (L2805)、`noteRunScore` (L2824)、`noteMaxCombo` (L2832)、`noteKill` (L2837)、`renderRecordsPanel` (L2848)、`openRecordsPanel` (L2931)、`debugActive` (L2963)、`feedDebugCodeDigit` (L2969)、`tryCodeInput` (L2985)、`applyCodeFromField` (L3011)、`unlockDebug` (L3017)、`unlockAmethystPaint` (L3043)、`updateDebugUI` (L3055)、`openDebugMenu` (L3078)、`closeDebugMenu` (L3090)、`renderDebugMenu` (L3098)、`stepDebugUpgrade` (L3141)、`startDebugStage` (L3160)、`noteStageReached` (L3183)、`drawBossPartBars` (L3193)、`drawBossHealthBar` (L3218)、`drawDebugHpNumbers` (L3269)、`sanitizeUpgrades` (L3306)、`saveProgress` (L3315)、`loadProgress` (L3349)、`updateContinueButton` (L3361)、`drawSprite` (L3388)、`spriteCenterDraw` (L3410)、`currentTheme` (L3417)、`hudText` (L3433)、`updateHud` (L3438)、`resetPlayerLoadout` (L3847)、`resetGame` (L3853)、`setBanner` (L4033)、`addEffect` (L4261)、`spawnParticles` (L4265)、`spawnExplosion` (L4290)、`addPopup` (L4296)、`firePlayerBullets` (L4301)、`queueSplitterMinis` (L4376)、`finalizeBombKill` (L4383)、`detonateBomb` (L4406)、`useBomb` (L4490)、`collide` (L4511)、`compactInPlace` (L4523)、`getPlayerBounds` (L4554)、`getPlayerSpriteBounds` (L4564)、`dropPowerup` (L4568)、`purificationTier` (L4579)、`renderPurification` (L4587)、`addPurification` (L4591)、`celebratePurified` (L4621)、`completePurification` (L4637)、`resetPurificationForStage` (L4645)、`onGraze` (L4661)、`upgradeLv` (L4696)、`upgradeDefFor` (L4700)、`bombCap` (L4706)、`grazeRange` (L4711)、`buildUpgradeOffers` (L4715)、`drawUpgradeIcon` (L4747)、`openUpgradeChoice` (L4766)、`closeUpgradeChoice` (L4825)、`applyUpgrade` (L4838)、`chooseUpgrade` (L4856)、`tickUpgradePacing` (L4885)、`finishUpgradeChoice` (L4924)、`setupGimmicksForStage` (L5711)、`gimmickActive` (L5729)、`spawnDebrisBlock` (L5733)、`debrisBlockBox` (L5753)、`destroyDebrisBlock` (L5761)、`updateGimmicks` (L5776)、`darkLightRadius` (L5842)、`drawDarkSector` (L5854)、`drawGravityWell` (L5911)、`drawShieldPlate` (L5943)、`drawMines` (L5984)、`drawDebrisBlocks` (L5997)、`onEnemyKilled` (L6050)、`playerHit` (L6076)、`applyPowerup` (L6140)、`handleInputMovement` (L6161)、`updateEntities` (L7299)、`advanceAfterWaveClear` (L7671)、`startCampaignEnding` (L7728)、`formatPlayTime` (L7754)、`showEndingResults` (L7761)、`rushIntroLines` (L7815)、`startBossRush` (L7819)、`rushSpawnBoss` (L7839)、`rushOnBossDefeated` (L7860)、`rushFinish` (L7881)、`showRushResults` (L7903)、`resolveCollisions` (L7926)、`drawFlashSprite` (L8947)、`drawPowerup` (L8963)、`drawPlayerBullets` (L9154)、`drawEnemyBullets` (L9185)、`drawPlayerCore` (L9252)、`drawEntities` (L9270)、`drawScreenTexts` (L9498)、`updateDebugPanel` (L9673)、`gameplayGateOpen` (L9721)、`frame` (L9725)、`applyShipStats` (L9899)、`updateShipCards` (L9917)、`refreshPhantomCard` (L9929)、`selectShip` (L9945)、`renderShipPreviews` (L9961)、`rotateTitleGreeting` (L9999)、`fillTitleCastPortraits` (L10007)、`initTitleCast` (L10018)、`renderShipBars` (L10030)、`hexToRgb` (L10080)、`logoGradientColor` (L10084)、`drawLogoFrame` (L10099)、`initLogo` (L10144)、`applySettingsFromUI` (L10162)、`bindVolumeSlider` (L10192)、`setInGame` (L10213)、`startFromNewGame` (L10217)、`startFromSave` (L10235)、`startFromEndless` (L10259)、`restartFromGameOver` (L10273)、`backToTitle` (L10288)、`openSettings` (L10359)、`closeSettings` (L10362)、`handleStickPointer` (L10516)、`resetStick` (L10532)
- 変数 63 件: `BUILD_VERSION` (L119)、`pwaImportFrozen` (L126)、`sprites` (L482)、`palette` (L918)、`playerSpriteMap` (L941)、`difficultyTable` (L1241)、`SHIPS` (L1248)、`PHANTOM_ORB_POWER_MUL` (L1275)、`PHANTOM_BOLT_POWER_MUL` (L1276)、`PHANTOM_ORB_TURN` (L1277)、`PHANTOM_ORB_SPEED` (L1278)、`PHANTOM_ORB_LIFE` (L1279)、`PHANTOM_BOMB_ENEMY_DAMAGE` (L1283)、`PHANTOM_BOMB_TANK_DAMAGE` (L1284)、`drawRng` (L1339)、`state` (L1342)、`clamp` (L1488)、`QUALITY_LEVELS` (L1593)、`QUALITY_MODES` (L1594)、`QUALITY_PRESETS` (L1595)、`qualityEngine` (L1601)、`QUALITY_AUTO` (L1622)、`perfProbe` (L1778)、`PROFILE_KEY` (L2445)、`STAT_DEFAULTS` (L2446)、`profile` (L2517)、`ACHIEVEMENTS` (L2537)、`PHANTOM_ACHIEVEMENTS_REQUIRED` (L2596)、`phantomWasUnlocked` (L2606)、`recordToastQueue` (L2613)、`recordToastBusy` (L2614)、`PAINTS` (L2647)、`playerPaletteCache` (L2680)、`MISSION_REWARD_SCORE` (L2733)、`MISSION_POOL` (L2734)、`DEBUG_UNLOCK_KEY` (L2947)、`DEBUG_CODE` (L2948)、`debugTools` (L2949)、`debugCodeBuffer` (L2967)、`SKIN_CODE` (L2978)、`CODE_FEEDBACK` (L3001)、`debugMenuResume` (L3076)、`hudMeterKeys` (L3436)、`MAX_PARTICLES` (L4264)、`darkCanvas` (L5847)、`lastDarkRender` (L5848)、`BOSS_RUSH_ORDER` (L7795)、`BOSS_RUSH_INTROS` (L7806)、`POWER_STYLE` (L8956)、`STEP_MS` (L9700)、`MAX_FRAME_MS` (L9701)、`MAX_STEPS_PER_FRAME` (L9702)、`frameLastTs` (L9703)、`frameGf` (L9712)、`TITLE_GREETINGS` (L9991)、`titleGreetingIdx` (L9997)、`LOGO_FONT` (L10058)、`LOGO_LINES` (L10072)、`LOGO_CELL` (L10076)、`LOGO_W_CELLS` (L10077)、`LOGO_H_CELLS` (L10078)、`setTouchShoot` (L10554)、`save` (L10563)

内訳の要点:
- 中核関数（移動禁止）: `resetGame` / `updateEntities` / `collide` /
  `drawEntities`、固定タイムステップ定数群（`STEP_MS` 等）
- 中核状態・定義: `state` / `profile` / `SHIPS` / `difficultyTable` /
  `BUILD_VERSION` / `pwaImportFrozen` / `clamp` / `drawRandom` /
  `sprites` / `palette` / `playerSpriteMap`
- 適応品質・perfProbe、プロフィール／実績／塗装／ミッション／
  デバッグ、浄化／グレイズ／アップグレード実行部、ギミック実行部、
  エンディング／ボスラッシュ、`resolveCollisions`、エンティティ・
  HUD 描画、メインループ、タイトル／設定／入力、初期化ブロック

## 制約の照合結果

### 中核関数の除外（計画書 §1）

`resetGame` / `updateEntities` / `collide` / `drawEntities` /
固定タイムステップ定数群はすべて残留に割り当て済み。いずれの候補
リストにも含まれない。

### developer-portal.js の 32 binding（portal-dependencies.md）

| 移動先 | 件数 | 名前 |
|---|---|---|
| 候補 1 | 16 | `WAVES_PER_STAGE`、`WAVE_COUNT_MUL`、`SPAWN_CHUNK`、`SPAWN_INTERVAL_MIN`、`SPAWN_INTERVAL_MAX`、`SPAWN_CONCURRENT_CAP`、`BOSS_HP_MUL`、`STAGE_THEMES`、`CAMPAIGN_FINAL_STAGE`、`BOMB_ENEMY_DAMAGE`、`BOMB_TANK_DAMAGE`、`PURIFY_BY_TYPE`、`PURIFY_DEFAULT`、`UPGRADE_DEFS`、`GIMMICK_DEFS`、`gimmicksForStage` |
| 候補 3 | 3 | `SPR2`、`SHIP_SPR2`、`legacySprEntry` |
| 候補 2a | 2 | `ENEMY_DEFS`、`wavePool` |
| 候補 6-core | 2 | `BOSS_FORMS`、`bossFormForStage` |
| 残留 | 8 | `sprites`、`difficultyTable`、`SHIPS`、`state`、`qualityDisplay`、`qualityDebug`、`perfProbe`、`debugTools` |
| noise-v4.js | 1 | `noiseV4BossPreview`（typeof ガード） |

DOM id 4 件（`debugOpenButton` / `menuPanel` / `settingsClose` /
`settingsPanel`）は index.html 側であり分割の影響を受けない。

### noise-v4.js が参照する game.js の名前（33 件、索引のファイル間依存より）

| 移動先 | 件数 | 名前 |
|---|---|---|
| 候補 1 | 3 | `PURIFY_BY_TYPE`、`canvas`、`ctx` |
| 候補 3 | 3 | `SPR2`、`SPR2_SCALE`、`spr2FlashOf` |
| 候補 2a | 3 | `ENEMY_DEFS`、`wavePool`（再代入）、`enemyDispW` |
| 候補 2b | 6 | `CUSTOM_UPDATERS`、`aimedAngle`、`enemyFireDensityScale`、`fireFan`、`fireHomingOrb`、`fireRing` |
| 候補 5 | 1 | `playSfx` |
| 候補 6-core | 6 | `BOSS_FORMS`、`bossBodyBox`、`bossPartPos`、`bossPodPositions`、`motherPartBox`、`motherPartPos` |
| 候補 6-support | 5 | `drawAvatarBoss`、`drawBossNameLabel`、`drawCruiserBoss`、`drawMotherBoss`、`drawNoiseCoreBoss` |
| 残留 | 6 | `clamp`、`collide`、`difficultyTable`、`palette`、`save`、`state` |

すべて実行時参照であり、名前とグローバル性を維持すれば所在の移動は
可能。逆方向（game.js → noise-v4.js）は `installNoiseV4` /
`noiseV4Installed` / `noiseV4BodyHit` / `noiseV4MoveAvatar` で、
初期化ブロックの typeof ガード付き呼び出し（L10576）を含む現行方式を
維持する。

## 読み込み時実行の全体像（宣言のみ原則の例外）

| 場所 | 内容 | 扱い |
|---|---|---|
| 候補 1 | DOM 参照取得、定数初期化 | 現行配置（body 末尾）のまま安全 |
| 候補 5 | バックグラウンド系リスナー登録（L2298–2320） | 登録のみ。同一モジュール内で完結 |
| 候補 8 | 上記棚卸しのとおり多数 | Step D で宣言／初期化を分離 |
| 残留 | 初期化ブロック（L10563–10701）、入力リスナー登録、プロフィール読込（`profile` 初期化子 L2517） | game.js 末尾に残す。全モジュールは game.js より前に読み込む（計画書 §4） |

その他の候補（3 / 2a / 2b / 4 / 6 / 7）に読み込み時実行はない
（宣言のみ。`CUSTOM_UPDATERS` 等の初期化子は同一モジュール内の
関数宣言参照のみ）。
