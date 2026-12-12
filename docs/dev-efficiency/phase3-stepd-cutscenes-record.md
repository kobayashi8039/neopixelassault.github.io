# Phase 3 Step D 後半 実施記録（候補 4 `cutscenes.js`、26.0.6）

実施日: 2026-12-12。基点: main `1650e5d`（PR #12 マージ済み、
v26.0.5）。ブランチ: `muse/phase3-stepd-cutscenes`。
決定記録: D-022（`decisions.md`）。

## 1. 実施内容

候補 4（紙芝居、関数 15＋変数 11＝26 件）を新規
`cutscenes.js`（342 行）へ逐語移動し、版数を 26.0.5 →
26.0.6 に上げた（`BUILD_VERSION` / `CACHE_VERSION` 同時）。
`game.js` は 9,355 → 9,025 行。読込順序は
game-pwa.js → cutscenes.js → game.js（`?v=` なし）。
必須プリキャッシュは 19 → 20 点（1 URL 1 行、R26）。
census は 699 件不変（cutscenes.js 15＋11、game.js 282＋95）。

初期化子は全てデータリテラル（`SCENES` 等の台詞データ、
`sceneState = null` 等）であり、読み込み時実行・DOM 参照・
`Math.random()` / `Date.now()` 消費を含まないため、Step D
前半のような宣言／初期化分離は不要で、例外もない。
DOM 参照（`cutsceneEl` 等）は game-defs.js 側にあり実行時
参照する。`PORTRAITS`（portraits.js・遅延読込）は
`portraitFor` の `typeof` ガード経由の現行方式を維持する。

## 2. 移動の照合

- 移動対象は `phase3-move-lists.md` 候補 4 の 26 件と完全一致
  （抽出スクリプトが名前集合と順序の一致を機械的に assert。
  `hidden_files/extract-stepd-cutscenes.py`）
- 旧 `game.js` L2,760–3,089 の連続セグメント（セクション
  バナーコメント含む 330 行）を逐語移動し、追加は
  ヘッダーコメント 12 行のみ。関数本文・宣言ともバイト一致
- 除外対象の `resetPlayerLoadout` / `resetGame`（中核関数）は
  従来位置に残留。編集範囲外のバイトは冒頭コメント更新と
  版数変更を除き不変
- グローバル名・再代入可否は不変（`sceneState` /
  `rareToastTimer` / `lastCommsToastAt` は `let` のまま、
  `sceneQueue` は `const` のまま）
- noise-v4.js・developer-portal.js とも候補 4 名への参照は
  0 件（26 名全件を grep で確認。文字列・コメント含め一致なし）

## 3. 検証基盤の追従（分割と同一コミット）

- `index.html`: script タグ追加（game-pwa.js の後・
  game.js の前、`?v=` なし）
- `sw.js`: 必須プリキャッシュへ `./cutscenes.js` 追加
  （1 URL 1 行）、`CACHE_VERSION` 26.0.6
- `tests/pwa/qa-lib.js` `SITE_FILES`、
  `tools/stage-qa-env.mjs` 同期リスト、
  `tools/run-tests.mjs` `HARNESS_FALLBACK_FILES` /
  `FINGERPRINT_FILES` / serveRoot バイト比較、
  `tools/measure.mjs`、`tools/index-functions.mjs`
  （索引再生成）、`tools/check-pwa-version.mjs`
  フォールバック一覧、
  `tests/dev-efficiency/tools-qa.mjs` /
  `stage-qa-env-qa.mjs` のフィクスチャ・同期リスト
- VM ハーネス 3 本（r23 / r24 / r24-regression）の読込
  リストへ追加。変更前バックアップ＋`SHA256SUMS` は
  `hidden_files/harness-backup-stepd2-before/`
- ドキュメント: `AGENTS.md`、architecture、code-map、
  portal-dependencies、testing、move-lists（候補 4・8
  実施済み）、stepd-pwa-record §8（実機合格追記）、
  decisions D-022、`docs/pwa.md`（プリキャッシュ 20 点）

## 4. 検証結果

### 全件テスト

- 定型確認（全件実行前、R23＋Step D 前半レビュー指示）:
  コミット済み・作業ツリークリーン、`QA_VERSION_BASE=1650e5d`
  を明示、`/tmp` 512M 中 476M 空き、QA 残骸なし。
  ステージングは標準手順（`tools/stage-qa-env.mjs`）で構築
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,741.6 秒。
  QA_VERSION_BASE=1650e5d。vm-harness-r23 147 件、
  rng-qa 19 件（厳密値不変）、pwa-qa8 40 件
  （実モジュール 6 本構成）を含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-stepd2-full.log`
  （SHA-256 `f88f5696121a14f0ce979dfb5ebee1e2a444bcc063a38c0acde5e30639e5dfcc`）
- 版数ゲート: `check-version-sync.js` と
  `check-pwa-version.mjs --base 1650e5d` とも PASS

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone
390×844 エミュレーション、3 回計測の中央値）。
基準は baseline.md §4.1。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 59.8（59.8） | 17.0（×0.99） | 2.165（×1.16） | PASS | 警戒（後述） |
| S3 高密度 | 59.2（58.5） | 17.0（×0.91） | 3.284（×0.92） | PASS | 警戒なし |
| S4 ボス戦 | 60.0（59.8） | 16.8（×1.00） | 1.412（×1.02） | PASS | 警戒なし |
| S5 極太レーザー | 59.9（59.9） | 16.9（×1.00） | 1.244（×1.02） | PASS | 警戒なし |
| S8 長時間（監視） | 58.2（57.5） | 21.5（×0.93） | 2.689（×0.99） | 対象外 | 警戒なし |

- D-014 は全シナリオ PASS。D-015 は S2 CPU のみ警戒
  （×1.16、閾値 +10% 超。3 回の値は 2.004 / 2.165 / 2.377）。
  FPS・P95 は基準どおり。S2 のみ `--only S2` で 3 回
  再計測したところ CPU 中央値は 1.859 ms（×1.00、値は
  1.626 / 3.048 / 1.859）で警戒は再現しなかった。
  両測定を記録し、環境負荷による変動と判断する。
  S2 は引き続き監視対象とする
- 初回起動 title-ready 中央値 **3,585 ms**（範囲
  3,550–3,998 ms、基準 3,697 ms の ×0.97）。
  D-014（×1.2 以内）PASS、D-015（+10% 超）も警戒なし

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-stepd2/`、コンタクトシート併置）。
カットシーン画面（04）はミラのポートレート・台詞・
スキップボタンとも正常表示。レイアウト・HUD・UI に
差異なし。差分はアニメーション／敵配置のタイミングと
設定画面の版数表示（v26.0.0 → v26.0.6）のみ。
pageerror なし。

### binding・カットシーン動作

実 Chromium で検証（`verify-stepd2-bindings.js`）:
候補 4 の 26 件・portal 32 件とも全て解決。
`playScene` でカットシーン表示、`cancelScene` で非表示、
`showCommsToast` でトースト表示を確認。`appVersionEl`
表示は `v26.0.6`、`PWA_KNOWN_KEYS` はセーブキー 3 件と
一致（キー名・形状不変＝セーブ互換）、portal ボタン表示、
遅延ローダー両方読込済み、pageerror なし。
**BINDING VERIFY: PASS**。

## 5. 環境インシデント

- 全件テスト初回実行は pwa-qa8 実行中に環境再起動で
  中断した（`run-tests-stepd2-interrupted.log`、`/tmp`
  消失）。ステージング再構築後の再実行で単一
  uninterrupted run 851 件 PASS を得た。テスト側の
  緩和・削除は行っていない

## 6. 証跡（ゴールワークスペース hidden_files/）

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-stepd2-full.log` | 全件テスト（PASS） | `f88f5696121a14f0ce979dfb5ebee1e2a444bcc063a38c0acde5e30639e5dfcc` |
| `run-tests-stepd2-interrupted.log` | 全件テスト（環境再起動で中断） | `9038e41d39e99a14bd0543f6cd835ea5f66cdb26d1e76ac87c2708af6cad4571` |
| `bench-stepd2-run1.json` | bench 1 回目 | `961bcbdc6f4f01ea9c5edcd586bb60507832dc1589d1ba0cbc3b4125871f53ed` |
| `bench-stepd2-run2.json` | bench 2 回目 | `9e3b285e5821db4ea982ae05d64606b18231e3b6f81d45bff30e919955d1d036` |
| `bench-stepd2-run3.json` | bench 3 回目 | `7d8eeea758d6d070dcfc5f1686a5731d0ceec2477875a5f2eb69d4bab8f08bf6` |
| `bench-stepd2-s2-recheck1.json` | S2 再計測 1 回目 | `77791246adfb0944fbf4cfef19eb835fe726b4e55c305a2c01e5a95fcb9a72bc` |
| `bench-stepd2-s2-recheck2.json` | S2 再計測 2 回目 | `05280ec804bb36ab6dc5786f8ded0c578877d95878b859c7ce5e15a470112dcb` |
| `bench-stepd2-s2-recheck3.json` | S2 再計測 3 回目 | `2de144c79e1887320be0c5fca07b045349fb53f5899a7bd575393d925deee647` |
| `first-load-stepd2.json` | 初回起動 3 回 | `d65c1d47ed185abd03f0d7cf174a38f618b3596d4f2892d09f26a5d5fa49caf4` |
| `verify-stepd2-bindings.js` | binding・カットシーン動作検証スクリプト | `22b1c2d0823ef2a3544b8fd29a6096c609287b3124ee71ac0620e4f0dc6d9f23` |
| `verify-stepd2-bindings.log` | binding・カットシーン動作検証結果 | `565c55c15b59cf85bf9f53d75b2fb6ca334b458a1539cf10026593d9e5a8fe68` |
| `extract-stepd-cutscenes.py` | 抽出・照合スクリプト | `76ea2583f66f5d5ff0b0de085cff7e57ac30740560e3ddaac2134c06e301e6e6` |
| `capture-stepd2-screenshots.js` | 5 画面撮影スクリプト | `e49fe2f8cfce183ddbef8e8ea52720e850ead2ff1b5e26eea05d107fe8e669a1` |
| `screenshots-stepd2/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-stepd2-contact-sheet.png` | Step 0 との比較シート | `07516b1495e72d0833670c157f7dea3b1c76af9397f48324308fb78c30c28861` |
| `harness-backup-stepd2-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更後 SHA-256:
r23 `90ae2af0a09501f2347ac0f1e1710178d62766737d9c5467f0694af2f443560a`、
r24 `43034a5d02478228252ae45b49709b5812d0aedd38963e97ebc1fbe2eabe1443`、
r24-regression `602e22a00462cfc5c7cab0605bd660ebc212d9a74ba390c51557c344b16e2043`。
差分は読込リストと冒頭コメントのみ。

## 7. 実機検証への申し送り

- 候補 4 の実機検証は計画 §11-6 で推奨。確認項目:
  26.0.5 からの更新提示と適用、設定画面のバージョン表示
  v26.0.6、開始時カットシーン（ポートレート表示・
  タイプ表示・スキップ）、ステージ遷移・ボス前カット
  シーン、ミラの通信トースト、通常戦闘・ボス戦、
  セーブ・実績の維持、オフライン起動
- Step E（候補 5 オーディオ `game-audio.js`）は本 Step の
  レビュー承認・マージ・実機検証合格が済むまで着手しない

## 8. 実機検証結果

- 2026-12-12、ユーザー報告「合格。つぎへ」により iPhone
  実機検証合格（26.0.6 更新適用、開始時カットシーン、
  ステージ遷移・ボス前カットシーン、通信トースト、
  通常＋ボス戦、セーブ維持、オフライン起動）。
  Step D（前半 `game-pwa.js` 26.0.5 ＋ 後半 `cutscenes.js`
  26.0.6）は正式完了とし、Step E（候補 5 オーディオ
  `game-audio.js`、26.0.7）へ移行する（D-023）
