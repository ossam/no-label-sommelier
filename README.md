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
5. 新しい月の窓の絵が要るときは `js/ui.js` の `drawWindow` に足す（いまは9月、10月、11月、12月）

## 章をまたぐ仕組み

- 章の最後の夜にまちがえた客は、次の章の最初の夜にもう一度来る（「先月まちがえた客が、また来た」）
- 章が変わるとき、そこまでの信用で店が育つ。数字は `data/chapters.js` の `NLS.SHOP`（仮）
- 章のあいだの画面の文は `data/story/chNN.js` の `interlude` と、`data/story/common.js` の `shop`
- タイトル画面の「第N章から試す」は試作用の近道（`engine.jumpToChapter`）。押すと続きのデータは上書きされる

## セーブ

- ブラウザの localStorage（キー `nls-save-v1`）に、章・日・信用・売上・まちがえた客・見た注文・店の育ち具合を保存する
- 保存するのは、閉店後（まかないの画面）、章のはじめ（季節が変わる画面）、章の終わりの3か所。営業の途中では保存しない
- タイトルにデータがあれば「続きから」が出る。「はじめから」を押すとデータは消える

## 結果の見出し

- 一杯を出したあとの見出しは、採点の言葉（正解・いい一杯など）ではなく客の表情をひと言で出す
- 言葉の候補は `data/story/common.js` の `faces`。問題ごとに変えたいときは `okFace` / `ngFace` を書く
- 物語の日の結末の見出しは `data/story/chNN.js` の `endings[].rank`

## 物語の日の客が二人のとき

- `story.guest` を `['sister1', 'sister2']` のように配列にすると、真ん中の二席に座る。`story.glassX` でグラスの位置を決める（第3章）

## 音楽（BGM）

- 曲は `audio/` に置き、`js/sound.js` の `TRACKS` に書く。場面は3つ：`shop`（タイトル・営業日）、`story`（物語の日）、`makanai`（閉店後・季節が変わる画面）
- いまは営業中・まかないが `audio/shop.mp3`、物語の日が `audio/story.mp3`。`null` にした場面は `shop` の曲で代用する
- 曲はループ再生。場面が変わるとフェードで切り替わり、戻ると続きから流れる
- ブラウザは最初のタップまで音を出させないので、最初にどこかをタップしたときに鳴り始める
- 店の絵の右上の♪ボタンでオン・オフ。設定は localStorage（キー `nls-sound-v1`）に保存する
- Suno の曲は 96kbps に縮めて入れている（例：`ffmpeg -i 元.mp3 -map 0:a -c:a libmp3lame -b:a 96k -map_metadata -1 audio/shop.mp3`）
