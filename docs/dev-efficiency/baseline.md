# ベースライン（v27 Phase 0、2026-12-09 測定）

v26.0.0 を「正常動作の基準」として固定するための記録。
測定はすべて実測値であり、推定は含まない。

## 1. 基準バージョンと実機検証（合格結果）

- 基準: main マージコミット `d2aee2d`（PR #2、版数 26.0.0）。
  本ブランチ `muse/refactor-v27` の基点はローカル `738ff72`
  （`muse/perf-v26` 先端）で、そのツリーはマージ後の main と同一
  （PR #2 の基点 `f61d887` が main 側の祖先であるため）。
- **実機検証: ユーザーが iPhone で全項目合格を確認（2026-12-08）**。
  項目: Safari/ホーム画面追加版、旧版からの更新、セーブ・実績維持、
  オフライン起動、BGM/SE 音量、バックグラウンド停止、復帰再開、
  ボス戦・弾幕時の FPS、AUTO 品質、Profiler、長時間安定性・発熱。
- Profiler エクスポート（ユーザーの実機、`neo-perf.json`、2026-12-08 21:55 JST):
  - 8,925 フレーム、平均 **56.8 FPS**、P95 フレーム時間 23ms、1% low 26 FPS
  - in-frame JS 合計 平均 **0.37ms**（bg 0.057 / logic 0.033 /
    collision 0.029 / draw 0.242 / fx 0.119 / hud 0.012）
  - AUTO 品質は最終的に LIGHT、切替 5 回（序盤に ultra↔high の往復あり）
  - 実機では律速は描画側であり、ロジック側ではないことが確定した
- 復旧ポイント: タグ `v25.0.4` → `f61d887`。手順は
  `docs/performance/release-26.0.0.md`。

## 2. コード調査（実測）

計測ツール: `tools/measure.mjs`（依存なし）。再計測で常に同じ値になる。

### ファイルインベントリ

- 追跡ファイル総数: 241（うち opening-demo のベンダーツリー 150）
- ルートのランタイム一式: 16 ファイル（下表＋アイコン 4＋README＋Untitled.mp3）
- リポジトリ総量: 約 9.1MB（.git 除く）

### 行数（ランタイム）

| ファイル | 行数 | コード行 | 関数数 | 最長関数 | 最大ネスト |
|---|---|---|---|---|---|
| game.js | 11,435 | 8,390 | 391 | 371 | 7 |
| sprites2.js | 3,002 | 2,703 | 0（データ） | — | 3 |
| opening.js | 1,589 | 1,092 | 42 | 675 | 7 |
| styles.css | 1,237 | 1,195 | — | — | — |
| sw.js | 757 | 405 | 15 | 48 | 6 |
| developer-portal.js | 468 | 443 | 32 | （IIFE 内） | 6 |
| index.html | 395 | 391 | — | — | — |
| noise-v4.js | 222 | 216 | 26 | — | 6 |
| portraits.js | 7 | 5 | 0（データ） | — | 1 |
| manifest.webmanifest | 1 | 1 | — | — | — |
| **合計** | **19,113** | **14,841** | **506** | | |

tools/ と tests/ を含めた拡張集合: 25,664 行 / 664 関数。

### game.js センサス

- トップレベル関数: **374**、トップレベル変数: **325**
  （`tools/index-functions.mjs` の自動生成索引による）
- グローバル共有の要点: game.js が中心で、noise-v4.js と
  developer-portal.js がそのグローバル（`state`, `BOSS_FORMS`,
  `ENEMY_DEFS` 等）を参照する。sprites2.js は `SPRITES2_SRC`、
  portraits.js は `PORTRAITS` を提供する（依存表は索引に収録）

### 外部依存

- Three.js 0.160.0 のみ（jsdelivr ピン留め、opening.js / opening-demo 用、
  PWA プリキャッシュ対象）。フレームワーク・その他の CDN 依存なし

### localStorage キー（使用中）

`neo-pixel-assault-save-v2`（ランセーブ）、
`neo-pixel-assault-profile-v1`（プロフィール）、
`neo-pixel-assault-debug-unlock-v1`（デバッグ解放）、
`neo-pixel-assault-pwa`（PWA 補助）、
`neo-pixel-assault-tab-*`（マルチタブ一時キー）

## 3. 既存テスト全件の実行結果

実行: `node tools/run-tests.mjs`（2026-12-09、本ブランチ上）。
初回全件実行は所要 **1,540.4 秒**。結果と、その後の切り分けを正直に記録する。

### 初回全件実行（完全ステージング）

| スイート | 結果 | 所要 |
|---|---|---|
| check-version-sync | PASS | 0.1s |
| check-pwa-version (gate) | PASS | 0.6s |
| VM ハーネス r23（147） | PASS 147/147 | 0.6s |
| VM ハーネス r24（70） | FAIL（ステージング消失、後述） | 0.1s |
| VM ハーネス r24-regression（75） | FAIL（同上） | 0.1s |
| quality-qa | PASS 33/33 | 77.9s |
| hz-qa | PASS 56/56 | 29.8s |
| rng-qa | PASS 15/15 | 15.6s |
| audio-resume-qa | PASS 11/11 | 7.4s |
| audio-device-qa | FAIL 30/31（後述の潜在欠陥） | 28.8s |
| audio-resume-reject-qa | FAIL（同根） | 57.2s |
| profiler-qa | PASS 13/13 | 14.0s |
| deferred-load-qa | PASS 17/17 | 23.8s |
| pwa-qa1〜7 | PASS 26/11/26/28/50/31/26 | 46〜439s |
| R23 ブラウザ QA（27） | FAIL（サーバ未起動、後述） | 1.4s |

### 切り分けと復旧後の再実行（全て合格）

1. **VM ハーネス r24 系**: ハーネスが Round 24 用ステージングコピー
   `~/workspace/projects/npa-bgm/` を固定参照しており、それが消失していた。
   現行ツリー＋BGM で復元して再実行 → **70/70、75/75 全合格**。
2. **R23 ブラウザ QA**: `localhost:8901` の静的サーバが前提だった。
   ランナーに同梱サーバを追加（非同期化も併せて実施）して再実行
   → **27/27 全合格**。
3. **音声系 2 スイート（潜在的なテスト欠陥を発見）**:
   - 症状: audio-device-qa の「unmuting restarts BGM through the
     normal sync」が失敗し、audio-resume-reject-qa のケース 4/5
     セットアップが連鎖失敗する。
   - 根本原因: 両スイートのミュート解除セットアップは
     `syncBgmPlayback()` が stage トラックを再開することを期待するが、
     テストは `state.started` を立てておらず、製品仕様では
     `desiredBgmKey()` がタイトル画面状態として `'title'` を返す。
     製品は正しくタイトル曲を再開する（実測で確認）。
     v26 完了時に全合格だったのは、当時のステージングに
     bgm-title.mp3 が含まれず、タイトル曲の読込失敗→Untitled への
     フォールバックで stage エントリが鳴る、という偶然の経路だった。
   - 証拠: BGM ステージングを空にして再実行すると両スイートとも
     **31/31、27/27 全合格**（v26 の検証条件の再現）。
     完全ステージングでは製品の正しい挙動により上記 1 件＋連鎖が失敗する。
   - 対応方針: 製品コードの欠陥ではないため本プロジェクトでは
     テストも書き換えない（既存ファイル変更禁止の制約内）。
     修正案（セットアップで `state.started = true` を立てるか、
     期待対象を desired トラックに合わせる）を Phase 3 以降の
     バックログとして `testing.md` に記録した。

### ベースラインとしての合格構成

上記の復旧・条件を揃えた構成では、**全 21 スイートが合格**する
（VM 147+70+75、quality 33、hz 56、rng 15、audio 11+31+27、
profiler 13、deferred 17、pwa 26+11+26+28+50+31+26、R23 27、
版数ゲート 2 件）。音声系の条件差は上記 3 のとおりであり、
この注記なしに「全件合格」とだけ主張してはならない。

## 4. 性能測定の条件（引き継ぎ）

- VM 内ベンチはソフトウェア描画（SwiftShader）のため FPS 絶対値は
  実機を代表しない。相対比較専用（`docs/performance/baseline.md`）
- 実機の基準値は §1 の Profiler エクスポートが正
- bench の代表シナリオと結果ファイルは `tests/perf/results/` に保存済み

## 5. 開発効率の測定方法（Phase 0 で策定）

| 指標 | 定義 | ベースライン値 |
|---|---|---|
| E1 全件テスト所要時間 | run-tests の wall 合計（同一環境で比較） | 1,540.4 秒（初回全件、失敗復旧込みの実測。合格構成では pwa 系の環境負荷で大きく変動するため、中央値で追う） |
| E2 機能特定時間 | コードマップ＋索引で「機能名→主関数の行」を引く手順の所要 | 手順: code-map.md で関数名を得て index-functions.md で行を確認。索引は全 374 関数を収録し、再生成 diff 0 をもって鮮度とする |
| E3 ドキュメント鮮度 | game.js 変更コミット後に索引再生成の diff が 0 であること | 現時点で diff 0（本ブランチで生成・検証済み） |
| E4 規模・複雑性トレンド | measure.mjs の game.js 行数/関数数/最長関数/最大ネストを リリースごとに記録 | 11,435 行 / 391 関数 / 371 行 / 深さ 7 |
| E5 引き継ぎ完全性 | handover-rules.md の必須 6 項目を満たす引き継ぎの割合 | 形式を本プロジェクトで策定（運用開始前） |
| E6 テスト件数の推移 | スイート別件数が減らないこと（削除は根拠つきでのみ） | 合計 720 件（版数ゲート除くチェック件数ベースライン） |
