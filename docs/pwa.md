# ネオピクセルアサルト PWA化（第25弾）

GitHub Pages のまま、スマートフォン／PCにインストールして遊べる
PWA に対応した記録。ブランチ `muse/pwa-v25`。
**ChatGPT による独立レビュー完了まで main へマージしないこと。**

## 実装内容

### 追加ファイル
- `manifest.webmanifest` — name「ネオピクセルアサルト」/ short_name
  「ネオピクセル」、display: standalone、orientation: portrait、
  theme_color `#0a1030`、background_color `#05070f`（ゲームの
  `--bg-deep`）。start_url / scope / id はすべて相対（`./`）で、
  GitHub Pages のプロジェクトサブパス
  （`/neopixelassault.github.io/`）配下でもそのまま動く。
- `sw.js` — Service Worker（後述）。
- `icons/icon-192.png` / `icons/icon-512.png` /
  `icons/icon-maskable-512.png` / `icons/apple-touch-icon.png`（180）。
- `tools/make-pwa-icons.py` — アイコン生成スクリプト（再生成用）。
- `docs/pwa.md` — 本ドキュメント。

### アイコン
`sprites2.js` の FALCON（ステルスダート）実スプライトデータを、
ゲームのパレットのまま、ゲームの背景色（#0a1030→#05070f の
グラデーション＋星空＋AEGISリング）の上に最近傍で描画したもの。
AI生成画像は使っていない。maskable 版は船体を安全領域（中央80%）
内に収めた。生成は `python3 tools/make-pwa-icons.py`（要 Pillow）。

### 変更ファイル
- `index.html`
  - `<head>`: viewport に `viewport-fit=cover` 追加、manifest リンク、
    theme-color、apple-touch-icon、apple-mobile-web-app-capable、
    apple-mobile-web-app-status-bar-style（black-translucent）、
    apple-mobile-web-app-title。
  - 設定モーダルに「アプリ／データ」節：バージョン表示、
    インストールボタン（初期は非表示）、セーブ書き出し／読み込み
    ボタン＋隠し file input、フィードバック行。
  - 更新通知 `#pwaUpdateNotice`（game.js より前に配置すること。
    スクリプトより後ろに置くと getElementById が null になる —
    実装中に実際に踏んだ不具合）。
- `styles.css`（末尾に Round 25 ブロックを追加しただけ）
  - 更新通知とデータ節のスタイル。
  - `@media (display-mode: standalone)` の中だけで、body と
    body.in-game の padding に `env(safe-area-inset-*)` を加算。
    通常ブラウザ表示のレイアウトは一切変えていない。
- `game.js`
  - `BUILD_VERSION = '25.0.0'`（SAVE_KEY の直下）。
  - プロファイルに `pwa.installDismissed` を追加（loadProfile で
    マージされるので旧プロファイルでも安全）。
  - 末尾に PWA 節：SW 登録と更新フロー、beforeinstallprompt の
    インストール導線、セーブ書き出し／読み込み、バージョン表示。
  - `backToTitle()` の末尾で `refreshPwaUpdateNotice()` を呼ぶ
    （タイトルに戻った瞬間が、更新を提示できる唯一の安全な点）。

## Service Worker の設計（sw.js）

- キャッシュ名は `neo-pixel-assault-static-<版>` /
  `neo-pixel-assault-runtime-<版>`。有効化時に削除するのは
  `neo-pixel-assault-` で始まる自前キャッシュだけ。他の
  GitHub Pages プロジェクトのキャッシュには触らない。スコープも
  本プロジェクトのサブパス内に限られる。
- **プリキャッシュ**（static）：`./`、index.html、styles.css、
  game.js、sprites2.js、portraits.js、opening.js、noise-v4.js、
  developer-portal.js、manifest.webmanifest、アイコン4点。
  1ファイルずつ追加し、失敗しても全体のインストールは止めない。
- **ウォームアップ**（runtime、インストール時）：Three.js CDN の
  モジュールグラフ全11ファイル（opening.js の import とその推移的
  import、three@0.160.0）と `bgm-title.mp3`。初回訪問時はページが
  まだ SW の制御下にないため、これらを温めておかないと初回から
  オフラインでオープニング／タイトルBGMが再生できない。残りの
  BGM（ステージ／ボス曲、合計約9MB）は初回オンライン再生時に
  随時キャッシュされる（初回に全曲を裏で落とすのは重いため）。
- **実行時キャッシュ**（cache-first）：同一オリジンの静的ファイルと
  BGM、cdn.jsdelivr.net へのリクエスト。
- **メディアの Range 対応**：`<audio>` は Range リクエストで来るが
  Cache API は 206 を保存できない。同一オリジンの Range は SW が
  受け、ファイル全体を（Range なしで）取得してキャッシュし、
  要求された範囲を 206 で返す（`serveMediaRange`）。
- **ナビゲーション**：network-first（新デプロイを早く拾う）、
  失敗時はキャッシュした index.html にフォールバック（オフライン
  起動）。成功したナビゲーションは static キャッシュの
  index.html を更新する。
- GET 以外・他オリジンのリクエストには干渉しない。

## 更新フロー（プレイ中の強制更新は絶対にしない）

1. 新しい SW はインストールされても **待機** する
   （install で skipWaiting しない）。
2. ページ側が `updatefound`／待機中ワーカーを検知すると、画面下に
   「新しいバージョンがあります」の通知バーを出す。
3. プレイ中（`state.running`）は「更新する」ボタンを出さない。
   タイトルに戻った時点でボタンが現れる（あとで」で消すことも可。
   その場合はそのセッション中は再表示しない）。
4. 「更新する」を押したときだけ `SKIP_WAITING` を送る →
   `controllerchange` → リロード。この経路以外ではリロードしない。
5. 更新チェックは `registration.update()` を30分間隔と
   visibilitychange（タブ復帰時）で実行する。

## バージョン管理（リリース手順）

**`sw.js` の `CACHE_VERSION` と `game.js` の `BUILD_VERSION` は
同じ値にし、1コミットで同時に上げること。これが唯一の変更点。**
キャッシュ対象ファイル（上記プリキャッシュ／BGM／CDN構成）を
変更したら必ず上げる。上げ忘れると、同一オリジンの静的ファイルは
cache-first のため古い版が残り続ける（ナビゲーションは
network-first なので index.html だけは新しくなる点に注意）。
表示上の版数は設定モーダルの「バージョン」に出る。

## セーブデータの書き出し／読み込み

- 対象はゲームが所有する localStorage キーのみ：
  `neo-pixel-assault-save-v2`、`neo-pixel-assault-profile-v1`、
  `neo-pixel-assault-debug-unlock-v1`。
- 書き出し：`neo-pixel-assault-save.json`
  （`{format: 'neo-pixel-assault-save', version: 1, exportedAt, data}`）。
- 読み込み：ファイル選択 → JSON 検証（format/version、キーが既知の
  ものだけ、値が文字列、JSON系2キーはオブジェクトにパースできる
  こと）を **全部通過してから** confirm → 書き込み → リロード。
  不正なファイルでは何も書かず、フィードバック行に失敗を表示する。
  検証前に既存データを消すことは決してない。

## インストール導線

- Android/PC：`beforeinstallprompt` が発火したときだけ、設定
  モーダルに「アプリをインストール」を出す。拒否されたら
  プロファイルに記録し、二度と出さない。standalone 起動中も出さない。
- iOS：プログラムからのインストール提示はできないため、Safari の
  共有メニュー「ホーム画面に追加」が前提（apple-touch-icon と
  apple-mobile-web-app-* メタで対応）。ゲーム内では案内しない。

## テスト結果（2026-12-06、ヘッドレス Chromium / Puppeteer）

QA スクリプトは `~/workspace/goals/goal/hidden_files/round25-qa/`。

- VM ハーネス回帰：Round 23 スイート 147/147、Round 24 スイート
  70/70＋回帰 75/75（PWA 変更後の game.js で再実行）。
- ブラウザ QA（390×844）part 1：**25/25**
  初回オンライン起動（SW 登録・制御、プリキャッシュ14点、
  CDN ウォームアップ11点、タイトルBGM のキャッシュ、manifest
  パース、アイコン到達性、バージョン表示）、セーブ書き出し→
  全消去→読み込み（復元の一致）、不正ファイルで無変更、
  オフライン再起動（タイトル表示、Three.js モジュールが SW
  キャッシュから 200、ラン開始、BGM データ到達）、ブラウザ表示の
  body padding が従来通り 18px。
- ブラウザ QA part 2（更新フロー）：**11/11**
  版を上げた sw.js を配信して update を検知 → プレイ中に通知表示・
  「更新する」ボタン抑制・自動リロードなし → タイトル復帰で
  ボタン提示 → 押下で1回だけリロード → 新キャッシュ（25.0.1）
  のみ残存・旧キャッシュ削除・セーブ保持・新ワーカー制御下。
- Round 23 ブラウザ QA（ボスラッシュ等の実UI回帰）：**27/27**
  （SW 有効時。ただし後述のサンドボックス事情あり）。
- デスクトップ表示（1280×800）：タイトル表示・SW 制御・
  コンソールエラーなしを確認。

### テスト環境の事情（正直な注記）
- この VM のヘッドレス Chromium は cdn.jsdelivr.net への
  トンネル接続が失敗する（curl は成功する）。そのため CDN の
  テストは、実ファイルと同一の npm ミラーをページ側と SW 側の
  両方で差し替えて実施した。実ネットワークでの CDN 取得自体は
  未検証だが、SW のキャッシュ経路（取得→保存→オフライン配信）は
  ミラー経由で全て検証済み。
- 同じ事情で、差し替えなしだと SW のインストール時ウォーム
  アップ（CDN 11ファイルへの接続）がハングし、1.5 vCPU の VM
  では Round 23 ブラウザ QA の固定待ち時間が不足して 23/27 に
  なることを確認した。差し替えありでは 27/27、SW を無効化した
  対照実験でも 27/27。実環境ではウォームアップは初回
  インストール時の一度きりで、接続も即座に成功／失敗する
  ため、プレイ中の性能への影響はないと考えられる。

## 既知の制約・未検証事項

- **実機（iPhone/Android）でのインストール、standalone 表示、
  セーフエリアの実インセットは未検証。** ヘッドレスでは
  display-mode のエミュレーションが matchMedia に反映されな
  かったため、standalone 用 CSS は構造（メディアブロック内に
  env() 規則が存在し、外にはレイアウト用 safe-area 規則が
  増えていないこと）で検証した。実機確認が望ましい。
- **GitHub Pages のキャッシュヘッダ**：Pages は sw.js に
  `cache-control: max-age=600` を付ける。ブラウザの SW 更新
  チェックは通常これを迂回するが、最悪でも10分程度の反映
  遅延がありうる。ページ側の30分間隔＋復帰時の update チェック
  で吸収する設計。
- 初回訪問でステージ／ボス BGM はまだキャッシュされていない
  （タイトル BGM のみウォームアップ）。初回オフラインで
  ステージに入ると BGM はシンセ・フォールバックになる。
  2回目以降の訪問では再生した曲からキャッシュされる。
- `opening-demo/`（Pixelcore デモ）はプリキャッシュ対象外。
  同一オリジンの実行時キャッシュには乗るが、オフラインでの
  デモ再生は保証しない（本編の対象外とした）。
- iOS では SW のキャッシュが端末都合で消えることがある
  （ストレージ圧迫時）。セーブデータは localStorage 側にあり
  キャッシュ削除の影響は受けないが、大事なセーブは書き出し
  機能でのバックアップを推奨する。

## レビュー観点チェックリスト（ChatGPT レビュー用）

- [ ] sw.js：キャッシュ削除が `neo-pixel-assault-` 接頭辞内に
      限定されているか。他プロジェクトのキャッシュを消す経路は
      ないか。
- [ ] sw.js：install で skipWaiting していないか。更新がページの
      許可なしに適用される経路はないか。
- [ ] game.js：`controllerchange` でリロードするのは
      `pwaReloadArmed` が立ったときだけか。
- [ ] game.js：読み込み検証が「全検証→confirm→書き込み」の順で、
      失敗時に既存データを壊さないか。対象キーが3つに限定されて
      いるか。
- [ ] index.html：manifest／アイコンの参照が相対で、サブパス
      配下でも解決するか。`#pwaUpdateNotice` が game.js より前に
      あるか。
- [ ] styles.css：standalone 以外のレイアウトに影響する変更が
      混ざっていないか。
- [ ] バージョン：`CACHE_VERSION`（sw.js）と `BUILD_VERSION`
      （game.js）が一致しているか（25.0.0）。
- [ ] 既存機能への非干渉：SW 非対応環境で従来通り動くか
      （登録失敗時の catch、matchMedia のガード等）。
