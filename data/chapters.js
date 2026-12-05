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
    hints: 2,
    revisitMax: 2   // 前の章の最後の夜にまちがえた客は、この章の最初の夜に来る
  },
  {
    id: 3,
    title: 'ソーヴィニヨン・ブランとリースリング',
    season: 'autumn',
    seasonLabel: '晩秋',
    month: 11,
    days: [
      { date:19, n:6, pat:52, gap:[6,11] },   // ボージョレ・ヌーヴォー解禁日（11月の第3木曜日）
      { date:20, n:6, pat:48, gap:[5,10], heroine:true },
      { date:21, n:6, pat:45, gap:[5,10] }
    ],
    storyDate: 25,
    hints: 2,
    revisitMax: 2
  },
  {
    id: 4,
    title: 'ピノ・ノワール',
    season: 'winter',
    seasonLabel: '初冬',
    month: 12,
    days: [
      { date:9,  n:6, pat:50, gap:[5,10] },
      { date:10, n:6, pat:46, gap:[5,10], heroine:true },
      { date:11, n:6, pat:44, gap:[5,9] }
    ],
    storyDate: 19,  // 雪の土曜日（覆面の評論家）
    hints: 2,
    revisitMax: 2
  },
  {
    id: 5,
    title: 'カベルネ・ソーヴィニヨンとメルロー',
    season: 'winter',
    seasonLabel: '真冬',
    month: 1,
    // alone:true の日は店長が留守（「畑を見てくる」）。店長に聞けず、店長の絵も出ない
    days: [
      { date:14, n:6, pat:48, gap:[5,10] },
      { date:15, n:6, pat:45, gap:[5,10], heroine:true },
      { date:16, n:6, pat:44, gap:[5,9], alone:true }
    ],
    storyDate: 17,  // 店長のいない土曜日（黒田）
    hints: 2,
    revisitMax: 2
  },
  {
    id: 6,
    title: 'シラーと個性派たち',
    season: 'winter',
    seasonLabel: '大雪',
    month: 2,
    days: [
      { date:9,  n:6, pat:46, gap:[5,10] },
      { date:10, n:6, pat:44, gap:[5,9], heroine:true },
      { date:11, n:6, pat:42, gap:[5,9] }
    ],
    storyDate: 13,  // 大雪と停電の土曜日（元バンドマン。ヒロインが帰れなくなる）
    hints: 2,
    revisitMax: 2
  },
  {
    id: 7,
    title: 'フランス',
    season: 'spring',
    seasonLabel: '雪解け',
    month: 3,
    days: [
      { date:9,  n:6, pat:45, gap:[5,9] },
      { date:10, n:6, pat:43, gap:[5,9], heroine:true },
      { date:11, n:7, pat:42, gap:[4,9] }
    ],
    storyDate: 13,  // 雪解けの土曜日（別荘を手放すフランス人の元外交官）
    hints: 2,
    revisitMax: 2
  },
  {
    id: 8,
    title: 'イタリア',
    season: 'spring',
    seasonLabel: '春',
    month: 4,
    days: [
      { date:13, n:7, pat:44, gap:[4,9] },
      { date:14, n:7, pat:42, gap:[4,9], heroine:true },
      { date:15, n:7, pat:41, gap:[4,8] }
    ],
    storyDate: 17,  // 貸し切りの土曜日（イタリア人シェフと、シチリアから来た母）
    hints: 2,
    revisitMax: 2
  },
  {
    id: 9,
    title: 'スペイン、ポルトガル',
    season: 'spring',
    seasonLabel: '新緑',
    month: 5,
    days: [
      { date:11, n:7, pat:42, gap:[4,8] },
      { date:12, n:7, pat:41, gap:[4,8], heroine:true },
      { date:13, n:7, pat:40, gap:[4,8] }
    ],
    storyDate: 15,  // 雨上がりの土曜日（和菓子屋・白樺堂の三世代）。その夜、主人公が店長を試す
    hints: 2,
    revisitMax: 2
  },
  {
    id: 10,
    title: 'ドイツ、オーストリア、中東欧',
    season: 'summer',
    seasonLabel: '梅雨',
    month: 6,
    days: [
      { date:15, n:7, pat:41, gap:[4,8] },
      { date:16, n:7, pat:40, gap:[4,8], heroine:true },
      { date:17, n:7, pat:40, gap:[4,8] }
    ],
    storyDate: 19,  // 霧雨の土曜日（ジョージアの造り手ギオルギ）。店長が打ち明ける
    hints: 2,
    revisitMax: 2
  },
  {
    id: 11,
    title: '日本と新世界',
    season: 'summer',
    seasonLabel: '盛夏',
    month: 7,
    days: [
      { date:12, n:7, pat:40, gap:[4,8] },
      { date:13, n:7, pat:40, gap:[4,8], heroine:true },
      { date:14, n:7, pat:39, gap:[4,8] }
    ],
    storyDate: 17,  // 一夜目：夕立のあとの土曜日（塩沢夫妻の金婚式）。二夜目は24日（千曲川の造り手）＝data/story/ch11.js の date
    hints: 2,
    revisitMax: 2
  },
  {
    id: 12,
    title: 'ワインの外へ',
    season: 'summer',
    seasonLabel: '晩夏',
    month: 8,
    days: [
      { date:9,  n:7, pat:40, gap:[4,8] },
      { date:10, n:7, pat:39, gap:[4,8], heroine:true },
      { date:11, n:7, pat:39, gap:[4,8] }
    ],
    storyDate: 14,  // 花火の土曜日（佐久の蔵元・大沢さん）
    hints: 2,
    revisitMax: 2
  },
  {
    id: 13,
    final: true,   // 終章。章の名前は「第13章」ではなく「終章」と出す
    title: '一年目の夜',
    season: 'summer',
    seasonLabel: '晩夏',
    month: 8,
    days: [],      // 営業日はない
    exam: { date:28, per:10 },   // 一周年の夜（8月28日）の総ざらい。12人の物語の客が10枚ずつ、計120問（data/story/ch13.js の exam）
    storyDate: 31, // 夏の最後の夜（ケイ）
    hints: 0,
    revisitMax: 0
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
