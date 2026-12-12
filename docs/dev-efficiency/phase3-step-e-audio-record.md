# Phase 3 Step E 実施記録（候補 5 `game-audio.js`、26.0.7）

実施日: 2026-12-12。基点: main `ba0bc00`（PR #13 マージ済み、
v26.0.6）。ブランチ: `muse/phase3-step-e-audio`。
決定記録: D-023（`decisions.md`）。
Step D 後半の iPhone 実機検証は合格（2026-12-12、ユーザー報告
「合格。つぎへ」）し、Step D は正式完了した
（`phase3-stepd-cutscenes-record.md` §8）。

## 1. 実施内容

候補 5（オーディオ、関数 23＋変数 4＝27 件）を新規
`game-audio.js`（618 行）へ逐語移動し、版数を 26.0.6 →
26.0.7 に上げた（`BUILD_VERSION` / `CACHE_VERSION` 同時）。
`game.js` は 9,025 → 8,424 行。読込順序は
cutscenes.js → game-audio.js → game.js（`?v=` なし）。
必須プリキャッシュは 20 → 21 点（1 URL 1 行、R26）。
census は 699 件不変（game-audio.js 23＋4、game.js 259＋91）。

宣言／初期化分離（Step D 前半の方式）を適用した:
`game-audio.js` は宣言のみとし、読み込み時実行である
背景系リスナー登録文（`visibilitychange` / `pagehide` /
`pageshow`、コメント含む）は従来位置・従来順序で
`game.js` に残置した。例外はこの登録文のみで、
const→let 化はない。初期化子は全てリテラル
（`audioState` のオブジェクト、`BGM_TRACK_FILES` 等）であり
`Math.random()` / `Date.now()` 消費を含まないため、
乱数消費順序は不変である。`BGM_FILE` は game-defs.js 側の
定義を初期化子で参照するが、game-defs.js は先に読み込まれる
ため TDZ にならない。`state` / `profile` / `saveProfile` /
`clamp` は実行時参照のみ。

## 2. 音声重点項目の確認（レビュー申し送り）

- **AudioContext の初期化・復帰・再試行**: 生成は従来どおり
  `getAudioContext()` の遅延生成のみで、読み込み時に
  AudioContext を作らない。`ensureAudio()` の復帰・再試行
  ロジック（resumeSeq による競合ガード含む）は逐語維持し、
  位置・順序とも不変。audio-resume-qa 11 件、
  audio-resume-reject-qa 27 件 PASS
- **iOS ユーザージェスチャー制限**: ジェスチャー起点の
  resume 経路（`ensureAudio`）と、play() の
  NotAllowedError を失敗扱いせず次回ジェスチャーで再試行する
  契約は逐語維持。audio-device-qa 31 件 PASS
- **visibilitychange / pagehide / pageshow の登録位置・順序**:
  登録文は game.js の従来位置（適応品質・性能プローブの後、
  プロフィール初期化の前）に残置し、他のリスナー
  （PWA 系の visibilitychange / pagehide 含む）との登録順序は
  不変。ハンドラ本文・コメント（R01 競合ガードの説明含む）も
  逐語維持
- **BGM 切り替え・フェード・音量設定**: `switchBgmTo` /
  `tickBgmFade`（フレームループ駆動、追加タイマーなし）/
  `updateBgmVolumes` / `applyVolumeSettings` /
  `persistAudioSettings` は逐語移動。binding 検証で
  `bgmTargetVolume()`（100% で 0.35、40% で 0.14）、
  `volumeFactor`（0 / 0.5 / 1 / 不正値 1）、音量設定の
  永続化（profile.audio への読み書き往復）を確認
- **バックグラウンド移行・復帰時の競合防止**:
  `pauseBgmForBackground` / `bgmResumeWanted` /
  `resumeBgmAfterBackground` と resumeSeq・resumeAttempt
  ガードは逐語維持。binding 検証で pause→resume の
  呼び出しが例外なく完了することを確認
- **過去の音声関連修正の回帰防止**: iOS の
  HTMLAudioElement.volume 無視への WebAudio ルーティング
  （26.0.0 実機修正）、背景再生停止、R01 復帰競合ガード等の
  コメント・ガードは全て逐語維持した

## 3. 移動の照合

- 移動対象は `phase3-move-lists.md` 候補 5 の 27 件と完全一致
  （抽出スクリプトが名前集合を機械的に assert。
  `hidden_files/extract-step-e-audio.py`）
- 旧 `game.js` の 4 セグメント（`audioState` 宣言、
  `getAudioContext`〜`persistAudioSettings`、
  Round 24 BGM コメント〜`resumeBgmAfterBackground`、
  `stopBgm`〜`playSfx`）を逐語移動し、追加は
  ヘッダーコメント 15 行のみ。関数本文・宣言ともバイト一致
- 除外対象の適応品質・`perfProbe`・`bindVolumeSlider` は
  従来位置に残留。編集範囲外のバイトは冒頭コメント更新と
  版数変更を除き不変
- グローバル名・再代入可否は不変（4 変数とも `const` のまま）
- `getAudioContext` の参照は候補 5 内部のみ。`audioState` は
  候補 5 内部に加え、game.js に残置した背景イベント処理内に
  3 箇所の参照（L1062・1067・1072、意図的な残置）がある
  （レビュー指摘 R30（Step E）で訂正。Step A 所見の
  「内部のみ」はこの残置分を含まない記載だった）
- noise-v4.js の候補 5 実参照は `playSfx` の 1 件、
  developer-portal.js は 0 件（27 名全件を grep で確認）

## 4. 検証基盤の追従（分割と同一コミット）

- `index.html`: script タグ追加（cutscenes.js の後・
  game.js の前、`?v=` なし）
- `sw.js`: 必須プリキャッシュへ `./game-audio.js` 追加
  （1 URL 1 行）、`CACHE_VERSION` 26.0.7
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
  `hidden_files/harness-backup-step-e-before/`
- ドキュメント: `AGENTS.md`、architecture、code-map、
  portal-dependencies、testing、move-lists（候補 5
  実施済み）、stepd-cutscenes-record §8（実機合格・
  Step D 正式完了追記）、decisions D-023、`docs/pwa.md`
  （プリキャッシュ 21 点）

## 5. 検証結果

### 全件テスト

- 定型確認（全件実行前、R23＋Step D 前半レビュー指示）:
  コミット済み・作業ツリークリーン、`QA_VERSION_BASE=ba0bc00`
  を明示、`/tmp` 512M 中 476M 空き、QA 残骸なし。
  ステージングは標準手順（`tools/stage-qa-env.mjs`）で構築
- 結果: **851 件合格・0 失敗・0 skip、RESULT: PASS**
  （単一 uninterrupted run、wall 1,742.3 秒。
  QA_VERSION_BASE=ba0bc00。vm-harness-r23 147 件、
  rng-qa 19 件（厳密値不変）、pwa-qa8 40 件
  （実モジュール 7 本構成）、audio-resume-qa 11 件、
  audio-device-qa 31 件、audio-resume-reject-qa 27 件を
  含む全 25 スイート PASS）
- ログ: ゴールワークスペース
  `hidden_files/run-tests-step-e-full.log`
  （SHA-256 `6c6c79a5715c359c3770d3acc9afb33abe89dc5c1e26d3d57f3a6e64950b5ee8`）
- 版数ゲート: `check-version-sync.js` と
  `check-pwa-version.mjs --base ba0bc00` とも PASS
  （run-tests 内の version-sync / pwa-version-gate）

### 性能（D-014 正式基準 / D-015 早期警戒）

計測条件は Step 0 と同一（bench `--probe on`、iPhone
390×844 エミュレーション、3 回計測の中央値）。
基準は baseline.md §4.1。S2・S4 は継続監視対象であり、
従来と同じ全シナリオ測定条件を維持した。

| シナリオ | FPS 中央値（基準） | P95 ms 中央値（基準比） | CPU ms 中央値（基準比） | D-014 | D-015 |
|---|---|---|---|---|---|
| S2 通常 | 59.5（59.8） | 16.8（×0.98） | 1.777（×0.96） | PASS | 警戒なし |
| S3 高密度 | 59.7（58.5） | 16.9（×0.91） | 3.172（×0.89） | PASS | 警戒なし |
| S4 ボス戦 | 60.0（59.8） | 16.8（×1.00） | 1.399（×1.01） | PASS | 警戒なし |
| S5 極太レーザー | 59.9（59.9） | 16.8（×0.99） | 1.172（×0.96） | PASS | 警戒なし |
| S8 長時間（監視） | 59.0（57.5） | 18.4（×0.80） | 2.689（×0.99） | 対象外 | 警戒なし |

- D-014 は全シナリオ PASS、D-015 警戒なし。継続監視の
  S2 CPU ×0.96・S4 CPU ×1.01 とも基準水準
- 初回起動 title-ready 中央値 **3,662 ms**（範囲
  3,445–3,987 ms、基準 3,697 ms の ×0.99）。
  D-014（×1.2 以内）PASS、D-015（+10% 超）も警戒なし

### 5 画面比較

Step 0 の 5 画面と同じ手順で撮影し、目視比較した
（`screenshots-step-e/`、コンタクトシート併置）。
レイアウト・HUD・UI・カットシーンに差異なし。差分は
アニメーション／敵配置のタイミングと設定画面の版数表示
（v26.0.0 → v26.0.7）のみ。pageerror なし。

### binding・音声動作

実 Chromium で候補 5 の 27 件、developer-portal の
32 binding、noise-v4 実参照 `playSfx` がすべて解決。
`appVersionEl`=`v26.0.7`、`PWA_KNOWN_KEYS`＝セーブキー
3 件一致（セーブ互換）、`ctx` / `wavePool` 再代入可能。
音声 probe: `audioState` のキー構成不変、
`desiredBgmKey()`=`title`、`BGM_TRACK_FILES` 6 件・
`BGM_FADE_FRAMES`=60・`BGM_BASE_VOLUME`=0.35、
音量の読み書き往復（40/60 を永続化し復元）、
`playSfx` / `tickBgmFade` / pause→resume 呼び出し例外なし、
AudioContext は生成済みで state=`running`（検証時の
ジェスチャー経路による）。BINDING VERIFY: PASS。

## 6. 環境インシデント

- 全件テスト初回実行は quality-qa の Q8
  （タイミング感応、R28 既知）1 件失敗で 850/851。
  単独再実行は 33/33 PASS で再現せず
  （`quality-qa-step-e-standalone.log`）
- 再実行 1 回目は前回実行の QA 残骸で `/tmp` が逼迫し
  ENOSPC で複数スイートが起動失敗。残骸掃除・
  ステージング再構築後の再実行で 851 PASS
- テストの緩和・削除なし。失敗ログは
  `run-tests-step-e-full-attempt1.log` /
  `run-tests-step-e-full-attempt2-enospc.log` に保存

## 7. 証跡

ゴールワークスペース
`~/workspace/goals/neo-pixel-assault-phase-3-module-split/hidden_files/`:

| ファイル | 内容 | SHA-256 |
|---|---|---|
| `run-tests-step-e-full.log` | 全件テスト（851 PASS） | `6c6c79a5715c359c3770d3acc9afb33abe89dc5c1e26d3d57f3a6e64950b5ee8` |
| `bench-step-e-run1.json` | bench 1 回目 | `f0b4f9a639cef38467d4a813a6cf4cf7e7f0d4790e69e048da49cfcd23455edc` |
| `bench-step-e-run2.json` | bench 2 回目 | `8191e31826969e58d715f2683897582756d183e83823b9efb79067bb75806eaa` |
| `bench-step-e-run3.json` | bench 3 回目 | `242de8f8f24893e1c5d72203459d753c411145234dc4604959e235e69447ccde` |
| `first-load-step-e.json` | 初回起動 3 回 | `95598422cb25fad3cbdc0334e702fc413b2b82032d1909beca4dfb47751c9f56` |
| `verify-step-e-bindings.js` | binding・音声動作検証スクリプト | `e477506d5d45021841ab18f3cc229140785f3ac5ea796c43a9cdb2b08755a375` |
| `verify-step-e-bindings.log` | binding・音声動作検証結果 | `9f1c4a5a335bbbd2fbacfc824c6e1edb53216b73c8380ce56d810681ba89feaf` |
| `extract-step-e-audio.py` | 抽出・照合スクリプト | `db90ece046cea90d4964143e460d9c99523dfb2fc868378ccc26f4265eeffb39` |
| `capture-step-e-screenshots.js` | 5 画面撮影スクリプト | `676c1814336726ac7e84074beba03506ff5128f263a3ebcdf1d2fe924aa85b3e` |
| `screenshots-step-e/` | 5 画面 | （コンタクトシート併置） |
| `screenshots-step-e-contact-sheet.png` | Step 0 との比較シート | `ab3b943d9130992e7339edf7c96d695cb5414af3833172a4611e755ee53b3b7e` |
| `harness-backup-step-e-before/` | VM ハーネス変更前バックアップ | `SHA256SUMS` 同梱 |

VM ハーネスの変更前 SHA-256（変更後は読込リストと
冒頭コメントのみ差分）:
r23 `90ae2af0a09501f2347ac0f1e1710178d62766737d9c5467f0694af2f443560a`、
r24 `43034a5d02478228252ae45b49709b5812d0aedd38963e97ebc1fbe2eabe1443`、
r24-regression `602e22a00462cfc5c7cab0605bd660ebc212d9a74ba390c51557c344b16e2043`。

## 8. 実機検証への申し送り

- Step E の実機検証は計画 §11-6 で必須。確認項目:
  26.0.6 からの更新提示と適用、設定画面のバージョン表示
  v26.0.7、タイトル BGM 再生、ステージ／ボス BGM
  切り替えとフェード、BGM・効果音スライダー、ミュート、
  ホーム画面へ移行して BGM が止まること・復帰で再開する
  こと、通常戦闘・ボス戦、セーブ・実績の維持、
  オフライン起動
- Step F（候補 6 ボス群）は本 Step のレビュー承認・
  マージ・実機検証合格が済むまで着手しない
- **実機検証合格（2026-12-12、ユーザー報告「合格。次へ」）**:
  上記確認項目は合格し、Step E は正式完了した。Step F は
  依存分析（D-024）に基づき F-1（候補 6-meteoros、
  `boss-meteoros.js`、26.0.8）から着手する
