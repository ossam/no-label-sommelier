// 登場人物の見た目（試作の簡素なSVG用）。絵柄が決まったら差し替える
window.NLS = window.NLS || {};
NLS.CAST = {
  master:  { hair:'#e6e6e6', hairStyle:2, glasses:true, body:'#3a3430', skin:'#e0b896' }, // 店長
  hero:    { hair:'#3a2a1a', body:'#f2efe6', skin:'#e8c4a0' },                           // 主人公
  heroine: { body:'#141414', hair:'#141414', hairStyle:1 },                               // ホテルのソムリエ
  mina:    { body:'#8a9ac9', hair:'#3a2a20', hairStyle:1 },                               // ミナ（第1章の物語の客）
  madam:   { body:'#6b4a6e', hair:'#bdb6ae', hairStyle:1, pearl:true },                   // 別荘の奥さま（第2章の物語の客）
  sister1: { body:'#1b1b1f', hair:'#1a1410', hairStyle:2, pearl:true, skin:'#e6c09c' },   // 姉（第3章の物語の客。喪服）
  sister2: { body:'#22201f', hair:'#5a3a24', hairStyle:1, pearl:true },                   // 妹（第3章の物語の客。喪服）
  critic:  { body:'#2c3038', hair:'#8d8781', hairStyle:2, glasses:true, scarf:true, skin:'#e2bc98' }, // 覆面の評論家（第4章の物語の客。白いマフラー）
  kuroda:  { body:'#151517', hair:'#6a4422', hairStyle:2, chain:true, shades:true, skin:'#e4b890' }, // 黒田（第5章の物語の客。黒い革、金の鎖、夜でもサングラス）
  bandman: { body:'#3b3a3f', hair:'#2a2622', hairStyle:1, skin:'#e2b994' },                 // 田所（第6章の物語の客。元バンドマン。長めの髪、くたびれたダウン）
  diplomat:{ body:'#6b5a44', hair:'#e4e0d8', hairStyle:2, scarf:true, skin:'#ecc9a8' },      // ジラール（第7章の物語の客。フランス人の元外交官。ツイード、白髪）
  chef:    { body:'#efece4', hair:'#3a2a1c', hairStyle:2, skin:'#dcb08a' },                  // マルコ（第8章の物語の客。シチリア生まれの料理人。白いコックコート）
  mamma:   { body:'#1d1a1c', hair:'#cfc8be', hairStyle:1, chain:true, skin:'#d9ae88' },      // ロザ（第8章。マルコの母。黒いワンピースに金の十字架）
  grandpa: { body:'#4a4038', hair:'#eceae4', hairStyle:2, glasses:true, skin:'#e0bc98' },    // 源三郎（第9章。白樺堂の祖父、明日で八十八）
  father:  { body:'#2e3440', hair:'#5a5550', hairStyle:2, skin:'#e4c09c' },                  // 隆（第9章。白樺堂の父。背広）
  granddaughter: { body:'#c9d7e8', hair:'#2a1e16', hairStyle:1 },                            // 葵（第9章。白樺堂の孫娘、大学生）
  georgian:{ body:'#5a3a2a', hair:'#efece6', hairStyle:2, beard:true, skin:'#e6bf98' },      // ギオルギ（第10章。ジョージアの造り手、店長のパリ時代の友。白いひげ）
  husband: { body:'#3b4250', hair:'#f0eee8', hairStyle:2, glasses:true, skin:'#e2bc98' },   // 塩沢さん（第11章。金婚式の夫）
  wife:    { body:'#a89ac8', hair:'#d8d4ce', hairStyle:1, pearl:true, skin:'#ecc8a6' },     // 塩沢さんの奥さん（第11章。藤色の着物）
  maker:   { body:'#7a8a5a', hair:'#4a3626', hairStyle:1, skin:'#d8a882' },                 // 畑中律子（第11章。千曲川の造り手。日焼け）
  natural: { body:'#c9a24a', hair:'#7a3e2a', hairStyle:0, skin:'#e2b48c' },                 // 湊（第11章。畑中さんの畑の端でナチュールを造る若い造り手。頭にタオル）
  brewer:  { body:'#3a4a5e', hair:'#8a8680', hairStyle:2, scarf:true, skin:'#d4a47c' },       // 大沢剛造（第12章。佐久の蔵元。作務衣に、首の手ぬぐい）
  kei:     { body:'#f4f2ec', hair:'#2a2420', hairStyle:0, skin:'#e6c4a2' }                   // ケイ（終章。主人公と会社を興した相棒。白いシャツ）
};
