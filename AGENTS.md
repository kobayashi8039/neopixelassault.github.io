# AGENTS.md — Neo Pixel Assault 開発契約（AIエージェント向け）

このリポジトリで作業する AI エージェント（Muse / ChatGPT / Codex 等）は、
着手前に本書と `docs/dev-efficiency/` の該当ドキュメントを読むこと。
本書が最上位の作業ルールであり、過去ラウンドの慣習より優先する。

## リポジトリ構成（要点）

| パス | 役割 |
|---|---|
| `game-defs.js` | 定数・定義（Phase 3 Step B-1） |
| `sprite-pipeline.js` | スプライト前処理（Phase 3 Step B-2） |
| `enemy-defs.js` | 敵定義・出現（Phase 3 Step C 前半） |
| `enemy-patterns.js` | 敵攻撃パターン（Phase 3 Step C 後半） |
| `game-pwa.js` | 遅延読込＋PWA 宣言部（Phase 3 Step D 前半、宣言のみ・初期化文は game.js 末尾、enemy-patterns.js の後・cutscenes.js の前に読込） |
| `cutscenes.js` | 紙芝居（Phase 3 Step D 後半、宣言のみ、game-pwa.js の後・game-audio.js の前に読込） |
| `game-audio.js` | オーディオ（Phase 3 Step E、宣言のみ・背景リスナー登録は game.js 従来位置、cutscenes.js の後・boss-core.js の前に読込） |
| `boss-core.js` | ボス形態・部位・パターン（Phase 3 Step F-2、宣言のみ、game-audio.js の後・boss-noise.js の前に読込） |
| `boss-noise.js` | ボス「NOISE 本体」（Phase 3 Step F-3、宣言のみ、boss-core.js の後・boss-meteoros.js の前に読込） |
| `boss-meteoros.js` | ボス「メテオロス」（Phase 3 Step F-1、宣言のみ、boss-noise.js の後・boss-support.js の前に読込） |
| `boss-support.js` | ミラ救済・捨て身・個別ボス描画（Phase 3 Step F-4、宣言のみ、boss-meteoros.js の後・background.js の前に読込） |
| `background.js` | 背景・浄化描画（Phase 3 Step G、宣言のみ、boss-support.js の後・story2.js の前に読込） |
| `story2.js` | ストーリー2「反響宙域」（全6章・新ボス反響核エコー・新敵3種。background.js の後・game.js 直前に読込。既存キャンペーン無変更、セーブ非汚染） |
| `game.js` | ゲーム本体（約6,100行、トップレベルスクリプト。PWA 初期化文を含む） |
| `index.html` / `styles.css` | シェルとスタイル |
| `sw.js` | Service Worker（PWA 世代管理） |
| `sprites2.js` / `portraits.js` | スプライト / ポートレート（テキスト埋め込みデータ） |
| `noise-v4.js` | NOISE V4 敵・ボス拡張（game.js のグローバルにフック） |
| `opening.js` | Three.js オープニング（ES モジュール） |
| `developer-portal.js` | デバッグ時のみ使う開発者ポータル（IIFE、遅延読込） |
| `docs/pwa.md` / `docs/performance/` | PWA 仕様 / 性能プロジェクト記録 |
| `docs/dev-efficiency/` | アーキテクチャ、コードマップ、索引、テスト、意思決定 |
| `tests/perf/` / `tests/pwa/` | 自動テスト（ブラウザ QA スイート群） |
| `tools/` | 版数ゲート、計測、索引生成、テストランナー |

詳細は `docs/dev-efficiency/architecture.md` と `docs/dev-efficiency/code-map.md`。

## ハードルール

1. **版数の連動**: キャッシュ対象ファイルを変更するリリースでは、
   `sw.js` の `CACHE_VERSION` と `game.js` の `BUILD_VERSION` を
   **同じ値に揃えて同一コミットで**上げる。検証は
   `node tests/pwa/check-version-sync.js` と
   `node tools/check-pwa-version.mjs --base <PR の基点>`
   （GitHub Actions でも強制）。基点は PR の base
   （`merge-base(HEAD, origin/main)` 等）であり、**`--base HEAD` は
   自ツリーとの比較になって検出不能なため使わない**。
   未リリースの世代では版数を上げない（26.0.0 は据え置き運用の実例）。
   **バンプ要否の判定基準は変更の種類ではなく、プリキャッシュ対象
   ファイルのバイト列が変わったかどうか**である（R17）: 論理分割
   （同一ファイル内の移動・再編）やコメントのみの変更であっても、
   `game.js` 等のプリキャッシュ対象のバイトが変わればバンプは必須。
   据え置きが許されるのは、プリキャッシュ対象ファイルがバイト単位で
   無変更のときだけ（ドキュメント・ツールのみの変更が該当）。
2. **プリキャッシュ集合を勝手に変えない**: `sw.js` の
   `REQUIRED_PRECACHE_URLS` / `MEDIA_WARMUP_URLS` の変更は PWA 設計変更であり、
   `docs/pwa.md` の手順とレビューが必須。
3. **実行コードの変更はラウンドブリーフがあるときだけ**: ゲームバランス、
   難易度、当たり判定、スコア、ボス部位仕様、演出、ストーリーを、
   効率化・リファクタリングの名目で変えない。モジュール分割（Phase 3 以降）でも
   振る舞いの等価性が全テストで証明できる場合のみ可。
4. **テストの許容値を緩めて合格させない**。失敗は根本原因を直す。
   環境要因（QA ステージング消失など）の場合は復旧して再実行し、その旨を記録する。
5. **セーブ互換を壊さない**: localStorage キーは
   `neo-pixel-assault-save-v2` / `neo-pixel-assault-profile-v1` /
   `neo-pixel-assault-debug-unlock-v1`。キー名と基本形状は不変。
   追加フィールドは移行処理つきでのみ可（`profile.quality` の前例）。
6. **バイナリはテキスト push フローで送れない**: BGM・画像などのバイナリは
   ユーザーが GitHub Web から上げるか、別途合意した経路を使う。
   `.github/workflows/` も同様に統合側からは書けない。
7. **公開は承認制**: commit / push / PR / マージは、ユーザーの明示承認か
   ラウンドブリーフで委任された範囲内でのみ行う。ブランチ保護を迂回しない。
8. **第三者コードの実行は承認制**（R15 で強化）: 外部リポジトリ・
   CDN 取得物・他者の生成物など、第三者コードを実行または
   インストールするときは、(1) 取得元 URL とバージョン（コミット
   SHA 等）を固定し、(2) 実行前に静的確認を行い、(3) ユーザーの
   明示承認を得る。承認は「固定したバージョン × コマンド × 用途」の
   範囲に限られ、バージョン変更や範囲外の実行は再承認が必要。
   取得元・固定した SHA・実行コマンド・承認範囲・静的確認の結果を
   記録に残す（Pixelcore の前例が原型）。
9. **個人情報を書かない**: このリポジトリは公開されている。
   オーナーの実名（姓・名・読み）、メールアドレス、勤務先、居住地、
   端末・アカウント情報、チャットでの私的な発言の引用は、コード・
   コメント・ドキュメント・コミットメッセージ・ブランチ名・PR本文の
   どこにも書かない。オーナーを指すときは『オーナー』と書く。
   コミットの前に、追加・変更した行に該当する情報がないか確認する。

## リモート main の乖離に関する警告（重要）

**他のツール／エージェントが remote main へ直接コミットすることがある**
（実例: 開発者ポータル、Pixelcore オープニング統合、NOISE V4）。
ローカルブランチは remote の現状と一致しない前提で作業すること。

公開前の remote-sync は前提条件として必須である（R15 で強化）:

1. remote main の **Git ツリー全体（全追跡ファイル）**を取得し、
   ローカル基準と diff する（R23: `game.js` / `index.html` /
   `sw.js` 等の主要ファイルだけの確認で済ませない。乖離は
   どのファイルにも起こりうる）
2. 乖離があれば、先に remote-sync 取り込みを行い、取り込み後に
   版数ゲートと該当スイートを再実行してから公開に進む
3. 乖離の発生源（分かれば）と取り込み内容を引き継ぎメモに記録する
4. **黙って上書きしない。force push は禁止**（Rounds 23+24 の
   remote-sync 前例が原型）

## テスト

- 全件実行: `node tools/run-tests.mjs`（順序・件数・所要時間を集計）。
  ブラウザ QA には `NODE_PATH=<puppeteer の node_modules>` が必要。
  QA ステージング（CDN ミラー、BGM）が消えている場合は
  `docs/dev-efficiency/testing.md` の復旧手順に従う。
- 「全件合格」の主張は run-tests の RESULT: PASS を根拠にする。
  部分実行は部分実行と明記する。
- VM ハーネス（r23/r24）はリポジトリ外（ゴールワークスペース）にあり、
  ランナーは `QA_HARNESS_DIR` で参照する。無い環境では SKIPPED 扱い。

## ブランチ / PR 運用

- 作業は専用ブランチ（例: `muse/<topic>-v<NN>`）。main へ直接 push しない。
- 大きな変更は Draft PR で提出し、第三者レビュー（ChatGPT / Codex）を
  経てからマージする（Rounds 25–26 の運用）。
- 引き継ぎメモの必須項目は `docs/dev-efficiency/handover-rules.md`。

## 意思決定の記録

設計判断は `docs/dev-efficiency/decisions.md` の形式で追記する。
既存の確定判断（2×スプライト、ボスHP方針、PWA世代ルール等）を
覆す場合は、新しい決定として理由つきで記録してから実装する。
