// 流れをつなぐ：タイトル → プロローグ → 営業日 → 物語の日 → 章の終わり
(() => {
const NLS = window.NLS, E = NLS.engine, ui = NLS.ui, { $, esc, fmt } = ui;
// BGM の場面（js/sound.js）。まだ届いていない曲は営業中の曲で代用される
const bgm = name => NLS.sound && NLS.sound.play(name);
let timer = null;

// 上の帯に出す数字。営業中は「今夜あと何人」も出す
const status = () => `<span class="st ${E.S.trust > 0 ? 'up' : E.S.trust < 0 ? 'down' : ''}"><small>信用</small><b>${E.S.trust > 0 ? '+' : ''}${E.S.trust}</b></span><span class="st"><small>売上</small><b>${fmt(E.S.yen)}</b></span>`
  + (E.D ? `<span class="st"><small>今夜の客</small><b>あと${E.remaining() + E.waiting()}人</b></span>` : '');
const drawHud = () => ui.hud(`<span class="date">${E.ch.month}月${E.date()}日　${E.ch.seasonLabel}・${E.ch.title}</span>${status()}`);
const storyHud = () => ui.hud(`<span class="date">${E.ch.month}月${E.ch.storyDate}日　物語の日</span>${status()}`);
const patience = g => E.patience(g);
const drawShop = () => { ui.dark(false); ui.drawStaff(!!(E.D && E.D.cfg.alone)); ui.drawShelf(E.S.shop); ui.drawWindow(E.ch.month); };
const drawGuests = () => ui.drawGuests(E.D, patience, selectSeat);

// ── 営業日 ──
const idle = () => {
  const waiting = E.waiting(), left = E.remaining(); drawHud();
  ui.view(`<p class="say dim">${waiting ? '吹き出しをタップして、注文を聞く。' : '客を待っている。'}</p><p class="hint">今夜あと ${left + waiting} 人。${E.D.cfg.alone ? '今夜は店長がいない。' : `店長に聞けるのは、あと ${E.D.hints} 回。`}</p>`);
};
const selectSeat = i => { if (!E.select(i)) return; drawGuests(); drawOrder(); };
const drawOrder = () => {
  const D = E.D, g = D.sel != null && D.seats[D.sel];
  if (!g || g.served) return idle();
  const q = g.q;
  const R = NLS.COMMON.revisit;
  ui.view(`<div class="fade">${g.ret ? `<span class="tag">${esc(R[g.ret])}</span>` : ''}<p class="who">${esc(q.who)}</p><p class="say">「${esc(q.say)}」</p>
 <div class="opts">${g.opts.map((t, i) => { const p = E.price(q, t); return `<button data-o="${i}" class="${g.out.includes(t) ? 'out' : ''}" ${g.out.includes(t) ? 'disabled' : ''}>${esc(t)}${p ? `<span class="price">${fmt(p)}</span>` : ''}</button>`; }).join('')}</div>
 <div class="row"><button class="ask" id="ask" ${E.canHint(g) ? '' : 'disabled style="opacity:.35"'}>${D.cfg.alone ? '店長は留守' : `店長に聞く（あと${D.hints}回）`}</button></div>
 ${g.hint ? `<p class="hint">店長「${esc(g.hint)}」</p>` : ''}</div>`);
  ui.box.querySelectorAll('[data-o]:not([disabled])').forEach(e => e.onclick = () => serve(D.sel, g.opts[+e.dataset.o]));
  const ab = $('#ask'); if (ab && !ab.disabled) ab.onclick = () => { E.useHint(D.sel); drawOrder(); };
};
const serve = (i, ans) => {
  const { ok, q, g, price, push } = E.serve(i, ans);
  const color = ui.glassColor(q, ok);
  if (q.type === 'bottle') ui.addGlass(i, color);
  drawGuests(); drawHud();
  const pic = ui.closeup(ui.look(g), ok ? 1 : -1, { after: q.type === 'bottle' ? ui.closeupGlass(color) : '' });
  // 見出しは採点の言葉ではなく、客の表情をひと言で（問題に okFace / ngFace があればそちら）
  const F = NLS.COMMON.faces, face = (ok ? q.okFace : q.ngFace) || ui.pick(ok ? F.ok : F.ng);
  ui.openOv(`${pic}<div class="in">${g.ret && ok ? `<span class="tag">${esc(NLS.COMMON.revisit.ok)}</span>` : ''}<p class="rank ${ok ? 'ok' : ''}">${esc(face)}</p><p class="who">${esc(q.who)}</p><p class="say">${esc(ok ? q.ok : q.ng)}</p>
 ${price ? `<p class="hint">一杯 ${fmt(price)}${push ? '　予算を超えていた（信用 −2）' : ''}</p>` : ''}${push ? `<p class="say dim">${esc(ui.pick(NLS.COMMON.push))}</p>` : ''}
 ${ok ? '' : `<p class="hint">${q.type === 'bottle' ? '出すべきだったのは' : 'こう答えればよかった'}：${esc(q.answer)}</p>`}${ui.memo(q.memo, '店長のメモ　' + esc(q.memo.title))}
 ${ui.mainButton('ovx', 'カウンターに戻る')}</div>`, () => { E.closeServe(i); ui.clearGlasses(); drawGuests(); idle(); });
  idle();
};

const heroine = () => {
  const q = E.heroineQuestion(), opts = E.options(q), her = NLS.CAST.heroine;
  const pic = f => ui.closeup(her, f, { inner: '<circle cx="190" cy="152" r="3" fill="#d8b46a"/>', label: '時間が止まる' });
  ui.openOv(`${pic(0)}<div class="in"><p class="who">${esc(q.who)}</p><p class="say">${esc(q.say)}</p>${ui.buttons(opts, 'h')}</div>`);
  ui.ov.querySelectorAll('[data-h]').forEach(e => e.onclick = () => {
    const ok = E.heroineAnswer(opts[+e.dataset.h]); drawHud();
    ui.openOv(`${pic(ok ? 0 : -1)}<div class="in"><p class="say">${esc(ok ? q.ok : q.ng)}</p>${ui.memo(q.memo)}${ui.mainButton('ovx', 'カウンターに戻る')}</div>`,
      () => { E.resume(); idle(); });
  });
};

const tick = () => {
  const ev = E.tick();
  for (const e of ev) {
    if (e.type === 'heroine') return heroine();
    if (e.type === 'spawn') { drawGuests(); if (E.D.sel == null) idle(); }
    if (e.type === 'leave') { drawGuests(); E.D.sel == null ? idle() : drawOrder(); drawHud(); }
    if (e.type === 'end') return endDay();
  }
  if (E.D) ui.updBars(E.D, patience);
};

const startDay = () => {
  clearInterval(timer);
  if (E.nextDay() === 'story') return storyDay();
  bgm('shop'); drawShop(); drawHud(); drawGuests();
  // 店長が留守の夜は、開店前にひとこと（data/story/chNN.js の alone）
  const note = E.D.cfg.alone && E.story().alone;
  if (note) { E.D.pause = true; ui.view(`<div class="fade"><span class="tag">今夜は、ひとり</span><p class="say">${esc(note)}</p>${ui.mainButton('nx', '店を開ける')}</div>`); $('#nx').onclick = () => { E.D.pause = false; idle(); }; }
  else idle();
  timer = setInterval(tick, 100);
};

const endDay = () => {
  clearInterval(timer);
  const r = E.endDay(), d = r.day, C = NLS.COMMON.dayEnd;
  // 売上より客の顔：押しつけた夜は店長が釘を刺す。安い一杯で笑わせた夜は、ときどきほめる
  // 店長が留守の夜は、店長のひとことの代わりに、ひとりで帳面をつける
  const alone = d.cfg.alone, A = C.alone || {};
  const word = alone ? (d.push ? A.pushed : '') : d.push ? ui.pick(C.pushed) : d.cheap && Math.random() < .6 ? ui.pick(C.cheap) : '';
  ui.clearGuests(); bgm('makanai'); drawHud();
  E.save('day');
  // その夜の結果は、まずポップアップで大きく見せる（営業中の場面とのメリハリ）。閉じると、まかないの時間
  const cell = (cls, label, n) => `<div class="${cls}"><small>${label}</small><b>${n}</b></div>`;
  ui.openOv(`<div class="closed"><span class="tag">今夜の帳面</span><p class="rank">${E.ch.month}月${r.date}日、閉店</p></div><div class="in">
 <div class="tally">${cell('ok', '笑って帰った客', d.ok)}${cell(d.ng ? 'ng' : '', '首をかしげた客', d.ng)}${cell('', '待ちきれずに帰った客', d.lost)}${cell(d.push ? 'ng' : '', '予算を超えた一杯', d.push)}${cell('yen', '今夜の売上', fmt(d.yen))}</div>
 <p class="hint">信用 ${E.S.trust > 0 ? '+' : ''}${E.S.trust}　売上の合計 ${fmt(E.S.yen)}</p>
 ${ui.mainButton('ovx', 'まかないの時間へ')}</div>`, () => window.scrollTo({ top: 0 }));
  ui.view(`<div class="fade"><span class="tag">閉店後・まかないの時間</span>
 <p class="say">${esc(r.makanai)}</p>${word ? `<p class="say">${esc(word)}</p>` : ''}
 ${r.miss.length ? `<p class="hint">${esc(alone && A.missed ? A.missed : r.last ? C.missedLast : C.missed)}</p>${r.miss.map(q => `<div class="card"><h3>${esc(q.memo.title)}</h3><p>${q.type === 'bottle' ? '出すべきだったのは' : 'こう答えればよかった'}：${esc(q.answer)}<br>${esc(q.memo.body)}</p></div>`).join('')}` : `<p class="hint">${esc(alone && A.clean ? A.clean : C.clean)}</p>`}
 ${ui.mainButton('nx', r.last ? '物語の日へ' : '次の日へ')}</div>`);
  window.scrollTo({ top: 0 }); $('#nx').onclick = startDay;
};

// ── 物語の日 ──
const storyDay = () => {
  // guest は一人なら名前、二人なら名前の配列（data/cast.js）
  const story = E.story().story, guest = [].concat(story.guest).map(k => NLS.CAST[k]);
  let pre = '', opts = null;
  bgm('story'); storyHud(); ui.dark(false); ui.drawStaff(!!story.alone); ui.drawStoryGuests(guest, -1); E.startStory();
  const view = html => { ui.view(`<div class="fade"><span class="tag">物語の日</span>${html}</div>`); window.scrollTo({ top: 0 }); };
  const go = () => {
    const s = E.storyStep(), p = pre ? `<p class="say dim">${esc(pre)}</p>` : ''; pre = '';
    if (s.quiz) {
      const q = E.question(s.quiz); opts = E.options(q);
      view(`${p}<p class="who">${esc(q.who)}</p><p class="say">${esc(q.say)}</p>${ui.buttons(opts, 'c')}`);
    } else {
      opts = null;
      if (s.dark != null) ui.dark(s.dark);   // 停電（第6章）
      if (s.glasses) ui.storyGlasses(s.glasses, story.glassX);
      view(`${p}${s.label ? `<p class="who">${esc(s.label)}</p>` : ''}<p class="say">${esc(s.say)}</p>${ui.buttons(s.ch.map(c => c.t), 'c')}`);
    }
    ui.box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const r = E.storyChoose(+b.dataset.c, opts && opts[+b.dataset.c]);
      if (r.ending) return ending(r.ending, guest);
      if (r.face != null) ui.drawStoryGuests(guest, r.face);
      pre = r.pre; go();
    });
  };
  go();
};
const ending = (e, guest) => {
  ui.drawStoryGuests(guest, e.face); ui.clearGlasses();
  ui.view(`<div class="fade"><span class="tag">物語の日</span><p class="rank ${e.trust > 0 ? 'ok' : ''}">${esc(e.rank)}</p><p class="say">${esc(e.text)}</p>${e.cards.map(m => ui.memo(m)).join('')}${ui.mainButton('nx', `第${E.ch.id}章を終える`)}</div>`);
  window.scrollTo({ top: 0 });
  storyHud();
  $('#nx').onclick = finale;
};

const finale = () => {
  const f = E.story().finale, next = E.nextChapter();
  E.save('finale');
  drawShop(); ui.clearGuests(); ui.clearGlasses(); storyHud();
  ui.view(`<div class="fade"><span class="tag">第${E.ch.id}章　${esc(E.ch.title)}　おわり</span><p class="say">${esc(f.text)}</p>
 <p class="hint">信用 ${E.S.trust}　売上 ${fmt(E.S.yen)}</p>${ledger()}
 ${next ? ui.mainButton('nx', `第${next.id}章「${next.title}」へ`) : ui.mainButton('re', '最初から遊ぶ')}${f.note ? `<p class="note">${esc(f.note)}</p>` : ''}</div>`);
  window.scrollTo({ top: 0 });
  if (next) $('#nx').onclick = () => interlude(E.advanceChapter());
  else $('#re').onclick = () => { E.clearSave(); E.reset(); title(); };
};

// 章ごとの成績（売上と、客の顔）。値段で選ばなくなっていく様子が並ぶ
const ledger = () => {
  const S = E.S, rows = [...S.hist, { id: E.ch.id, ...S.cs, trust: S.trust - S.cs.trust0 }];
  const row = h => `<p><b>第${h.id}章</b>　売上 ${fmt(h.yen)}　笑って帰った客 ${h.ok}　予算を超えた一杯 ${h.push}　¥1,200以下で笑わせた客 ${h.cheap}　信用 ${h.trust > 0 ? '+' : ''}${h.trust}</p>`;
  return `<div class="card ledger"><h3>店の帳面</h3>${rows.map(row).join('')}</div>`;
};

// ── 章のあいだ：季節が変わり、店が少し育つ ──
const interlude = r => {
  const T = NLS.COMMON.shop, fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
  E.save('chapter'); bgm('makanai');
  drawShop(); ui.clearGuests(); ui.clearGlasses();
  ui.hud(`<span class="date">${E.ch.month}月　${E.ch.seasonLabel}・${E.ch.title}</span>${status()}`);
  const lines = [r.added ? fill(T.shelf, { t: r.trust, n: r.added }) : fill(T.none, { t: r.trust })];
  if (r.rack) lines.push(T.rack);
  if (r.gold) lines.push(T.gold);
  lines.push(r.revisit ? fill(T.revisit, { n: r.revisit }) : T.clean);
  const text = E.story().interlude;
  ui.view(`<div class="fade"><span class="tag">季節が変わる</span>${text ? `<p class="say">${esc(text)}</p>` : ''}
 <div class="card"><h3>店の変化</h3>${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>${ui.mainButton('nx', '店へ')}</div>`);
  window.scrollTo({ top: 0 });
  $('#nx').onclick = () => prologue(0);
};

// ── 遊び方（はじめての人向け）。ページごとに、ゲームの部品の見本を小さく描く ──
const HOWTO_KEY = 'nls-howto-seen';
const howtoSeen = () => { try { return !!localStorage.getItem(HOWTO_KEY); } catch (e) { return false; } };
const howtoPic = k => {
  const opt = (t, p, cls = '') => `<div class="hx-opt ${cls}">${t}${p ? `<span class="price">${p}</span>` : ''}</div>`;
  if (k === 'shop') return `<div class="hx-shop"><svg viewBox="0 0 40 60" width="46" height="68"><path d="M8 4 h24 q2 20 -12 26 q-14 -6 -12 -26z" fill="#8e1b2e" stroke="#e4cb93" stroke-width="1.5"/><path d="M8 4 h24" stroke="#e4cb93" stroke-width="1.5"/><rect x="19" y="30" width="2" height="20" fill="#e4cb93"/><rect x="11" y="50" width="18" height="2.5" rx="1" fill="#e4cb93"/></svg><p>カウンター5席<br>秋から一年</p></div>`;
  if (k === 'bubble') return `<div class="hx-bub"><div class="bub">注文<i><b style="width:70%;background:#5fbf8a"></b></i></div><div class="hx-face"></div><p class="hx-tap">ここをタップ</p></div>`;
  if (k === 'options') return `<div class="hx-opts">${opt('甲州（山梨・白）', '¥1,000')}${opt('シャブリ（ブルゴーニュ・白）', '¥1,600')}${opt('モンラッシェ（特級の白）', '¥30,000', 'warn')}</div>`;
  if (k === 'ask') return `<div class="hx-opts">${opt('いちごやさくらんぼの香り', '')}${opt('カシスや杉の香り', '', 'out')}${opt('ライチやバラの香り', '', 'out')}<div class="hx-ask">店長に聞く（あと1回）</div><p class="hx-hint">店長「客の靴を見ろ。答えはだいたい足元にある」</p></div>`;
  if (k === 'tally') return `<div class="tally hx-tally"><div class="ok"><small>笑って帰った客</small><b>6</b></div><div><small>首をかしげた客</small><b>1</b></div><div class="yen"><small>今夜の売上</small><b>¥8,400</b></div></div>`;
  return `<div class="hx-opts"><p class="hx-story">「何か、元気が出るのください」</p>${opt('「好きな味は？」と聞く', '')}${opt('「何かあったの？」と聞く', '')}</div>`;
};
// done：最後のページのボタンを押したとき（はじめての「はじめる」なら、そのままプロローグへ）
const howto = (done, i = 0) => {
  const P = NLS.COMMON.howto, p = P[i], last = i === P.length - 1;
  ui.openOv(`<div class="hx-top"><span class="tag">遊び方　${i + 1}/${P.length}</span><div class="hx-dots">${P.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
 <div class="hx-pic">${howtoPic(p.pic)}</div></div><div class="in"><p class="rank">${esc(p.head)}</p><p class="say">${esc(p.text)}</p>
 <div class="row">${i ? '<button id="hxb" class="ask">戻る</button>' : ''}<button id="hxs" class="ask">${done ? '飛ばして、はじめる' : '閉じる'}</button></div>
 ${ui.mainButton('ovx', last ? (done ? 'はじめる' : '閉じる') : '次へ')}</div>`, () => {
    if (!last) return howto(done, i + 1);
    try { localStorage.setItem(HOWTO_KEY, '1'); } catch (e) {}
    done && done();
  });
  const close = () => { ui.ov.hidden = true; ui.ov.innerHTML = ''; try { localStorage.setItem(HOWTO_KEY, '1'); } catch (e) {} done && done(); };
  $('#hxs').onclick = close;
  if (i) $('#hxb').onclick = () => howto(done, i - 1);
};

// ── タイトルとプロローグ ──
const title = () => {
  const t = NLS.COMMON.title, saved = E.loadSave();
  clearInterval(timer); E.reset(); bgm('shop'); drawShop(); ui.clearGuests(); ui.clearGlasses(); ui.hud('');
  const jumps = NLS.CHAPTERS.filter(c => c.id > 1).map(c => `<button data-j="${c.id}">第${c.id}章から試す（試作用：前の章まで信用+${6 * (c.id - 1)}、2人まちがえた状態）</button>`).join('');
  ui.view(`<div class="fade"><div class="titlebox"><p class="who">${esc(t.kicker)}</p><h1>${esc(t.name)}</h1></div><p class="dim">${t.lead.map(esc).join('<br>')}</p>
 <div class="opts"><button id="howto" class="howto-btn">はじめての方へ　<b>遊び方を見る</b></button></div>
 ${saved ? `<div class="card"><h3>続きのデータ</h3><p>${esc(savedLabel(saved))}</p><p class="hint">信用 ${saved.S.trust > 0 ? '+' : ''}${saved.S.trust}　売上 ${fmt(saved.S.yen)}</p></div>` : ''}
 ${ui.mainButton('go', saved ? '続きから' : 'はじめる')}
 <div class="opts" style="margin-top:8px">${saved ? '<button id="new">はじめから（続きのデータは消える）</button>' : ''}${jumps}</div><p class="note">${esc(t.note)}</p></div>`);
  // はじめての人は、「はじめる」の前に遊び方を見せる（一度見たら出さない）
  $('#go').onclick = () => saved ? resume(saved) : howtoSeen() ? prologue(0) : howto(() => prologue(0));
  $('#howto').onclick = () => howto(null);
  if (saved) $('#new').onclick = () => { E.clearSave(); E.reset(); prologue(0); };
  ui.box.querySelectorAll('[data-j]').forEach(b => b.onclick = () => interlude(E.jumpToChapter(+b.dataset.j)));
};
// 続きのデータの説明（タイトルに出す）
const savedLabel = d => {
  const ch = NLS.CHAPTERS.find(c => c.id === d.S.chapter), head = `第${ch.id}章「${ch.title}」`;
  if (d.point === 'chapter') return `${head}のはじめから`;
  if (d.point === 'finale') return `${head}の終わりから`;
  const day = ch.days[d.S.day - 1];
  return `${head}　${ch.month}月${day ? day.date : ch.storyDate}日の閉店後から`;
};
const resume = d => {
  const point = E.restore(d);
  drawShop();
  if (point === 'chapter') return prologue(0);
  if (point === 'finale') return finale();
  // 閉店後から：次の日（最後の営業日のあとなら物語の日）へ
  bgm('makanai');
  ui.hud(`<span class="date">${E.ch.month}月　${E.ch.seasonLabel}・${E.ch.title}</span>${status()}`);
  ui.view(`<div class="fade"><span class="tag">続きから</span><p class="say">${esc(NLS.COMMON.resume)}</p>${ui.mainButton('nx', E.isLastDay() ? '物語の日へ' : '次の日へ')}</div>`);
  $('#nx').onclick = startDay;
};
const prologue = i => {
  const list = E.story().prologue || [], p = list[i];
  if (!p) return startDay();
  bgm('shop');
  const head = i === 0 && E.ch.id > 1 ? `<span class="tag">第${E.ch.id}章　${esc(E.ch.title)}</span>` : '';
  ui.view(`<div class="fade">${head}${p.who ? `<p class="who">${esc(p.who)}</p>` : ''}<p class="say">${esc(p.say)}</p>${ui.mainButton('nx', p.btn)}</div>`);
  $('#nx').onclick = () => prologue(i + 1);
};

title();
})();
