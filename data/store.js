// 本編の販売の設定（第1〜3章は無料、第4章〜終章を買い切り）
// enabled:false のあいだは、今までどおり全章を無料で遊べる（販売を始めるときに true にする。手順は SELLING.md）
window.NLS = window.NLS || {};
NLS.STORE = {
  enabled: false,
  freeUpTo: 3,                 // ここまでの章は無料
  paidFrom: 4, paidTo: 13,     // 本編（買い切り）に入る章。この章のデータは、買った人にだけ api/paid から届く
  price: 1200,                 // 画面に出す値段（実際の値段は Stripe の支払いリンク側で決まる。変えたら両方を直す）
  buyUrl: 'https://buy.stripe.com/test_cNi14ncPNaICeJo6IP2Fa00',   // Stripe の支払いリンク（1,200円）。いまはテスト用（test_）。本番に切りかえるとき差しかえる
  // 発売記念の値段（オーナー決定 2026-12-10：定価1,200円、最初の1か月は980円）。until の日まで、この値段とリンクを使う
  // Stripe には980円の支払いリンクを別に作って sale.buyUrl に入れる。until を過ぎると自動で定価の画面とリンクに戻る
  sale: { price: 980, until: '', buyUrl: 'https://buy.stripe.com/test_14A5kD3fdbMGdFkaZ52Fa01' },   // until は 'YYYY-MM-DD'（発売日が決まったら入れる）
  api: 'api/',                 // 支払いの確認と本編のデータを返すところ（Cloudflare Pages の functions/api）
  legal: 'legal/',             // 特定商取引法に基づく表記
  // 本編の中身（購入画面に出す）
  pitch: '冬のピノ・ノワールから、夏の終わりの一周年の夜まで。十の章と、三百二十の注文。店長の秘密と、ケイが帰ってくる夜。'
};
