# AGENTS.md — Neo Pixel Assault 開発契約（AIエージェント向け）

このリポジトリで作業する AI エージェント（Muse / ChatGPT / Codex 等）は、
着手前に本書と `docs/dev-efficiency/` の該当ドキュメントを読むこと。
本書が最上位の作業ルールであり、過去ラウンドの慣習より優先する。

## リポジトリ構成（要点）

| パス | 役割 |
|---|---|
| `game.js` | ゲーム本体（約11,400行、単一ファイル、トップレベルスクリプト） |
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
   `node tools/check-pwa-version.mjs`（GitHub Actions でも強制）。
   未リリースの世代では版数を上げない（26.0.0 は据え置き運用の実例）。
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

## リモート main の乖離に関する警告（重要）

**他のツール／エージェントが remote main へ直接コミットすることがある**
（実例: 開発者ポータル、Pixelcore オープニング統合、NOISE V4）。
ローカルブランチは remote の現状と一致しない前提で作業すること。
公開前には必ず remote の `game.js` / `index.html` をローカル基準と比較し、
差分があれば取り込んでから進める（Rounds 23+24 の remote-sync 前例）。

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
