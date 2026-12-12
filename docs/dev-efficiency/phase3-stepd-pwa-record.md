# Phase 3 Step D 前半 実施記録（候補 8 `game-pwa.js`、26.0.5）

実施日: 2026-12-12。基点: main `462ba1d`（PR #11 マージ済み、
v26.0.4）。ブランチ: `muse/phase3-stepd-pwa`。
決定記録: D-021（`decisions.md`）。

## 1. 実施内容

候補 8（遅延読込＋PWA、関数 27＋変数 37＝64 件）の宣言を
新規 `game-pwa.js`（606 行）へ移動し、版数を 26.0.4 →
26.0.5 に上げた（`BUILD_VERSION` / `CACHE_VERSION` 同時）。
`game.js` は 9,930 → 9,355 行。読込順序は
enemy-patterns.js → game-pwa.js → game.js（`?v=` なし）。
必須プリキャッシュは 18 → 19 点（1 URL 1 行、R26）。

候補 8 は読み込み時実行を多数含むため、単純な逐語移動では
なく**宣言と初期化実行を分離**した（§3）。初期化文は全て
従来位置・従来順序のまま `game.js` 末尾に残置し、新規の
初期化関数は作っていない。census は 699 件不変
（game-pwa.js 27＋37、game.js 297＋106）。

## 2. 移動の照合

- 移動対象は `phase3-move-lists.md` 候補 8 の 64 件と完全一致
  （抽出スクリプトが名前集合の一致を機械的に assert。
  `hidden_files/extract-stepd-pwa.py`）
- 関数本文は全て逐語一致。宣言セグメントも、§3 の例外 2 件と
  コメント 1 箇所（インポート凍結コメント内の
  「top of this file」→「top of game.js」）を除き、
  元 `game.js` の連続セグメントとバイト一致
  （抽出スクリプトが assert）
- 残置した初期化ブロック（旧 L9181–9196、L9198–9202、L9221、
  L9239、L9311–9396、L9398–9408、L9410–9426、L9456–9498、
  L9529–9535、L9602–9623、L9922–9930）は新 `game.js` に
  バイト一致で残存（同 assert）。編集範囲外のバイトは
  冒頭コメント更新を除き不変
- グローバル名・再代入可否は不変。`pwaImportFrozen` と
  `BUILD_VERSION` は従来どおり `game.js` 残留
- noise-v4.js・developer-portal.js とも候補 8 名への参照は
  0 件（grep で確認）

## 3. 宣言／初期化分離の設計（R22）

- **原則**: `game-pwa.js` は宣言のみ。初期化実行
  （`online` リスナー、遅延ローダー起動、版数表示代入、
  更新通知・インストール・保存入出力のイベント登録、SW
  登録、`controllerchange` / 版数自己点検の `load`
  リスナー、BroadcastChannel 生成、heartbeat 開始、
  `pagehide` / `beforeunload`）は全て従来位置・従来順序で
  `game.js` 末尾に残置した。起動フロー
  ensureDaily() → saveProfile() → pwaWritesFrozen() の
  評価順序は不変（関数宣言は game.js 評価前に利用可能）
- **例外 1 `PWA_KNOWN_KEYS`**: 旧初期化子
  `[SAVE_KEY, PROFILE_KEY, DEBUG_UNLOCK_KEY]` は残留 const
  `PROFILE_KEY` / `DEBUG_UNLOCK_KEY` を参照し、
  game-pwa.js 評価時点では TDZ になる。宣言を
  `let PWA_KNOWN_KEYS = null;` として移動し、代入文を
  従来の宣言位置に残置した（const → let 化はこの 1 件と
  次の 1 件のみ。索引にも let として記録される）
- **例外 2 `pwaTabId`**: 旧初期化子は `Date.now()` と
  `Math.random()` を消費し、従来は `frame()` 呼び出し後に
  評価される。宣言を `let pwaTabId = null;` として移動し、
  代入文を従来位置に残置することで、乱数消費の
  タイミング・回数を完全維持した（rng-qa 厳密値 19 件で
  証明）
- **DOM 参照 const**（`appVersionEl` 等 13 件）の初期化子は
  逐語移動した。スクリプトは body 末尾で DOM 解析済み、
  残留コードへの参照はなく、game-pwa.js 読込から従来位置
  までの間にこれらの要素を変更するコードはない
- リテラル初期化子の `let` / `const` は逐語移動により
  従来より早く初期化されるが、値は同一で、従来位置より前に
  読まれる経路はない（`pwaStartLocked()` 等は実行時のみ）

## 4. 検証基盤の追従（分割と同一コミット）

- `index.html`: script タグ追加（enemy-patterns.js の後・
  game.js の前、`?v=` なし）
- `sw.js`: 必須プリキャッシュへ `./game-pwa.js` 追加
  （1 URL 1 行）、`CACHE_VERSION` 26.0.5
- `tests/pwa/qa-lib.js` `SITE_FILES`、
  `tools/stage-qa-env.mjs` 同期リスト、
  `tools/run-tests.mjs` `HARNESS_FALLBACK_FILES` /
  `FINGERPRINT_FILES` / serveRoot バイト比較、
  `tools/measure.mjs`、`tools/index-functions.mjs`
  （索引再生成）、`tools/check-pwa-version.mjs`
  フォールバック一覧、
  `tests/dev-efficiency/tools-qa.mjs` /
  `stage-qa-env-qa.mjs` のフィクスチャ・同期リスト
- `tests/pwa/pwa-qa6.js`: インポート確認文の静的検査の
  参照先を game.js → game-pwa.js へ追従（同一アサーション、
  移動先への追従であり緩和ではない）
- VM ハーネス 3 本（r23 / r24 / r24-regression）の読込
  リストへ追加。変更前バックアップ＋`SHA256SUMS` は
  `hidden_files/harness-backup-stepd-before/`
- ドキュメント: `AGENTS.md`、architecture、code-map、
  portal-dependencies、testing、move-lists（候補 8 実施済み
  ＋例外 2 件）、stepc2b-record §8（簡易実機合格追記）、
  decisions D-021、`docs/pwa.md`（プリキャッシュ 19 点・
  宣言／初期化分離）

## 5. 検証結果

### 全件テスト

- R23 定型確認（全件実行前）: 着手時 `/tmp` は空で
  QA ステージングが無く、標準手順
  （`tools/stage-qa-env.mjs`）で再構築した。再構築後は
  `/tmp` 512M 中 476M 空き、残骸なし
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,750.8 秒。
  QA_VERSION_BASE=462ba1d。vm-harness-r23 147 件、
  rng-qa 19 件、pwa-qa8 40 件を含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepd-full.log`
  （SHA-256 `c783e81be0059bd8d67bb80ba760d9617ea5992489c7cd449d35b1a49ee16ac5`）
- 版数ゲート: `check-version-sync.js` と
  `check-pwa-version.mjs --base 462ba1d` とも PASS

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone
390×844 エミュレーション、3 回計測の中央値）。
基準は baseline.md §4.1。S2・S4 は D-019（R29）の
継続監視対象。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 59.0（59.8） | 17.5（×1.02） | 1.840（×0.99） | PASS | 警戒なし |
| S3 高密度 | 59.7（58.5） | 17.9（×0.96） | 3.766（×1.05） | PASS | 警戒なし |
| S4 ボス戦 | 60.0（59.8） | 16.8（×1.00） | 1.354（×0.98） | PASS | 警戒なし |
| S5 極太レーザー | 60.0（59.9） | 16.8（×0.99） | 1.136（×0.93） | PASS | 警戒なし |
| S8 長時間（監視） | 58.5（57.5） | 21.4（×0.93） | 2.730（×1.00） | 対象外 | 警戒なし |

- D-014 は全シナリオ PASS。D-015 早期警戒にも
  触れていない。継続監視の S2（CPU ×0.99、FPS −0.8）と
  S4（CPU ×0.98）は基準水準を維持している
- 初回起動 title-ready 中央値 **3,750 ms**（範囲
  3,648–3,909 ms、基準 3,697 ms の ×1.01）。
  D-014（×1.2 以内）PASS、D-015（+10% 超）も警戒なし

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepd/`、コンタクトシート併置）。
レイアウト・HUD・UI に差異なし。差分はアニメーション／
敵配置のタイミングによるものと、設定画面の版数表示
（v26.0.0 → v26.0.5）のみ。pageerror なし。

### binding・PWA 動作

実 Chromium で検証（`verify-stepd-bindings.js`）:
候補 8 の 64 件・portal 32 件とも全て解決。
`appVersionEl` 表示は `v26.0.5`、`PWA_KNOWN_KEYS` は
セーブキー 3 件と一致（キー名・形状不変＝セーブ互換）、
`pwaTabId` 代入済み・heartbeat キー存在、`pwaChannel`
生成済み、`pwaWritesFrozen()` / `pwaStartLocked()` は
false、更新通知は初期非表示、インストール／保存入出力
ボタン存在、遅延ローダー両方読込済み、portal ボタン表示、
pageerror なし。**BINDING VERIFY: PASS**。

## 6. 環境インシデント

- 全件テスト初回実行は未コミット状態で実行したため、
  版数ゲートのベースが HEAD 自身となり
  pwa-version-gate / tools-qa が失敗し、あわせて
  pwa-qa6 の静的検査 1 件（移動した文字列を game.js で
  探す前提）が失敗した（849 件合格・2 失敗）。pwa-qa6 の
  参照先を game-pwa.js へ追従し、分割コミット後に再実行
  した。ログは `run-tests-stepd-precommit-fail.log`
- 再実行 1 回目は前回実行の QA 残骸（pwa-site-* 等）で
  `/tmp` が逼迫し ENOSPC で複数スイートが失敗した
  （`run-tests-stepd-enospc-fail.log`）。残骸を掃除し
  ステージング確認後に再実行した
- 再実行 2 回目は pwa-qa5 実行中に環境再起動で中断した
  （`run-tests-stepd-interrupted.log`、`/tmp` 消失）。
  ステージング再構築後の再実行で単一 uninterrupted run
  851 件 PASS を得た。テスト側の緩和・削除は行っていない

## 7. 証跡（ゴールワークスペース hidden_files/）

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepd-full.log` | 全件テスト（PASS） | `c783e81be0059bd8d67bb80ba760d9617ea5992489c7cd449d35b1a49ee16ac5` |
| `bench-stepd-run1.json` | bench 1 回目 | `2ebe28564b8feb5462fd0af00598de1b69d316ecc8742596686e0a8beb619403` |
| `bench-stepd-run2.json` | bench 2 回目 | `e89a5ecf76b38c1aeb0d81a7a9fbb6de47134f3fc8299c44c642ddfed69e2b12` |
| `bench-stepd-run3.json` | bench 3 回目 | `1ec1701f42edb1415bd4aa9e9a45580d28a60abecf9e8b53f3537e41f9c55fa9` |
| `first-load-stepd.json` | 初回起動 3 回 | `b60e407be36c1e35befd674efe3abb7e2a34410df0bfa9a34ca30abc4147701f` |
| `verify-stepd-bindings.js` | binding・PWA 動作検証スクリプト | `ccee55687a067bad6a0bf27a8c1c97ae282357468174eda0701ff65fc6162a13` |
| `verify-stepd-bindings.log` | binding・PWA 動作検証結果 | `2a9b210f956823c069699b84b93864a7f1e8f27221e831de44587a9c5e1dac45` |
| `extract-stepd-pwa.py` | 抽出・照合スクリプト | `86dbb6050c2704a1174fabd2b662c0dfaec0e54ef530377a1338cf5631446e1f` |
| `screenshots-stepd/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepd-contact-sheet.png` | Step 0 との比較シート | `22ff36c61f962f56744f4eae897bbca6013aae24b75a1949acd346ddf55d992c` |
| `harness-backup-stepd-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更後 SHA-256:
r23 `79751b4fc53274c826c26a51b8755e290a62dad59569117d1bdfe01f178d2f67`、
r24 `ea3a98dd5f99fa23f2b4ab64389aacadc20b19b2aa6b6d8831cd2ce87fe12f65`、
r24-regression `6a55f1ae89cdecaf98621a06d17611b67d8e491eaf8f24f3a703becfef5e4197`。
差分は読込リストと冒頭コメントのみ。

## 8. 実機検証への申し送り

- Step D は実機検証必須（計画 §11-6）。確認項目:
  26.0.4 からの更新提示と適用、オフライン起動、タイトル
  表示、設定画面のバージョン表示 v26.0.5、通常戦闘・
  ボス戦、セーブ・実績の維持、開発者ポータル
  （デバッグ解放時）の表示、マルチタブ（2 タブ目での
  協調動作）・更新通知の表示（可能な範囲で）
- 候補 4（紙芝居 `cutscenes.js`）は本 Step の
  レビュー承認・マージ・実機検証合格が済むまで着手しない
- 結果（2026-12-12）: レビュー承認（97/100、修正必須0件）・
  マージ（main `1650e5d`、v26.0.5 公開確認済み）の後、
  ユーザーの iPhone 実機検証が合格し「次へ進めて」の指示を
  受けた。Step D 後半（候補 4 `cutscenes.js`、26.0.6）に
  着手する
