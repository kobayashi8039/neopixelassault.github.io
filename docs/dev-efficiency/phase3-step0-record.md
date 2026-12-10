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
- **（追記 2026-12-10、R19）適用完了**: ユーザーが GitHub Web
  経由で上記内容を main へ反映済み（コミット `bce5e1d`）。
  main 上のファイルが用意した更新版とバイト単位で一致する
  ことを確認し、GitHub Actions「PWA version check」は
  Success であった（ユーザー報告、および ChatGPT による
  GitHub 接続での確認）。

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
- 復旧タグ `pre-phase3`: **リモート作成完了**（2026-12-10、
  R19 で反映）。当初はこの環境の GitHub 連携ツールにタグ／ref
  作成ツールがなく、git CLI の HTTPS push にも資格情報がない
  ため未完了だったが、ユーザーが作成し、リモートで
  `pre-phase3` が
  `22520971035c34c75542b7b9c07ff7da020f83e4` を指すことを
  `git ls-remote` で確認した。タグは上書きしない。

## 12. 制約の遵守状況

- ゲーム実行コード: 変更ゼロ（変更は docs / tools / tests のみ）。
- 版数: 26.0.0 を維持（version-sync／pwa-version-gate PASS）。
- テスト件数: 811 → **829**（pwa-qa8 の +18 のみ）。
  成果物レビュー R16–R19 対応後は **845**（pwa-qa8 18→34、
  §13）。削除・許容値緩和なし。
- 外部ハーネス: 変更なし（バックアップと記録のみ）。
- ワークフロー: 変更を push していない（更新版はワークスペース
  ファイルとして用意し、適用は §8 の手順。**適用は完了済み**
  — §8 の追記参照）。
- Step 0 の承認まで物理分割には着手しない。

## 13. Step 0 成果物レビュー（86/100・CHANGES REQUESTED）への対応

残存指摘 R16–R19 への対応を、本ブランチへの追加コミット
として実施した（ゲーム実行コード変更ゼロ、26.0.0 維持、
Draft PR #6 を維持）。

### R16【重大】pwa-qa8 のフィクスチャ名衝突の解消

- フィクスチャのファイル名を `game-defs.js` から
  **`qa8-fixture-module.js`**（フィクスチャ専用名）へ変更
  した。Step B で実モジュール `game-defs.js` がリポジトリに
  入り stageSite がステージングへ複写するようになっても、
  フィクスチャの書き込みが実ファイルを上書きすることは
  なく、生成される index.html の script タグも重複しない。
- **実モジュールが存在する構成での検証**を pwa-qa8 の
  フェーズ 2（11 件）として追加した: 第 1 世代から実モジュール
  相当（ファイル名 `game-defs.js`・script タグ・プリキャッシュ
  入り）を含むサイトで、同じ分割形状の第 2 世代（フィクスチャ
  追加＋版数バンプ）を配信・適用し、(1) 実モジュールファイル
  のバイト列が不変、(2) 実モジュールの script タグがちょうど
  1 件、(3) 適用後のページで実モジュールとフィクスチャの
  両方の binding が生存、(4) 第 2 世代 static キャッシュに
  フィクスチャが実在、を確認する。
- 対応過程で見つけたテスト側の欠陥（製品コードの問題では
  ない）: 初回の単独実行ではフェーズ 2 の第 2 世代 SW が
  インストールされず 6 件失敗した。原因は、第 2 世代 sw.js を
  第 1 世代の改変済みテキストから組み立てたため、
  プリキャッシュに `./game-defs.js` が重複したこと。第 2 世代
  sw.js を未改変のステージングテキストから組み立てるよう
  直し、再実行で **34 passed / 0 failed** を確認した
  （ログ: 記録置き場 `pwa-qa8-r16-rerun.log`）。

### R17【改善】キャッシュ検証の対象限定と世代整合性

- フィクスチャのキャッシュ検証を、全キャッシュ横断検索から
  **対象世代の static キャッシュ**
  （`neo-pixel-assault-static-<版数>`、sw.js の命名規則）に
  限定した。
- 世代ごとの整合性検証を 5 件追加した: 第 1・第 2 世代
  それぞれについて、その世代の static キャッシュ内の
  game.js が当該世代の BUILD_VERSION を報告すること、
  index.html のフィクスチャ script タグが第 1 世代では
  0 件・第 2 世代ではちょうど 1 件であること、フィクスチャの
  バイト列が第 1 世代の static キャッシュに存在しないこと。

### R18【改善】早期警戒基準の追加

- D-014 の正式な合否基準は維持し、早期警戒基準
  （in-frame CPU +10% 超、P95 +20% 超、平均 FPS −1 fps 超の
  低下、初回起動 +10% 超。超過時は原因分析・再測定の対象）を
  baseline.md §4.2 に併記し、decisions.md に **D-015** として
  記録した。
- S8（長時間）シナリオの継続監視は**採用**した: 各分割
  Step の bench に含め早期警戒基準で監視する。ただし同一
  構成でもばらつきが大きいため合否判定には含めない
  （理由は baseline.md §4.2）。

### R19【改善】記録の更新と証跡保全

- 復旧タグのリモート作成完了を §11 に、CI paths 更新完了
  （main `bce5e1d`、GitHub Actions「PWA version check」
  Success）を §8 の追記に反映した。
- 主要証跡は記録置き場
  （`~/workspace/goals/neo-pixel-assault-phase-3-module-split/hidden_files/`）
  に完全なログを保存し、要約と SHA-256 をここに残す。

| 証跡ファイル | 内容（RESULT・件数・所要） | SHA-256 |
|---|---|---|
| `run-tests-step0-full.log` | 全件 811 件 PASS、wall 1,574.8 秒 | `d9a2e3ec4534f547de114477de4214eb3e19aa72376addb64658a4c8d2624212` |
| `run-tests-step0-with-qa8.log` | 全件 829 件 PASS、wall 1,771.7 秒 | `be5804a67519ee987f20c8174ba86df0a2c90c0843e2ccbb2e5a003f39020c6e` |
| `run-tests-step0-r16-r19.log` | 全件 845 件 PASS、wall 1,751.0 秒（QA_VERSION_BASE=`bce5e1d`） | `11fc3a77000fe944583f7615abdbf6d2bcd91cb99b37a606b59e26fdfe571a53` |
| `pwa-qa8-r16-rerun.log` | pwa-qa8 単独再実行 34 passed / 0 failed | `3eb485d3d7d1364c02818267dbbc1e1a4ca19a9fdd7e0a8c6b7836a9f5dfbfb8` |
| `r13-gate-experiment.log` | R13 版数ゲート検出力の実験（ケース A–D） | `6b0603c75d013a29f8f4db22bb83b03f9b65a03065895be974d06bec89fe8f0c` |
| `bench-step0-run1.json` | 性能ベースライン生データ（1 回目） | `4119ea3094811fa2fb3e8428a00740df60905b5416a560908d5ff589b2f535b7` |
| `bench-step0-run2.json` | 性能ベースライン生データ（2 回目） | `41df2f45be161f52dd01fe595c66392760fc99bbf3bb94d519a269c22898b0de` |
| `bench-step0-run3.json` | 性能ベースライン生データ（3 回目） | `729238e243ea8c0b3abeb79174df3b3f44148bcdd1a0c96797ca535a96ca425c` |
| `first-load-step0.json` | 初回起動計測（中央値 3,697 ms） | `e18b10ca1a0ae9c50cf3709cadc0fc89163d112c77467c5a3fe62480c8dd38f9` |
| `feature-locate-time-step0.log` | E2 機能特定時間の初回計測 | `75dfae0097147df4bc8205ba3ab98c99986ba35204825972a2ad150ae187222e` |
| `harness-sha256-manifest.txt` | VM ハーネス一式の SHA-256 マニフェスト | `0d930a7f4a36bd9cc87a4eeb9a37dd76ee8e6e7d119b0fc2ee41c55237624103` |

### 再レビュー条件への対応状況

- R16 の解消と検証結果: 本節のとおり（フェーズ 2 を実装し、
  単独実行と全件実行の双方で合格）
- R17–R19 の対応結果: 本節のとおり（R18 の S8 継続監視は
  採用、その他は全件対応）
- 全件実行: **RESULT: PASS — 845 passed / 0 failed /
  0 skipped、wall 1,751.0 秒**（全 25 スイート、
  QA_VERSION_BASE は最新 main の `bce5e1d`、R09 の運用）。
  829 件以上を維持し、減少はない。pwa-qa8 は 18 → **34 件**
- ゲーム実行コード変更ゼロ、26.0.0 維持。最新 main との
  差分は main 側の workflow ファイル 1 件のみで、本ブランチ
  の変更と競合しない

### R20【重大】pwa-qa8 フェーズ 2 のファイル名衝突（再レビュー 94/100）

再レビューで、フェーズ 2 の既存モジュール相当が実モジュール名
`game-defs.js` のままで無条件に書き込んでおり、R16 と同種の
衝突が一段下に残っていると指摘された。修正は R20 に限定した。

- 既存モジュール相当を専用名 **`qa8-existing-module.js`** に
  変更した（binding も `QA8_EXISTING_MODULE`）。
- フィクスチャ書き込みをすべて**上書き拒否ガード**化した
  （`writeFixtureGuarded`、`flag: 'wx'`）。対象パスに既に
  ファイルが存在すれば書き込みは失敗し、既存バイト列は
  破壊されない。ガード自体も検証項目にした（既存ファイルへの
  再書き込みが EEXIST で拒否され、バイト列が不変であること）。
- フェーズ 2 の構成を「**実 `game-defs.js` が既に存在する**
  サイト」に変更した: Step B が出荷する形（ファイル・script
  タグ・プリキャッシュ入り）で実モジュール相当を先に配置し
  （リポジトリ自体が実ファイルを出荷するようになれば stageSite
  が複写した実バイト列を正として一切触れない）、その上で
  既存モジュール相当と分割形状の第 2 世代を適用する。
- 不変性検証は、フィクスチャ源定数との比較ではなく、
  **書き込み前に捕捉したバイト列**との一致で判定する
  （既存モジュール・実 game-defs.js の双方）。
- script タグは既存モジュール・実 game-defs.js ともちょうど
  1 件、プリキャッシュは実・既存・フィクスチャの 3 件が
  それぞれちょうど 1 件であることを検証する。第 2 世代 sw.js
  は第 1 世代テキストからフィクスチャ行だけを足して組み立て、
  プリキャッシュ重複が構造的に起きない形にした。
- pwa-qa8 は 34 → **40 件**（+6、削除・緩和なし）。
  単独実行 **40 passed / 0 failed**、全件実行
  **RESULT: PASS — 851 passed / 0 failed / 0 skipped、
  wall 1,734.0 秒**（全 25 スイート、
  QA_VERSION_BASE=`bce5e1d`）。ゲーム実行コード変更ゼロ、
  26.0.0 維持、Draft PR #6 維持。
- 証跡: `run-tests-step0-r20.log`
  （SHA-256 `4593084316b1a6cc923dd5f050f80b93d66a36c0d0fd701b71f47f3f0bccef56`）、
  `pwa-qa8-r20-standalone.log`
  （SHA-256 `e77ed35fc85b9487d025b2b0b7a7b7ae06583e6b79a461cb177ca13c599b11b2`）。
  いずれも記録置き場に保存。
- 環境メモ: 着手時点で /tmp の QA ステージング（BGM・CDN
  ミラー）が消失していたため、標準手順
  `node tools/stage-qa-env.mjs` で復旧してから実行した
  （ハッシュ検証つき。テスト結果への影響なし）。
