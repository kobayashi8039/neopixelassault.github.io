# Phase 3 Step A 実施記録（論理分割のみ）

計画書 `phase3-implementation-plan.md` §8 Step A の実施記録。
物理分割・コード移動は行わず、実行コードの変更も行わない。

## 1. 前提と判断

- Step 0 は最終レビュー 98/100 APPROVED（2026-12-10）。
  PR #6 は main へマージ済み（merge commit `bb69d71`）。
  Step A への移行は承認済みで、Step A 完了後は独立した Draft PR を
  提出し、承認まで物理分割（Step B）に進まない
- **判断（計画書 §8 Step A の明示要求への回答）**: game.js には
  一切触れない（セクション境界コメントの追加もしない）。
  索引・ドキュメントのみの変更とし、版数は **26.0.0 据え置き**。
  理由: セクション境界は code-map の境界表で十分に明示でき、
  コメント追加のために版数バンプ（＝新世代の公開）を行う利益が
  ないため。decisions.md D-016 に記録
- 品質基準は Step 0 承認時の指示どおり **851 件以上の全件
  RESULT: PASS**（単一 uninterrupted run）

## 2. remote-sync 確認

- 着手前に `git fetch` し、origin/main が `bb69d71` であることを確認。
  他ツールによる直接コミット等の乖離なし
- `bce5e1d..bb69d71` の差分は Step 0 の 7 ファイル
  （docs/tests/tools のみ、+1047/−9）で、実行コード変更ゼロ・
  26.0.0 維持を再確認
- 作業ブランチ `muse/phase3-stepa` を `bb69d71` から作成

## 3. 実施内容

### 3.1 code-map の精度向上（`code-map.md`）

- 「game.js セクション境界と Phase 3 候補対応」表を新設。
  セクションバナーコメントとトップレベル宣言 census から
  30 セクションの境界を特定し、各セクションの主要関数・変数と
  候補対応（混在箇所はその旨）を明記
- 古い記述の修正: 遅延読込の `loadDeferredScript`（現行コードに
  存在しない）を `loadPortraitsDeferred` / `ensureDeveloperPortal`
  に、`installNoiseV4` の定義場所を noise-v4.js に、ランセーブ・
  SFX・難易度の行番号を現行に合わせた

### 3.2 移動対象リスト（`phase3-move-lists.md` 新設）

- game.js のトップレベル関数 374 件＋変数 325 件＝**699 件すべて**を
  候補 1 / 3 / 2a / 2b / 4 / 5 / 6（core・meteoros・noise・support）/
  7 / 8 / 残留に割り当てた。未割り当て・重複なし
- 割り当て方法: census（`index-functions.md`）を母集団とし、
  行範囲を初期値に、意味的にずれる名前を個別に上書きした。
  census の完全性は列 0 宣言の grep と件数一致（関数 372＋
  async 2＝374、変数 325）で確認。多重宣言子の取りこぼしなし
- 候補別件数: 候補 1 = 174、候補 3 = 17、候補 2a = 11、
  候補 2b = 30、候補 4 = 26、候補 5 = 27、候補 6 = 92
  （core 35 / meteoros 31 / noise 9 / support 17）、候補 7 = 31、
  候補 8 = 64、残留 = 227
- 制約照合: 中核関数（`resetGame` / `updateEntities` / `collide` /
  `drawEntities` / 固定タイムステップ定数群）はすべて残留。
  developer-portal の 32 binding と noise-v4.js が参照する 33 名は
  移動先をすべて特定済み（`wavePool` の再代入可能性、`ctx` の
  `let` 維持を含む）
- 読み込み時実行の棚卸しを候補ごとに実施。宣言のみでないのは
  候補 1（DOM 取得）、候補 5（リスナー登録）、候補 8（多数）、
  残留初期化ブロックのみ

### 3.3 関数索引

- `tools/index-functions.mjs --stdout` で再生成し、現行
  `index-functions.md` と diff ゼロ（最新）であることを確認。
  Step A では索引対象ファイルが変わらないため再生成は不要。
  新規ツールは追加していない

### 3.4 計画書・既存ドキュメントとの差異（実測で判明）

計画書は Step A では改訂しない（Step 0 承認時の指示）。差異は
本記録と移動対象リストに残し、各 Step の着手時に参照する。

1. `loadDeferredScript` は存在しない。実態は
   `loadPortraitsDeferred` / `ensureDeveloperPortal` の 2 ローダー
2. 候補 8 を game.js より前に読み込むと壊れる読み込み時依存が
   2 件ある: `PWA_KNOWN_KEYS` 初期化子の `PROFILE_KEY` /
   `DEBUG_UNLOCK_KEY`（残留 `const`）参照と、
   `appVersionEl.textContent` 代入の `BUILD_VERSION`（残留）参照。
   Step D の宣言／初期化分離で対処が必須
3. ティアバッファ（`bgPixCanvas` / `bgPixCtx`）は遅延生成であり
   読み込み時初期化はない（計画書 §2.4-3 の要確認は解消）
4. `audioState` / `getAudioContext` は残留領域にあるが参照は
   候補 5 内部のみ。候補 5 へ含めるのが自然
5. 候補の行範囲と意味がずれる名前が複数ある
   （`difficultyTable`、`GIMMICK_BRIEFING_LINES` / `GIMMICK_TOASTS`、
   `updateDiver`、`spawnMotherPattern`、個別ボス描画 5 件、
   背景レイヤ 5 件、ギミック実行部、候補 2a 範囲内の戦闘実行部）。
   すべて名前ベースで割り当て済み
6. `clamp` の所在は L1488（計画書 §1 の残留領域説明にある
   L471–942 ではない）

## 4. 検証結果

- **全件テスト: RESULT: PASS — 851 passed / 0 failed / 0 skipped**
  （25 スイート、QA_VERSION_BASE=`bb69d71`、単一 uninterrupted run、
  wall 1,739.4 秒）。ログはゴールワークスペース
  `hidden_files/run-tests-stepa-full.log`
  （SHA-256 `b9c39f4d8338b768a3ff19c88c4d39033bcaa55372ecaee9e5d11cebc8c148be`）
- 実行コード変更ゼロの証明: `git diff bb69d71..HEAD` は
  docs/dev-efficiency 配下 5 ファイルのみ。プリキャッシュ対象
  ファイルはバイト単位で無変更であり、版数ゲート
  （`tools/check-pwa-version.mjs --base bb69d71`）も
  26.0.0 据え置きで PASS
- 正直な記録（環境要因の失敗と復旧）: 最初の全件実行は
  (1) /tmp の QA ステージング消失（stage-env-gate FAIL、BGM 系の
  連鎖失敗）と (2) 未コミット状態で QA_VERSION_BASE が HEAD 自身を
  指したこと（ゲートが自己比較を拒否）で無効となり、途中で停止した。
  ステージングを標準手順で復旧しコミット後に再実行したところ、
  pwa-qa8 の phase2 で 6 件失敗した。単独再実行で
  `ENOSPC: no space left on device` を確認し、原因は /tmp
  （512M tmpfs）に過去の QA ステージング残骸が約 480M 蓄積して
  いたことと判明。残骸を除去後の単独実行は 40/40 PASS。
  その後の全件実行はランタイム再起動で pwa-qa7 途中に中断したため、
  ステージングを再復旧して全件を再実行し、上記 RESULT: PASS を得た。
  いずれも製品コード・テストコードの問題ではなく、許容値の緩和や
  テストの削除は行っていない。失敗・中断時のログも同じ場所に保存した
  （`run-tests-stepa-envfail.log`、`run-tests-stepa-enospc-fail.log`、
  `run-tests-stepa-interrupted.log`、
  `pwa-qa8-stepa-standalone.log` / `pwa-qa8-stepa-standalone2.log`）

## 5. Step B-1 への申し送り

- Step B は候補 1（`game-defs.js`）と候補 3（`sprite-pipeline.js`）
  を**別々の PR** に分ける（計画書 §8）。各 PR で実機確認が必須
- B-1 の移動対象は `phase3-move-lists.md` の候補 1（174 件）。
  `BUILD_VERSION` と `pwaImportFrozen` は残す。`ctx` は `let` 維持
- B-1 では実 `game-defs.js` を QA ステージングに組み込み、
  binding と世代整合性を検証する（Step 0 承認時の指示。
  pwa-qa8 フェーズ 2 の共存検証が土台になる）
- 物理分割 Step の一体更新対象（計画書 §6）: VM ハーネス読込
  リスト、`FINGERPRINT_FILES`、serveRoot 配信バイト照合、
  qa-lib / stage-qa-env の `SITE_FILES`、index.html の script
  タグ、sw.js プリキャッシュ、版数バンプ（26.0.1）、
  measure / index-functions の対象ファイル追加
- 証跡ファイルの永続的バックアップは推奨どまり（未実施）。
  ログはゴールワークスペースに保存し SHA-256 を記録する運用を継続
