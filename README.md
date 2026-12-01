# 無免許ソムリエ（仮）

`index.html` をブラウザで開くと遊べます（ビルド不要）。古い試作は `prototype/index.html` にそのまま残してあります。

## ファイルの分け方

| 場所 | 中身 |
| --- | --- |
| `data/questions/chNN.js` | 問題（注文・質問）。形の説明はファイル冒頭にあります |
| `data/story/chNN.js` | 章の台詞（プロローグ、まかない、物語の日、章の終わり） |
| `data/story/common.js` | 章をまたぐ台詞（タイトル、店長のヒント） |
| `data/chapters.js` | 章ごとの設定（日付、季節、客数、待ち時間、売上） |
| `data/tags.js` | 教本の分野タグ（仮） |
| `data/cast.js` | 登場人物の見た目 |
| `js/engine.js` | ゲームの決まりごと（画面に触らない） |
| `js/ui.js` | 絵と画面の部品 |
| `js/main.js` | 流れをつなぐ |
| `css/style.css` | 見た目 |

## 章を足すとき

1. `data/questions/ch02.js` と `data/story/ch02.js` を作る（第1章をコピーして書き換える）
2. `data/chapters.js` に章の設定を1つ足す
3. `index.html` の `<script>` に2行足す
4. `node tools/check-data.js` で点検する（ID の重複、タグの書き間違い、誤答の数、タグごとの問題数）
5. 新しい月の窓の絵が要るときは `js/ui.js` の `drawWindow` に足す（いまは9月と10月）

## 章をまたぐ仕組み

- 章の最後の夜にまちがえた客は、次の章の最初の夜にもう一度来る（「先月まちがえた客が、また来た」）
- 章が変わるとき、そこまでの信用で店が育つ。数字は `data/chapters.js` の `NLS.SHOP`（仮）
- 章のあいだの画面の文は `data/story/chNN.js` の `interlude` と、`data/story/common.js` の `shop`
- タイトル画面の「第2章から試す」は試作用の近道（`engine.jumpToChapter2`）
