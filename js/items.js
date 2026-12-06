// 仕入れ会議で買う店の品のイラスト（data/chapters.js の SHOP.items の id ごと）
// 96×96 の枠。絵柄は人物のA案・店の絵にそろえる：丸みのある平たい形、こげ茶の輪郭、金のふち、上からの灯りのハイライト
// 使い方：NLS.itemArt(id, cls) で <svg> の文字列が返る
(() => {
const NLS = window.NLS = window.NLS || {};
const INK = '#2a1f1a', GOLD = '#c9a45c', GOLD2 = '#e4cb93', WOOD = '#6b4528', WOOD2 = '#8a5c36', GLASS = '#cfd6e6';
const floor = (w = 30, cy = 86) => `<ellipse cx="48" cy="${cy}" rx="${w}" ry="4" fill="#000" opacity=".35"/>`;

const ART = {
  // 一輪挿し：細いガラスの花瓶に、季節の花が一輪
  flower: `${floor(16)}
    <path d="M44 50 Q44 46 42 44 h12 Q52 46 52 50 Q60 60 60 72 Q60 86 48 86 Q36 86 36 72 Q36 60 44 50Z" fill="${GLASS}" opacity=".28" stroke="${GLASS}" stroke-width="1.6"/>
    <path d="M38.5 70 Q48 73 57.5 70 Q58 84 48 84 Q38 84 38.5 70Z" fill="#8fb6d8" opacity=".35"/>
    <path d="M40 66 Q41 58 45 53" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M48 80 Q47 56 49 30" stroke="#4a7a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M48.5 50 Q60 44 64 34 Q54 36 48.5 50Z" fill="#5f9548" stroke="${INK}" stroke-width=".8"/>
    <path d="M48 58 Q38 54 34 46 Q43 46 48 58Z" fill="#4f8540" stroke="${INK}" stroke-width=".8"/>
    <g transform="translate(49 24)" stroke="${INK}" stroke-width=".9">
      ${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8" rx="6" ry="9" fill="#d86a7a" transform="rotate(${a})"/>`).join('')}
      <circle r="4.6" fill="#f3d27a"/>
    </g>
    <path d="M45 15 Q48 13 51 14" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/>`,

  // 黒板メニュー：木の枠の立て看板に、チョークの字とグラスの絵
  board: `${floor(32)}
    <path d="M26 86 L34 18 M70 86 L62 18" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/>
    <rect x="22" y="16" width="52" height="58" rx="3" fill="${WOOD2}" stroke="${INK}" stroke-width="1.4"/>
    <rect x="27" y="21" width="42" height="48" rx="1.5" fill="#1d2622"/>
    <g stroke="#e9e2d0" stroke-width="1.5" stroke-linecap="round" opacity=".85" fill="none">
      <path d="M32 29 h16"/><path d="M32 39 h20 M57 39 h7"/><path d="M32 47 h17 M57 47 h7"/><path d="M32 55 h14 M57 55 h7"/>
    </g>
    <path d="M56 26 h8 q0 6 -4 7 q-4 -1 -4 -7z M60 33 v3 M57.5 36 h5" stroke="${GOLD2}" stroke-width="1.1" fill="none"/>
    <path d="M32 62 q4 -3 8 0 q4 3 8 0" stroke="#e8a0a8" stroke-width="1.3" fill="none" opacity=".8"/>
    <rect x="24" y="72" width="48" height="4" rx="1.5" fill="${WOOD}" stroke="${INK}" stroke-width=".9"/>
    <rect x="52" y="69.5" width="9" height="3" rx="1.4" fill="#f3ece0"/>
    <rect x="22" y="16" width="52" height="3" rx="1.5" fill="${GOLD}" opacity=".7"/>`,

  // 吊るしのワイングラス：木のラックから逆さに下がるグラス三つ
  glass: `
    <rect x="12" y="12" width="72" height="7" rx="2" fill="${WOOD}" stroke="${INK}" stroke-width="1.2"/>
    <rect x="12" y="12" width="72" height="2" rx="1" fill="${GOLD}" opacity=".75"/>
    ${[26, 48, 70].map((x, i) => `<g transform="translate(${x} ${19 + (i === 1 ? 2 : 0)})">
      <rect x="-5" y="0" width="10" height="2.4" rx="1" fill="${GLASS}" opacity=".9"/>
      <rect x="-.9" y="2" width="1.8" height="18" fill="${GLASS}"/>
      <path d="M-11 50 Q-12 32 0 20 Q12 32 11 50Z" fill="${GLASS}" opacity=".18" stroke="${GLASS}" stroke-width="1.5"/>
      <path d="M-7 44 Q-8 34 -2 27" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>
      <ellipse cx="0" cy="50" rx="11" ry="2.2" fill="none" stroke="${GOLD2}" stroke-width="1" opacity=".7"/>
    </g>`).join('')}
    <circle cx="80" cy="60" r="1.4" fill="#fff" opacity=".8"/><path d="M80 56 v8 M76 60 h8" stroke="#fff" stroke-width=".7" opacity=".6"/>`,

  // 真鍮のペンダントランプ：天井からのコード、真鍮のかさ、あたたかい光
  lamp: `
    <defs><radialGradient id="ia-lamp" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient></defs>
    <path d="M18 54 L78 54 L96 96 L0 96Z" fill="url(#ia-lamp)"/>
    <rect x="47" y="0" width="2" height="20" fill="#8a7a5a"/>
    <rect x="43" y="18" width="10" height="7" rx="2" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>
    <path d="M22 54 Q22 26 48 24 Q74 26 74 54Z" fill="#b8873a" stroke="${INK}" stroke-width="1.4"/>
    <path d="M30 48 Q31 34 44 29" stroke="${GOLD2}" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/>
    <rect x="20" y="52" width="56" height="4" rx="2" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>
    <ellipse cx="48" cy="58" rx="10" ry="5" fill="#fff4d6"/><ellipse cx="48" cy="58" rx="16" ry="8" fill="#ffe2a8" opacity=".35"/>`,

  // 路地の看板：木の柱に吊るした看板。文字は書かず、グラスの絵だけ
  sign: `${floor(24)}
    <rect x="22" y="12" width="5" height="74" rx="1.5" fill="${WOOD}" stroke="${INK}" stroke-width="1"/>
    <path d="M24 20 H76" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/>
    <path d="M24 30 L36 20" stroke="${WOOD}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M42 22 v8 M70 22 v8" stroke="#8a7a5a" stroke-width="1.2"/>
    <rect x="36" y="30" width="40" height="40" rx="3" fill="#2b1d12" stroke="${GOLD2}" stroke-width="1.6"/>
    <rect x="39.5" y="33.5" width="33" height="33" rx="2" fill="none" stroke="${GOLD}" stroke-width=".7" opacity=".7"/>
    <path d="M47 40 h18 q0 13 -9 15 q-9 -2 -9 -15z" fill="#8e1b2e" stroke="${GOLD2}" stroke-width="1.1"/>
    <path d="M48 45 h16" stroke="#c4364c" stroke-width="1.4" opacity=".8"/>
    <rect x="55.3" y="55" width="1.4" height="6" fill="${GOLD2}"/><rect x="51" y="61" width="10" height="1.4" rx=".6" fill="${GOLD2}"/>
    <path d="M78 40 q4 2 2 6" stroke="${GOLD2}" stroke-width=".8" fill="none" opacity=".5"/>`,

  // 古いレコードプレーヤー：木の箱、黒い盤と赤いラベル、アーム、後ろにジャケット
  record: `${floor(36)}
    <rect x="54" y="18" width="30" height="30" rx="1.5" fill="#3d5a6c" stroke="${INK}" stroke-width="1" transform="rotate(8 69 33)"/>
    <circle cx="70" cy="32" r="8" fill="#e4cb93" opacity=".75" transform="rotate(8 69 33)"/>
    <path d="M10 56 L16 46 H82 L88 56Z" fill="${WOOD2}" stroke="${INK}" stroke-width="1.2"/>
    <rect x="10" y="56" width="78" height="22" rx="2" fill="${WOOD}" stroke="${INK}" stroke-width="1.2"/>
    <rect x="10" y="56" width="78" height="2" fill="${GOLD}" opacity=".6"/>
    <circle cx="74" cy="68" r="3" fill="${GOLD}" stroke="${INK}" stroke-width=".8"/><circle cx="64" cy="68" r="3" fill="${GOLD}" stroke="${INK}" stroke-width=".8"/>
    <ellipse cx="40" cy="51" rx="22" ry="5" fill="#111" stroke="#333" stroke-width=".8"/>
    <ellipse cx="40" cy="51" rx="15" ry="3.3" fill="none" stroke="#2a2a2a" stroke-width=".8"/>
    <ellipse cx="40" cy="51" rx="6" ry="1.5" fill="#b8432a"/>
    <path d="M28 49.5 q8 -2 18 -1" stroke="#fff" stroke-width=".8" fill="none" opacity=".35"/>
    <circle cx="74" cy="48.5" r="2.6" fill="#bbb" stroke="${INK}" stroke-width=".6"/>
    <path d="M74 48.5 L56 52" stroke="#d0d0d0" stroke-width="1.8" stroke-linecap="round"/><rect x="52" y="50.6" width="5" height="3" rx="1" fill="#888"/>
    ${[[20, 82], [78, 82]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 4}" width="6" height="4" rx="1" fill="${INK}"/>`).join('')}`,

  // チーズとおつまみ：木の板にチーズ、ナッツ、ぶどう
  cheese: `${floor(38, 80)}
    <path d="M10 70 Q10 64 16 64 H80 Q86 64 86 70 V74 Q86 78 80 78 H16 Q10 78 10 74Z" fill="${WOOD2}" stroke="${INK}" stroke-width="1.2"/>
    <path d="M14 66 H82" stroke="${GOLD2}" stroke-width="1" opacity=".5"/>
    <path d="M86 70 h6 a3 3 0 0 1 0 6 h-6" fill="none" stroke="${INK}" stroke-width="1.2"/>
    <path d="M18 66 L40 44 L50 66Z" fill="#f0d27a" stroke="${INK}" stroke-width="1.2"/>
    <path d="M40 44 L50 66 L54 62 L44 41Z" fill="#e2b85a" stroke="${INK}" stroke-width="1"/>
    <circle cx="36" cy="58" r="2.6" fill="#d9b45a"/><circle cx="42" cy="52" r="1.8" fill="#d9b45a"/><circle cx="30" cy="62" r="1.5" fill="#d9b45a"/>
    <path d="M54 66 a10 10 0 0 1 20 0Z" fill="#f6efdf" stroke="${INK}" stroke-width="1.1"/>
    <path d="M56 66 a8 8 0 0 1 16 0" fill="#fbf3c8" stroke="none"/>
    ${[[60, 32], [66, 36], [72, 32], [63, 41], [69, 41], [66, 46], [75, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#7a2f5a" stroke="${INK}" stroke-width=".8"/><circle cx="${x - 1.3}" cy="${y - 1.3}" r="1.1" fill="#fff" opacity=".45"/>`).join('')}
    <path d="M66 28 q2 -6 6 -8" stroke="#4a7a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M70 22 q6 -4 10 0 q-4 4 -10 0z" fill="#5f9548"/>
    ${[[78, 62], [82, 58], [76, 56]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2.2" fill="#b07a40" stroke="${INK}" stroke-width=".7" transform="rotate(${i * 50 - 20} ${x} ${y})"/>`).join('')}`
};

NLS.ITEM_ART = ART;
NLS.itemArt = (id, cls = '') => ART[id] ? `<svg class="item-art ${cls}" viewBox="0 0 96 96" aria-hidden="true">${ART[id]}</svg>` : '';
})();
