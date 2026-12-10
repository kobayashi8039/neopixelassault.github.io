# Phase 3 Step 0 実施記録（着手準備）

- 対象: Neo Pixel Assault（`kobayashi8039/neopixelassault.github.io`）
- 位置づけ: Phase 3 実施計画書（`phase3-implementation-plan.md`
  §8 Step 0／§12）の実施記録。Step 0 は着手準備のみで、
  **ゲーム実行コードの変更はゼロ**、版数は **26.0.0 を維持**。
- 実施日: 2026-12-10。ブランチ: `muse/phase3-step0`
  （基点: main `22520971035c34c75542b7b9c07ff7da020f83e4`）。
- 作業ログの置き場（リポジトリ外）:
  `~/workspace/goals/neo-pixel-assault-phase-3-module-split/hidden_files/`
  （以下「記録置き場」）。

## 1. 全体同期（remote-sync）

- `git fetch origin` 後、origin/main は
  `22520971035c34c75542b7b9c07ff7da020f83e4`（PR #5 マージ）で
  想定どおり。
- `751c3b6..origin/main` のツリー全体 diff は計画書 1 ファイル
  （`docs/dev-efficiency/phase3-implementation-plan.md`、+786 行）
  の追加のみ。他ツールによる main への直接コミット等の乖離なし。
- ブランチ `muse/phase3-step0` を origin/main から作成。

## 2. 全件テスト（811 件ベースラインの再確認）

- ステージングは `tools/stage-qa-env.mjs --check` で BGM 未配置を
  検出したため、同ツールで再構築した（BGM は Git チェックアウト
  からハッシュ照合つきで配置、CDN ミラーはピン留めした
  three@0.160.0 tarball から 11 ファイル全てハッシュ照合済み、
  ハーネス用コピーは本チェックアウトと同期）。
- 実行条件: `QA_VERSION_BASE=751c3b6`（PR #5 マージ前の main。
  §6-7／R09 の基準 SHA 指定）、`NODE_PATH=/home/hatch/qa-tools/node_modules`。
- 結果: **RESULT: PASS — 811 passed / 0 failed / 0 skipped、
  wall 1,574.8 秒**（全 24 スイート PASS、stage-env-gate 通過）。
  ログ: 記録置き場 `run-tests-step0-full.log`。
- R14 の pwa-qa8 組み込み後の全件結果は §9 に別記する。

## 3. 基準スクリーンショット

計画書 §0 の完了ゲート 4（5 画面）を、分割前ベースラインとして
取得した。撮影は記録置き場の
`capture-step0-screenshots.js`（PWA QA ライブラリの静的サーバー
＋CDN ミラー差し替え、iPhone 390×844 エミュレーション）で
本ツリーを配信して行い、ページエラー 0 件を確認した。

保存先: 記録置き場 `screenshots-step0/`

| ファイル | 画面 |
|---|---|
| `01-title.png` | タイトル（機体選択・ゲームスタート） |
| `02-gameplay.png` | 通常戦闘 |
| `03-boss.png` | ボス戦（ボスラッシュ 1/6 ガーディアン、HP バー表示） |
| `04-cutscene.png` | 紙芝居（イントロ会話） |
| `05-settings-modal.png` | 設定モーダル |

## 4. 性能ベースラインと定量基準（R06）

- `tests/perf/bench.js --probe on` を同一構成で **3 回** 計測し、
  シナリオごとの中央値と範囲を `baseline.md` §4.1 に記録した。
  生データ: 記録置き場 `bench-step0-run1.json` 〜 `run3.json`。
- 初回起動時間は `tests/perf/first-load.js`（3 回）:
  title-ready 中央値 **3,697 ms**（範囲 3,487–4,163 ms）。
  生データ: 記録置き場 `first-load-step0.json`。
- 代表値（中央値）: S2 通常ステージ = FPS 59.8 / P95 17.1 ms /
  in-frame CPU 1.859 ms。S4 ボス戦 = 59.8 / 16.8 ms / 1.383 ms。
  S5 極太レーザー = 59.9 / 16.9 ms / 1.223 ms。
- 合否の定量基準は、同一構成再計測のばらつき（CPU の max/min 比
  最大約 1.22、P95 は約 1.45）を根拠に `baseline.md` §4.2 に
  固定した（CPU 1.25 倍以内、P95 1.5 倍以内、FPS −2 以内、
  初回起動 1.2 倍以内）。経緯は decisions.md D-014。
- 注意: 初回の bench 実行（probe 既定値 auto）では perfProbe が
  無効で in-frame CPU が全シナリオ null になったため、破棄して
  `--probe on` で 3 回取り直した。これが上記の正データである。

## 5. 開発効率の測定基準（E1–E6＋R12）

`baseline.md` §5 を更新した。

- E1: Step 0 の全件所要 **1,574.8 秒**を追記。
- E2（機能特定時間）: 計測手順を固定し初回計測を実施。
  代表 3 機能（ボス部位→`bossPartPos`、敵攻撃パターン集→
  `fireFan`、浄化背景→`drawPurifiedBackground`）の 2 段検索
  （code-map → index-functions）をスクリプト化して 3 回ずつ計測、
  中央値 **0.004 秒**（機械的検索の代理指標と明記）。
  ログ: 記録置き場 `feature-locate-time-step0.log`。
- E4: R12 の追加分として全ランタイム合計行数 **19,113 行**、
  最大ファイル行数 **11,435 行（game.js）**を追記
  （`tools/measure.mjs` 実測）。
- E6: pwa-qa8 新設による件数増を §9 のとおり記録（811 → 829）。

## 6. developer-portal 依存関係棚卸し（§11-9）

- 新規ドキュメント `docs/dev-efficiency/portal-dependencies.md`
  を作成。ポータル（468 行）を全読し、参照する game.js 側
  binding **32 件**（直接参照 28 件＋typeof ガード付き 4 件）と
  DOM id 4 件を、定義行・候補区分つきで一覧化した。
- 主な照合結果: 候補 1 に 16 件が集中。`difficultyTable`
  （game.js:1241）は候補 3 の行範囲内にあるが意味的には候補 3 の
  内容ではなく、名単位一覧（R02）の必要性を裏づける実例。
  `wavePool` は noise-v4.js が再代入で差し替えるため、候補 2a
  移動後も再代入可能な binding でなければならない。

## 7. VM ハーネスのバックアップと SHA-256 記録（R05）

- ハーネス一式（`~/workspace/goals/goal/hidden_files/` の
  `round23-qa/` と `round24-qa/`、計 16 ファイル）を記録置き場
  `harness-backup-2026-12-10/` へ複写し、SHA-256 マニフェストを
  記録置き場 `harness-sha256-manifest.txt` に保存した。
- Step 0 ではハーネス自体の変更は行っていない。復元は
  マニフェストのハッシュと一致するバックアップからの複写で
  行う（計画書 §6-1）。

## 8. R13 対応（CI 監視対象の包括化と版数ゲートの検証）

### ゲート本体の検証（スクラッチコピー上の実験）

`tools/check-pwa-version.mjs` はプリキャッシュ集合を sw.js から
パースして導出するため、新規モジュールも集合に入れば自動で
監視対象になる。使い捨てクローン上で次を実証した
（実ツリーは汚していない）。ログ: 記録置き場
`r13-gate-experiment.log`。

| ケース | 内容 | 期待 | 結果 |
|---|---|---|---|
| A | 新規モジュール `game-defs.js` をプリキャッシュへ追加（sw.js 変更）＋版数据え置き | FAIL | **FAIL**（exit 1、変更ファイル名を明示） |
| B | モジュールが集合に入った状態（26.0.1）を基点に、モジュール単独のバイト変更＋版数据え置き | FAIL | **FAIL**（exit 1、`game-defs.js` を名指し） |
| C | モジュール変更＋版数バンプ（26.0.2） | PASS | **PASS** |
| D | ドキュメントのみの変更 | PASS | **PASS** |

→ **新規モジュールのみの変更でも版数更新漏れを検出できる**
ことを確認した。残る穴は CI の起動条件（`paths` フィルター）
だけである。

### ワークフロー更新版（push 対象外・別経路で適用）

`.github/workflows/pwa-version-check.yml` の更新版を
ワークスペースファイルとして用意した:
`~/workspace/goals/neo-pixel-assault-phase-3-module-split/files/pwa-version-check.yml`

- 両トリガー（pull_request / push）の `paths` に、計画中の
  新規モジュール 12 件（`game-defs.js`、`sprite-pipeline.js`、
  `enemy-defs.js`、`enemy-patterns.js`、`cutscenes.js`、
  `game-audio.js`、`boss-core.js`、`boss-meteoros.js`、
  `boss-noise.js`、`boss-support.js`、`background.js`、
  `game-pwa.js`）と、ルート直下 JS の包括指定 `'*.js'` を追加。
- YAML 構文の検証済み。`.github/workflows/` はテキスト push
  フローでは書けない（AGENTS.md ハードルール 6）ため、本 PR には
  含めない。**適用手順**: ユーザーが GitHub Web から
  `.github/workflows/pwa-version-check.yml` を上記ファイルの
  内容で更新する（Step B の最初の物理分割までに適用するのが
  望ましい。それまではローカルの版数ゲート＝ run-tests の
  pwa-version-gate が同じ判定を行うため、検出自体は途切れない）。

## 9. R14 対応（PWA 世代混在テストの前倒し準備）

- 新規スイート **`tests/pwa/pwa-qa8.js`（18 件）** を実装し、
  `tools/run-tests.mjs` に組み込んだ。内容は「分割リリースの形
  をした世代交代」の検証: 第 1 世代（現行ツリー）のインストール・
  オフライン起動 → 新規モジュール `game-defs.js` の script 追加・
  プリキャッシュ追加・版数バンプからなる第 2 世代を配信 →
  適用前のリロードでは旧世代が一括で起動する（モジュール不在・
  旧 BUILD_VERSION = 世代フォールバック）→ 適用後は新世代が
  制御し、静的キャッシュにモジュールが実在し、ページ内で
  binding が生き、BUILD_VERSION が新版数になる → プロフィール
  の存続 → 第 2 世代のオフライン起動（モジュール含む）→
  旧キャッシュは保持される前世代 static の最大 1 件まで整理。
- モジュールはステージングコピー内だけのフィクスチャで、
  実ツリーには触れない。実モジュールが入る Step B では、
  その Step の基盤追従で `qa-lib` の `SITE_FILES` に実ファイルを
  追加すれば、本スイートは無変更で実世代交代の検証にもなる。
- 単独実行: **18 passed / 0 failed**（約 113 秒）。
  初回実行で 1 件失敗した（プロフィールの未知フィールドまで
  存続を要求していた）が、これは `loadProfile` が既知の形へ
  整形する製品仕様（pwa-qa2 と同じ前提）に反するテスト側の
  前提ミスと特定し、採用されるフィールドで判定するよう直した。
  許容値の緩和ではない。
- 全件への組み込み結果: **RESULT: PASS — 829 passed /
  0 failed / 0 skipped、wall 1,771.7 秒**（811＋18、減少なし、
  全 25 スイート PASS）。ログ: 記録置き場
  `run-tests-step0-with-qa8.log`。
- 環境注記（全件実行は環境要因で 2 回中断し、3 回目で完走した。
  いずれもテスト側の変更はない）:
  1 回目は /tmp（512MB tmpfs）が過去のステージング残骸で
  満杯になり stage-qa-env-qa が ENOSPC で失敗。自分の
  スクラッチを掃除して復旧した。2 回目は pwa-qa7 まで全て
  PASS した時点でランタイム再起動により /tmp ごと消失し
  pwa-qa8 の途中で中断（ログ:
  `run-tests-step0-with-qa8-interrupted.log`）。ステージングを
  再構築して 3 回目で上記の PASS を得た。pwa 系スイートは
  1 回の実行ごとに /tmp へ約 13MB のステージングを作るため、
  同一セッションで全件を繰り返す場合は /tmp の残量に注意する
  こと。

## 10. 試験環境の採否（R07）

**推奨: 別オリジンの試験環境は採用せず、現行の「マージ後・
本番 URL で実機確認＋問題時は新版数でロールバック」運用を
継続する**（decisions.md D-013）。

比較:

| 観点 | 別オリジン（別リポジトリ Pages 等） | 現行運用（本番 URL＋ロールバック） |
|---|---|---|
| ブランチ段階の実機確認 | 可能になる | 不可（マージ後） |
| PWA 世代交代の検証価値 | オリジンが別＝ SW・キャッシュ・localStorage が本番と分離され、本番相当にならない | 本番そのもので検証できる |
| セーブ互換の検証 | 本番セーブと無関係な環境になる | 実セーブで確認できる |
| 運用コスト | リポジトリ・配信物の二重管理、同期漏れの温床 | 追加なし |
| 問題時の影響 | 本番無影響 | 公開済み世代に問題が出る期間がある（ロールバック手順 §9 で回復、Round 26 で実績あり） |

## 11. 復旧タグとロールバック手順

- ロールバック手順は計画書 §9 が正であり、Step 0 で変更しない:
  マージ後は「旧内容＋さらに新しい版数」で再配信し、版数は
  後退させない。ステージング環境の旧構成への復元は §9 の
  R08 手順（stage-qa-env の管理外ファイル保護に従う）。
- 復旧タグ `pre-phase3`: **リモートへの作成は未完了**
  （ブロッカー）。理由: この環境の GitHub 連携ツール
  （公式 MCP）にはタグ／ref の作成ツールがなく、git CLI の
  HTTPS push には資格情報がない（dry-run で確認）。
  ローカル clone には `pre-phase3` を `2252097` に作成済み。
  **必要な手作業**: 資格情報のある環境から
  `git push origin pre-phase3` するか、GitHub Web の
  リリース／タグ画面から `2252097` を指すタグ `pre-phase3` を
  作成すること。既存タグは `v25.0.4` のみで、`pre-phase3` との
  競合はない（上書きはしない）。

## 12. 制約の遵守状況

- ゲーム実行コード: 変更ゼロ（変更は docs / tools / tests のみ）。
- 版数: 26.0.0 を維持（version-sync／pwa-version-gate PASS）。
- テスト件数: 811 → **829**（pwa-qa8 の +18 のみ。削除・
  許容値緩和なし）。
- 外部ハーネス: 変更なし（バックアップと記録のみ）。
- ワークフロー: 変更を push していない（更新版はワークスペース
  ファイルとして用意し、適用は §8 の手順）。
- Step 0 の承認まで物理分割には着手しない。
