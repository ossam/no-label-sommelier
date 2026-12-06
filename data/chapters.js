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
    hints: 1,       // 一晩に店長に聞ける回数（吊るしのグラスを買うと＋1）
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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
    hints: 1,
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

// 店の成長
// steps：章が変わるとき、そこまでの評判でバックバーのボトルが増える（shelf=段ごとのボトル数、gold=金色ラベルの一本）
// items：章のあいだの「仕入れ会議」で、売上で買えるもの。効き目は js/engine.js（has で見る）、絵は js/ui.js の drawDecor
//   pat=客が待てる秒数が増える、hint=店長に聞ける回数が増える、n=一晩の客が増える、tip=笑って帰った客のチップ、food=笑って帰った客のおつまみ代、reg=常連が来やすくなる
// buzz：評判で決まる町のうわさ。n=一晩の客の増減、reg=常連が寄る見こみ（0〜1）
NLS.SHOP = {
  base: 8,
  steps: [
    { trust:0,  shelf:1 },
    { trust:5,  shelf:1 },
    { trust:10, shelf:1, gold:true }
  ],
  items: [
    { id:'flower', name:'一輪挿し', yen:3000, effect:'見た目だけ。カウンターの端に、季節の花。',
      say:'店長は花を見て、何も言わなかった。次の日、水が替えてあった。' },
    { id:'board', name:'黒板メニュー', yen:8000, pat:8, effect:'客が待てる時間が少し長くなる（＋8秒）。',
      say:'「字が汚い」店長はそう言って、チョークを取り上げた。店長の字は、もっと汚かった。' },
    { id:'glass', name:'吊るしのワイングラス', yen:15000, hint:1, effect:'店長に聞ける回数が、一晩1回増える。',
      say:'「いいグラスだと、俺の口も軽くなる」店長はグラスを光にかざした。' },
    { id:'lamp', name:'真鍮のペンダントランプ', yen:20000, tip:300, effect:'笑って帰った客が、チップを置いていく（¥300）。',
      say:'灯りがひとつ増えただけで、客の声が少し小さく、やわらかくなった。' },
    { id:'sign', name:'路地の看板', yen:30000, n:1, effect:'通りから見つけてもらえる。一晩の客が1人増える。',
      say:'「無免許、とは書くなよ」店長が言った。看板には、グラスの絵だけを描いた。' },
    { id:'record', name:'古いレコードプレーヤー', yen:40000, reg:.25, effect:'居心地がよくなり、常連が寄りやすくなる。',
      say:'店長が、どこからか一枚だけレコードを持ってきた。針を落とすと、店長は少しだけ目を閉じた。' },
    { id:'cheese', name:'チーズとおつまみ', yen:50000, food:500, effect:'笑って帰った客が、おつまみも頼む（¥500）。',
      say:'「ワインは、食べものと一緒に一人前だ」店長は、まかないの残りでナッツを炒りはじめた。' }
  ],
  buzz: [
    { trust:-Infinity, n:-1, reg:0,  label:'悪いうわさ', text:'「あの店、高いものを押しつけるらしい」路地に、そんな声がある。客が少し減った。' },
    { trust:0,  n:0, reg:0,   label:'路地裏の小さな店', text:'まだ、迷いこんだ客しか来ない。' },
    { trust:10, n:0, reg:.35, label:'知る人ぞ知る店', text:'物語の夜に来た客が、ときどき常連として寄ってくれる。' },
    { trust:30, n:1, reg:.5,  label:'うわさの店', text:'口コミで客が増えた（一晩＋1人）。常連もよく寄る。' },
    { trust:60, n:2, reg:.7,  label:'町でいちばんの一杯', text:'予約の電話が鳴る（一晩＋2人）。常連の顔が毎晩のように見える。' }
  ]
};
