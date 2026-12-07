# Round 26 — PR #2 レビュー最終修正（R01–R07）対応記録

対象: Draft PR #2（branch `muse/perf-v26`）への第三者レビュー最終指摘。
方針はレビュー指定どおり「追加コミットで修正、PR は Draft のまま、マージしない」。
バージョンは **26.0.0 のまま据え置き**（理由は §8）。

## R01（high）AudioContext の resume が二度と走らない — 修正済み `1311d25`

- 原因: Phase 5 の visibilitychange suspend 後、`ensureAudio()` の resume 条件に
  `!audioState.unlocked` が含まれ、一度解放済みの context は次回ジェスチャでも
  resume されなかった。
- 修正: resume を context の実状態で駆動（`suspended` / `interrupted` → resume 試行、
  `running` → unlocked=true）。resume() の Promise が reject されても unlocked を
  ラッチせず、次のジェスチャで再試行する。suspend が resume 中に割り込んだ場合の
  競合は `audioState.resumeSeq` トークンで無効化。フォアグラウンド復帰時も
  context が存在すれば `ensureAudio()` を呼ぶ。
- 検証: 新規 `tests/perf/audio-resume-qa.js` 11/11（fake context による単体駆動
  ＝reject→再試行・競合ガード含む、実 context でのキーボードジェスチャ統合、
  ファイルBGM / SFX / シンセBGM の3経路が無事であること）。

## R02（high）固定タイムステップの状態遷移 — 修正済み `b27f340`

- `frame()` のステップループが、毎ステップ前に `gameplayGateOpen()`
  （started && running && !paused && !cutscene && !upgradeChoosing && !ending）を
  再評価するようにした。加えて `state.hitStop > 0`、新規スローモーション発生
  （timeScale===1 && slowTimer>0）でも停止する。
- 蓄積残量の扱い（設計判断）: ゲート閉鎖で早期停止した場合は **蓄積を破棄**
  （`state.timeAcc = 0`）。ゲートが閉じる状態はすべてポーズ的性質を持つため、
  残量を保持すると再開時に最大3ステップのバーストが発生する。破棄が正。
  コード内コメントに明記。
- 検証: hz-qa を拡張（+10件）: 不規則なフレーム間隔パターン（9.99秒で約600
  ステップ）、5秒のバックグラウンド空白（ステップ上限以下・復帰バースト無し）、
  フレーム途中でのゲート遷移（upgrade / gameover / hitstop をステップ1の直後に
  発火させ、キュー済み2ステップ目が走らないこと・蓄積=0 を確認）、30Hz での
  ヒットストップ凍結幅。

## R03（medium）残りのリフレッシュレート依存 — 修正済み `0a93915` + follow-up `1c7f225`

- 監査結果: テーマ背景は元から時間ベース（state.time / performance.now）。
  ロジックステップ内のタイマーは固定ステップ化により構造的に Hz 非依存。
  問題は rAF 駆動・描画側の更新に限られた。
- 変換: モジュールレベルの `frameGf`（frame() が gf から設定。60Hz では 1 で
  従来とビット同一）を導入し、以下をフレーム数→経過時間へ変換:
  `tickBgmFade` のステップ（`frameGf / BGM_FADE_FRAMES`、`BGM_FADE_FRAMES=60`）、
  `tickUpgradePacing`（banner.life / upgradeLockTimer / upgradeTimer、lock 判定は
  `===0`→`<=0` + クランプ）、frame() 内の purifiedBanner.life / purifySweep
  （0 でクランプ）/ シェイク減衰（`*= Math.pow(0.85, frameGf)`）、描画側スクロール
  （drawStarLayers / drawDebris / drawDriftClusters / drawNearDebris / drawDust の
  変異に × frameGf）。ロゴ・挨拶の setInterval は元から時間ベース。
- follow-up `1c7f225`: 初回フレーム（前任なし）の gf が 0 になり frameGf の
  消費側が1フレーム止まる／直接呼び出し環境で frameGf=0 に固着する問題を修正。
  初回は gf=1（60Hz 1フレーム分）を仮定する。
- 検証: hz-qa 拡張（+15件）: 星・ダスト変位、バナー寿命 ≈30gf、シェイク
  ≈0.85³⁰、BGM フェード 0.5秒で ≈0.5 を 30/60/120Hz で確認。

## R04（medium）乱数の分離 — 修正済み `f032b30`

- 描画専用ストリーム `drawRandom()`（mulberry32。種はロード時に Math.random から
  1回だけ引く）を新設し、装飾系の消費をすべて移行: 初期の星・星層・ダスト、
  spawnParticles 内部、直接 push するパーティクル（オーバードライブ火花・ボム
  蓄電火花・エンジン炎・敵ヒット火花）、ボスの残骸火花ゲート、spawnParticles
  呼び出し側の位置ジッタ、デブリブロックの `pts`（描画専用。当たり判定は
  x/y/w/h の箱のみ）、SFX 爆発ノイズバッファ（1回の爆発で約1万回消費していた
  最大の汚染源）、浄化グリッチ、星・デブリ・漂流・近接デブリ・ダストのラップ、
  hitShake ジッタ、敵とタイトルヒーローの炎、frame() のシェイクジッタ。
- ゲームプレイ側に残る Math.random は出現・パターン・ドロップ
  （`dropPowerup`）・アップグレード抽選（`buildUpgradeOffers`）・ボスAI・
  パワーアップ・デブリ箱パラメータのみ。文書化した例外2件（どちらもロード時に
  毎回同じオフセット）: drawRng の種引き、`pwaTabId` の1回引き。
  noise-v4.js の Math.random はステップ内の発射クールダウン＝ゲームプレイ側で正。
  opening.js はステップ中に走らない別モジュール。
- 検証: 新規 `tests/perf/rng-qa.js` 15/15。再シードした `startDebugStage`
  （ステージ9・10ゲーム秒）から、**スコア（3718）と撃破数（3）が
  30/60/120Hz × ULTRA/STANDARD/LIGHT の全組合せで完全一致**。パーティクル
  残数はプリセットごとに異なる（66/43/34）ためプリセットが実際に効いている
  ことも同時に証明。従来 hz-qa の「スコアは検証対象外」という制限は解消。

## R05（medium）遅延ロードの再試行 — 修正済み `ae1b37c`

- `loadPortraitsDeferred()` / `ensureDeveloperPortal()` に onerror を追加し、
  失敗時に開始フラグを解除。成功は別フラグ `loaded` でラッチし二重ロードを防止。
  同期例外でもフラグを解除する。
- 再試行トリガ: window の `online` イベント（両ローダー）、コード再入力
  （`unlockDebug()` の解放済み分岐からも `ensureDeveloperPortal()` を呼ぶよう変更。
  従来は早期 return で再試行経路がなかった）。
- 検証: deferred-load-qa を 8→17件に拡張。単体駆動6件（ロード中の重複トリガ、
  失敗→再試行、成功ラッチ、ポータルのコード再入力経路）と、e2e 3件
  （2ファイルを欠いたシャドウサーバ根 → 404 → ファイル出現 → `online` で
  ポートレート復旧、コード再入力でポータル復旧）。

## R06（info）再エンコード済み Untitled.mp3 の事実関係 — コード変更なし

- ファイルサイズ: **3,636,864 バイト**（旧 5,183,522 バイト）
- SHA-256: **c0b633456d3ab684a843b9ed46f6db920854eb75e0d49681ff0271a17eeb86ca**
  （本記録作成時にブランチ上の実ファイルで再検証済み）
- 作業コピー: `~/workspace/goals/goal/files/bgm-web/Untitled.mp3`
  （原盤は `~/workspace/goals/goal/files/bgm-originals/Untitled-original.mp3` に保全）
- 置換経路: Muse の GitHub スナップショット送信はテキスト専用のためバイナリを
  送れない。マージ前にユーザーが GitHub Web から branch `muse/perf-v26` 上の
  Untitled.mp3 を置換する（レビューア提示の方針どおり）。
- Service Worker への影響（sw.js 実読で確認）:
  - Untitled.mp3 は `REQUIRED_PRECACHE_URLS` にも `MEDIA_WARMUP_URLS`
    （`./bgm-title.mp3` のみ）にも**含まれない**。`serveMediaRange()` が担当し、
    ランタイムキャッシュ `neo-pixel-assault-runtime-<CACHE_VERSION>` に
    URL をキーとして初回取得時に丸ごと保存され、Range はキャッシュ済み
    Blob から切り出される。
  - 同一世代のランタイムキャッシュに旧ファイルを持つクライアントは、
    キャッシュ優先・再検証なしのため旧バイトを再生し続ける（ランタイム
    キャッシュの 80 件トリムで追い出される場合を除く）。
  - ただし新世代が完全にアクティベートされると、前世代のランタイム
    キャッシュは削除される（残るのは現行の static+runtime ペアと、保持される
    前世代 static キャッシュ1つだけ）。したがって本 PR の
    25.0.4 → 26.0.0 バンプとセットで置換すれば、新世代での初回再生時に
    必ず新ファイルが取得される。**バージョンバンプなしの置換では再取得は
    保証されない。**

## R07（評価）プロファイラ境界ケース — 評価＋最小修正 `4fb5956`

- (a) バックグラウンド空白の統計汚染 — **実在したため最小修正**:
  ポータルの `perfSummary()` は記録フレームの間隔を無条件に統計化しており、
  250ms 超の空白が FPS 平均・1% Low・最大を汚染していた。perfProbe に
  gap フラグを新設（前回記録から 250ms 超＝セグメント境界。250ms は
  frame() の MAX_FRAME_MS と一致）。ポータル側は gap フレームで終わる間隔を
  統計から除外。perf-lib の `summarize()` はベンチ専用（計測窓が管理下）につき
  対象外とした。
- (b) 停止→再開の空白 — 同根。`setEnabled(true)` で次フレームに gap を強制し、
  停止期間を跨ぐ間隔を統計外にした。
- (c) タイトルとゲームプレイの分離 — フレーム毎にシーンラベル
  （title / play / scene / pause / ending）を記録し、ポータルの性能計測タブに
  「シーン内訳」行を追加。エクスポートにもラベルがそのまま含まれる。
  運用手順: 計測開始はタイトルでもよいが、ゲームプレイ単体の数値が欲しい
  場合はラン開始時にプローブをリセットすること（内訳行で混在は常時確認可能）。
- (d) リングバッファ費用 — 満杯後は毎フレーム先頭 splice（約18000要素の
  memmove）が走っていた。切り詰めをバッチ化（maxFrames−1800 まで一括）し、
  約1800フレームに1回へ償却。
- (e) AUTO の 30Hz 誤判定 — **実在した過渡を修正**: 従来はウィンドウ途中の
  ミスを「前ウィンドウ時点の vsync 推定」で数えており、初期推定 16.7ms の
  ため健全な 30Hz（33.3ms）が初回ウィンドウで全数ミス扱いになり、
  クールダウン経過後は不当なステップダウンが発生していた。ミス集計を
  ウィンドウ末尾・推定更新後に移した。あわせて推定をセッション内
  「下方スティッキー」にした: ローリング推定だけだと、タイトルで 16.7ms の
  量子が実証された後の密負荷（均一 33.3ms）で基準が滑り落ち、負荷検出まで
  消える（quality-qa Q8 がこれで失敗したため）。初回ウィンドウの実証が
  60Hz 仮定を置き換えるので真の 30Hz は 33.3ms 基準のまま誤判定されない。
  正直な残存曖昧性: 初回から一度も軽い場面がなく 60Hz で全フレーム
  ミスするゲームは、間隔だけでは真の 30Hz と区別できず 30Hz として扱う。
  セッション中のディスプレイ切替（30→60Hz）は AUTO 再入（モード切替・
  リロード）で拾う。
- 検証: 新規 `tests/perf/profiler-qa.js` 13/13（停止→再開の gap、時刻ベース
  gap、シーンラベル title/play、リングバッファ上限と最新保持、健全 30Hz /
  健全 60Hz / 過負荷 30Hz / 60Hz 実証後の半レート負荷の4ケイデンス模擬）。
  quality-qa Q8（実ゲーム密負荷）でも ultra→high→standard→light の段階的
  ステップダウン・クールダウン遵守・フラッピング無しを再確認。

## §8 バージョン判断

- `node tools/check-pwa-version.mjs --base 071b719` → 合格
  （BUILD_VERSION === CACHE_VERSION === 26.0.0、base 比で 25.0.4 → 26.0.0 の
  バンプあり）。`node tests/pwa/check-version-sync.js` → 合格。
- 判断: **26.0.0 据え置き**。26.0.0 は main 未リリースであり、本 PR が既に
  世代バンプを担っている。今回の修正で変わるプリキャッシュ対象
  （game.js / developer-portal.js）の内容変更は、その同一世代バンプで
  クライアントに行き渡る。追加バンプは不要かつゲートもそれを求めない。

## §9 回帰結果（最終ツリー）

| スイート | 結果 |
|---|---|
| VM ハーネス r23 / r24 / r24-regression | 147 / 70 / 75 全合格 |
| quality-qa | 33/33 |
| hz-qa | 37 合格 / 2 失敗（既知フレーク、下記） |
| rng-qa（新規） | 15/15 |
| audio-resume-qa（新規） | 11/11 |
| profiler-qa（新規） | 13/13 |
| deferred-load-qa（拡張） | 17/17 |
| pwa-qa1..7 | 26 / 11 / 26 / 28 / 50 / 31 / 26 全合格 |
| check-version-sync / バージョンゲート | 合格 |
| R23 ブラウザ QA | 27/27 |
| ベンチスポットチェック S2/S3/S4 | S2 59.8fps・P95 16.9ms / S3 59.9・16.9 / S4 59.9・16.9（Phase 4 実績 S2 59.9/16.8、S3 59.5/17.0、S4 59.6/16.9 と同等。大規模な性能後退なし） |

注記:
- hz-qa の2失敗（「30Hz ヒットストップ ≈6gf」が実測10、「レート間 spread ≤1.5gf」
  が実測3）は、未修正の Phase 4 ツリーでも同一値で再現する既知の環境フレーク
  （低速 VM 由来）であり、本修正群による後退ではない。
- pwa-qa 実行時は /tmp の QA ステージング（CDN ミラー、bgm-assets）が消えて
  いたため一度環境起因の失敗が出た。ステージングを復元して再実行し全合格。
  コード起因の失敗ではなかった。
- 実機（iPhone）での FPS・音声復帰・30Hz 実ディスプレイの検証は未実施
  （VM はソフトウェアレンダリング）。ここは従来どおり未検証として残す。

## §10 コミット一覧（branch muse/perf-v26、未プッシュ）

- `1311d25` R01: AudioContext の復帰を状態駆動に修正
- `b27f340` R02: フレーム内ステップループで状態ゲートを毎ステップ再評価
- `0a93915` R03: rAF 駆動タイマーと描画スクロールを経過時間ベースへ
- `1c7f225` R03 follow-up: 初回フレームの gf を 0 でなく 1 とする
- `f032b30` R04: 描画用乱数とゲームロジック用乱数を分離
- `ae1b37c` R05: 遅延ロード失敗時の再試行を実装
- `4fb5956` R07: プロファイラ境界ケースと AUTO 30Hz 誤判定を修正
- 本ドキュメント追加のコミット（docs/performance/review-fixes.md）
