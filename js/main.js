// 流れをつなぐ：タイトル → プロローグ → 営業日 → 物語の日 → 章の終わり
(() => {
const NLS = window.NLS, E = NLS.engine, ui = NLS.ui, { $, esc, fmt } = ui;
// BGM の場面（js/sound.js）。まだ届いていない曲は営業中の曲で代用される
const bgm = name => NLS.sound && NLS.sound.play(name);
let timer = null;

// 上の帯に出す数字。営業中は「今夜あと何人」も出す
const status = () => `<span class="st ${E.S.trust > 0 ? 'up' : E.S.trust < 0 ? 'down' : ''}"><small>評判</small><b>${E.S.trust > 0 ? '+' : ''}${E.S.trust}</b></span><span class="st"><small>売上</small><b>${fmt(E.S.cash)}</b></span>`
  + (E.D ? `<span class="st"><small>今夜の客</small><b>あと${E.remaining() + E.waiting()}人</b></span>` : '');
const drawHud = () => ui.hud(`<span class="date">${E.ch.month}月${E.date()}日　${E.ch.seasonLabel}・${E.ch.title}</span>${status()}`);
const storyHud = () => quiet(true) || ui.hud(`<span class="date">${E.ch.month}月${E.storyDate()}日　物語の日</span>${status()}`);
const patience = g => E.patience(g);
const drawShop = () => { quiet(false); ui.dark(false); ui.drawStaff(!!(E.D && E.D.cfg.alone)); ui.drawShelf(E.S.shop); ui.drawDecor(E.S.own); ui.drawWindow(E.ch.month); };
const drawGuests = () => ui.drawGuests(E.D, patience, selectSeat);
const chName = c => c.y2 ? c.title : c.final ? '終章' : `第${c.id}章`;   // 最後の章は「終章」と呼ぶ

// 「あとで復習する」ボタン（押すと復習ノートに入る・外れる）。押したときの処理は下の「画面下のタブ」
const markLabel = on => on ? '★ 復習ノートに入っています' : '☆ あとで復習する';
const markBtn = id => { const on = NLS.notes.has(id); return `<button class="mark ${on ? 'on' : ''}" data-mark="${esc(id)}" aria-pressed="${on}">${markLabel(on)}</button>`; };
// 物語の日は、下のタブを控えめにする（細く、うすく）
const quiet = on => { document.body.classList.toggle('quiet', on); };

// ── 営業日 ──
const idle = () => {
  const waiting = E.waiting(), left = E.remaining(); drawHud();
  const next = nextSeat();
  ui.view(`<p class="say dim">${waiting ? '客か吹き出しをタップして、注文を聞く。' : '客を待っている。'}</p><p class="hint">今夜あと ${left + waiting} 人。${E.D.cfg.alone ? '今夜は店長がいない。' : `店長に聞けるのは、あと ${E.D.hints} 回。`}</p>${next != null ? ui.mainButton('nextq', '注文を取る') : ''}`);
  if (next != null) $('#nextq').onclick = () => selectSeat(nextSeat());
  if (scrollY > 0) window.scrollTo({ top: 0 });   // 注文の画面で送った分を戻して、カウンターを見せる
};
// 片手でも進められるように：画面下の「注文を取る」は、残り時間のいちばん少ない客を自動で選ぶ
const nextSeat = () => { let best = null, low = 2;
  E.D.seats.forEach((g, i) => { if (!g || g.served) return; const p = patience(g); if (p < low) { low = p; best = i; } });
  return best; };
// 選択肢が画面の下（タブの裏）に隠れるときは、注文の文がいちばん上に来るまで送る
const fitOrder = () => {
  const last = ui.box.querySelector('.order .opts button:last-child'); if (!last) return;
  const tabs = $('#tabs'), bar = $('#topbar');
  const limit = (tabs ? tabs.getBoundingClientRect().top : innerHeight) - 8;
  if (last.getBoundingClientRect().bottom <= limit) return;
  const top = ui.box.getBoundingClientRect().top + scrollY - (bar ? bar.getBoundingClientRect().height : 0);
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
};
const selectSeat = i => { if (!E.select(i)) return; drawGuests(); drawOrder(); };
const drawOrder = () => {
  const D = E.D, g = D.sel != null && D.seats[D.sel];
  if (!g || g.served) return idle();
  const q = g.q;
  const R = NLS.COMMON.revisit;
  // 常連は、知り合いに聞かれたことを持ってくる（data/regulars.js）
  if (g.reg && !g.hello) g.hello = ui.pick(g.reg.hello);
  const head = g.reg ? `<span class="tag">常連　${esc(g.reg.name)}</span><p class="say">${esc(g.hello)}</p><p class="who">聞かれたこと（${esc(q.who)}）</p>`
    : `${g.ret ? `<span class="tag">${esc(R[g.ret])}</span>` : ''}<p class="who">${esc(q.who)}</p>`;
  const ask = `<button class="ask" id="ask" ${E.canHint(g) ? '' : 'disabled style="opacity:.35"'}>${D.cfg.alone ? '店長は留守' : `店長に聞く（あと${D.hints}回）`}</button>`;
  ui.view(`<div class="fade order">${head}<p class="say">「${esc(q.say)}」</p>
 ${g.hint ? `<p class="hint">店長「${esc(g.hint)}」</p>` : `<div class="row ask-row">${ask}</div>`}
 <div class="opts">${g.opts.map((t, i) => { const p = E.price(q, t); return `<button data-o="${i}" class="${g.out.includes(t) ? 'out' : ''}" ${g.out.includes(t) ? 'disabled' : ''}>${esc(t)}${p ? `<span class="price">${fmt(p)}</span>` : ''}</button>`; }).join('')}</div>
</div>`);
  fitOrder();
  ui.box.querySelectorAll('[data-o]:not([disabled])').forEach(e => e.onclick = () => serve(D.sel, g.opts[+e.dataset.o]));
  const ab = $('#ask'); if (ab && !ab.disabled) ab.onclick = () => { E.useHint(D.sel); drawOrder(); };
};
const serve = (i, ans) => {
  const { ok, q, g, price, push, glass, tip, food } = E.serve(i, ans);
  NLS.notes.answered(q.id, ok);
  const color = ui.glassColor(q, ok);
  if (q.type === 'bottle') ui.addGlass(i, color);
  drawGuests(); drawHud();
  const pic = ui.closeup(ui.look(g), ok ? 1 : -1, { after: q.type === 'bottle' ? ui.closeupGlass(color) : '' });
  // 当たり外れは小さな印で一目でわかるように。見出しは客の表情をひと言で（問題に okFace / ngFace があればそちら）
  const F = NLS.COMMON.faces, face = (ok ? q.okFace : q.ngFace) || ui.pick(ok ? F.ok : F.ng), V = NLS.COMMON.verdict;
  const vt = ok ? (q.type === 'bottle' ? V.okBottle : V.okAnswer) : (q.type === 'bottle' ? V.ngBottle : V.ngAnswer);
  const vd = ok ? '評判 +1' : g.reg ? V.regular : `評判 −${push ? 2 : 1}`;
  const verdict = `<p class="verdict ${ok ? 'ok' : 'ng'}"><b>${ok ? '◎' : '✕'} ${esc(vt)}</b><span>${esc(vd)}</span></p>`;
  ui.openOv(`${pic}<div class="in">${g.ret && ok ? `<span class="tag">${esc(NLS.COMMON.revisit.ok)}</span>` : ''}${verdict}<p class="rank ${ok ? 'ok' : ''}">${esc(face)}</p><p class="who">${esc(q.who)}${g.reg ? `（${esc(g.reg.name)}の知り合い）` : ''}</p><p class="say">${esc(ok ? q.ok : q.ng)}</p>
 ${g.reg ? `<p class="say">${esc(ok ? g.reg.ok : g.reg.ng)}</p>` : ''}
 <p class="hint">${[price ? `一杯 ${fmt(price)}${push ? '　予算を超えていた' : ''}` : '', glass ? `グラスワイン ${fmt(glass)}` : '', food ? `おつまみ ${fmt(food)}` : '', tip ? `チップ ${fmt(tip)}` : ''].filter(Boolean).join('　')}</p>${push ? `<p class="say dim">${esc(ui.pick(NLS.COMMON.push))}</p>` : ''}
 ${ok ? '' : `<p class="hint">${q.type === 'bottle' ? '出すべきだったのは' : 'こう答えればよかった'}：${esc(q.answer)}</p>`}${ui.memo(q.memo, '店長のメモ　' + esc(q.memo.title))}${markBtn(q.id)}
 ${ui.mainButton('ovx', 'カウンターに戻る')}</div>`, () => { E.closeServe(i); ui.clearGlasses(); drawGuests(); idle(); });
  idle();
};

const heroine = () => {
  const q = E.heroineQuestion(), opts = E.options(q), her = NLS.CAST.heroine;
  const pic = f => ui.closeup(her, f, { inner: '<circle cx="190" cy="152" r="3" fill="#d8b46a"/>', label: '時間が止まる' });
  ui.openOv(`${pic(0)}<div class="in"><p class="who">${esc(q.who)}</p><p class="say">${esc(q.say)}</p>${ui.buttons(opts, 'h')}</div>`);
  ui.ov.querySelectorAll('[data-h]').forEach(e => e.onclick = () => {
    const ok = E.heroineAnswer(opts[+e.dataset.h]); drawHud(); NLS.notes.answered(q.id, ok);
    ui.openOv(`${pic(ok ? 0 : -1)}<div class="in"><p class="say">${esc(ok ? q.ok : q.ng)}</p>${ui.memo(q.memo)}${markBtn(q.id)}${ui.mainButton('ovx', 'カウンターに戻る')}</div>`,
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
  if (E.ch.exam && !E.examDone()) return exam();   // 終章：営業日の代わりに総ざらい
  const kind = E.nextDay();
  if (kind === 'story') return storyDay();
  if (kind === 'month') return interlude(E.nextMonth());   // 二年目の夜：三晩で次の月へ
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
  const y2 = E.S.y2, whole = E.y2Complete();   // 二年目の夜：ぜんぶの注文に会った夜は、店長のひとこと
  const found = E.addClues('day' + E.S.day);   // 謎の手帳：まかないの時間に気づいたこと
  E.save('day');
  if (E.ch.id === 1 && E.S.day === 1) NLS.stats.hit('night1');
  // その夜の結果は、まずポップアップで大きく見せる（営業中の場面とのメリハリ）。閉じると、まかないの時間
  const cell = (cls, label, n) => `<div class="${cls}"><small>${label}</small><b>${n}</b></div>`;
  // 評判と店の品が、今夜にどう効いたか
  const D2 = NLS.COMMON.business, notes = [];
  if (d.buzzN > 0) notes.push(D2.buzzUp.replace('{n}', d.buzzN));
  if (d.buzzN < 0) notes.push(D2.buzzDown);
  if (d.reg && d.regDone) notes.push(D2.regular.replace('{name}', d.reg.r.name));
  if (y2) notes.push(`はじめての注文 ${d.met}　これまでに会った注文 ${E.S.seen.size} / ${E.allOrders().length}`);
  if (d.tip) notes.push(D2.tip.replace('{y}', fmt(d.tip)));
  ui.openOv(`<div class="closed"><span class="tag">今夜の帳面</span><p class="rank">${E.ch.month}月${r.date}日、閉店</p></div><div class="in">
 <div class="tally">${cell('ok', '笑って帰った客', d.ok)}${cell(d.ng ? 'ng' : '', '首をかしげた客', d.ng)}${cell('', '待ちきれずに帰った客', d.lost)}${cell(d.push ? 'ng' : '', '予算を超えた一杯', d.push)}${cell('yen', '今夜の売上', fmt(d.yen))}</div>
 ${notes.map(n => `<p class="hint">${esc(n)}</p>`).join('')}
 <p class="hint">評判 ${E.S.trust > 0 ? '+' : ''}${E.S.trust}（${esc(E.buzz().label)}）　売上 ${fmt(E.S.cash)}</p>
 ${taskLine()}
 ${ui.mainButton('ovx', 'まかないの時間へ')}</div>`, () => { window.scrollTo({ top: 0 }); clueToast(found); });
  ui.view(`<div class="fade"><span class="tag">閉店後・まかないの時間</span>
 <p class="say">${esc(r.makanai)}</p>${whole ? `<div class="card goal won"><p class="g-kick">すべての注文に会った</p><p class="say">${esc(NLS.YEAR2.complete)}</p></div>` : ''}${word ? `<p class="say">${esc(word)}</p>` : ''}
 ${r.miss.length ? `<p class="hint">${esc(alone && A.missed ? A.missed : r.last ? C.missedLast : C.missed)}</p>${r.miss.map(q => `<div class="card"><h3>${esc(q.memo.title)}</h3><p>${q.type === 'bottle' ? '出すべきだったのは' : 'こう答えればよかった'}：${esc(q.answer)}<br>${esc(q.memo.body)}</p>${markBtn(q.id)}</div>`).join('')}` : `<p class="hint">${esc(alone && A.clean ? A.clean : C.clean)}</p>`}
 ${ui.mainButton('nx', nextLabel(r.last))}</div>`);
  window.scrollTo({ top: 0 }); $('#nx').onclick = startDay;
};
const nextLabel = last => E.S.y2 ? (last ? '次の月へ' : '次の夜へ') : last ? '物語の日へ' : '次の日へ';

// ── 終章の総ざらい：物語の客が一人ずつ来て、自分の章の注文をカードで出す ──
const examHud = () => quiet(true) || ui.hud(`<span class="date">${E.ch.month}月${E.ch.exam.date}日　一周年の夜</span><span class="st"><small>総ざらい</small><b>${Math.min(E.S.ex.i + 1, E.examTotal())}/${E.examTotal()}</b></span>`);
const examGuest = () => { const g = E.examGuests()[E.examGuestIndex()]; return { ...g, looks: [].concat(g.guest).map(k => NLS.CAST[k]) }; };
const exam = () => {
  if (!E.S.ex) E.startExam();
  const g = examGuest(), n = E.examGuestIndex() + 1, all = E.examGuests().length;
  E.save('exam');
  bgm('story'); drawShop(); ui.clearGlasses(); ui.drawStoryGuests(g.looks, 1); examHud();
  ui.view(`<div class="fade"><span class="tag">一周年の夜　${n}人目の客（${all}人のうち）</span><p class="who">${esc(g.name)}</p><p class="say">${esc(g.hello)}</p>
 <p class="hint">この客のカードは、第${g.ch}章の注文から${E.ch.exam.per}枚。店長は、今夜は口を出さない。</p>${ui.mainButton('nx', 'カードを受け取る')}</div>`);
  window.scrollTo({ top: 0 }); $('#nx').onclick = examCard;
};
const examCard = () => {
  const g = examGuest(), q = E.examQ(), opts = E.options(q), per = E.ch.exam.per, k = E.S.ex.i % per + 1;
  examHud(); ui.drawStoryGuests(g.looks, 0);
  ui.view(`<div class="fade"><span class="tag">${esc(g.name)}のカード　${k}/${per}</span><p class="who">${esc(q.who)}</p><p class="say">「${esc(q.say)}」</p>${ui.buttons(opts, 'e')}</div>`);
  window.scrollTo({ top: 0 });
  ui.box.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
    const r = E.examAnswer(opts[+b.dataset.e]), F = NLS.COMMON.faces;
    NLS.notes.answered(q.id, r.ok);
    ui.drawStoryGuests(g.looks, r.ok ? 1 : -1);
    ui.view(`<div class="fade"><span class="tag">${esc(g.name)}のカード　${k}/${per}</span><p class="rank ${r.ok ? 'ok' : ''}">${esc(g.name)}は、${esc(ui.pick(r.ok ? F.ok : F.ng))}</p>
 ${r.ok ? '' : `<p class="hint">こう答えればよかった：${esc(q.answer)}</p>${ui.memo(q.memo)}`}${markBtn(q.id)}${ui.mainButton('nx', r.guestDone ? 'カードを返す' : '次のカード')}</div>`);
    window.scrollTo({ top: 0 }); $('#nx').onclick = r.guestDone ? examBye : examCard;
  });
};
const examBye = () => {
  const ex = E.S.ex, gi = E.examGuestIndex() - 1, g = { ...E.examGuests()[gi] }, per = E.ch.exam.per, got = ex.by[g.ch] || 0;
  const last = ex.i >= E.examTotal();
  ui.drawStoryGuests([].concat(g.guest).map(k => NLS.CAST[k]), 1); examHud();
  ui.view(`<div class="fade"><span class="tag">${esc(g.name)}が、カードを受け取る</span><p class="rank ok">${esc(g.name)}は、${got >= per * .7 ? '満足そうに' : 'やさしく笑って'}カードを受け取った</p><p class="hint">${per}枚のうち ${got}枚</p><p class="say">${esc(got >= per * .7 ? g.good : g.soso)}</p>
 ${ui.mainButton('nx', last ? '最後のカードを返す' : '次の客を迎える')}</div>`);
  window.scrollTo({ top: 0 }); $('#nx').onclick = last ? examResult : exam;
};
const examResult = () => {
  const ex = E.S.ex, total = E.examTotal(), st = E.story(), end = st.examEnd.find(e => ex.ok >= e.min);
  const rows = E.examGuests().map(g => `<p><b>${esc(chName({ id: g.ch }))}</b>　${esc(g.name)}　${ex.by[g.ch] || 0}/${E.ch.exam.per}</p>`).join('');
  const miss = ex.miss.map(id => E.question(id)).filter(Boolean);
  E.save('finale-exam');
  ui.clearGuests(); examHud(); bgm('makanai');
  ui.view(`<div class="fade"><span class="tag">一周年の夜、閉店</span><p class="rank ok">一周年の夜が、終わった</p><p class="hint">${total}枚のうち ${ex.ok}枚（${Math.round(ex.ok / total * 100)}％）</p><p class="say">${esc(end.text)}</p>
 <div class="card ledger"><h3>章ごとのカード</h3>${rows}</div>${st.examNote ? `<p class="note">${esc(st.examNote)}</p>` : ''}
 ${miss.length ? `<details class="card"><summary>まちがえたカード（${miss.length}枚）</summary>${miss.map(q => `<p><b>${esc(q.memo.title)}</b>（第${q.chapter}章）　${q.type === 'bottle' ? '出すべきだったのは' : 'こう答えればよかった'}：${esc(q.answer)}<br>${esc(q.memo.body)}</p>${markBtn(q.id)}`).join('')}</details>` : ''}
 ${ui.mainButton('nx', '夏の最後の夜へ')}</div>`);
  window.scrollTo({ top: 0 }); $('#nx').onclick = startDay;
};

// ── 物語の日 ──
const storyDay = (n = 0) => {
  // guest は一人なら名前、二人以上なら名前の配列（data/cast.js）。n は何夜目か（二夜ある章だけ 1 がある）
  E.startStory(n);
  const story = E.storyObj(), guest = [].concat(story.guest).map(k => NLS.CAST[k]);
  let pre = '', opts = null;
  bgm('story'); storyHud(); ui.dark(false); ui.clearGlasses(); ui.drawStaff(!!story.alone); ui.drawStoryGuests(guest, -1);
  const view = html => { ui.view(`<div class="fade"><span class="tag">物語の日</span>${html}</div>`); window.scrollTo({ top: 0 }); };
  const go = () => {
    const s = E.storyStep(), p = pre ? `<p class="say dim">${esc(pre)}</p>` : ''; pre = '';
    if (s.quiz) {
      const q = E.question(s.quiz); opts = E.options(q);
      view(`${p}<p class="who">${esc(q.who)}</p><p class="say">${esc(q.say)}</p>${ui.buttons(opts, 'c')}`);
    } else {
      opts = null;
      if (s.dark != null) ui.dark(s.dark);   // 停電（第6章）
      if (s.sil != null && ui._story) ui.drawStoryGuests(guest, ui._story.face, s.sil);   // 影絵（終章のケイ）
      if (s.glasses) ui.storyGlasses(s.glasses, story.glassX);
      view(`${p}${s.label ? `<p class="who">${esc(s.label)}</p>` : ''}<p class="say">${esc(s.say)}</p>${ui.buttons(s.ch.map(c => c.t), 'c')}`);
    }
    ui.box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      if (s.quiz) NLS.notes.answered(s.quiz, opts[+b.dataset.c] === E.question(s.quiz).answer);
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
  const more = E.st.n + 1 < E.storyCount();   // 二夜ある章は、一夜目のあとに二夜目へ
  ui.view(`<div class="fade"><span class="tag">物語の日</span><p class="rank ${e.trust > 0 ? 'ok' : ''}">${esc(e.rank)}</p><p class="say">${esc(e.text)}</p>${e.cards.map(m => ui.memo(m)).join('')}${ui.mainButton('nx', more ? 'もう一つの夜へ' : E.ch.final ? '物語を終える' : `第${E.ch.id}章を終える`)}</div>`);
  window.scrollTo({ top: 0 });
  storyHud();
  clueToast(E.addClues('story'));
  if (more) { E.save('story2'); $('#nx').onclick = () => storyDay(E.st.n + 1); }
  else $('#nx').onclick = finale;
};

const finale = () => {
  const f = E.story().finale, next = E.nextChapter();
  const found = E.addClues('finale'), tk = E.finishTask();
  E.save('finale'); NLS.stats.hit('ch' + E.ch.id);
  drawShop(); ui.clearGuests(); ui.clearGlasses(); storyHud();
  ui.view(`<div class="fade"><span class="tag">${chName(E.ch)}　${esc(E.ch.title)}　おわり</span><p class="say">${esc(f.text)}</p>
 ${ui.mainButton('nx', '一年の道のりを見る')}</div>`);
  window.scrollTo({ top: 0 }); clueToast(found);
  $('#nx').onclick = () => progress(tk, next, f);
};
// 章の終わり、二枚目：宿題の結果と、一年の道のり（どこまで来たか）、帳面
const progress = (tk, next, f) => {
  ui.view(`<div class="fade"><span class="tag">${chName(E.ch)}　おわり</span>
 ${next ? '' : keyCard()}${journey({ end: true, full: true })}${tk ? taskResult(tk) : ''}
 <p class="hint">評判 ${E.S.trust}　これまでの稼ぎ ${fmt(E.S.yen)}　売上 ${fmt(E.S.cash)}</p>${ledger()}${next ? '' : y2Card()}
 ${next ? ui.mainButton('nx', locked(next) ? `${chName(next)}「${next.title}」へ（本編）` : `${chName(next)}「${next.title}」へ`) : `<div class="opts"><button id="re">今日はここまで（タイトルへ）</button></div>${ui.mainButton('y2', NLS.YEAR2.invite.btn)}`}${f.note ? `<p class="note">${esc(f.note)}</p>` : ''}</div>`);
  window.scrollTo({ top: 0 });
  const go = () => locked(next) ? buyView(next) : interlude(E.advanceChapter());
  // 無料の章を終えたところで、一度だけアンケート（答えなくても進める）
  if (next) $('#nx').onclick = () => E.ch.id === ST().freeUpTo && NLS.COMMON.survey.on && !NLS.stats.has('survey') ? survey(go) : go();
  // 終章のあとは「二年目の夜」へ。セーブは残すので、タイトルに戻っても「続きから」でここに帰ってくる
  else { $('#re').onclick = title; $('#y2').onclick = () => { NLS.stats.hit('y2'); interlude(E.startYear2()); }; }
};
const y2Card = () => { const V = NLS.YEAR2.invite, n = E.unmet();
  return `<div class="card goal"><p class="g-kick">${esc(V.kick)}</p><h3>${esc(V.head)}</h3><p class="say">${esc(n ? V.text.replace('{n}', n) : NLS.YEAR2.allMet)}</p><p class="hint">${esc(V.note)}</p></div>`; };

// 章ごとの成績（売上と、客の顔）。値段で選ばなくなっていく様子が並ぶ
const ledger = () => {
  const S = E.S, rows = [...S.hist, { id: E.ch.id, ...S.cs, trust: S.trust - S.cs.trust0 }];
  const row = h => `<p><b>${esc(chName(NLS.CHAPTERS.find(c => c.id === h.id) || { y2: true, title: '二年目から' }))}</b>　売上 ${fmt(h.yen)}　笑って帰った客 ${h.ok}　予算を超えた一杯 ${h.push}　¥1,200以下で笑わせた客 ${h.cheap}　評判 ${h.trust > 0 ? '+' : ''}${h.trust}</p>`;
  return `<div class="card ledger"><h3>店の帳面</h3>${rows.map(row).join('')}</div>`;
};

// ── 章のあいだ：季節が変わり、店が少し育つ。売上で、店長と仕入れ会議 ──
const interlude = r => {
  const T = NLS.COMMON.shop, fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
  E.save('chapter'); bgm('makanai');
  drawShop(); ui.clearGuests(); ui.clearGlasses();
  // 店の変化：育ったものを、ひとつずつ灯すように見せる
  const bottle = (c, i) => `<svg class="g-btl" style="animation-delay:${.5 + i * .12}s" viewBox="-8 -54 16 56" width="14" height="40"><use href="#btl" fill="${c}"/></svg>`;
  const rows = [];
  if (r.added) rows.push({ k: 'up', ico: ['#7a2b14', '#d8cf8e', '#1f3a22'].slice(0, Math.min(3, r.added * 2)).map(bottle).join(''), t: fill(T.shelf, { n: r.added }) });
  if (r.gold) rows.push({ k: 'gold', ico: bottle('#1a1410', 3), t: T.gold });
  if (r.buzzUp) rows.push({ k: 'up', ico: '<span class="g-sym">♪</span>', t: fill(T.buzz, { l: r.buzz.label }) });
  rows.push(r.revisit ? { k: '', ico: '<span class="g-sym">☂</span>', t: fill(T.revisit, { n: r.revisit }) } : { k: 'up', ico: '<span class="g-sym">☺</span>', t: T.clean });
  if (!r.added && !r.gold) rows.unshift({ k: '', ico: '<span class="g-sym">…</span>', t: T.none });
  const grew = r.added || r.gold || r.buzzUp;
  const growth = () => `<div class="card growth ${grew ? 'grew' : ''}"><p class="g-kick">ひと月ぶんの、店の変化</p><h3>${esc(grew ? T.grew : T.same)}</h3>
 <div class="g-stats"><div><small>評判</small><b class="g-count" data-to="${r.trust}">${r.trust > 0 ? '+' : ''}${r.trust}</b><span>${r.gain >= 0 ? 'この月 +' : 'この月 '}${r.gain}</span></div>${r.yen != null ? `<div><small>この月の売上</small><b>${fmt(r.yen)}</b></div>` : ''}</div>
 <ul class="g-list">${rows.map((x, i) => `<li class="g-row ${x.k}" style="animation-delay:${.35 + i * .3}s"><span class="g-ico">${x.ico}</span><p>${esc(x.t)}</p></li>`).join('')}</ul></div>`;
  const text = E.story().interlude, bz = r.buzz;
  let bought = null;
  const draw = () => {
    ui.hud(`<span class="date">${E.ch.month}月　${E.ch.seasonLabel}・${E.ch.title}</span>${status()}`);
    const items = NLS.SHOP.items.map(it => {
      const own = E.has(it.id), can = E.canBuy(it.id);
      return `<div class="item ${own ? 'own' : ''}">${NLS.itemArt(it.id)}<div class="item-body"><p><b>${esc(it.name)}</b>　${own ? '店にある' : fmt(it.yen)}</p><p class="hint">${esc(it.effect)}</p>${own ? '' : `<button data-buy="${it.id}" ${can ? '' : 'disabled'}>${can ? '買う' : '売上が足りない'}</button>`}</div></div>`;
    }).join('');
    ui.view(`<div class="fade"><span class="tag">季節が変わる</span>${text ? `<p class="say">${esc(text)}</p>` : ''}
 ${r.resumed ? '' : growth()}
 <div class="card"><h3>町のうわさ：${esc(bz.label)}</h3><p>${esc(bz.text)}</p></div>
 ${bought ? `<div class="card growth grew bought" id="bought">${NLS.itemArt(bought.id, 'big')}<p class="g-kick">店に、新しいものが来た</p><h3>${esc(bought.name)}</h3><p class="say">${esc(bought.say)}</p><p class="hint">${esc(bought.effect)}</p></div>` : ''}
 <div class="card shopping"><h3>仕入れ会議　売上 ${fmt(E.S.cash)}</h3><p class="hint">${esc(T.meeting)}</p>${items}</div>
 ${ui.mainButton('nx', '店へ')}</div>`);
    ui.box.querySelectorAll('[data-buy]:not([disabled])').forEach(b => b.onclick = () => {
      bought = E.buy(b.dataset.buy); if (!bought) return;
      E.save('chapter'); drawShop(); draw();
      const c = $('#bought'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    $('#nx').onclick = () => prologue(0);
  };
  draw(); window.scrollTo({ top: 0 });
  if (!r.resumed) { ui.drawShelf(E.S.shop, r.added, r.gold); countUp(); }
};
// 評判の数字を、0から数え上げる（はじめて見せたときだけ）
const countUp = () => {
  const b = ui.box.querySelector('.g-count'); if (!b) return;
  const to = +b.dataset.to, t0 = performance.now(), dur = 900, sign = v => (v > 0 ? '+' : '') + v;
  const step = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3))); if (b.isConnected) b.textContent = sign(v); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};

// ── 目指すもの：店の鍵、謎の手帳、店長の宿題（data/goals.js） ──
const G = () => NLS.GOAL;
const keyLeft = () => `${esc(G().name)}まで、あと${NLS.CHAPTERS.length - E.ch.id + 1}章`;   // いまの章もふくめて数える
// 宿題の進み具合（数字と、達成・もう無理の印）
const taskState = (t, p) => p.finished || p.done ? '<b class="tk-ok">達成</b>' : p.broken ? '<b class="tk-ng">今月はもう届かない</b>' : `<b>${Math.min(p.have, p.need)} / ${p.need}</b>`;
const taskLine = () => { const t = E.task(); if (!t) return ''; const p = E.taskProgress(t); return `<p class="tk-line"><span>店長の宿題</span>${esc(t.text)}　${taskState(t, p)}</p>`; };
// 章のはじめ：今月の宿題と、鍵まであと何か月
const taskIntro = () => {
  const t = E.task(), first = E.ch.id === 1;
  bgm('shop'); drawHud();
  ui.view(`<div class="fade"><div class="card goal"><p class="g-kick">${first ? '店長との約束' : keyLeft()}</p><h3>${first ? esc(G().promise) : `${E.ch.month}月の、店長の宿題`}</h3>
 ${first ? `<p>${esc(G().text)}</p><p class="tk-head">${E.ch.month}月の、店長の宿題</p>` : ''}<p class="tk-text">${esc(t.text)}</p>
 ${first ? '' : journey()}<p class="hint">章の終わりまでに達成すると、店長から品物と小遣い（${fmt(t.yen)}）がもらえる。下の「手帳」でいつでも見られる。</p></div>
 ${ui.mainButton('nx', first ? '最初の夜へ' : '店を開ける')}</div>`);
  window.scrollTo({ top: 0 }); $('#nx').onclick = () => first && !howtoSeen() ? quickHowto(startDay) : startDay();
};
// 章の終わり：宿題の結果
const taskResult = ({ t, p, fresh }) => `<div class="card goal ${p.finished ? 'won' : ''}"><p class="g-kick">店長の宿題</p><h3>${esc(t.text)}　${taskState(t, p)}</h3>
 ${p.finished ? `<p class="say">${esc(t.say)}</p><p class="hint">もらったもの：${esc(t.gift)}${fresh ? `　小遣い ${fmt(t.yen)}（売上に入った）` : ''}</p>` : `<p class="hint">今月は、届かなかった。店長は何も言わず、コインを一回だけ弾いた。</p>`}</div>`;
// 最後の章の終わり：約束の鍵
const keyCard = () => `<div class="card goal won key"><p class="g-kick">店長との約束</p><h3>🔑 ${esc(G().name)}を、受けとった</h3><p>${esc(G().done)}</p></div>`;

// 一年の道のり：十三の月を一本の道に並べ、どこまで来たかを見せる（章の終わり・章のはじめ・手帳）
// end＝その章を終えたところ（今の章まで灯す）。full＝三つの目標の数字と、笑顔にした客の伸びも出す
const journey = ({ end = false, full = false } = {}) => {
  const S = E.S, chs = NLS.CHAPTERS, n = chs.length, cur = E.ch.id, done = end ? cur : cur - 1;
  const stops = chs.map(c => {
    const k = c.id <= done ? 'on' : c.id === cur ? 'now' : '';
    const star = NLS.TASKS[c.id] ? `<em class="${S.tasks.includes(c.id) ? 'got' : ''}"></em>` : '';
    return `<li class="${k} ${c.final ? 'goal' : ''} ${end && c.id === cur ? 'just' : ''}" title="${esc(chName(c))}　${esc(c.title)}"><span>${c.final ? '🔑' : c.month}</span>${star}</li>`;
  }).join('');
  const pct = Math.max(0, done - 1) / (n - 1) * 100, from = end ? Math.max(0, done - 2) / (n - 1) * 100 : pct;
  const road = `<ol class="road" style="--from:${from}%;--to:${pct}%">${stops}</ol>`;
  const next = end ? E.nextChapter() : null, left = n - done;
  if (!full) return `<div class="journey sm">${road}</div>`;
  const head = E.S.y2 ? '一年を、歩ききった' : end ? (next ? `${chName(E.ch)}まで、きた。鍵まで、あと${left}章` : '一年を、歩ききった') : `いまは${chName(E.ch)}　鍵まで、あと${left}章`;
  const got = E.clues().length, tasks = Object.keys(NLS.TASKS).length, won = S.tasks.length;
  const rows = [...S.hist, ...(end ? [{ id: cur, ...S.cs }] : [])], max = Math.max(5, ...rows.map(h => h.ok));
  const bars = chs.map(c => { const h = rows.find(r => r.id === c.id); return `<i style="--h:${h && h.ok ? Math.max(6, h.ok / max * 100) : 0}%" class="${h ? '' : 'none'}" title="${esc(chName(c))}${h ? `　${h.ok}人` : ''}"></i>`; }).join('');
  const smiles = rows.reduce((a, h) => a + h.ok, 0);
  const meter = (ico, label, v, all, k = '') => `<div class="j-m ${k}"><small>${ico} ${label}</small><b>${v}<span> / ${all}</span></b><i style="--p:${v / all * 100}%"></i></div>`;
  return `<div class="card journey ${end ? 'end' : ''}"><p class="g-kick">一年の道のり${end ? `　${esc(chName(E.ch))}をおえて` : ''}</p><h3>${esc(head)}</h3>${road}
 <div class="j-meters">${meter('🔑', 'おえた章', done, n)}${meter('✎', E.solved() ? '謎はとけた' : '謎の手帳', got, NLS.CLUES.length, E.solved() ? 'solved' : '')}${meter('★', '宿題', won, tasks)}</div>
 ${rows.length ? `<div class="j-bars"><p>笑顔にした客　これまで ${smiles}人</p><div>${bars}</div></div>` : ''}
 ${next ? `<p class="j-next">次は　${next.month}月・${esc(chName(next))}「${esc(next.title)}」</p>` : ''}</div>`;
};

// 謎の手帳に新しいページが増えたら、画面の下に小さく知らせる（押すと手帳が開く）
const toast = $('#toast');
let toastT = null;
const clueToast = list => {
  if (!list || !list.length || !toast) return;
  const c = list[list.length - 1];
  toast.innerHTML = `<b>✎ 手帳に書きこんだ</b><span>${esc(c.solved ? '謎が、とけた' : c.title)}</span>`;
  toast.hidden = false; toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => { toast.hidden = true; }, 5200);
  drawTabs();
};
if (toast) toast.onclick = () => { toast.hidden = true; openTab('diary'); };

// ── 遊び方（はじめての人向け）。ページごとに、ゲームの部品の見本を小さく描く ──
const HOWTO_KEY = 'nls-howto-seen';
const howtoSeen = () => { try { return !!localStorage.getItem(HOWTO_KEY); } catch (e) { return false; } };
const howtoPic = k => {
  const opt = (t, p, cls = '') => `<div class="hx-opt ${cls}">${t}${p ? `<span class="price">${p}</span>` : ''}</div>`;
  if (k === 'shop') return `<div class="hx-shop"><svg viewBox="0 0 40 60" width="46" height="68"><path d="M8 4 h24 q2 20 -12 26 q-14 -6 -12 -26z" fill="#8e1b2e" stroke="#e4cb93" stroke-width="1.5"/><path d="M8 4 h24" stroke="#e4cb93" stroke-width="1.5"/><rect x="19" y="30" width="2" height="20" fill="#e4cb93"/><rect x="11" y="50" width="18" height="2.5" rx="1" fill="#e4cb93"/></svg><p>カウンター5席<br>秋から一年</p></div>`;
  if (k === 'bubble') return `<div class="hx-bub"><div class="bub">注文<i><b style="width:70%;background:#5fbf8a"></b></i></div><div class="hx-face"></div><p class="hx-tap">ここをタップ</p></div>`;
  if (k === 'options') return `<div class="hx-opts">${opt('甲州（山梨・白）', '¥1,000')}${opt('シャブリ（ブルゴーニュ・白）', '¥1,600')}${opt('モンラッシェ（特級の白）', '¥30,000', 'warn')}</div>`;
  if (k === 'ask') return `<div class="hx-opts">${opt('いちごやさくらんぼの香り', '')}${opt('カシスや杉の香り', '', 'out')}${opt('ライチやバラの香り', '', 'out')}<div class="hx-ask">店長に聞く（あと1回）</div><p class="hx-hint">店長「客の靴を見ろ。答えはだいたい足元にある」</p></div>`;
  if (k === 'grow') return `<div class="hx-opts">${opt('黒板メニュー　客が少し長く待つ', '¥8,000')}${opt('真鍮のランプ　チップが入る', '¥20,000')}${opt('路地の看板　客が1人増える', '¥30,000')}</div>`;
  if (k === 'tally') return `<div class="tally hx-tally"><div class="ok"><small>笑って帰った客</small><b>6</b></div><div><small>首をかしげた客</small><b>1</b></div><div class="yen"><small>今夜の売上</small><b>¥8,400</b></div></div>`;
  return `<div class="hx-opts"><p class="hx-story">「何か、元気が出るのください」</p>${opt('「好きな味は？」と聞く', '')}${opt('「何かあったの？」と聞く', '')}</div>`;
};
// はじめての人には、最初の夜の前に一枚だけ（くわしい遊び方は、タイトルと「遊び方・設定」のタブから）
const quickHowto = done => {
  const Q = NLS.COMMON.quick;
  ui.openOv(`<div class="in"><span class="tag">${esc(Q.tag)}</span><p class="rank">${esc(Q.head)}</p>
 <ol class="quick">${Q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="hint">${esc(Q.more)}</p>
 ${ui.mainButton('ovx', Q.btn)}</div>`, () => { try { localStorage.setItem(HOWTO_KEY, '1'); } catch (e) {} done(); });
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
  const close = () => { ui.ov.hidden = true; ui.ov.innerHTML = ''; document.body.classList.remove('ovopen'); try { localStorage.setItem(HOWTO_KEY, '1'); } catch (e) {} done && done(); };
  $('#hxs').onclick = close;
  if (i) $('#hxb').onclick = () => howto(done, i - 1);
};

// ── 無料の章を終えた人へのアンケート（文は data/story/common.js の survey、送り先は js/stats.js） ──
const survey = done => {
  const V = NLS.COMMON.survey, a = {};
  const pick = (k, list) => `<div class="sv-row" data-k="${k}">${list.map(([v, t]) => `<button data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
  ui.openOv(`<div class="in survey"><span class="tag">${esc(V.tag)}</span><p class="rank">${esc(V.head)}</p><p class="hint">${esc(V.lead)}</p>
 <p class="sv-q">${esc(V.fun)}</p>${pick('fun', V.funOpts.map((t, i) => [i + 1, t]))}
 <p class="sv-q">${esc(V.buy.replace('{yen}', yen()))}</p>${pick('buy', V.buyOpts)}
 <p class="sv-q">${esc(V.rec)}</p>${pick('rec', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, n]))}<p class="sv-ends"><span>${esc(V.recLo)}</span><span>${esc(V.recHi)}</span></p>
 <label class="field">${esc(V.note)}<textarea id="sv-note" rows="3" maxlength="500"></textarea></label>
 <p class="hint">${esc(V.privacy)}</p>
 <div class="opts"><button id="sv-send" class="main">${esc(V.send)}</button><button id="sv-skip">${esc(V.skip)}</button></div></div>`);
  ui.ov.querySelectorAll('.sv-row button').forEach(b => b.onclick = () => {
    const row = b.parentNode; a[row.dataset.k] = b.dataset.v;
    row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
  const close = () => { ui.ov.hidden = true; ui.ov.innerHTML = ''; document.body.classList.remove('ovopen'); done(); };
  $('#sv-send').onclick = () => { NLS.stats.survey({ ...a, note: $('#sv-note').value }); ui.openOv(`<div class="in"><p class="rank">${esc(V.thanksHead)}</p><p class="say">${esc(V.thanks)}</p>${ui.mainButton('ovx', V.next)}</div>`, done); };
  $('#sv-skip').onclick = () => { NLS.stats.mark('survey'); close(); };
};

// ── 本編（第4章〜終章）の買い切り。設定は data/store.js、仕組みは js/store.js ──
const ST = () => NLS.STORE, store = NLS.store;
const locked = c => { const id = typeof c === 'number' ? c : c && c.id; return !!id && !store.canPlay(id); };
const yen = () => fmt(store.price());
// 発売記念の値段のときは、定価と期限も添える
const saleNote = () => { const x = store.sale(); if (!x) return ''; const [, m, d] = x.until.split('-').map(Number); return `<p class="sale">発売記念　${m}月${d}日まで（そのあとは${fmt(x.regular)}）</p>`; };
// 第3章を終えたところ（または本編のセーブから続けようとしたとき）
const buyView = next => {
  bgm('makanai'); ui.clearGuests(); ui.clearGlasses(); NLS.stats.hit('buyview');
  ui.hud(next ? `<span class="date">${next.month}月　${esc(next.seasonLabel)}・${esc(next.title)}</span>` : '');
  const paid = NLS.CHAPTERS.filter(c => c.id >= ST().paidFrom && c.id <= ST().paidTo);
  ui.view(`<div class="fade"><span class="tag">ここから本編</span>
 <p class="say">${esc(ST().scene)}</p>
 <div class="card goal buy"><p class="g-kick">本編　${esc(chName(paid[0]))}から${esc(chName(paid[paid.length - 1]))}まで</p><h3>${yen()}　一度買えば、ずっと遊べる</h3>${saleNote()}
 <p>${esc(ST().pitch)}</p>
 <ul class="buy-hooks">${ST().hooks.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
 <details class="buy-more"><summary>十の章の一覧を見る</summary><ul class="buy-chs">${paid.map(c => `<li><b>${esc(chName(c))}</b>　${c.month}月　${esc(c.title)}</li>`).join('')}</ul></details>
 <p class="hint">ここまでの評判・売上・手帳は、そのまま続きます。登録はいりません。支払いは Stripe（カード・Apple Pay・Google Pay）。支払いのあと、この店に戻ってきます。</p></div>
 <div class="opts"><button id="restore">前に買った（購入を復元）</button><button id="back">タイトルへ</button></div>
 ${ui.mainButton('buy', `本編を買う（${yen()}）`)}
 <p class="note"><a href="${esc(ST().legal)}" target="_blank" rel="noopener">特定商取引法に基づく表記</a></p></div>`);
  window.scrollTo({ top: 0 });
  $('#buy').onclick = () => { NLS.stats.hit('buyclick'); store.buy(); };
  $('#restore').onclick = () => restoreOv(() => next && !locked(next) ? title() : null);
  $('#back').onclick = title;
};
// 購入を復元：買ったときのメールアドレスと、Stripe から届いたレシートの「領収書番号」
const restoreOv = (done, msg = '') => {
  ui.openOv(`<div class="in"><p class="rank">購入を復元する</p>
 <p>別のスマホやブラウザで買った本編を、ここでも開けます。買ったときに届いたレシートのメールを見てください。</p>
 <label class="field">メールアドレス<input id="r-mail" type="email" autocomplete="email" inputmode="email"></label>
 <label class="field">領収書番号（レシートにある「1234-5678」のような番号）<input id="r-no" inputmode="numeric" autocomplete="off"></label>
 ${msg ? `<p class="err">${esc(msg)}</p>` : ''}
 <div class="opts"><button id="r-go" class="main">復元する</button><button id="ovx">やめる</button></div></div>`);
  $('#r-go').onclick = async () => {
    const mail = $('#r-mail').value.trim(), no = $('#r-no').value.trim();
    if (!mail || !no) return;
    $('#r-go').disabled = true; $('#r-go').textContent = '確かめています…';
    try { await store.restore(mail, no); closeOv(); ui.openOv(`<div class="in"><p class="rank">本編が開きました</p><p class="say">おかえりなさい。店長が、黙ってグラスを磨いている。</p>${ui.mainButton('ovx', '店に戻る')}</div>`, () => { done ? done() : null; drawTabs(); }); }
    catch (e) { restoreOv(done, e.msg || '見つかりませんでした。メールアドレスと領収書番号を確かめてください。'); }
  };
};
const closeOv = () => { ui.ov.hidden = true; ui.ov.innerHTML = ''; document.body.classList.remove('ovopen'); };
// 支払いから戻ってきたとき
const thanks = () => ui.openOv(`<div class="in"><p class="rank">ありがとうございます</p>
 <p class="say">本編が開きました。\n店長「……冬が来るぞ。コートを出しておけ」</p>
 <p class="hint">支払いのレシートが Stripe からメールで届きます。別のスマホで遊ぶときは、そのメールの領収書番号で「購入を復元」できます。</p>${ui.mainButton('ovx', '店に戻る')}</div>`);
// 遊び方・設定タブの、本編のカード
const storeCard = () => {
  if (!store.on) return '';
  const own = store.owned();
  return `<div class="card" style="margin-top:14px"><h3>本編（第${ST().paidFrom}章〜終章）　${own ? '購入済み' : yen()}</h3>
 <p>${own ? `ありがとうございます。${store.email() ? `（${esc(store.email())}）` : ''}` : `第${ST().freeUpTo}章までは無料です。続きは一度買えば、ずっと遊べます。`}</p>
 <div class="opts">${own ? '' : `<button id="t-buy">本編を買う（${yen()}）</button>`}<button id="t-restore">購入を復元する</button></div>
 <p class="note"><a href="${esc(ST().legal)}" target="_blank" rel="noopener">特定商取引法に基づく表記</a></p></div>`;
};
const storeButtons = () => {
  const b = $('#t-buy'); if (b) b.onclick = () => { NLS.stats.hit('buyclick'); store.buy(); };
  const r = $('#t-restore'); if (r) r.onclick = () => restoreOv(() => helpTab());
};

// ── タイトルとプロローグ ──
const title = () => {
  const t = NLS.COMMON.title, saved = E.loadSave();
  clearInterval(timer); E.reset(); bgm('shop'); drawShop(); ui.clearGuests(); ui.clearGlasses(); ui.hud('');
  // 章を飛ばすボタンは作る人の確認用。アドレスの最後に ?dev=1 をつけたときだけ出す
  const dev = /[?&]dev=1\b/.test(location.search);
  const jumps = !dev ? '' : NLS.CHAPTERS.filter(c => c.id > 1 && !locked(c)).map(c => `<button data-j="${c.id}">${chName(c)}から試す（試作用：前の章まで評判+${6 * (c.id - 1)}、2人まちがえた状態）</button>`).join('');
  ui.view(`<div class="fade"><div class="titlebox"><p class="who">${esc(t.kicker)}</p><h1>${t.lines.map(esc).join('<br>')}</h1>${t.sub ? `<p class="sub">${esc(t.sub)}</p>` : ''}</div><p class="dim">${t.lead.map(esc).join('<br>')}</p>
 <div class="opts"><button id="howto" class="howto-btn">はじめての方へ　<b>遊び方を見る</b></button></div>
 ${saved ? `<div class="card"><h3>続きのデータ</h3><p>${esc(savedLabel(saved))}</p><p class="hint">評判 ${saved.S.trust > 0 ? '+' : ''}${saved.S.trust}　売上 ${fmt(saved.S.cash != null ? saved.S.cash : saved.S.yen)}</p></div>` : ''}
 ${ui.mainButton('go', saved ? '続きから' : 'はじめる')}
 <div class="opts" style="margin-top:8px">${saved ? '<button id="new">はじめから（続きのデータは消える）</button>' : ''}${jumps}</div>${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}</div>`);
  // はじめての人は、「はじめる」の前に遊び方を見せる（一度見たら出さない）
  $('#go').onclick = () => saved && locked(saved.S.chapter) ? buyView(NLS.CHAPTERS.find(c => c.id === saved.S.chapter)) : saved ? resume(saved) : prologue(0);
  $('#howto').onclick = () => howto(null);
  if (saved) $('#new').onclick = () => { E.clearSave(); E.reset(); prologue(0); };
  // 二年目の夜から試す（確認用）。注文の六割に会ったことにして始める
  if (dev && NLS.YEAR2) {
    const b = document.createElement('button'); b.id = 'jy2'; b.textContent = '二年目の夜から試す（試作用）';
    b.onclick = () => { E.jumpToChapter(13); E.S.seen = new Set([...E.S.seen].filter(() => Math.random() < .6)); interlude(E.startYear2()); };
    ui.box.querySelector('.opts:last-of-type').append(b);
  }
  ui.box.querySelectorAll('[data-j]').forEach(b => b.onclick = () => interlude(E.jumpToChapter(+b.dataset.j)));
};
// 続きのデータの説明（タイトルに出す）
const savedLabel = d => {
  if (d.S.y2 && NLS.YEAR2) { const c = E.y2Chapter(d.S.y2.m), x = c.days[d.S.day - 1]; return `${c.title}　${c.month}月${d.point === 'chapter' || !x ? 'のはじめから' : `${x.date}日の閉店後から`}`; }
  const ch = NLS.CHAPTERS.find(c => c.id === d.S.chapter), head = `${chName(ch)}「${ch.title}」`;
  if (d.point === 'chapter') return `${head}のはじめから`;
  if (d.point === 'finale') return `${head}の終わりから`;
  if (d.point === 'story2') return `${head}　二つ目の物語の日から`;
  if (d.point === 'exam') return `${head}　一周年の夜（${Math.floor(d.S.ex.i / ch.exam.per) + 1}人目の客から）`;
  if (d.point === 'finale-exam') return `${head}　夏の最後の夜から`;
  const day = ch.days[d.S.day - 1];
  return `${head}　${ch.month}月${day ? day.date : ch.storyDate}日の閉店後から`;
};
const resume = d => {
  const point = E.restore(d);
  drawShop();
  // 章のはじめ＝仕入れ会議の画面から（店の変化はもう見せたので出さない）
  if (point === 'chapter') return interlude({ resumed: true, buzz: E.buzz() });
  if (point === 'finale') return finale();
  if (point === 'story2') return storyDay(1);
  if (point === 'exam') return exam();
  if (point === 'finale-exam') return startDay();
  // 閉店後から：次の日（最後の営業日のあとなら物語の日）へ
  bgm('makanai');
  ui.hud(`<span class="date">${E.ch.month}月　${E.ch.seasonLabel}・${E.ch.title}</span>${status()}`);
  ui.view(`<div class="fade"><span class="tag">続きから</span><p class="say">${esc(E.S.y2 ? NLS.YEAR2.resume : NLS.COMMON.resume)}</p>${ui.mainButton('nx', nextLabel(E.isLastDay()))}</div>`);
  $('#nx').onclick = startDay;
};
const prologue = i => {
  const list = E.story().prologue || [], p = list[i];
  if (!p) return E.task() ? taskIntro() : startDay();
  bgm('shop'); if (E.ch.id === 1 && i === 0) NLS.stats.hit('start');
  const head = i === 0 && E.ch.id > 1 ? `<span class="tag">${chName(E.ch)}　${esc(E.ch.title)}</span>` : '';
  ui.view(`<div class="fade">${head}${p.who ? `<p class="who">${esc(p.who)}</p>` : ''}<p class="say">${esc(p.say)}</p>${ui.mainButton('nx', p.btn)}</div>`);
  $('#nx').onclick = () => prologue(i + 1);
};

// ── 画面下のタブ：店（ゲーム）／復習ノート／帳面／遊び方・設定 ──
// 店以外のタブは、ゲームの上に一枚かぶせて見せる。営業中に開いたら時間を止め、店に戻ると再開する
const tabp = $('#tabp'), tabs = $('#tabs');
const ICON = {
  shop: '<path d="M7 3h10q1 7-5 9-6-2-5-9z M12 12v7 M8 21h8" />',
  notes: '<path d="M6 3h12v18l-6-4-6 4z" />',
  book: '<path d="M4 5q4-2 8 0v15q-4-2-8 0z M12 5q4-2 8 0v15q-4-2-8 0z" />',
  diary: '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z M9 3v18 M12 8h3 M12 11h3" />',
  help: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1" />',
};
const TABS = [['shop', '店'], ['diary', '手帳'], ['notes', '復習ノート'], ['book', '帳面'], ['help', '遊び方・設定']];
let tab = 'shop', held = false;
const drawTabs = () => {
  const n = NLS.notes.list().length, fresh = E.S.clues.length - E.S.clueSeen;
  tabs.innerHTML = TABS.map(([k, label]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${label}</span>${k === 'notes' && n ? `<i>${n}</i>` : ''}${k === 'diary' && fresh > 0 ? `<i class="new">${fresh}</i>` : ''}</button>`).join('');
  tabs.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => openTab(b.dataset.tab));
};
const openTab = k => {
  if (k !== 'shop' && tab === 'shop' && E.D && !E.D.pause) { E.D.pause = true; held = true; }
  if (toast) toast.hidden = true;
  tab = k; drawTabs();
  if (k === 'shop') { tabp.hidden = true; tabp.innerHTML = ''; if (held && E.D) E.D.pause = false; held = false; return; }
  tabp.hidden = false; tabp.scrollTop = 0;
  ({ diary: diaryTab, notes: notesTab, book: bookTab, help: helpTab })[k]();
};
const panel = (head, html) => { tabp.innerHTML = `<div class="fade"><p class="rank">${head}</p>${held ? '<p class="hint">営業中の時間は止まっています。「店」で戻ると続きから。</p>' : ''}${html}</div>`; };
const chLabel = q => { const c = NLS.CHAPTERS.find(c => c.id === q.chapter); return c ? `第${c.id}章　${c.title}` : ''; };
// 問題一枚：誰が何を頼んだか、答え、店長のメモ
const noteCard = (q, extra = '') => `<div class="card note-q"><span class="tag">${esc(chLabel(q))}</span>${extra}
 <p class="who">${esc(q.who)}</p><p class="q-say">${esc(q.say)}</p>
 <p class="q-ans">${q.type === 'bottle' ? '出すべき一杯' : '答え'}：<b>${esc(q.answer)}</b></p>${q.memo ? ui.memo(q.memo) : ''}${markBtn(q.id)}</div>`;
// 手帳：約束（店の鍵）、今月の宿題、謎のページ、店長からもらったもの
const diaryTab = () => {
  const S = E.S, M = NLS.MYSTERY, got = E.clues(), all = NLS.CLUES, solved = E.solved(), t = E.task();
  const seen = S.clueSeen; S.clueSeen = got.length; drawTabs();
  const pages = all.map((c, i) => S.clues.includes(c.id)
    ? `<div class="page ${c.solved ? 'solved' : ''} ${i >= seen && got.indexOf(c) >= seen ? 'fresh' : ''}"><p class="p-no">${i + 1}　${NLS.CHAPTERS.find(x => x.id === c.ch).month}月</p><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p></div>`
    : `<div class="page blank"><p class="p-no">${i + 1}</p><h4>？？？</h4><p>まだ、書いていないページ。</p></div>`).join('');
  const gifts = E.gifts();
  panel('手帳', `${S.y2 ? keyCard() : `<div class="card goal key"><p class="g-kick">店長との約束</p><h3>${esc(G().promise)}</h3><p>${esc(G().text)}</p>
 ${E.ch.final ? '<p class="hint">今月の終わりで、一年になる。</p>' : ''}</div>`}
 ${journey({ full: true })}
 ${t ? `<div class="card goal"><p class="g-kick">${E.ch.month}月の、店長の宿題</p><h3>${esc(t.text)}　${taskState(t, E.taskProgress(t))}</h3><p class="hint">達成すると：${esc(t.gift)}と小遣い ${fmt(t.yen)}</p></div>` : ''}
 <div class="card mystery ${solved ? 'solved' : ''}"><p class="g-kick">謎　${got.length} / ${all.length}ページ</p><h3>${esc(M.title)}</h3><p class="hint">${esc(solved ? M.solvedLead : M.lead)}</p>
 ${got.length ? pages : `<p class="say dim">まだ、何も書いていない。……店長の手元を、よく見ておこう。</p>`}</div>
 <div class="card"><h3>店長からもらったもの（${gifts.length} / ${Object.keys(NLS.TASKS).length}）</h3>${gifts.length ? gifts.map(g => `<p><b>${esc(g.gift)}</b>　<span class="hint">第${g.id}章の宿題</span></p>`).join('') : '<p class="hint">店長の宿題を達成すると、ここに並ぶ。</p>'}</div>`);
};
const notesTab = () => {
  const marks = NLS.notes.list().map(m => E.question(m.id));
  const recent = NLS.notes.recent().filter(r => !NLS.notes.has(r.id));
  panel('復習ノート', `<p class="hint">気になった問題の「☆ あとで復習する」を押すと、ここに集まります。覚えたら「★」を押して外せます。</p>
 ${marks.length ? marks.map(q => noteCard(q)).join('') : '<div class="card"><p>まだ何も入っていません。注文に答えたあとのポップアップや、まかないの時間に出てくる「☆ あとで復習する」から入れられます。</p></div>'}
 ${recent.length ? `<details class="recent"><summary>最近答えた問題（${recent.length}）</summary>${recent.map(r => noteCard(E.question(r.id), r.ok ? '' : '<span class="tag miss">まちがえた</span>')).join('')}</details>` : ''}`);
};
const bookTab = () => {
  const S = E.S, total = NLS.QUESTIONS.filter(q => !q.scene).length;
  panel('帳面', `<div class="tally"><div class="${S.trust > 0 ? 'ok' : S.trust < 0 ? 'ng' : ''}"><small>評判</small><b>${S.trust > 0 ? '+' : ''}${S.trust}</b></div><div><small>いまの章</small><b${E.S.y2 ? ' class="sm"' : ''}>${esc(chName(E.ch))}</b></div>
 <div><small>出会った注文</small><b class="sm">${S.seen.size} / ${total}</b></div><div><small>復習ノート</small><b class="sm">${NLS.notes.list().length}問</b></div><div class="yen"><small>これまでの稼ぎ</small><b>${fmt(S.yen)}</b></div><div class="yen"><small>売上</small><b>${fmt(S.cash)}</b></div></div>
 <p class="hint">${E.S.y2 ? esc(E.ch.title) : `${esc(chName(E.ch))}「${esc(E.ch.title)}」`}　${E.ch.month}月・${esc(E.ch.seasonLabel)}</p>
 <div class="card"><h3>町のうわさ：${esc(E.buzz().label)}</h3><p>${esc(E.buzz().text)}</p><p class="hint">${esc(NLS.COMMON.business.next(S.trust))}</p></div>
 <div class="card"><h3>店の品</h3>${S.own.length ? `<div class="own-items">${NLS.SHOP.items.filter(it => E.has(it.id)).map(it => `<figure>${NLS.itemArt(it.id)}<figcaption>${esc(it.name)}</figcaption></figure>`).join('')}</div>` : '<p>まだ何もない。章のあいだの仕入れ会議で買える。</p>'}</div>${ledger()}`);
};
const helpTab = () => {
  const snd = NLS.sound;
  panel('遊び方・設定', `<div class="opts"><button id="t-howto" class="howto-btn">遊び方を見る（${NLS.COMMON.howto.length}ページ）</button>
 ${snd ? `<button id="t-snd" aria-pressed="${snd.on}">音楽　<b>${snd.on ? 'オン' : 'オフ'}</b></button>` : ''}</div>
 ${storeCard()}
 <div class="card" style="margin-top:14px"><h3>保存について</h3><p>閉店後と章の切り目で、このブラウザに自動で保存されます。復習ノートは保存とは別に残るので、はじめからやり直しても消えません。</p></div>`);
  $('#t-howto').onclick = () => howto(null);
  storeButtons();
  const sb = $('#t-snd'); if (sb) sb.onclick = () => { snd.toggle(); helpTab(); };
};
// 「☆ あとで復習する」はどの画面でも同じ動き
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mark]'); if (!b) return;
  const on = NLS.notes.toggle(b.dataset.mark);
  b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = markLabel(on);
  drawTabs();
});
drawTabs();

// 本編のデータが届いてから（販売前は、その場で読みこむだけ）タイトルへ
NLS.store.ready.then(() => {
  title();
  if (NLS.store.justBought) { NLS.stats.hit('bought'); thanks(); }
  else if (NLS.store.error) ui.openOv(`<div class="in"><p class="rank">お知らせ</p><p class="say">${esc(NLS.store.error)}</p>${ui.mainButton('ovx', '閉じる')}</div>`);
});
})();
