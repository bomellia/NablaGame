# v0.52 覚醒・複雑度調整の検証

対象: 2b4a81ec577656806cb4c98646013295836182ff。実際の engine.js と依存数学モジュールを JavaScript 実行環境で読み込み、chooseComMove と preview により対戦。Node の全テストスイートやブラウザは未実行。

条件: 拡張デッキ、normal、乱数シード 123456+71k、各判断の探索予算60、時刻制約無効、15ターンまたは60操作で打ち切り。標準の本番探索量とは異なる。再現: node awakening-audit.mjs 9 15 123456 60

|k|seed|turns|steps|finished|winner|achievements|maxNodes|meanNodes|
|---:|---:|---:|---:|---|---|---|---:|---:|
|0|123456|15|15|no|-|cauchy, basel|7|5.197|
|1|123527|15|16|no|-|gammahalf, leibniz|5|4.149|
|2|123598|15|17|no|-|trivialzero, dirichlet|7|3.041|
|3|123669|15|16|no|-|leibniz, dirichlet|5|3.313|
|4|123740|6|9|yes|1|gammahalf, cauchy|15|3.171|
|5|123811|5|6|yes|0|gammahalf, alternating, cauchy|15|4.917|
|6|123882|15|16|no|-|betahalf, dirichlet|5|3.761|
|7|123953|15|16|no|-|gaussian, trivialzero|17|4.306|
|8|124024|4|5|yes|1|basel, cauchy, gammahalf|15|5.211|

9/9試合で覚醒発生、計20件、9/9種類、最大17ノード、試合別平均の平均4.23ノード。3試合決着、6試合打ち切り。種類別: cauchy 4, gammahalf 4, dirichlet 3, basel 2, leibniz 2, trivialzero 2, alternating 1, betahalf 1, gaussian 1。

旧版 v0.51 (4390077) は同一 seed 123456・15ターン・予算60で覚醒0、最大135、平均10.092ノード、未決着。旧版の多数試合比較は実行時間上限のため未完了。最終候補の同一シードは40ターンまで追加試験したが未決着、覚醒2、最大7、平均5.230。決着率改善は未確認。

追加検証: 200シードで全25初期候補の出現、初期6基底中3複素基底、カード在庫135枚、両者に研究関連札2枚以上を確認。9種すべての覚醒の直接発動とカード在庫維持、保存状態の移行・再移行の一致を確認。山札に必要札が存在しない極端な配布では優先配布を保証しない。実戦向け勝率、長期の決着率、UI、全回帰テストは未確認。研究を優先するCOMが勝率最適とは限らないため実験ブランチとして保持する。
