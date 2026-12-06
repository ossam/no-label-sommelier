// 絵と画面の部品。ゲームの決まりごとは持たない
(() => {
const NLS = window.NLS;
const $ = s => document.querySelector(s);
const box = $('#box'), hud = $('#hud'), bubs = $('#bubs'), ov = $('#ov');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const fmt = n => '¥' + Math.round(n).toLocaleString('ja-JP');
const SEATX = [110, 215, 320, 425, 530];
// グラスの色（答えの文字から決める。問題に glass があればそちら）
const wcol = q => q.glass || (/ロゼ/.test(q.answer) ? '#e79aa4' : /赤/.test(q.answer) ? '#8e1b2e' : '#e6cf7d');

// ── 人物の絵 ──
// 絵は js/people.js。停電の夜（ui.dark）は、カウンターの人を影絵にする
let silAll = false;
const person = (x, y, o) => NLS.drawPerson(x, y, silAll ? { ...o, sil: true } : o);

// いつもの客の見た目（客ごとの数 g.c で決まる）
// 常連（g.reg）は、物語の夜と同じ見た目（data/cast.js）
const look = g => { if (g.reg && NLS.CAST[g.reg.guest]) return NLS.CAST[g.reg.guest]; const c = g.c || 0;
  return { body:['#5a6b8c','#8c5a6b','#6b8c5a','#8c7a5a','#5a8c8a','#7a5a8c','#4a4a52','#a0785a'][c%8],
    hair:['#2a1f1a','#6b4a2a','#1a1a1a','#a07a4a','#4a3428'][c%5], hairStyle:[0,1,3,6,4,0,1,2][c%8],
    skin:['#e8c4a0','#eccaa8','#dcb08a','#e4bc96'][c%4], wear:['shirt','round','open','suit','round','dress','shirt','round'][(c>>1)%8],
    eye:['round','round','small','gentle'][(c>>2)%4], glasses: c%7===3, slim: [1,4,6].includes(c%8) }; };
const stool = x => `<rect x="${x-20}" y="330" width="40" height="8" rx="3" fill="#6b4a2c"/><rect x="${x-3}" y="338" width="6" height="62" fill="#c9a45c" opacity=".6"/>`;
const barColor = left => left > .5 ? '#5fbf8a' : left > .25 ? '#d8b46a' : '#c22d43';

const ui = NLS.ui = {
  $, esc, fmt, pick: a => a[Math.floor(Math.random() * a.length)], person, look, SEATX, box, ov,

  // alone：店長が留守。店長の立つ場所には、たたんだエプロンだけ
  drawStaff(alone = false) {
    const C = NLS.CAST; ui._alone = alone;
    $('#staff').innerHTML = (alone ? `<rect x="456" y="244" width="30" height="8" rx="1.5" fill="#f2efe6" opacity=".85"/><rect x="456" y="247" width="30" height="1.2" fill="#cfc8b8"/>`
      : person(470, 228, C.master)) + person(200, 232, C.hero);
  },
  // バックバー。shop = { shelf: 段ごとのボトル数, gold: 金色ラベルの一本 }
  // fresh：この章で増えた本数（段ごと）。新しいボトルが上から降りてきて光る。newGold：金色の一本も光らせる
  drawShelf(shop = { shelf: 8 }, fresh = 0, newGold = false) {
    const n = shop.shelf, cols = ['#3b0d16','#5c1420','#1f3a22','#6b1a2a','#2a2a12','#7a2b14','#1a1f3d','#d8cf8e','#e6cf7d','#c9b26a']; let h = '';
    const bx = i => 170 + i * (430 / (n - 1));
    [96, 172].forEach((y, ri) => { h += `<rect x="150" y="${y}" width="470" height="5" fill="#3a2a1c"/><rect x="150" y="${y}" width="470" height="1.2" fill="#c9a45c"/>`;
      for (let i = 0; i < n; i++) {
        const gold = shop.gold && ri === 0 && i === n - 1;
        const nw = (fresh && i >= n - fresh - (shop.gold && ri === 0 ? 1 : 0) && !gold) || (gold && newGold);
        h += `<g ${nw ? `class="fresh" style="animation-delay:${.6 + (i % 4) * .15 + ri * .2}s"` : ''}><use href="#btl" x="${bx(i)}" y="${y}" fill="${gold ? '#1a1410' : cols[(i + ri * 3) % (n > 8 ? cols.length : 8)]}"/>`;
        if (gold) h += `<rect x="${bx(i) - 5}" y="${y - 24}" width="10" height="9" fill="#e4cb93"/><rect x="${bx(i) - 6}" y="${y - 38}" width="12" height="38" rx="4" fill="none" stroke="#c9a45c"/>`;
        h += '</g>';
      } });
    $('#shelf').innerHTML = h;
  },
  // 仕入れ会議で買った店の品。own は買った品の id の配列（data/chapters.js の SHOP.items）
  drawDecor(own = []) {
    const has = id => own.includes(id); let r = '', back = '', front = '';
    if (has('glass')) { r = `<rect x="160" y="8" width="450" height="3" fill="#c9a45c" opacity=".7"/>`;
      for (let i = 0; i < 12; i++) { const x = 176 + i * 38; r += `<g opacity=".8"><rect x="${x - 1}" y="11" width="2" height="9" fill="#cfd6e6"/><path d="M${x - 8} 34 h16 l-3 -12 q-5 -4 -10 0z" fill="none" stroke="#cfd6e6" stroke-width="1.3"/></g>`; } }
    $('#rack').innerHTML = r;
    // 黒板（窓の下の壁）
    if (has('board')) back += `<rect x="34" y="176" width="84" height="62" rx="2" fill="#1d2622" stroke="#8a6a3e" stroke-width="3"/>
      <g stroke="#e9e2d0" stroke-width="1.4" stroke-linecap="round" opacity=".75"><path d="M44 190 h30"/><path d="M44 202 h42 M92 202 h14"/><path d="M44 214 h36 M92 214 h14"/><path d="M44 226 h28 M92 226 h14"/></g>
      <path d="M100 186 l4 -6 l4 6" fill="none" stroke="#e4cb93" stroke-width="1.2"/>`;
    // ペンダントランプ（天井から二つ）
    if (has('lamp')) [262, 386].forEach(x => { back += `<rect x="${x - .6}" y="0" width="1.2" height="44" fill="#8a7a5a"/><path d="M${x - 15} 60 q0 -16 15 -16 q15 0 15 16z" fill="#b8873a" stroke="#e4cb93" stroke-width="1"/>
      <ellipse cx="${x}" cy="61" rx="7" ry="3" fill="#ffe2a8"/><ellipse cx="${x}" cy="150" rx="70" ry="95" fill="url(#lamp)"/>`; });
    // 看板（窓の外、路地に立つ）
    if (has('sign')) back += `<rect x="38" y="122" width="38" height="30" rx="2" fill="#2b1d12" stroke="#e4cb93" stroke-width="1.2"/>
      <path d="M50 128 h14 q0 10 -7 12 q-7 -2 -7 -12z" fill="#8e1b2e" stroke="#e4cb93" stroke-width=".8"/><rect x="56.4" y="140" width="1.2" height="7" fill="#e4cb93"/><rect x="52" y="147" width="10" height="1.2" fill="#e4cb93"/>`;
    // カウンターの上：左端にレコード、右端にチーズの板と一輪挿し
    if (has('record')) front += `<rect x="14" y="232" width="50" height="20" rx="2" fill="#5a3a22" stroke="#c9a45c" stroke-width=".8"/><ellipse cx="36" cy="236" rx="17" ry="4" fill="#111"/><ellipse cx="36" cy="236" rx="5" ry="1.4" fill="#b8432a"/><path d="M56 234 l-8 3" stroke="#d0d0d0" stroke-width="1.4"/>`;
    if (has('cheese')) front += `<rect x="566" y="247" width="42" height="5" rx="2" fill="#a0784a"/><path d="M572 247 l12 -10 l4 10z" fill="#f0d27a"/><circle cx="596" cy="244" r="4" fill="#e9b45a"/><circle cx="603" cy="245" r="3" fill="#d9a44a"/>`;
    if (has('flower')) front += `<rect x="618" y="236" width="8" height="16" rx="3" fill="#cfd6e6" opacity=".7"/><path d="M622 236 q-2 -10 2 -18" stroke="#4a7a3a" stroke-width="1.4" fill="none"/><circle cx="624" cy="216" r="4" fill="#d86a7a"/><circle cx="624" cy="216" r="1.5" fill="#f3e3b5"/>`;
    $('#decorBack').innerHTML = back; $('#decorFront').innerHTML = front;
  },
  // 窓の外。月ごとに季節を描く（いまは9月〜2月）
  drawWindow(month) {
    const sky = { 1: '#141b2e', 2: '#2a2f3d', 3: '#25304e', 4: '#283a5c', 5: '#24365a', 6: '#2c3444', 7: '#1f3a66', 8: '#1a2448', 10: '#232c50', 11: '#1c2236', 12: '#182033' }[month] || '#2b3557';
    let h = `<rect x="28" y="40" width="96" height="120" rx="2" fill="${sky}" stroke="#b08d3e" stroke-width="3"/><circle cx="96" cy="70" r="12" fill="#f3e3b5" opacity="${month === 2 || month === 6 || month === 8 ? .12 : month >= 11 ? .6 : .85}"/>`;
    if (month === 10) {
      [[44,140,16,'#b8432a'],[72,132,20,'#d79a2e'],[102,142,15,'#9c2f22']].forEach(([x, y, r, c]) => {
        h += `<rect x="${x - 2}" y="${y}" width="4" height="${158 - y}" fill="#3a2a1c"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 2.4}" fill="#fff" opacity=".12"/>`; });
      [[40,96],[60,110],[88,100],[110,118],[52,82]].forEach(([x, y], i) => {
        h += `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.6" fill="${i % 2 ? '#d79a2e' : '#b8432a'}" transform="rotate(${i * 40} ${x} ${y})"/>`; });
    } else if (month === 11) {
      // 葉の落ちた木と、霜の降りた地面。枝に残った最後の葉が少し
      h += `<g stroke="#4a3a2c" stroke-linecap="round" fill="none">`;
      [[50,1],[96,-1]].forEach(([x, d]) => {
        h += `<path d="M${x} 158 V112" stroke-width="4"/><path d="M${x} 130 l${-14 * d} -16 M${x} 120 l${12 * d} -18 M${x} 112 l${-6 * d} -16 M${x - 14 * d} 114 l${-6 * d} -8" stroke-width="2"/>`; });
      h += `</g><rect x="30" y="150" width="92" height="8" fill="#cfd6e6" opacity=".35"/>`;
      [[38,123,'#9c2f22'],[108,104,'#b8432a']].forEach(([x, y, c]) => { h += `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.6" fill="${c}"/>`; });
    } else if (month === 12) {
      // 雪景色：雪をかぶったもみの木と、積もった雪、降る雪
      [[52,1],[96,.8]].forEach(([x, k]) => { const t = 104 + (1 - k) * 30;
        h += `<rect x="${x - 2}" y="146" width="4" height="10" fill="#3a2a1c"/><path d="M${x} ${t} L${x - 18 * k} 148 H${x + 18 * k}Z" fill="#23402e"/>`
          + `<path d="M${x} ${t} L${x - 7 * k} ${t + 16 * k} q${7 * k} 4 ${14 * k} 0Z M${x - 13 * k} ${t + 34 * k} q${13 * k} 5 ${26 * k} 0 l-2 -5 q${-11 * k} 4 ${-22 * k} 0Z" fill="#e8edf5" opacity=".9"/>`; });
      h += `<path d="M30 158 V148 q24 -8 46 -2 q24 -6 46 2 V158Z" fill="#e8edf5" opacity=".85"/>`;
      [[40,56],[66,48],[112,92],[44,100],[78,84],[104,124],[58,128],[118,58],[34,78],[88,60]].forEach(([x, y], i) => {
        h += `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 1.9}" fill="#fff" opacity=".8"/>`; });
    } else if (month === 1) {
      // 真冬：澄んだ星空、深く積もった雪、窓の上のつらら
      [[40,52],[58,88],[70,58],[110,50],[116,98],[48,112],[84,44],[102,76],[36,84]].forEach(([x, y], i) => {
        h += `<circle cx="${x}" cy="${y}" r="${i % 3 ? .9 : 1.4}" fill="#fff" opacity="${i % 2 ? .55 : .9}"/>`; });
      h += `<rect x="64" y="128" width="3" height="20" fill="#3a2a1c"/><path d="M65.5 104 L52 140 H79Z" fill="#1f3828"/><path d="M65.5 104 L58 122 q7.5 4 15 0Z M54 136 q11.5 5 23 0 l-2 -5 q-9.5 4 -19 0Z" fill="#e8edf5"/>`;
      h += `<path d="M30 158 V140 q18 -10 40 -4 q26 -8 52 4 V158Z" fill="#eef2f8" opacity=".92"/>`;
      [[36,9],[48,14],[60,7],[76,12],[92,16],[106,8],[116,11]].forEach(([x, l]) => {
        h += `<path d="M${x - 2.5} 42 L${x} ${42 + l} L${x + 2.5} 42Z" fill="#dfe8f3" opacity=".85"/>`; });
    } else if (month === 2) {
      // 大雪：横なぐりの大粒の雪、窓の半分まで積もった雪、雪に埋もれた街灯
      h += `<rect x="96" y="96" width="2.5" height="50" fill="#2a2a30"/><circle cx="97" cy="94" r="4" fill="#ffe2a6" opacity=".8"/><circle cx="97" cy="94" r="14" fill="#ffe2a6" opacity=".12"/>`;
      [[36,50],[52,66],[70,46],[90,58],[110,48],[42,88],[62,98],[84,80],[104,90],[118,72],[48,120],[74,116],[96,124],[112,110],[34,106],[58,76]].forEach(([x, y], i) => {
        h += `<ellipse cx="${x}" cy="${y}" rx="${i % 3 ? 1.6 : 2.4}" ry="${i % 3 ? 1.2 : 1.8}" fill="#fff" opacity="${i % 2 ? .6 : .9}" transform="rotate(-25 ${x} ${y})"/>`; });
      h += `<path d="M30 158 V122 q16 -8 34 -3 q22 -9 40 -2 q10 2 18 -1 V158Z" fill="#eef2f8" opacity=".95"/><path d="M28 40 h96 v5 q-48 5 -96 0Z" fill="#eef2f8" opacity=".9"/>`;
    } else if (month === 3) {
      // 雪解け：まだらに残る雪、芽のふくらんだ枝、つららから落ちるしずく、水たまり
      h += `<g stroke="#4a3a2c" stroke-linecap="round" fill="none"><path d="M58 158 V108" stroke-width="4"/><path d="M58 128 l-16 -14 M58 118 l14 -16 M58 110 l-6 -14 M42 114 l-5 -8 M72 102 l6 -6" stroke-width="2"/></g>`;
      [[42,114],[37,106],[72,102],[78,96],[52,96],[66,118]].forEach(([x, y]) => { h += `<circle cx="${x}" cy="${y}" r="1.8" fill="#9cb86a"/>`; });
      h += `<path d="M30 158 V150 q10 -4 18 -1 q6 -6 16 -2 V158Z M86 158 V148 q14 -6 36 0 V158Z" fill="#eef2f8" opacity=".85"/><ellipse cx="76" cy="155" rx="12" ry="2.2" fill="#8fa3c8" opacity=".5"/>`;
      [[48,8],[84,10],[110,6]].forEach(([x, l]) => { h += `<path d="M${x - 2} 42 L${x} ${42 + l} L${x + 2} 42Z" fill="#dfe8f3" opacity=".75"/><circle cx="${x}" cy="${48 + l}" r="1.1" fill="#cfe0f5" opacity=".9"/>`; });
    } else if (month === 4) {
      // 春：満開の桜、芽吹いた草、舞う花びら
      h += `<rect x="62" y="118" width="5" height="40" fill="#4a3a2c"/><path d="M64 128 l-14 -12 M64 122 l14 -14" stroke="#4a3a2c" stroke-width="2.4" stroke-linecap="round"/>`;
      [[64,104,20],[46,114,14],[82,108,15],[56,94,12],[74,92,12]].forEach(([x, y, r], i) => {
        h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#f2c4d0' : '#e9a9bb'}" opacity=".92"/>`; });
      h += `<path d="M30 158 V150 q30 -6 46 -2 q24 -4 46 0 V158Z" fill="#5f8a4e" opacity=".85"/>`;
      [[36,70],[100,80],[112,126],[40,134],[92,140],[108,60]].forEach(([x, y], i) => {
        h += `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.3" fill="#f6d3dc" transform="rotate(${i * 50} ${x} ${y})"/>`; });
    } else if (month === 5) {
      // 新緑：若葉の落葉松、雨上がりのしずく、ライラックの花
      [[48,1],[96,.85]].forEach(([x, k]) => { const t = 98 + (1 - k) * 26;
        h += `<rect x="${x - 2}" y="140" width="4" height="18" fill="#4a3a2c"/><path d="M${x} ${t} L${x - 16 * k} 144 H${x + 16 * k}Z" fill="#8cc06a"/><path d="M${x} ${t + 12} L${x - 11 * k} ${t + 34 * k} H${x + 11 * k}Z" fill="#a6d47e" opacity=".8"/>`; });
      h += `<path d="M30 158 V150 q30 -6 46 -2 q24 -4 46 0 V158Z" fill="#5f8a4e" opacity=".9"/>`;
      [[72,140],[78,134],[68,132],[75,128]].forEach(([x, y]) => { h += `<circle cx="${x}" cy="${y}" r="3" fill="#b89ad6"/>`; });
      [[40,60],[62,76],[110,66],[86,52]].forEach(([x, y]) => { h += `<path d="M${x} ${y} q-1.6 3 0 4 q1.6 -1 0 -4z" fill="#cfe0f5" opacity=".7"/>`; });
    } else if (month === 6) {
      // 梅雨：霧にかすむ木立、細い雨、あじさい
      [[50,104],[96,96]].forEach(([x, t]) => { h += `<rect x="${x - 2}" y="140" width="4" height="18" fill="#3a3a3a" opacity=".6"/><path d="M${x} ${t} L${x - 16} 144 H${x + 16}Z" fill="#4f6a52" opacity=".6"/>`; });
      h += `<rect x="28" y="40" width="96" height="120" fill="#cfd6e2" opacity=".18"/>`;
      for (let i = 0; i < 14; i++) { const x = 34 + (i * 37) % 86, y = 46 + (i * 23) % 96; h += `<line x1="${x}" y1="${y}" x2="${x - 2}" y2="${y + 9}" stroke="#d8e2f0" stroke-width=".8" opacity=".6"/>`; }
      h += `<path d="M30 158 V150 q30 -6 46 -2 q24 -4 46 0 V158Z" fill="#46623f" opacity=".9"/>`;
      [[44,146,'#7b8fd6'],[52,142,'#9a86d0'],[104,146,'#7b8fd6'],[96,143,'#b48fd0']].forEach(([x, y, c]) => { h += `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`; });
    } else if (month === 7) {
      // 盛夏：入道雲、濃い緑の木立、ひまわり、蛍
      h += `<path d="M40 112 q-4 -14 10 -16 q2 -14 16 -10 q8 -12 20 -2 q14 -2 12 12 q10 4 2 16Z" fill="#f4efe6" opacity=".55"/>`;
      [[48,100],[100,94]].forEach(([x, t]) => { h += `<rect x="${x - 2}" y="140" width="4" height="18" fill="#3a2e24"/><path d="M${x} ${t} L${x - 17} 144 H${x + 17}Z" fill="#2f6a3a"/>`; });
      h += `<path d="M30 158 V150 q30 -6 46 -2 q24 -4 46 0 V158Z" fill="#3f7a3a" opacity=".95"/>`;
      [[70,136],[82,140]].forEach(([x, y]) => { h += `<line x1="${x}" y1="${y + 4}" x2="${x}" y2="158" stroke="#4f7a32" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#f2c230"/><circle cx="${x}" cy="${y}" r="2" fill="#6a4420"/>`; });
      [[40,128],[62,118],[110,124],[92,108]].forEach(([x, y]) => { h += `<circle cx="${x}" cy="${y}" r="1.4" fill="#e8f59a" opacity=".9"/>`; });
    } else if (month === 8) {
      // 晩夏：夜空の花火、黒い山の稜線、すすき
      [[58,72,'#f2c86a'],[100,90,'#e98aa8'],[80,58,'#9ad0f0']].forEach(([cx, cy, c], k) => {
        for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6, r = 12 - k * 2;
          h += `<line x1="${cx + Math.cos(t) * 3}" y1="${cy + Math.sin(t) * 3}" x2="${(cx + Math.cos(t) * r).toFixed(1)}" y2="${(cy + Math.sin(t) * r).toFixed(1)}" stroke="${c}" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`; } });
      h += `<path d="M28 158 V128 q18 -14 36 -6 q20 -16 40 -4 q12 4 20 0 V158Z" fill="#141a2c"/>`;
      [[40,150],[48,146],[108,148],[116,152]].forEach(([x, y]) => { h += `<path d="M${x} 158 q2 -10 ${x % 2 ? 6 : -6} -${158 - y + 6}" stroke="#c8b07a" stroke-width="1.2" fill="none"/>`; });
    } else h += `<path d="M32 156 L52 120 L70 156Z M60 156 L84 112 L108 156Z" fill="#7a3b1e" opacity=".9"/>`;
    $('#win').innerHTML = h;
  },
  // 停電：店を暗くして、カウンターにろうそくを三本（物語の日の step に dark:true / false）
  dark(on) {
    if (silAll !== !!on) { silAll = !!on; ui.drawStaff(ui._alone); if (ui._story) ui.drawStoryGuests(ui._story.looks, ui._story.face, ui._story.sil); }
    $('#dark').innerHTML = on ? `<rect width="640" height="400" fill="#050307" opacity=".86" mask="url(#dkMask)"/><ellipse cx="320" cy="245" rx="190" ry="150" fill="url(#candleGlow)"/>`
      + [292, 320, 348].map((x, i) => `<rect x="${x - 3}" y="${238 - i % 2 * 6}" width="6" height="${14 + i % 2 * 6}" rx="1" fill="#efe6d2"/><path d="M${x} ${227 - i % 2 * 6} q-3.2 6 0 9 q3.2 -3 0 -9z" fill="#ffd27a"/><circle cx="${x}" cy="${233 - i % 2 * 6}" r="7" fill="#ffcf8a" opacity=".25"/>`).join('') : '';
  },
  hud(html) { hud.innerHTML = html; },
  view(html) { box.innerHTML = html; },
  clearGuests() { $('#guests').innerHTML = ''; bubs.innerHTML = ''; ui._story = null; },

  // 営業日のカウンター。onSelect(席) は吹き出しをタップしたとき
  drawGuests(D, patience, onSelect) {
    if (!D) return ui.clearGuests();
    let h = '', b = ''; ui._story = null;
    D.seats.forEach((g, i) => { if (!g) return; const x = SEATX[i];
      h += stool(x) + person(x, 300, { ...look(g), face: g.face || 0 });
      if (!g.served) { const left = patience(g);
        b += `<button class="bub ${D.sel===i?'sel':''}" data-s="${i}" style="left:${x/640*100}%;top:${(300-74)/400*100}%">${g.reg ? '常連' : g.ret ? 'また' : '注文'}<i><b style="width:${(left*100).toFixed(0)}%;background:${barColor(left)}"></b></i></button>`; } });
    $('#guests').innerHTML = h; bubs.innerHTML = b;
    bubs.querySelectorAll('[data-s]').forEach(e => e.onclick = () => onSelect(+e.dataset.s));
  },
  updBars(D, patience) {
    bubs.querySelectorAll('[data-s]').forEach(e => { const g = D.seats[+e.dataset.s]; if (!g) return;
      const left = patience(g), i = e.querySelector('b'); i.style.width = (left*100).toFixed(0) + '%'; i.style.background = barColor(left); });
  },
  // 物語の日：一人なら真ん中の席に、二人なら真ん中の二席に、三人なら並べて（第9章）。looks は見た目の配列
  // sil：影絵で描く（終章、ドアの前に立つケイ）
  drawStoryGuests(looks, face, sil = false) {
    const xs = looks.length === 1 ? [320] : looks.length === 2 ? [262, 378] : [204, 320, 436];
    ui._story = { looks, face, sil };
    $('#guests').innerHTML = looks.map((l, i) => stool(xs[i]) + person(xs[i], 300, { ...l, face, sil })).join(''); bubs.innerHTML = '';
  },

  addGlass(i, color) {
    $('#glasses').innerHTML += `<path d="M${SEATX[i]-8} 238 h16 l-3 12 q-5 4 -10 0z" fill="${color}" stroke="#b9b2a6" stroke-width="1.2"/><rect x="${SEATX[i]-1}" y="250" width="2" height="4" fill="#cfd6e6"/>`;
  },
  clearGlasses() { $('#glasses').innerHTML = ''; },
  // 物語の日：真ん中の客の両脇にグラスを並べる（ブラインドテイスティングなど）
  // xs を渡すと、その位置に置く（二人の客のときなど）
  storyGlasses(colors, xs) {
    xs = xs || (colors.length === 1 ? [372] : [252, 372]);   // 三つ以上は story.glassX で位置を決める
    $('#glasses').innerHTML = colors.map((c, i) => `<path d="M${xs[i]} 238 h16 l-3 12 q-5 4 -10 0z" fill="${c}" stroke="#b9b2a6" stroke-width="1.2"/><rect x="${xs[i] + 7}" y="250" width="2" height="4" fill="#cfd6e6"/>`).join('');
  },
  glassColor(q, ok) { return ok ? wcol(q) : '#9a9088'; },

  // 全画面ポップアップ。中に id="ovx" のボタンがあれば、押すと閉じて onClose
  openOv(html, onClose) {
    ov.innerHTML = `<div class="ovc">${html}</div>`; ov.hidden = false; ov.scrollTop = 0; document.body.classList.add('ovopen');
    const x = ov.querySelector('#ovx');
    if (x) { x.onclick = () => { ov.hidden = true; ov.innerHTML = ''; document.body.classList.remove('ovopen'); onClose && onClose(); }; x.focus(); }
  },
  // ポップアップ上部の顔のアップ。inner=人物と一緒に拡大する飾り、after=カウンターの上に置くもの
  closeup(lookObj, face, { inner = '', after = '', label = '時間は止まっています' } = {}) {
    return `<div class="pic"><svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><g transform="translate(200 170) scale(1.4) translate(-200 -170)">${NLS.drawPerson(200, 168, { ...lookObj, face })}${inner}</g><rect x="0" y="146" width="400" height="24" fill="#4a2e1c"/><rect x="0" y="146" width="400" height="2" fill="#c9a45c"/>${after}</svg><span class="paused">${label}</span></div>`;
  },
  // 顔のアップの横に置くグラス
  closeupGlass(color) {
    return `<path d="M262 120 h22 l-4 18 q-7 5 -14 0z" fill="${color}" stroke="#b9b2a6" stroke-width="1.5"/><rect x="272" y="138" width="2" height="8" fill="#b9b2a6"/>`;
  },
  memo(m, head) { return `<div class="memo"><b>${head ?? esc(m.title)}</b>${esc(m.body)}</div>`; },
  buttons(list, attr) { return `<div class="opts">${list.map((t, i) => `<button data-${attr}="${i}">${esc(t)}</button>`).join('')}</div>`; },
  // 金色の「進む」ボタン。画面下の決まった場所に固定される（.dock）
  mainButton(id, label) { return `<div class="dock"><div class="opts"><button class="main" id="${id}">${esc(label)}</button></div></div>`; }
};
})();
