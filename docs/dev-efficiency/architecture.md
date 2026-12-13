# アーキテクチャ（v26.0.5、Phase 3 Step D 前半時点）

Neo Pixel Assault の実行時構造。行番号は目安（正確な位置は
`docs/dev-efficiency/index-functions.md` の自動生成索引を参照）。

## 1. 全体像

静的サイト（GitHub Pages）として配信される単一ページゲーム。
ビルド工程なし。スクリプトタグと ES モジュールの素朴な構成で、
全モジュールが `game-defs.js` / `sprite-pipeline.js` /
`enemy-defs.js` / `enemy-patterns.js` / `game-pwa.js` /
`cutscenes.js` / `game-audio.js` / `boss-core.js` / `boss-noise.js` / `boss-meteoros.js` / `boss-support.js` / `background.js` / `game.js` を中心にグローバル
名前空間を共有する。

| ファイル | 種別 | 役割 |
|---|---|---|
| `index.html` | HTML | シェル、HUD、タイトル/設定 UI、importmap |
| `styles.css` | CSS | 全スタイル（約1,240行） |
| `sprites2.js` | classic | スプライト画素データ `SPRITES2_SRC`（約3,000行、ほぼデータ） |
| `noise-v4.js` | classic | NOISE V4 敵・関節ボス。game-defs.js / sprite-pipeline.js / enemy-defs.js / enemy-patterns.js / game-pwa.js / cutscenes.js / game-audio.js / boss-core.js / boss-noise.js / boss-meteoros.js / boss-support.js / background.js / game.js の定義を参照し、フック関数を公開 |
| `game-defs.js` | classic | 定数・定義（476行 / トップレベル関数 2 / 変数 172、候補 1＋R21） |
| `sprite-pipeline.js` | classic | スプライト前処理（305行 / トップレベル関数 11 / 変数 6、候補 3） |
| `enemy-defs.js` | classic | 敵定義・出現（338行 / トップレベル関数 9 / 変数 2、候補 2a） |
| `enemy-patterns.js` | classic | 敵攻撃パターン（422行 / トップレベル関数 28 / 変数 2、候補 2b） |
| `game-pwa.js` | classic | 遅延読込＋PWA 宣言部（606行 / トップレベル関数 27 / 変数 37、候補 8。宣言のみで初期化文は game.js 末尾に残置） |
| `cutscenes.js` | classic | 紙芝居（342行 / トップレベル関数 15 / 変数 11、候補 4。宣言のみ） |
| `game-audio.js` | classic | オーディオ（618行 / トップレベル関数 23 / 変数 4、候補 5。宣言のみで背景リスナー登録は game.js 従来位置に残置） |
| `boss-core.js` | classic | ボス形態・部位・パターン（605行 / トップレベル関数 33 / 変数 2、候補 6-core。宣言のみ、MG_ARM は SPR2_SCALE を初期化時参照） |
| `boss-noise.js` | classic | ボス「NOISE 本体」（137行 / トップレベル関数 7 / 変数 2、候補 6-noise。宣言のみ） |
| `boss-meteoros.js` | classic | ボス「メテオロス」（535行 / トップレベル関数 17 / 変数 14、候補 6-meteoros。宣言のみ） |
| `boss-support.js` | classic | ミラ救済・捨て身・個別ボス描画（407行 / トップレベル関数 13 / 変数 4、候補 6-support。宣言のみ、描画4関数は noise-v4.js が再代入） |
| `background.js` | classic | 背景・浄化描画（743行 / トップレベル関数 25 / 変数 6、候補 7。宣言のみ、tierバッファは遅延生成） |
| `game.js` | classic | ゲーム本体（6,073行 / トップレベル関数 164 / 変数 63。PWA 初期化文を含む） |
| `opening.js` | ES module | Three.js オープニング映像（three@0.160.0、CDN ピン留め） |
| `portraits.js` | classic（遅延） | 紙芝居ポートレート `PORTRAITS`（base64 WebP） |
| `developer-portal.js` | classic（遅延） | 開発者ポータル。IIFE で game-defs.js / sprite-pipeline.js / enemy-defs.js / enemy-patterns.js / game-pwa.js / cutscenes.js / game-audio.js / boss-core.js / boss-noise.js / boss-meteoros.js / boss-support.js / background.js / game.js の lexical binding を共有参照 |
| `sw.js` | Service Worker | PWA 世代管理・キャッシュ（約760行） |

## 2. 読込順序

`index.html` 末尾のブロッキング読込:

1. `sprites2.js`
2. `noise-v4.js?v=1`
3. `game-defs.js`
4. `sprite-pipeline.js`
5. `enemy-defs.js`
6. `enemy-patterns.js`
7. `game-pwa.js`（宣言のみ。初期化文は game.js 末尾で従来位置・従来順序で実行）
8. `cutscenes.js`（宣言のみ）
9. `game-audio.js`（宣言のみ。背景リスナー登録は game.js 従来位置で実行）
10. `boss-core.js`（宣言のみ）
11. `boss-noise.js`（宣言のみ）
12. `boss-meteoros.js`（宣言のみ）
13. `boss-support.js`（宣言のみ）
14. `background.js`（宣言のみ）
15. `game.js?v=noise-v4-1`
16. インラインスクリプト（小規模）
17. importmap → `opening.js`（module、Three.js は jsdelivr から）

遅延読込（Round 26 Phase 5、`game-pwa.js` のローダー宣言と
`game.js` 末尾の初期化文）:
`portraits.js` と `developer-portal.js` はブロッキングから外し、
動的読込する。失敗時は `online` イベント等で再試行する（R05、
`tests/perf/deferred-load-qa.js` が保証）。

Service Worker は `game.js` 末尾の Round 25 初期化文で登録される（宣言は `game-pwa.js`）。

## 3. game.js の内部構造

単一の `state` オブジェクト（game.js 約 L582〜）が実行時状態の中心。
永続化は `profile`（生涯記録）と run save（継続用）の2系統。

主要セクション（セクション見出しの行はおおよその位置）:

| 領域 | 場所の目安 | 内容 |
|---|---|---|
| 定数・DOM 参照 | game-defs.js L8–121 / L123– | HUD 要素、`BOSS_HP_MUL = 100/3` 等 |
| 浄化/グレイズ基礎定義 | game-defs.js L175– | Round 8 の基礎定数 |
| アップグレード定義 | game-defs.js L231– / game.js L3,935– | `UPGRADE_DEFS`（game-defs.js L246）、選択 UI と適用 |
| ステージギミック定義 | game-defs.js L393– / game.js L4,945– | 残骸・重力・暗黒 |
| スプライト前処理 | L480– | 起動時にオフスクリーンへ事前描画（描画は drawImage のみ） |
| 機体定義 | L488 | `SHIPS`（FALCON/RAPTOR/NOVA/PHANTOM） |
| 状態 | L582 | `state` |
| 描画専用 RNG | L560/L580 | `drawRandom()`（mulberry32 系、ロジック RNG と分離＝R04） |
| 音量設定 | L752– | Round 18 |
| 適応品質 | L804– | `QUALITY_PRESETS`（L835）、AUTO サンプラ |
| 性能プローブ | L1,003– | perfProbe（無効時ほぼゼロコスト） |
| BGM | L1,096– | マルチトラック＋クロスフェード（下記 §6） |
| プロフィール/実績 | L1,678– | `loadProfile`（L1,715）、`ACHIEVEMENTS`（L1,777） |
| 塗装 | L1,881– | パレット役割リマップ |
| デイリーミッション | L1,966– | 日付シード（mulberry32、L1,998） |
| デバッグ | L2,176– | コード 8039 で解放 |
| 紙芝居 | L2,756– | ポートレート会話 |
| 敵定義・出現 | L3,190 | `ENEMY_DEFS`（L3,190） |
| 浄化/グレイズ実行部 | L3,815 / L3,894 | `purifySuppress` は NOISE 戦の表示抑制 |
| ミラ救済 | L4,184– | 致命傷回避（再充電つき） |
| ボス捨て身攻撃 | L4,196– | Round 19（残 HP ≤30%） |
| メテオロス | L4,422– | Round 20/21（トライデント要塞） |
| ヒットストップ/スローモ | L5,273– | ボス撃破時のみ（Fix v8b の確定仕様） |
| ボス形態 | L5,423– | `BOSS_FORMS`（L5,428）、マザーコア L5,485 |
| ボス部位 | L5,615 / L5,760 | 腕・ポッド（本体は部位生存中無敵） |
| NOISE 本体 | L5,972– | 3 フェイズ、COMPRESSION で浄化を押し戻す |
| 敵弾種・攻撃パターン集 | L6,174 / L6,206 | Round 15/16 |
| エンディング | L6,956– | Round 11 |
| ボスラッシュ | L7,017– | `startBossRush`（L7,059） |
| 背景テーマ | L7,565– | AEGIS リング＋テーマ別（crystal/abyss 等） |
| 浄化背景描画 | L7,941 / L7,999 | `drawPurifiedBackground`（Round 26 で直接描画化） |
| メインループ | L8,961– | `gameplayGateOpen`（L8,961）、`frame`（L8,965） |
| 遅延読込 | game-pwa.js / game.js L9,127– | Phase 5（宣言は game-pwa.js、初期化文は game.js 末尾） |
| PWA | game-pwa.js / game.js L9,144– | 登録・更新・マルチタブ・保存入出力（Round 25、宣言／初期化分離） |

## 4. メインループと固定タイムステップ（Round 26 Phase 4）

- `frame(ts)` が rAF タイムスタンプから gf（60Hz フレーム単位）を算出し、
  アキュムレータで整数ステップを実行（上限 3/フレーム、超過は破棄）。
- 各ステップ冒頭で `gameplayGateOpen()` を再評価し、ゲームオーバー/
  ヒットストップ/スローモ/ステージクリア/選択/紙芝居/幕間/エンディングでは
  進行を止める（R02）。
- **スローモの仕組み（R14 で説明を訂正）**: スローモはステップ内部の
  進行を遅くするのではない。`state.slowTimer` が残っている間、
  アキュムレータへの加算が `timeAcc += gf * timeScale`
  （`timeScale = state.slowScale`）となり、**実時間あたりに実行される
  60Hz ステップの数が減る**。ステップ内部のタイマー（OVERDRIVE、
  武器タイマー等）は通常速度のままなので、世界全体が一様に間引かれて
  進む。スローモの残り時間自体は実時間の gf で減算される。
- ヒットストップは別機構で、フレーム全体を凍結する（カウンタを gf で
  減算し、残量が尽きるまでステップも描画更新も止める）。
- BGM フェード・バナー・背景スクロール等の演出系タイマーは実時間の
  gf 基準で進み、スローモの影響を受けない（演出は実時間で再生される）。
  60Hz では従来動作と一致（hz-qa / rng-qa が 30/60/120Hz の等価性を
  厳密値で保証）。
- エンティティ配列の掃引は `compactInPlace`（L3,763）によるインプレース
  圧縮。filter() の毎ステップ割り当ては排除済み。

## 5. 状態とセーブ

| キー | 内容 | 備考 |
|---|---|---|
| `neo-pixel-assault-save-v2` | ラン継続セーブ（`SAVE_KEY`、game-defs.js L121） | アップグレードも内包（R22） |
| `neo-pixel-assault-profile-v1` | 生涯プロフィール（実績・塗装・音量・品質・ボスラッシュ記録） | `loadProfile` が移行を担当 |
| `neo-pixel-assault-debug-unlock-v1` | デバッグ解放フラグ | コード 8039 / AMETHYST とは別系統 |
| `neo-pixel-assault-tab-*` | マルチタブ協調（ハートビート） | localStorage の一時キー（接頭辞 `PWA_TAB_HEARTBEAT_PREFIX`、game-pwa.js） |

ストレージではない協調チャネル: `neo-pixel-assault-pwa` は
**BroadcastChannel 名**（生成は game.js 末尾の初期化文）であり、localStorage キーではない
（初版はキー表に混ぜており R07 で訂正）。タブ間のロールコールと
インポート完了通知に使う。

セーブ互換の原則: 旧プロフィールは `loadProfile` の移行で読み、
未知キーは無視する。26.0.0 が書いたプロフィールを 25.0.4 が読んでも
壊れない（`profile.quality` 追加時に両方向で確認済み）。

## 6. オーディオ

- BGM は HTMLAudio 要素を **WebAudio にルーティング**:
  要素 → トラック別ゲイン（フェード）→ BGM マスターゲイン
  （0.35 × スライダー）→ 出力。iOS が `HTMLAudioElement.volume` を
  無視するため、この経路が音量の実効経路（Round 26 実機バグ修正）。
  ルーティング不可の環境では要素 volume にフォールバック。
- SFX は WebAudio 合成（ゲインノード経由）。
- クロスフェード: `switchBgmTo`（L1,307）が約1秒で切替。
  フェードは `tickBgmFade`（L1,338）が gf 基準で駆動。
- バックグラウンド: visibilitychange / pagehide で自ら開始した要素だけを
  一時停止し、復帰時に再開。復帰債務は `play()` 成功まで保持し、
  NotAllowedError / AbortError でも次のジェスチャで再試行する
  （audio-resume-reject-qa が保証）。ミュート中・フェード完了済みは再開しない。
- トラック割当: タイトル=bgm-title、ボス=bgm-boss、深淵=bgm-abyss、
  結晶=bgm-ascension、通常面は Untitled / bgm-descent を面パリティで交互。
  読込失敗時は Untitled → 合成音の順にフォールバック。

## 7. 適応品質（Round 26 Phase 3）

プリセット ULTRA / HIGH / STANDARD / LIGHT / AUTO。
効くのは表現のみ（粒子率、星・残骸・塵の量、画面シェイク、グロー）。
敵数・弾速・当たり判定・難易度には触れない。
AUTO はフレーム間隔サンプラ（ミス率としきい値、ヒステリシス＋
4秒クールダウン）で段階を上下する。設定は `profile.quality` に保存し、
旧 `perfMode` は LIGHT 効力のミラーとして併記される。

## 8. PWA 世代管理（Round 25）

- `sw.js` の `CACHE_VERSION` と `game.js` の `BUILD_VERSION` が同値で
  1 世代を表す。静的キャッシュは世代別名で、完全な世代だけが有効化
  マーカーを持ち、配信対象になる。前世代は 1 世代だけ保持し、
  不完全な新世代のフォールバックに使う。ナビゲーションは
  `resultingClientId` で世代にピン留めされる。
- 更新はプレイ中に強制しない（ゲーム内通知→ユーザー操作で適用）。
- ランタイムキャッシュ（BGM 等）も世代別。世代交代で旧音源は破棄され
  再取得される（Untitled 差し替え時の確認済み挙動）。
- 詳細と残存リスクは `docs/pwa.md`、ロールバック手順は
  `docs/performance/release-26.0.0.md`。

## 9. 外部依存

| 依存 | バージョン | 用途 | 備考 |
|---|---|---|---|
| Three.js | 0.160.0（jsdelivr ピン） | opening.js、opening-demo | importmap で解決。SW 分類では任意 CDN ウォームアップ側（下記） |
| Google Fonts 等 | なし | — | フォントはシステムフォント＋CSS 変数 |
| BGM (Suno 生成 MP3 ×5 + Untitled) | — | リポジトリ外周（ルート配置） | バイナリのためテキスト push 不可 |

その他の外部ライブラリ依存はない（フレームワーク不使用）。

sw.js のキャッシュ分類（R11 で明記、件数は実数検証済み）:

| 分類 | 件数 | 失敗時の扱い |
|---|---|---|
| 必須プリキャッシュ `REQUIRED_PRECACHE_URLS` | 19 | 揃わなければその世代は有効化されない |
| 任意 CDN ウォームアップ `CDN_WARMUP_URLS`（Three.js 本体＋postprocessing/shaders） | 11 | ベストエフォート。失敗してもインストール・世代有効化は止まらない |
| 任意メディア `MEDIA_WARMUP_URLS`（`./bgm-title.mp3`） | 1 | ベストエフォート。同上 |
