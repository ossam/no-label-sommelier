// 登場人物の見た目（A案の絵柄。描き方は js/people.js、使える項目もそこに書いてある）
// 人物の内側（身上調査票）：https://claude.ai/artifact/DkwXibpz2vX6CrYGP7wL6G
window.NLS = window.NLS || {};
NLS.CAST = {
  // 店長：白髪をなでつける・丸眼鏡（金縁）・黒いベストに臙脂の蝶ネクタイ
  master:  { hair:'#ecebe6', hairStyle:2, glasses:'#c9a45c', body:'#2a2420', wear:'vest', bow:'#6b1e2a', skin:'#e0b896', eye:'small', brow:'thick', old:true },
  // 主人公：伸びすぎた髪・白いシャツに黒いエプロン
  hero:    { hair:'#3a2a1a', hairStyle:3, body:'#f2efe6', wear:'shirt', apron:true, skin:'#e8c4a0' },
  // ヒロイン：黒いスーツ・きっちりまとめ髪・金のぶどうのバッジ・切れ長の目
  heroine: { body:'#141414', hair:'#141414', hairStyle:4, wear:'suit', badge:true, eye:'almond', brow:'sharp', lip:'#9a3a3e', earring:true, skin:'#ecc8a8' },
  // ミナ（第1章）：大学院生。パーカー、肩までの髪
  mina:    { body:'#8a9ac9', hair:'#3a2a20', hairStyle:6, skin:'#eecaa8', slim:true },
  // 別荘の奥さま（第2章）：藤色の服、真珠、白髪まじり
  madam:   { body:'#6b4a6e', hair:'#bdb6ae', hairStyle:4, wear:'dress', pearl:true, eye:'small', lip:'#9a4a5a', old:true, skin:'#ecc8a6' },
  // 姉（第3章）：喪服、まとめ髪、真珠
  sister1: { body:'#1b1b1f', hair:'#1a1410', hairStyle:4, wear:'dress', pearl:true, brow:'sharp', skin:'#e6c09c', slim:true },
  // 妹（第3章）：喪服、長い髪、真珠
  sister2: { body:'#22201f', hair:'#5a3a24', hairStyle:1, wear:'dress', pearl:true, skin:'#ecc8a6', slim:true },
  // 覆面の評論家（第4章）：白いマフラー、眼鏡、灰色の髪
  critic:  { body:'#2c3038', hair:'#8d8781', hairStyle:2, glasses:true, scarf:true, wear:'suit', brow:'sharp', eye:'small', skin:'#e2bc98' },
  // 黒田（第5章）：黒い革、金の鎖、夜でもサングラス
  kuroda:  { body:'#151517', hair:'#6a4422', hairStyle:2, chain:true, shades:true, wear:'open', skin:'#e4b890' },
  // 田所＝レオ（第6章）：元バンドマン。長めの髪、くたびれたダウン
  bandman: { body:'#3b3a3f', hair:'#2a2622', hairStyle:6, wear:'round', brow:'thick', skin:'#e2b994' },
  // ジラール（第7章）：フランス人の元外交官。ツイード、白髪、首にスカーフ
  diplomat:{ body:'#6b5a44', hair:'#e4e0d8', hairStyle:2, scarf:true, scarfColor:'#7a2e3a', wear:'suit', eye:'small', old:true, skin:'#ecc9a8' },
  // マルコ（第8章）：シチリア生まれの料理人。白いコックコート
  chef:    { body:'#efece4', hair:'#3a2a1c', hairStyle:3, wear:'chef', brow:'thick', skin:'#dcb08a' },
  // ロザ（第8章）：マルコの母。黒いワンピースに金の十字架
  mamma:   { body:'#1d1a1c', hair:'#cfc8be', hairStyle:4, wear:'dress', cross:true, eye:'small', old:true, skin:'#d9ae88' },
  // 源三郎（第9章）：白樺堂の祖父、明日で八十八
  grandpa: { body:'#4a4038', hair:'#eceae4', hairStyle:5, glasses:true, wear:'kimono', eye:'gentle', old:true, skin:'#e0bc98' },
  // 隆（第9章）：白樺堂の父。背広
  father:  { body:'#2e3440', hair:'#5a5550', hairStyle:0, wear:'suit', brow:'thick', eye:'small', skin:'#e4c09c' },
  // 葵（第9章）：白樺堂の孫娘、大学生
  granddaughter: { body:'#c9d7e8', hair:'#2a1e16', hairStyle:1, wear:'shirt', skin:'#eecaa8', slim:true },
  // ギオルギ（第10章）：ジョージアの造り手、店長のパリ時代の友。胸までの白いひげ
  georgian:{ body:'#5a3a2a', hair:'#efece6', hairStyle:5, beard:true, eye:'gentle', brow:'thick', old:true, skin:'#e6bf98' },
  // 塩沢さん（第11章）：金婚式の夫。背筋がまっすぐ
  husband: { body:'#3b4250', hair:'#f0eee8', hairStyle:2, glasses:true, wear:'suit', brow:'thick', eye:'small', old:true, skin:'#e2bc98' },
  // 塩沢さんの奥さん（第11章）：藤色の着物
  wife:    { body:'#a89ac8', hair:'#d8d4ce', hairStyle:4, wear:'kimono', pearl:false, eye:'gentle', old:true, skin:'#ecc8a6' },
  // 畑中律子（第11章）：千曲川の造り手。日焼け、作業着
  maker:   { body:'#7a8a5a', hair:'#4a3626', hairStyle:6, wear:'open', brow:'sharp', skin:'#d8a882' },
  // 湊（第11章）：ナチュールを造る若い造り手。頭にタオル
  natural: { body:'#c9a24a', hair:'#7a3e2a', hairStyle:3, towel:true, wear:'round', skin:'#e2b48c' },
  // 大沢剛造（第12章）：佐久の蔵元。作務衣に、首の手ぬぐい
  brewer:  { body:'#3a4a5e', hair:'#8a8680', hairStyle:5, scarf:true, scarfColor:'#dfe3ea', wear:'samue', brow:'thick', eye:'small', skin:'#d4a47c' },
  // ケイ（終章）：主人公と会社を興した相棒。白いシャツ、細い体
  kei:     { body:'#f4f2ec', hair:'#2a2420', hairStyle:0, wear:'open', eye:'gentle', slim:true, skin:'#e6c4a2' }
};
