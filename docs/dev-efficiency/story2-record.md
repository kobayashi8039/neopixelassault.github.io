# ストーリー2「反響宙域」実施記録（2026-12-15）

## 概要
既存キャンペーン（ストーリー1）を無変更で保持し、続編モード
「ストーリー2 ― 反響宙域」（全6章）を新規モジュール
`story2.js` として追加。版数 27.0.0 候補
（BUILD_VERSION / CACHE_VERSION 同期、precache に story2.js を
1行追加）。企画書はゴールワークスペースの
「ネオピクセルアサルト-ストーリー2企画.md」。

## 実装
- 章構成: 帰還宙域（guardian）→ 記録庫グリッド（cruiser）→
  夕凪の軌道（avatar）→ 結晶書庫（mother）→
  深淵アーカイブ（meteoros）→ 反響核（echo、新規）
- 新ボス反響核エコー: 再生ポッド部位（各25%）＋本体（50%）、
  記録再生パターン（扇状／放射／螺旋／狙撃）、ポッド破壊後の
  鏡像移動＋echoShard召喚、捨て身攻撃対応
- 新敵3種: echoShard（鏡像移動）、archivist（停止放射）、
  veil（瞬間移動狙撃）。既存2xアート流用
- 会話: イントロ／章ブリーフィング／ボス前／章クリア／
  エンディング2部を新規執筆。話者「エコー」追加
  （ポートレートはNOISE流用、グリッチなし）
- 解放: キャンペーンクリア後タイトルに表示。
  記録は profile.story2 のみ。キャンペーンセーブ非汚染、
  maxStageReached 非汚染をテストで確認

## 既存への変更（最小フック）
- game.js: state.story2、profile.story2 移行、saveProgress /
  noteStageReached ガード、章進行・ボス撃破・ゲームオーバー
  分岐、HUD・テーマ・描画/更新分岐、版数
- enemy-defs.js: echo 部位生成、ボス会話・バナー分岐
- index.html: 入口ボタン、記録欄、遊び方、scriptタグ
- sw.js: 版数＋precache 1行
- tools/tests: モジュール一覧追従、story2-qa スイート追加

## 検証
- story2-qa: 28件 PASS（解放、開始、セーブ非汚染、新敵更新、
  章進行、エコー部位ルール、クリア記録、既存開始、pageerrorなし）
- 全件テスト: RESULT: PASS（879 passed = 既存851 + story2-qa 28、
  0 failed / 0 skipped、wall 1788.8s、QA_VERSION_BASE=354fab4）。
  初回実行は QA ステージング陳腐化で stage-env-gate のみ FAIL
  （他879件相当は PASS）、標準手順で復旧し /tmp 残骸掃除後に
  再実行して PASS
- スクリーンショット: ゴールワークスペース files/story2-shots/

## 未確認事項
- iPhone実機検証（オーナー判断待ち。push/マージ未実施）
- 性能正式測定（D-014 DEFERRED のまま。本追加で新規計測は未実施）

## レビュー指摘 R42〜R47 対応（2026-12-15）

修正後承認（Draft維持）の指摘に対応。方針・27.0.0昇格は承認済み、
大規模リファクタリングなし、性能は D-014 DEFERRED のまま。

- R42 既存統計の非汚染: story2ChapterClear / story2Ending から
  profile.stats・実績更新を除去。共通戦闘処理（撃墜・グレイズ・
  ボム・浄化・ミラ救済・核取得・ボス撃破・スコア/コンボ記録・
  実績判定・デイリーミッション進捗/達成・日付繰り越し）は
  `existingRecordsFrozen()`（state.story2 中は真）で一括凍結。
  ストーリー2の記録は profile.story2 のみ
- R43 開始時セーブ保護: state.story2（starting）をイントロ開始
  前に設定し、イントロ中・resetGame 中もセーブ／記録ガードが
  有効。resetGame は starting 状態を保持し、それ以外の入口では
  従来どおりクリア。イントロ中のタイトル復帰でも
  キャンペーンセーブを書かない
- R44 プロフィール移行: bestChapter を loadProfile と
  story2Record の双方で 0〜6 に制限。PWAインポート検証に
  story2 フィールド（型・範囲・bestChapter 整数0〜6）を追加
- R45 解放条件: startStory2 自体にクリア条件ガード
  （story2Unlocked）を追加。セーブなし／未クリア旧セーブ／
  クリア済み旧セーブで検証
- R46 敵編成競合: installNoiseV4 の wavePool 再ラッピング後に
  ストーリー2の編成判定を最外層へ戻し、章専用編成へ
  noise-v4 追加敵が混入しない。モード外の編成は不変
- R47 QA改善: story2-qa を28件→45件に拡充。エンディングは
  シーンの onDone 連鎖のみでリザルトまで遷移、タイトル復帰は
  リザルトのボタン、既存キャンペーン開始はタイトルボタン＋
  イントロスキップで検証（強制実行なし）。キャンペーンセーブ
  全体と既存プロフィール記録（stats／実績／デイリー／
  bossRush）のスナップショット不変を全行程で検証

検証: story2-qa 45件 PASS。全件テスト RESULT: PASS
（896 passed = 既存851 + story2-qa 45、0 failed / 0 skipped、
wall 1817.8s、QA_VERSION_BASE=354fab4）。実行中 /tmp の
QAステージング残骸で空きが圧迫されたため、終了済みスイートの
ステージングのみ掃除して継続した（記録に明記）。

## R48 対応（2026-12-16、再レビュー96/100 条件付き承認）

- 競合の有無: あり。同一フレーム内では被弾判定（playerHit）が
  ボス撃破ブロックより先に処理されるため、残機ゼロ確定後に
  章クリア／エンディングも確定し得た（クリア記録と敗北
  リザルトの二重確定）
- 修正: state.story2.outcome ラッチ（先に確定した側が勝つ）。
  playerHit の敗北確定で outcome='dead' を立て、同一フレーム
  後段のボス撃破では浄化完了・章進行・エンディングを行わない。
  story2ChapterClear / story2Ending は story2OutcomeLatched()
  でガード（'chapter' は遷移シーン表示中のみラッチし、シーン
  打ち切りで後続章が塞がれない）。story2Finish は確定済み
  クリアを敗北で上書きしない。playerHit 側も outcome='cleared'
  後は敗北確定しない
- QA: story2-qa 45件→53件。同フレーム残機ゼロ＋ボス撃破
  （第1章・最終章の両方）で敗北のみ確定すること、通常
  ゲームオーバー→リザルト→タイトル復帰→既存セーブで
  コンティニュー（STAGE 13 / score 123456 復元）を確認。
  run-tests.mjs の story2-qa 期待件数を53に更新
- 検証: 全件テスト RESULT: PASS（904 passed = 既存851 +
  story2-qa 53、0 failed / 0 skipped、wall 1816.9s、
  QA_VERSION_BASE=354fab4）。途中ランタイム再起動で
  QAステージングが消失し、また /tmp（512MB）がステージング
  残骸で満杯になって ENOSPC が発生したため、stage-qa-env で
  復旧＋残骸掃除のうえ再実行して PASS（記録に明記）
