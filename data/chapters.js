// 章ごとの設定。章を足すときはここに1つ足す
// days: 営業日。date=日付、n=一晩の客数、pat=客の待ち時間（秒）、gap=客が来る間隔（秒、最小と最大）
//       heroine:true の日は、2人目の客のあとにヒロインが偵察に来る
window.NLS = window.NLS || {};
NLS.CHAPTERS = [
  {
    id: 1,
    title: 'はじめの一杯',
    season: 'autumn',
    seasonLabel: '秋',
    month: 9,
    days: [
      { date:3, n:4, pat:55, gap:[6,12] },
      { date:4, n:5, pat:50, gap:[6,11], heroine:true },
      { date:5, n:5, pat:45, gap:[5,10] }
    ],
    storyDate: 6,   // 物語の日
    pay: 1800,      // ボトルの注文に正解したときの売上
    hints: 2,       // 一晩に店長に聞ける回数
    revisitMax: 2   // まちがえた客が翌日また来る人数の上限
  },
  {
    id: 2,
    title: 'シャルドネ',
    season: 'autumn',
    seasonLabel: '秋',
    month: 10,
    days: [
      { date:14, n:5, pat:55, gap:[6,11] },
      { date:15, n:5, pat:50, gap:[6,11], heroine:true },
      { date:16, n:5, pat:50, gap:[5,10] }
    ],
    storyDate: 28,
    pay: 2400,
    hints: 2,
    revisitMax: 2   // 前の章の最後の夜にまちがえた客は、この章の最初の夜に来る
  }
];

// 店の成長。章が変わるとき、そこまでの信用で決まる（仮の数字）
// shelf=バックバーの段ごとのボトル数、rack=吊るしたグラス、gold=金色ラベルの一本
NLS.SHOP = {
  base: 8,
  steps: [
    { trust:0,  shelf:1 },
    { trust:5,  shelf:1, rack:true },
    { trust:10, shelf:1, gold:true }
  ]
};
