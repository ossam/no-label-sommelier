// 人物の絵（A案：いまの丸顔を育てた絵柄。影絵＝B案は sil:true）
// 160×200 の枠で描いて、頭の中心が (x, y-40*scale) に来るように縮めて置く。
// 見た目の指定は data/cast.js。使える項目はこのファイルの下の説明を見る
(() => {
const NLS = window.NLS = window.NLS || {};
const GOLD = '#c9a45c', GOLD2 = '#e4cb93', INK = '#2a1f1a';

// 髪（back は頭の後ろ、front は頭の上に重ねる）
const HAIR = {
  0: { front: 'M41 88 Q36 42 80 40 Q124 42 119 88 Q116 66 100 61 Q86 70 70 62 Q50 64 41 88Z' },                     // 短い
  1: { back: 'M34 98 Q28 38 80 34 Q132 38 126 98 L130 156 Q80 168 30 156Z',
       front: 'M38 90 Q34 40 80 38 Q126 40 122 90 Q116 64 96 58 Q70 60 52 70 Q44 76 38 90Z' },                         // 長い
  2: { front: 'M38 86 Q32 38 80 34 Q128 38 122 86 Q118 62 104 55 Q80 48 56 55 Q42 62 38 86Z',
       lines: 'M52 56 Q66 44 86 44 M60 52 Q76 42 100 46 M96 50 Q110 50 118 64' },                                     // なでつけ
  3: { front: 'M38 92 Q30 40 80 36 Q132 40 124 94 Q120 72 112 64 L106 76 L97 62 L87 74 L77 60 L67 74 L58 62 L50 78 Q42 80 38 92Z',
       side: 'M38 92 Q36 104 41 114 M124 94 Q126 106 120 114' },                                                     // 伸びすぎ・ぼさぼさ
  4: { back: 'M64 38 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0Z',
       front: 'M40 90 Q34 40 80 38 Q126 40 120 90 Q118 66 100 58 Q72 60 54 70 Q44 76 40 90Z' },                         // まとめ髪
  5: { front: 'M42 80 Q44 46 80 44 Q116 46 118 80 Q110 62 80 60 Q50 62 42 80Z' },                                   // 刈り上げ・薄め
  6: { back: 'M34 96 Q28 40 80 36 Q132 40 126 96 L124 128 Q80 136 36 128Z',
       front: 'M38 90 Q34 42 80 38 Q126 42 122 90 Q120 70 108 62 Q96 74 80 64 Q62 74 50 64 Q40 72 38 90Z' }            // 肩までのボブ
};
// 服（body の色の上に描く襟まわり）
const WEAR = {
  round: () => '',
  shirt: () => `<path d="M64 144 L80 160 L96 144" stroke="#cfc8b8" stroke-width="2" fill="none"/>`,
  open: () => `<path d="M66 150 L80 168 L94 150 M66 150 L60 162 L73 163 M94 150 L100 162 L87 163" stroke="#d2cdc2" stroke-width="2" fill="none"/>`,
  vest: () => `<path d="M60 146 L80 188 L100 146 Q80 152 60 146Z" fill="#f2efe6"/>`,
  suit: () => `<path d="M66 146 L80 178 L94 146Z" fill="#f3ece0"/><path d="M66 146 L74 180 L60 206 M94 146 L86 180 L100 206" stroke="rgba(255,255,255,.14)" stroke-width="2" fill="none"/>`,
  kimono: () => `<path d="M64 146 L80 176 L96 146" stroke="#f3ece0" stroke-width="5" fill="none"/><path d="M58 150 L80 186 L102 150" stroke="rgba(0,0,0,.18)" stroke-width="2" fill="none"/><rect x="28" y="196" width="104" height="14" fill="#e8dcc0" opacity=".85"/>`,
  chef: () => `<path d="M64 146 L80 158 L96 146" stroke="#cfc8b8" stroke-width="2" fill="none"/><g fill="#bdb6a8"><circle cx="70" cy="176" r="2.6"/><circle cx="70" cy="194" r="2.6"/><circle cx="90" cy="176" r="2.6"/><circle cx="90" cy="194" r="2.6"/></g>`,
  samue: () => `<path d="M62 146 L92 196 M98 146 L80 170" stroke="rgba(255,255,255,.28)" stroke-width="2.4" fill="none"/>`,
  dress: () => `<path d="M66 148 Q80 160 94 148" stroke="rgba(255,255,255,.2)" stroke-width="2" fill="none"/>`
};

// 目・眉・口
const EYES = {
  round: () => `<ellipse cx="66" cy="94" rx="3.6" ry="4.8" fill="${INK}"/><ellipse cx="94" cy="94" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="67.3" cy="92.3" r="1.2" fill="#fff"/><circle cx="95.3" cy="92.3" r="1.2" fill="#fff"/>`,
  small: () => `<ellipse cx="66" cy="93" rx="3" ry="3.4" fill="${INK}"/><ellipse cx="94" cy="93" rx="3" ry="3.4" fill="${INK}"/>`,
  almond: () => `<path d="M59 93 q7 -7 14 0 q-7 4 -14 0Z M87 93 q7 -7 14 0 q-7 4 -14 0Z" fill="#141414"/><path d="M73 92 l3 -2 M101 92 l3 -2" stroke="#141414" stroke-width="1.6"/><circle cx="67" cy="91.6" r="1" fill="#fff"/><circle cx="95" cy="91.6" r="1" fill="#fff"/>`,
  gentle: () => `<path d="M60 94 q6 -4 12 0 M88 94 q6 -4 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
};
const BROWS = {   // 曇った顔（face -1）は眉の内側を上げる
  soft: (c, f) => f < 0 ? `M60 79 q7 -4 14 -1 M86 78 q7 -3 14 1` : `M60 81 q7 -3 14 0 M86 81 q7 -3 14 0`,
  thick: (c, f) => f < 0 ? `M57 80 q8 -7 17 -4 M86 76 q9 -3 17 4` : `M57 79 q8 -5 17 -1 M86 78 q9 -4 17 1`,
  sharp: (c, f) => f < 0 ? `M58 82 l16 -6 M86 76 l16 6` : `M58 81 l16 -3 M86 78 l16 3`
};
const MOUTH = (f, col) => f > 0 ? `<path d="M72 112 q8 6 16 0" stroke="${col}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
  : f < 0 ? `<path d="M73 116 q7 -4 14 0" stroke="${col}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
  : `<path d="M74 114 h12" stroke="${col}" stroke-width="2.5" stroke-linecap="round"/>`;

// 首から下の小物
const NECK = {
  pearl: () => `<path d="M64 146 q16 14 32 0" stroke="#f3ece0" stroke-width="4" stroke-dasharray="1 4.5" stroke-linecap="round" fill="none"/>`,
  chain: () => `<path d="M62 148 q18 20 36 0" stroke="#d8b46a" stroke-width="3" fill="none"/>`,
  cross: () => `<path d="M62 146 q18 16 36 0" stroke="#d8b46a" stroke-width="1.6" fill="none"/><path d="M80 158 v16 M75 163 h10" stroke="#d8b46a" stroke-width="3"/>`,
  bow: o => `<path d="M70 152 l10 6 l10 -6 v11 l-10 -6 l-10 6z" fill="${o.bow}"/>`,
  badge: () => `<g fill="${GOLD}"><circle cx="110" cy="166" r="2.6"/><circle cx="115.5" cy="166" r="2.6"/><circle cx="112.7" cy="170.6" r="2.6"/><path d="M113 161 q4 -3 7 0 q-4 1 -7 0z"/></g>`,
  apron: () => `<path d="M44 250 V176 Q80 170 116 176 V250Z" fill="#1b1714"/><path d="M52 178 L62 148 M108 178 L98 148" stroke="#1b1714" stroke-width="5"/>`,
  scarf: o => `<path d="M56 130 q24 14 48 0 v14 q-24 14 -48 0z" fill="${o.scarfColor || '#efeae0'}"/><path d="M88 148 l4 36 h12 l-4 -38z" fill="${o.scarfColor || '#e2dccf'}" opacity=".92"/>`
};

const N = v => (v == null ? 0 : v);
const draw = (x, y, o = {}) => {
  const { skin = '#e8c4a0', hair = '#2a1f1a', body = '#5a6b8c', hairStyle = 0, face = 0, scale = 1, sil = false } = o;
  const s = .5 * scale, f = N(face), H = HAIR[hairStyle] || HAIR[0];
  const tf = `translate(${x - 80 * s} ${y - 40 * scale - 88 * s}) scale(${s})`;
  const bodyD = o.slim ? 'M26 250 Q26 156 80 148 Q134 156 134 250Z' : 'M16 250 Q16 152 80 144 Q144 152 144 250Z';
  if (sil) {   // 影絵：形だけを暗く、ふちを金に。小物は光るものだけ
    const shp = `${H.back ? `<path d="${H.back}"/>` : ''}<path d="${bodyD}"/><rect x="70" y="116" width="20" height="34"/><ellipse cx="80" cy="88" rx="42" ry="45"/><path d="${H.front}"/>${o.beard ? `<path d="M42 98 q38 70 76 0 q-6 34 -38 38 q-32 -4 -38 -38z"/>` : ''}`;
    const glint = (o.glasses ? `<path d="M58 88 a11 11 0 0 1 16 -4 M86 88 a11 11 0 0 1 16 -4" stroke="${GOLD2}" stroke-width="2.2" fill="none"/>` : '')
      + (o.badge ? NECK.badge() : '') + (o.chain ? NECK.chain() : '');
    return `<g transform="${tf}"><g fill="#0b0908" stroke="${GOLD}" stroke-width="2.6" stroke-linejoin="round">${shp}</g>${glint}</g>`;
  }
  const back = H.back ? `<path d="${H.back}" fill="${hair}"/>` : '';
  const wear = (WEAR[o.wear] || WEAR.round)(o);
  const neck = ['apron', 'pearl', 'chain', 'cross', 'scarf', 'badge'].filter(k => o[k]).map(k => NECK[k](o)).join('') + (o.bow ? NECK.bow(o) : '');
  const head = `<rect x="70" y="116" width="20" height="34" fill="${skin}"/>`
    + `<circle cx="38" cy="94" r="7" fill="${skin}"/><circle cx="122" cy="94" r="7" fill="${skin}"/>`
    + `<ellipse cx="80" cy="88" rx="42" ry="45" fill="${skin}"/>`
    + (o.blush === false ? '' : `<ellipse cx="58" cy="106" rx="7" ry="4" fill="#e58a7a" opacity="${f > 0 ? .4 : .22}"/><ellipse cx="102" cy="106" rx="7" ry="4" fill="#e58a7a" opacity="${f > 0 ? .4 : .22}"/>`)
    + (o.old ? `<path d="M52 104 q3 4 0 8 M108 104 q-3 4 0 8 M54 88 l-6 -2 M106 88 l6 -2" stroke="rgba(120,80,50,.45)" stroke-width="1.4" fill="none"/>` : '');
  const hairF = `<path d="${H.front}" fill="${hair}"/>` + (H.lines ? `<path d="${H.lines}" stroke="rgba(0,0,0,.18)" stroke-width="1.5" fill="none"/>` : '')
    + (H.side ? `<path d="${H.side}" stroke="${hair}" stroke-width="5" fill="none" stroke-linecap="round"/>` : '')
    + (o.towel ? `<path d="M38 72 q42 -20 84 0 v13 q-42 -18 -84 0z" fill="${o.towel === true ? '#f2efe6' : o.towel}"/><path d="M118 74 l12 -6 l-2 12z" fill="${o.towel === true ? '#e6e1d4' : o.towel}"/>` : '');
  const browCol = o.browColor || (hairStyle === 2 || hairStyle === 5 ? '#cfcbc3' : hair);
  const brows = `<path d="${(BROWS[o.brow] || BROWS.soft)(o, f)}" stroke="${browCol}" stroke-width="${o.brow === 'thick' ? 4.5 : 3.4}" stroke-linecap="round" fill="none"/>`;
  const eyes = (EYES[o.eye] || EYES.round)();
  const beard = o.beard ? `<path d="M42 98 q38 70 76 0 q-6 34 -38 38 q-32 -4 -38 -38z" fill="${hair}"/><path d="M68 110 q12 -5 24 0" stroke="${hair}" stroke-width="5" fill="none"/>` : '';
  const mouth = o.beard ? (f > 0 ? `<path d="M73 114 q7 5 14 0" stroke="#7a4a3a" stroke-width="2.4" fill="none"/>` : '') : MOUTH(f, o.lip || '#6a3a2a');
  const shades = o.shades ? `<g fill="#15161a" stroke="#d8b46a" stroke-width="1.6"><rect x="54" y="86" width="24" height="15" rx="5"/><rect x="82" y="86" width="24" height="15" rx="5"/></g><path d="M78 92 h4" stroke="#d8b46a" stroke-width="1.6"/>` : '';
  const glasses = o.glasses ? `<g fill="none" stroke="${o.glasses === true ? '#c9c9c9' : o.glasses}" stroke-width="2"><circle cx="66" cy="93" r="11"/><circle cx="94" cy="93" r="11"/><path d="M77 92 h6"/></g>` : '';
  const ear = o.earring ? `<circle cx="41" cy="102" r="2.2" fill="${GOLD}"/><circle cx="119" cy="102" r="2.2" fill="${GOLD}"/>` : '';
  return `<g transform="${tf}">${back}<path d="${bodyD}" fill="${body}"/>${wear}${neck}${head}${hairF}${brows}${o.shades ? '' : eyes}${beard}${mouth}${shades}${glasses}${ear}</g>`;
};
NLS.drawPerson = draw;
})();
/* data/cast.js で使える項目
   skin, hair, body：色　hairStyle：0 短い / 1 長い / 2 なでつけ / 3 ぼさぼさ / 4 まとめ髪 / 5 薄め / 6 ボブ
   wear：round / shirt / open / vest / suit / kimono / chef / samue / dress
   eye：round / small / almond / gentle　brow：soft / thick / sharp　lip：口の色　old：しわ　slim：細い体
   小物：glasses（true か色）, shades, beard, earring, towel（true か色）, pearl, chain, cross, badge, apron, scarf（scarfColor）, bow（色）
   face：1 ほころぶ / 0 ふつう / -1 曇る（絵を描く側が渡す）　sil：影絵（B案） */
