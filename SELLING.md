# 本編を売りはじめる手順

第1〜3章は無料、第4章〜終章（本編）は買い切り。いまは `data/store.js` の `enabled: false` なので、GitHub Pages では全章が無料のまま動いています。

## しくみ

- 支払い：Stripe の支払いリンク。支払いのあと `?paid=<支払いの番号>` でゲームに戻ってくる
- 確認と本編の受け渡し：Cloudflare Pages の Functions（`functions/api/`）
  - `api/claim` 支払いを Stripe に確かめて、購入の印（署名つきの文字列）を渡す
  - `api/restore` 別の端末用。メールアドレス＋レシートの領収書番号で印をもう一度渡す
  - `api/paid` 印を見せた人にだけ、本編のデータ（一本の JS）を返す
- 公開ファイル：`node tools/build-site.js --sell` が `dist/` に本編のデータを抜いたゲームを作り、`enabled: true` にする
- 印はブラウザに保存（`nls-license-v1`）。ログインなし

## オーナーがやること（アカウントが要るところ）

1. **Stripe**（https://dashboard.stripe.com/register）
   - 本人確認と振込先の口座を登録
   - 設定 → メール → 「成功した支払い」のレシートを送る をオン（復元に領収書番号を使うため）
   - 商品「今夜のワインは、ぼくに選ばせてください。 本編」の支払いリンクを2つ作る：定価1,200円と、発売記念980円（最初の1か月）
     - 支払い後の動作：「自分のサイトにリダイレクト」→ `https://<公開アドレス>/?paid={CHECKOUT_SESSION_ID}`
   - 支払いリンクの URL（`https://buy.stripe.com/...`）と ID（`plink_...`）、シークレットキー（`sk_live_...`）を用意
2. **Cloudflare**（https://dash.cloudflare.com/sign-up 無料）
   - Workers & Pages → Pages → GitHub のリポジトリをつなぐ
   - ビルドコマンド `node tools/build-site.js --sell`、出力先 `dist`
   - 環境変数（暗号化）：`STRIPE_SECRET_KEY` / `LICENSE_SECRET`（長いでたらめな文字列）/ `STRIPE_PAYMENT_LINK`（2つの支払いリンクの plink_ をカンマ区切り）

## Claude がやること（上がそろったら）

3. `data/store.js` の `buyUrl`（1,200円）と `sale.buyUrl`・`sale.until`（980円、発売日から1か月）を入れる
4. `legal/index.html` の【　】（販売事業者・メール）を埋める
5. テスト用キー（`sk_test_...`）で、買う → 本編が開く → 別ブラウザで復元、を通して確かめる
6. 本番のキーに切りかえて販売開始

## 売る前に必ず

- **リポジトリを非公開にする**：いまは Public なので、本編のデータが GitHub からも GitHub Pages からも見えてしまう。非公開にすると GitHub Pages は止まり（無料プランの場合）、Cloudflare Pages の公開アドレスに移る
- アドレスが変わるとブラウザのセーブは引き継がれない（セーブは公開アドレスごと）。遊んでいる人がいるなら、先に知らせるか、セーブの引っ越し機能を足す
- 紹介ページ（welcome/）の OGP 画像のアドレス（`ossam.github.io`）も新しいアドレスに直す

## 試し方（手元）

`node tools/build-site.js --sell` のあと、`functions/api/*.js` の `onRequestPost` / `onRequestGet` に偽物の Stripe をつないで動かせる（このPRでは偽の Stripe で、買う・戻る・本編が開く・復元・壊れた印を確かめた）。

## 遊ばれ方の記録とアンケート（試遊と、発売後）

ゲームは「物語を始めた」「第1章を終えた」「購入画面を見た」などの印を、一台のブラウザにつき一回だけ `api/hit` に送ります。第3章を終えたところでは、3問のアンケート（`api/survey`）が一度だけ出ます。名前・メール・IPアドレスは残しません。仕組みは `js/stats.js` と `server/stats.js`、文は `data/story/common.js` の `survey`（`on: false` で出さない）。

保存先がないあいだは、何も記録されません（ゲームはそのまま動きます）。記録を始めるには、Cloudflare で次の3つをします。

1. **D1 データベースを作る**：Cloudflare のダッシュボード → ストレージとデータベース → D1 → 作成。名前は `no-label-sommelier-stats` など。表は最初の記録のときに自動で作られます。
2. **Pages に結びつける**：Pages の `no-label-sommelier` → 設定 → バインディング → 追加 → D1 データベース。変数名は **`DB`**。本番とプレビューの両方に入れます。
3. **結果を見る合言葉を入れる**：設定 → 環境変数に `STATS_KEY`（長いでたらめな文字列、暗号化）。入れたあと、もう一度デプロイします。

結果は `https://<サイトのアドレス>/api/stats?key=<STATS_KEY>` で見られます（合計、日ごと、アンケートの平均とひとこと）。GitHub Pages のほうのアドレスでは記録されないので、試遊は Cloudflare のアドレスで遊んでもらいます。
