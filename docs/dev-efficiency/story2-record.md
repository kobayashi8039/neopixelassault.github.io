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
