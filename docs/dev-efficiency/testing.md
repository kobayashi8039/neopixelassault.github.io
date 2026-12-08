# テスト体系（v27 Phase 2 で標準化）

## 標準実行コマンド

```sh
# 全件（順序固定・件数と所要時間を集計）
NODE_PATH=<puppeteer の node_modules へのパス> node tools/run-tests.mjs

# 一覧のみ
node tools/run-tests.mjs --list

# 部分実行（報告時は必ず「部分実行」と明記する）
node tools/run-tests.mjs --only hz
```

- 「全件合格」と言えるのは run-tests の `RESULT: PASS` のときだけ。
- 所要時間のベースラインは `baseline.md` に記録する。
- ブラウザ QA はヘッドレス Chromium（ソフトウェア描画）で動く。
  FPS の絶対値は実機を代表しない。タイミング依存の失敗が単発で出たら、
  まず単独再実行で再現性を確認してからコードを疑うこと。

## 環境前提とステージング復旧

ブラウザ QA は以下を前提とする（`tests/pwa/qa-lib.js` の環境変数）:

| 変数 | 既定 | 内容 |
|---|---|---|
| `PUPPETEER_PATH` / `NODE_PATH` | — | puppeteer の解決先 |
| `QA_CDN_MIRROR` | `<tmp>/cdn-mirror/package` | three@0.160.0 の npm パッケージ展開先 |
| `QA_BGM_DIR` | `<tmp>/bgm-assets` | bgm-*.mp3 ×5 のステージング |

`/tmp` は予告なく消えることがある（既知の環境要因）。消失時は:

1. BGM: ワークスペースの `bgm-web/` から `bgm-*.mp3` を `<tmp>/bgm-assets/` へコピー
2. CDN: 公式 tarball `three@0.160.0` を取得し `<tmp>/cdn-mirror/package` に展開
   （`build/` と `examples/jsm/` が揃っていること）
3. 失敗したスイートを単独で再実行し、復旧後に全件合格することを確認して記録する

その他の環境前提:

- VM ハーネス r24 系は `~/workspace/projects/npa-bgm/`（現行ツリー＋BGM の
  ステージングコピー）を固定参照する。消失時は同内容で復元する
- R23 ブラウザ QA は `localhost:8901` でリポジトリが配信されている前提。
  run-tests は同梱の静的サーバでこれを満たす（単独実行時は手動で立てる）

## 既知のテスト欠陥（Phase 3 以降のバックログ）

audio-device-qa と audio-resume-reject-qa の「ミュート解除で BGM が
再開する」系のセットアップは、`state.started` を立てないまま
`syncBgmPlayback()` が stage トラックを再開することを期待している。
製品仕様では未開始状態の desired は `'title'` であり、タイトル曲が
正しく再開されるため、完全な BGM ステージングではこの期待が外れる
（詳細な切り分けは `baseline.md` §3-3）。
修正はテスト側のみ: セットアップで `state.started = true` を立てるか、
期待対象を desired トラックのエントリに合わせること。
製品コードの変更は不要であり、v27 Phase 0–2 の制約（既存ファイル
変更禁止）のため本プロジェクトでは未実施。

## スイート一覧（何を守っているか）

| スイート | 件数 | 守っているもの |
|---|---|---|
| check-version-sync | — | `BUILD_VERSION === CACHE_VERSION` |
| check-pwa-version (gate) | — | プリキャッシュ集合と版数バンプの整合（CI でも実行） |
| VM ハーネス r23 | 147 | ボスラッシュ、アップグレード永続化、コアロジック全般 |
| VM ハーネス r24 | 70 | マルチトラック BGM の選曲ロジック |
| VM ハーネス r24-regression | 75 | Round 24 回帰集合 |
| quality-qa | 33 | 適応品質プリセットと perfMode からの移行 |
| hz-qa | 56 | 固定 60Hz ステップ（30/60/120Hz）、ヒットストップ、BGM フェード |
| rng-qa | 15 | 描画/ロジック RNG 分離、Hz・品質によらないスコア厳密一致 |
| audio-resume-qa | 11 | AudioContext の状態駆動 resume（R01） |
| audio-device-qa | 31 | iOS 音声: ゲイン音量、バックグラウンド停止/復帰 |
| audio-resume-reject-qa | 27 | play() 拒否（NotAllowedError/AbortError）からの BGM 復帰 |
| profiler-qa | 13 | perfProbe の統計整合性（R07） |
| deferred-load-qa | 17 | 遅延読込と失敗時リトライ（R05） |
| pwa-qa1 | 26 | インストール/オフライン基礎 |
| pwa-qa2 | 11 | 更新フロー |
| pwa-qa3 | 26 | セーブインポートの安全性 |
| pwa-qa4 | 28 | 開発者ポータルとキャッシュの非干渉 |
| pwa-qa5 | 50 | マルチタブ保護とロールバック整合性 |
| pwa-qa6 | 31 | 版数ゲートと世代フォールバック |
| pwa-qa7 | 26 | 世代ピン留め（resultingClientId） |
| R23 ブラウザ QA | 27 | ボスラッシュ実ブラウザ通し（セーブ不変の確認含む） |

## 鉄則

- **許容値を緩めて合格させない。** 厳密値（rng-qa のスコア一致、
  hz-qa のステップ数）は仕様そのものである
- 失敗したら: (1) 単独再実行で再現性を確認、(2) 環境要因なら復旧して
  再実行し記録、(3) 実バグなら根本原因を直す。テスト側の書き換えで
  ごまかさない（計測自体の欠陥が証明できた場合のみ、根拠を記録して
  テストを直す — Round 26 の戦闘検査の前例）
- 新機能・新仕様には対応するテストを同じラウンドで追加する

## PWA 版数・キャッシュ検証（維持事項）

- ローカル: `node tests/pwa/check-version-sync.js` と
  `node tools/check-pwa-version.mjs --base <基準>`（run-tests に含む）
- CI: `.github/workflows/pwa-version-check.yml` が PR で同じゲートを実行
- キャッシュ整合性は pwa-qa1–7 が世代管理ごと検証する。
  この経路は v27 でも変更しない

## モジュール分割後（Phase 3 以降）の回帰検証方式

分割は「1 モジュール切り出し = 1 コミット = 全ゲート通過」を単位とする。

1. **全件スイート**: run-tests が RESULT: PASS
2. **決定性ゲート**: hz-qa / rng-qa の厳密値が分割前と完全一致
3. **ブラウザ QA**: R23 ブラウザ QA と pwa-qa1–7 が無変更で合格
4. **スクリーンショット スポットチェック**: タイトル / 通常戦闘 /
   ボス戦 / 紙芝居 / 設定モーダルの 5 画面を分割前後で目視比較
   （`~/qa-tools` の撮影スクリプト系を使う）
5. **性能スポット**: bench の代表シナリオ（通常戦闘・ボス・レーザー）で
   in-frame CPU がベースライン比で悪化していないこと
6. 1 つでも落ちたら、その切り出しは revert して原因を切り分ける。
   複数モジュールをまとめて切り出さない
