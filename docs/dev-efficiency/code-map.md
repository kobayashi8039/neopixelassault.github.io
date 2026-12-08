# コードマップ（機能 → 実装場所 → テスト）

機能名から実装へ最短で辿るための索引。行番号は v26.0.0 時点の目安で、
正確な位置は `index-functions.md`（自動生成）で関数名検索すること。
テスト列の略号: VM147/VM70/VM75 = VM ハーネス、RQ = rng-qa、
HQ = hz-qa、他はファイル名そのまま。

## ゲームプレイ基幹

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| メインループ/固定ステップ | game.js L9721– | `frame`, `gameplayGateOpen` | HQ, RQ |
| エンティティ掃引 | game.js L4523 | `compactInPlace` | VM147 |
| 状態 | game.js L1342 | `state` | — |
| 難易度 | game.js（state.settings） | `difficultyTable` | VM147 |
| ヒットストップ/スローモ | game.js L6033– | ボス撃破時のみ発生 | HQ |

## 浄化・グレイズ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 浄化メーター | game.js L179– / L4575– | `state.purification`, `PURIFY_BY_TYPE` | VM147 |
| 浄化背景（5段階） | game.js L8701– | `drawPurifiedBackground`（L8759） | bench S2 系 |
| グレイズ | game.js L4654– | 24px リング判定 | VM147 |
| NOISE の浄化抑制 | game.js L6844 | `state.purifySuppress` | VM147 |

## 戦闘・敵・ボス

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| 機体 | game.js L1248 | `SHIPS` | VM147, R23 ブラウザ QA |
| 敵定義・出現 | game.js L3950 | `ENEMY_DEFS`, `wavePool` | VM147 |
| 敵攻撃パターン集 | game.js L6966– | `fireFan`, `fireRing`, `fireHomingOrb` 等 | VM147 |
| 敵弾種 | game.js L6934– | big orb / needle / homing | VM147 |
| ボス形態・HP | game.js L6183– / L158 | `BOSS_FORMS`, `BOSS_HP_MUL = 100/3` | VM147 |
| ボス部位（腕/ポッド/マザー） | game.js L6375 / L6520 / L6245 | `bossPartPos`, `bossBodyBox`, `motherPartBox` | VM147 |
| メテオロス | game.js L5182– | ポッド座標・主砲レーザー原点 | VM147 |
| NOISE 本体 | game.js L6732– | 3 フェイズ、COMPRESSION | VM147 |
| 捨て身攻撃 | game.js L4956– | 残 HP ≤30%、45f 予告 | VM147 |
| ボスラッシュ | game.js L7777– | `startBossRush`（L7819） | VM147, R23 ブラウザ QA |
| NOISE V4 拡張 | noise-v4.js | `NOISE_V4.install`、`installNoiseV4`（game.js 側フック） | VM147 |

## システム・メタ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| アップグレード選択 | game.js L250 / L4695– | `UPGRADE_DEFS`, `sanitizeUpgrades` | VM147 |
| ミラ救済 | game.js L4944– | 致命傷回避・再充電 | VM147 |
| 実績（24件） | game.js L2537 / L2567 | `ACHIEVEMENTS`, `checkAchievements` | VM147 |
| 塗装 | game.js L2641– | パレット役割リマップ、AMETHYST コード | VM147 |
| デイリーミッション | game.js L2726– | 日付シード RNG | VM147 |
| プロフィール保存 | game.js L2475 / L2519 | `loadProfile`, `saveProfile` | pwa-qa3/5（入出力） |
| ランセーブ | game.js L114 / L3341– | `SAVE_KEY` | R23 ブラウザ QA |
| 紙芝居 | game.js L3516– | `PORTRAITS`（portraits.js、遅延読込） | — |
| デバッグモード | game.js L2936– | コード 8039 | VM147 |
| 開発者ポータル | developer-portal.js | IIFE、タイトル画面のみ | pwa-qa4 |
| ステージギミック | game.js L397 / L5705 / L5838 | 残骸・重力・暗黒（暗黒はミラの探照灯） | VM147 |

## オーディオ

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| BGM 切替/クロスフェード | game.js L1856– / L2067 | `switchBgmTo`, `tickBgmFade`（L2098） | VM70, HQ（フェード） |
| 音量（WebAudio ゲイン） | game.js L1979 | `updateBgmVolumes` | audio-device-qa |
| バックグラウンド停止/復帰 | game.js L2005– / L2222– | `resumeBgmAfterBackground` | audio-device-qa, audio-resume-reject-qa |
| AudioContext 復帰 | game.js L2131 | `ensureAudio` | audio-resume-qa |
| SFX 合成 | game.js（音量設定 L1512– 周辺） | `playSfx` | VM70 |

## 描画・品質・性能

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| スプライト前処理 | game.js L943– / sprites2.js | `SPRITES2_SRC`, `SPR2` | VM147 |
| 背景テーマ | game.js L8325– | AEGIS リング、crystal/abyss テーマ | bench |
| 適応品質 | game.js L1564– / L1595 | `QUALITY_PRESETS`, AUTO サンプラ | quality-qa |
| 性能プローブ | game.js L1763– | perfProbe、ポータルの性能計測タブ | profiler-qa |
| 描画専用 RNG | game.js L1320 / L1340 | `drawRandom` | RQ |
| オープニング | opening.js | Three.js、bloom、11 秒 | pwa-qa1（オフライン） |

## PWA

| 機能 | 実装 | 主要関数・定義 | テスト |
|---|---|---|---|
| SW 登録・更新通知 | game.js L10744– | 強制更新なし | pwa-qa2 |
| 版数自己照合 | game.js L10903– / sw.js L243 | `BUILD_VERSION` × `CACHE_VERSION` | check-version-sync, pwa-qa6 |
| マルチタブ協調 | game.js L11005– | ハートビート＋BroadcastChannel | pwa-qa5 |
| 保存エクスポート/インポート | game.js L11130– | 検証・ロールバック・凍結 | pwa-qa3, pwa-qa5 |
| 世代フォールバック/ピン留め | sw.js | `matchShell`, `resultingClientId` | pwa-qa6, pwa-qa7 |
| 遅延読込 | game.js L10629– | `loadDeferredScript` | deferred-load-qa |

## テスト基盤そのもの

| 対象 | 実装 |
|---|---|
| VM ハーネス（147/70/75） | ゴールワークスペース `hidden_files/round23-qa/`, `round24-qa/`（リポジトリ外） |
| ブラウザ QA 共通 | `tests/pwa/qa-lib.js`（perf スイートも共用） |
| ベンチマーク | `tests/perf/bench.js`, `tests/perf/results/` |
| 版数ゲート（CI） | `tools/check-pwa-version.mjs`, `.github/workflows/pwa-version-check.yml` |
| 全件ランナー | `tools/run-tests.mjs` |
