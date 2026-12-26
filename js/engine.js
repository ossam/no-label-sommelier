// ゲームの決まりごと。画面には触らない（描くのは ui.js / main.js）
(() => {
const NLS = window.NLS;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const uniqById = list => [...new Map(list.map(q => [q.id, q])).values()];

const E = NLS.engine = {
  S: null,    // ゲーム全体の状態（章をまたいで持ち越す）
  D: null,    // 今夜の営業の状態
  st: null,   // 物語の日の状態
  ch: null,   // 今の章の設定

  // cash＝売上（画面の呼び方。仕入れ会議で使うと減る。yen は使っても減らない、これまでの稼ぎ）、own＝買った店の品（data/chapters.js の SHOP.items の id）
  reset() { this.S = { chapter: 1, day: 0, yen: 0, cash: 0, own: [], trust: 0, miss: [], seen: new Set(), shop: { shelf: NLS.SHOP.base, gold: false }, cs: this.newStats(0), hist: [], ex: null, tasks: [], clues: [], clueSeen: 0, y2: null }; this.D = null; this.st = null; this.setChapter(1); },
  setChapter(id) { this.S.chapter = id; this.ch = NLS.CHAPTERS.find(c => c.id === id); },
  nextChapter() { return NLS.CHAPTERS.find(c => c.id === this.ch.id + 1) || null; },
  story() { return this.S.y2 ? this.y2Story() : NLS.STORIES[this.ch.id]; },
  // 物語の日。ふつうは一夜（story）、二夜ある章は stories の配列（第11章）。n は何夜目か（0から）
  storyCount() { const s = this.story(); return s.stories ? s.stories.length : 1; },
  storyObj(n = this.st ? this.st.n : 0) { const s = this.story(); return s.stories ? s.stories[n] : s.story; },
  storyDate(n = this.st ? this.st.n : 0) { return this.storyObj(n).date || this.ch.storyDate; },
  // 章ごとの成績。yen=売上、ok=笑って帰った客、push=予算を超えた外れを出した客、cheap=¥1,200以下の一杯で笑わせた客、trust0=章のはじめの評判
  // lost=待ちきれずに帰った客、best=物語の日をいちばんの結末で終えた回数、her=名取さんの偵察に答えた回数、alone=店長のいない夜に笑わせた客（店長の宿題に使う）
  // hist には終わった章の成績が並ぶ（章の終わりの画面で、値段で選ばなくなっていく様子を見せる）
  newStats(trust0) { return { yen: 0, ok: 0, push: 0, cheap: 0, lost: 0, best: 0, her: 0, alone: 0, trust0 }; },
  // 一杯の値段（ボトルの注文だけ。客の質問に答える注文は値段なし）
  price(q, ans) { return q.type === 'bottle' ? (NLS.priceOf(ans) || 0) : 0; },
  // 質問に答える注文の客も、グラスワインを一杯飲んで帰る（店の売上になる）
  HOUSE: 800,

  // ── 店の経営 ──
  // 買った品の効き目を足し合わせる（key は pat / hint / n / tip / food / reg）
  has(id) { return this.S.own.includes(id); },
  perk(key) { return NLS.SHOP.items.filter(it => this.has(it.id)).reduce((n, it) => n + (it[key] || 0), 0); },
  canBuy(id) { const it = NLS.SHOP.items.find(it => it.id === id); return !!it && !this.has(id) && this.S.cash >= it.yen; },
  buy(id) { if (!this.canBuy(id)) return null; const it = NLS.SHOP.items.find(it => it.id === id); this.S.cash -= it.yen; this.S.own.push(id); return it; },
  // 町のうわさ。評判で決まり、客足と常連の来やすさが変わる
  buzz(trust = this.S.trust) { return NLS.SHOP.buzz.filter(b => trust >= b.trust).pop(); },
  // 今夜寄る常連（いなければ null）。前の章までの物語の客から一人
  pickRegular() {
    const p = Math.min(.9, this.buzz().reg + (this.buzz().reg ? this.perk('reg') : 0));
    const list = (NLS.REGULARS || []).filter(r => r.ch < this.ch.id);
    if (!list.length || Math.random() >= p) return null;
    const r = pick(list), qs = NLS.QUESTIONS.filter(q => q.chapter === r.ch && !q.scene);
    return qs.length ? { r, q: pick(qs), at: 1 + Math.floor(Math.random() * 2) } : null;
  },

  // ── 問題 ──
  questions() { return NLS.QUESTIONS.filter(q => q.chapter === this.ch.id); },
  orders() { return this.questions().filter(q => !q.scene); },
  allOrders() { return NLS.QUESTIONS.filter(q => !q.scene); },
  // まだ会っていない注文の数（終章の総ざらいで見たカードは、会ったことにする）
  unmet() { const ex = new Set(this.S.ex ? this.S.ex.ids : []); return this.allOrders().filter(q => !this.S.seen.has(q.id) && !ex.has(q.id)).length; },
  question(id) { return NLS.QUESTIONS.find(q => q.id === id); },
  options(q) { const o = [q.answer, ...q.wrong]; return q.shuffle === false ? o : shuffle(o); },

  // ── 日付 ──
  isStoryDay() { return this.S.day > this.ch.days.length; },
  date() { const d = this.ch.days[this.S.day - 1]; return d ? d.date : this.storyDate(); },
  isLastDay() { return this.S.day >= this.ch.days.length; },

  // 次の日へ。'day'（営業日）か 'story'（物語の日）を返す。二年目の夜は、三晩で 'month'（次の月へ）
  nextDay() {
    const S = this.S;
    if (S.y2 && this.isLastDay()) return 'month';
    S.day++;
    if (this.isStoryDay()) { this.D = null; return 'story'; }
    const cfg = this.ch.days[S.day - 1];
    const used = new Set(S.miss.map(q => q.id));
    const fresh = this.orders().filter(q => !used.has(q.id));
    // 店の品と町のうわさで、今夜の決まりが少し変わる（cfg は data/chapters.js のまま、tonight に足し算した値）
    const bz = this.buzz(), reg = S.y2 ? this.y2Regular() : this.pickRegular();
    const tonight = { ...cfg, n: Math.max(3, cfg.n + bz.n + this.perk('n')) + (reg ? 1 : 0), pat: cfg.pat + this.perk('pat') };
    this.D = {
      cfg: tonight, base: cfg, buzzN: bz.n, reg, regDone: false, tip: 0, t: 0, next: 1.5, seats: [null, null, null, null, null], sel: null,
      spawned: 0, met: 0, ok: 0, ng: 0, lost: 0, yen: 0, push: 0, cheap: 0, hints: cfg.alone ? 0 : this.ch.hints + this.perk('hint'), pause: false, miss: [],
      // alone：店長が留守の夜（ヒントなし、店長の絵も出ない）
      // まちがえた客は翌日また来る（同じ注文で再挑戦）
      queue: S.miss.filter(q => !q.scene).slice(0, this.ch.revisitMax),
      // まだ見ていない注文を先に、見た注文はあとに。はじめの一本（intro）は、章の最初の夜に先に出し、そのあとは一晩に1つ（introFirst）
      pool: [...this.introFirst(fresh.filter(q => !S.seen.has(q.id)), S.day === 1), ...shuffle(fresh.filter(q => S.seen.has(q.id)))]
    };
    if (S.y2) { S.y2.n++; this.D.pool = this.y2Pool([...used, reg ? reg.q.id : ''], tonight.n); }
    S.miss = [];
    return 'day';
  },

  introFirst(qs, first) {
    const a = shuffle(qs.filter(q => q.tags.includes('intro'))), b = shuffle(qs.filter(q => !q.tags.includes('intro')));
    // 入門ばかりで章のテーマ（シャルドネなど）の注文が出なくならないように、数をしぼる。
    // 最初の夜：第1章は入門から（一晩ぶん）、ほかの章は入門を3つまで。二日目からは、二人目に入門を1つだけ
    const k = first ? (this.ch.id === 1 ? a.length : 3) : 1;
    return first ? [...a.slice(0, k), ...b, ...a.slice(k)] : [...b.slice(0, 1), ...a.slice(0, k), ...b.slice(1), ...a.slice(k)];
  },
  waiting() { return this.D.seats.filter(g => g && !g.served).length; },
  remaining() { return this.D.cfg.n - this.D.spawned; },
  patience(g) { return Math.max(0, 1 - (this.D.t - g.born) / g.pat); },

  spawn() {
    const D = this.D;
    const free = [0, 1, 2, 3, 4].filter(i => !D.seats[i]);
    if (!free.length || D.spawned >= D.cfg.n) return null;
    const i = pick(free);
    // 常連は、二人目か三人目の客として来る
    const regNow = D.reg && !D.regDone && D.spawned >= D.reg.at;
    const fromQueue = !regNow && D.queue.length > 0;
    const q = regNow ? D.reg.q : fromQueue ? D.queue.shift() : D.pool.shift();
    if (!q) return null;
    if (regNow) D.regDone = true;
    // ret：まちがえた客の再来店。'prev'＝前の章から、'yday'＝前の日から
    const ret = fromQueue ? ((this.S.y2 ? this.S.day === 1 : q.chapter !== this.ch.id) ? 'prev' : 'yday') : '';
    D.seats[i] = { q, born: D.t, pat: D.cfg.pat, opts: this.options(q), out: [], hint: null, c: Math.floor(Math.random() * 12), ret: regNow ? '' : ret, reg: regNow ? D.reg.r : null };
    D.spawned++; if (!this.S.seen.has(q.id)) D.met++;   // met：今夜はじめて会った注文
    this.S.seen.add(q.id); if (this.S.y2) this.S.y2.at[q.id] = this.S.y2.n;
    return i;
  },

  // 0.1秒ごとに呼ぶ。起きたことの一覧を返す
  tick() {
    const D = this.D; if (!D || D.pause) return [];
    D.t += .1;
    if (D.cfg.heroine && !D.herDone && D.spawned >= 2) { D.herDone = true; D.pause = true; return [{ type: 'heroine' }]; }
    const ev = [];
    if (D.t >= D.next) {
      const s = this.spawn(); if (s != null) ev.push({ type: 'spawn', seat: s });
      D.next = D.t + D.cfg.gap[0] + Math.random() * (D.cfg.gap[1] - D.cfg.gap[0]);
    }
    D.seats.forEach((g, i) => {
      if (g && !g.served && D.t - g.born >= g.pat) {
        this.S.trust -= 1; D.lost++; this.S.cs.lost++; D.miss.push(g.q); D.seats[i] = null;
        if (D.sel === i) D.sel = null;
        if (this.S.y2) this.y2Answered(g.q.id, false);
        ev.push({ type: 'leave', seat: i });
      }
    });
    if (D.spawned >= D.cfg.n && D.seats.every(g => !g)) ev.push({ type: 'end' });
    return ev;
  },

  select(i) { if (this.D.pause) return false; this.D.sel = i; return true; },

  // 客に出す。結果を返し、時間を止める（closeServe で再開）
  // 出した一杯の値段は、外れでも売上になる（客は飲んで払う）。ただし笑っては帰らない
  // 予算（q.budget）より高い外れは「押しつけ」：売上は跳ねるが、評判は −2
  // 質問に答える注文はグラスワイン一杯分（HOUSE）。笑って帰った客は、店の品しだいでチップやおつまみ代も置いていく
  // 常連（g.reg）はやさしいので、まちがえても評判は減らない。答えられたら評判 +1
  serve(i, ans) {
    const D = this.D, S = this.S, cs = S.cs, g = D.seats[i], q = g.q, ok = ans === q.answer;
    const price = this.price(q, ans), push = !ok && !g.reg && q.budget != null && price > q.budget;
    const glass = q.type === 'bottle' ? 0 : this.HOUSE, tip = ok ? this.perk('tip') + (g.reg ? 500 : 0) : 0, food = ok ? this.perk('food') : 0;
    const total = price + glass + tip + food;
    if (S.y2) this.y2Answered(q.id, ok);
    g.served = true; g.face = ok ? 1 : -1; D.pause = true; D.sel = null;
    S.yen += total; S.cash += total; D.yen += total; cs.yen += total; D.tip += tip + food;
    if (ok) { S.trust += 1; D.ok++; cs.ok++; if (D.cfg.alone) cs.alone++; if (price && price <= 1200) { D.cheap++; cs.cheap++; } }
    else { if (!g.reg) S.trust -= push ? 2 : 1; D.ng++; D.miss.push(q); if (push) { D.push++; cs.push++; } }
    return { ok, q, g, price, push, glass, tip, food, total };
  },
  closeServe(i) { this.D.seats[i] = null; this.D.pause = false; },

  canHint(g) { return this.D.hints > 0 && !g.out.length; },
  useHint(i) {
    const g = this.D.seats[i]; if (!this.canHint(g)) return;
    this.D.hints--;
    g.out = shuffle(g.q.wrong).slice(0, 2);
    g.hint = g.q.hint || pick(NLS.COMMON.hints);
  },

  // ヒロインの偵察
  heroineQuestion() { return this.questions().find(q => q.scene === 'heroine'); },
  heroineAnswer(ans) {
    const q = this.heroineQuestion(), ok = ans === q.answer;
    this.S.trust += ok ? 2 : -1;
    if (ok) this.S.cs.her++;
    if (!ok) this.D.miss.push(q);
    return ok;
  },
  resume() { this.D.pause = false; },

  // 閉店。まかないの時間に見せる内容を返す
  endDay() {
    const d = this.D; this.D = null;
    this.S.miss = d.miss;
    return { day: d, miss: uniqById(d.miss), date: this.date(), makanai: this.story().makanai[this.S.day - 1], last: this.isLastDay() };
  },

  // ── 物語の日 ──
  startStory(n = 0) { this.st = { n, i: 0, d: 0, cards: [] }; },
  storyStep() { return this.storyObj().steps[this.st.i]; },
  // 選択肢を選ぶ。{ pre: 次の場面の前に出す文, face } か、最後なら { ending }
  // クイズは ans（選んだ選択肢の文字）で判定する。選択肢は並べ替えて出すので、番号では決めない
  storyChoose(idx, ans) {
    const st = this.st, s = this.storyStep();
    if (s.quiz) {
      const q = this.question(s.quiz), ok = ans === q.answer;
      if (ok) st.d++;
      st.cards.push(q.memo); st.i++;
      return { pre: ok ? q.ok : q.ng };
    }
    const c = s.ch[idx];
    if (s.final) return { ending: this.storyEnding(c.k) };
    st.d += c.d || 0; st.i++;
    return { pre: c.r || '', face: c.d > 0 ? 1 : c.d < 0 ? -1 : null };
  },
  // ── 終章の総ざらい（chapters の exam、data/story/ch13.js の exam） ──
  // 物語の客が一人ずつ、自分の章の注文から per 枚ずつ出す。S.ex に進み具合を持つ（セーブに入る）
  // ids＝出す注文の順、i＝次に出す番号、ok＝答えられた数、by＝章ごとの答えられた数、miss＝まちがえた注文
  examGuests() { return this.story().exam; },
  startExam() {
    const per = this.ch.exam.per, ids = [];
    this.examGuests().forEach(g => shuffle(NLS.QUESTIONS.filter(q => q.chapter === g.ch && !q.scene)).slice(0, per).forEach(q => ids.push(q.id)));
    this.S.ex = { ids, i: 0, ok: 0, by: {}, miss: [] };
  },
  examTotal() { return this.S.ex.ids.length; },
  examGuestIndex() { return Math.floor(this.S.ex.i / this.ch.exam.per); },
  examQ() { return this.question(this.S.ex.ids[this.S.ex.i]); },
  examAnswer(ans) {
    const ex = this.S.ex, q = this.examQ(), ok = ans === q.answer;
    ex.by[q.chapter] = (ex.by[q.chapter] || 0) + (ok ? 1 : 0);
    if (ok) ex.ok++; else ex.miss.push(q.id);
    ex.i++;
    return { ok, q, guestDone: ex.i % this.ch.exam.per === 0 };
  },
  examDone() { return !!this.S.ex && this.S.ex.i >= this.S.ex.ids.length; },

  // ── 章が変わる ──
  // そこまでの評判で棚を育てる。{ added＝増えたボトル, gold＝金色の一本が来たか } を返す
  growShop() {
    const S = this.S, before = { ...S.shop }, got = NLS.SHOP.steps.filter(s => S.trust >= s.trust);
    S.shop = {
      shelf: Math.max(before.shelf, NLS.SHOP.base + got.reduce((n, s) => n + (s.shelf || 0), 0)),
      gold: before.gold || got.some(s => s.gold)
    };
    return { added: S.shop.shelf - before.shelf, gold: S.shop.gold && !before.gold };
  },
  // 次の章へ進め、そこまでの評判で店を育てる。章のあいだの画面に出す内容を返す
  advanceChapter() {
    const S = this.S, next = this.nextChapter(), trust0 = S.cs.trust0, yen = S.cs.yen;
    S.hist.push({ id: this.ch.id, ...S.cs, trust: S.trust - S.cs.trust0 });
    S.cs = this.newStats(S.trust);
    this.setChapter(next.id); S.day = 0;
    const grown = this.growShop();
    return {
      trust: S.trust, gain: S.trust - trust0, yen, ...grown,
      buzz: this.buzz(), buzzUp: this.buzz().trust > this.buzz(trust0).trust,
      revisit: Math.min(S.miss.filter(q => !q.scene).length, this.ch.revisitMax)
    };
  },
  // ── 二年目の夜（終章のあとの、終わりのない営業日。設定と台詞は data/story/ch13.js の YEAR2） ──
  // S.chapter は 13 のまま、this.ch を「今月」の設定に差しかえる。一か月は三晩で、そのあと次の月へ
  // S.y2：m＝何か月目か（0＝二年目の九月）、n＝これまでの夜の数、bad＝まちがえたままの注文、at＝注文ごとに最後に会った夜、
  //       done＝ぜんぶの注文に会った、trust0 / yen0＝月のはじめの評判と稼ぎ
  y2Chapter(m) {
    const Y = NLS.YEAR2, month = (8 + m) % 12 + 1, y = 2 + Math.floor(m / 12), c = NLS.CHAPTERS.find(c => c.month === month);
    return { id: 14, y2: true, home: c.id, title: `${['', '', '二', '三', '四', '五', '六', '七', '八', '九', '十'][y] || y}年目の夜`, season: c.season, seasonLabel: c.seasonLabel, month,
      days: Y.days.map(date => ({ date, ...Y.night })), hints: Y.hints, revisitMax: Y.revisitMax };
  },
  y2Story() {
    const Y = NLS.YEAR2, { m, n } = this.S.y2, own = m < 12 ? Y.months[this.ch.month] : null, line = Y.makanai[Math.max(0, n - 1 - Math.floor((n - 1) / 3) * (own ? 1 : 0)) % Y.makanai.length];
    return { interlude: own ? own.open : Y.later[m % Y.later.length], makanai: [line, line, own ? own.close : line] };
  },
  startYear2() {
    const S = this.S, ex = S.ex || { ids: [], miss: [] };
    S.cs = this.newStats(S.trust); S.miss = []; S.day = 0;   // 終章は営業日がないので、帳面（hist）には残さない
    ex.ids.forEach(id => S.seen.add(id));
    S.y2 = { m: 0, n: 0, bad: ex.miss.slice(), at: {}, done: false, trust0: S.trust, yen0: S.yen };
    this.ch = this.y2Chapter(0);
    return { resumed: true, buzz: this.buzz() };
  },
  // 次の月へ。章のあいだの画面（advanceChapter）と同じ形で返す
  nextMonth() {
    const S = this.S, y = S.y2, gain = S.trust - y.trust0, yen = S.yen - y.yen0, up = this.buzz().trust > this.buzz(y.trust0).trust;
    y.m++; y.trust0 = S.trust; y.yen0 = S.yen; S.day = 0; this.ch = this.y2Chapter(y.m);
    return { trust: S.trust, gain, yen, ...this.growShop(), buzz: this.buzz(), buzzUp: up, revisit: Math.min(S.miss.length, this.ch.revisitMax) };
  },
  y2Answered(id, ok) { const y = this.S.y2; y.bad = y.bad.filter(x => x !== id); if (!ok) y.bad.push(id); },
  // 今月に出してよい注文（季節の注文は、元の章の月だけ）
  y2Orders() { const s = new Set(NLS.YEAR2.seasonal); return this.allOrders().filter(q => !s.has(q.id) || q.chapter === this.ch.home); },
  // 今夜の注文の順。まだ会っていない注文が先（今月だけの季節の注文は、三晩に分けて必ず）、三人目に、まちがえたままの注文を一つ
  // ぜんぶ会ったら、まちがえたままの注文、それから、会ったのがいちばん古い注文
  y2Pool(skip, n) {
    const S = this.S, y = S.y2, no = new Set(skip), all = shuffle(this.y2Orders().filter(q => !no.has(q.id))), s = new Set(NLS.YEAR2.seasonal);
    const fresh = all.filter(q => !S.seen.has(q.id)), sea = fresh.filter(q => s.has(q.id)), rest = fresh.filter(q => !s.has(q.id));
    const k = Math.min(n, Math.ceil(sea.length / (this.ch.days.length - S.day + 1)));
    const a = [...shuffle([...sea.slice(0, k), ...rest.slice(0, Math.max(0, n - k))]), ...rest.slice(Math.max(0, n - k)), ...sea.slice(k)];
    const met = all.filter(q => S.seen.has(q.id)), bad = met.filter(q => y.bad.includes(q.id));
    const old = met.filter(q => !y.bad.includes(q.id)).sort((p, q) => (y.at[p.id] || 0) - (y.at[q.id] || 0));
    return [...a.slice(0, 2), ...bad.slice(0, 1), ...a.slice(2), ...bad.slice(1), ...old];
  },
  // 今夜寄る常連。まだ会っていない注文があれば、それを持ってくる
  y2Regular() {
    const Y = NLS.YEAR2, p = Math.min(.9, Math.max(Y.reg, this.buzz().reg) + this.perk('reg')), S = this.S;
    if (Math.random() >= p) return null;
    const r = pick(NLS.REGULARS), no = new Set(S.miss.map(q => q.id)), qs = this.y2Orders().filter(q => q.chapter === r.ch && !no.has(q.id)), fresh = qs.filter(q => !S.seen.has(q.id));
    return qs.length ? { r, q: pick(fresh.length ? fresh : qs), at: 1 + Math.floor(Math.random() * 2) } : null;
  },
  // ぜんぶの注文に会ったか。はじめて達した夜だけ true
  y2Complete() { const y = this.S.y2; if (!y || y.done || this.unmet()) return false; y.done = true; return true; },

  // 試作用：第n章から始める（前の章までで評判を章ごとに+6、前の章で2人まちがえた状態）
  jumpToChapter(n) {
    this.reset(); const S = this.S;
    const before = NLS.QUESTIONS.filter(q => q.chapter < n && !q.scene);
    S.trust = 6 * (n - 1);
    S.yen = S.cash = 15000 * (n - 1);
    S.cs = this.newStats(S.trust);
    before.forEach(q => S.seen.add(q.id));
    S.clues = this.pastClues(n, 0, 'chapter'); S.clueSeen = S.clues.length;
    S.miss = shuffle(before.filter(q => q.chapter === n - 1)).slice(0, 2);
    this.setChapter(n - 1);
    const r = this.advanceChapter(); S.hist = [];   // 試作の近道では、前の章の成績は残さない
    return r;
  },

  // ── 目指すもの（data/goals.js）：店の鍵、謎の手帳、店長の宿題 ──
  // 店の鍵まで、あと何か月（終章の月を含めて数える）
  monthsLeft() { return (NLS.GOAL.lastMonth - this.ch.month + 12) % 12 + 1; },
  // 謎の手帳。at（'day1'〜'day3' / 'story' / 'finale'）の時に増えるページを足し、新しく増えたページを返す
  addClues(at) {
    const S = this.S, got = (NLS.CLUES || []).filter(c => c.ch === this.ch.id && c.at === at && !S.clues.includes(c.id));
    got.forEach(c => S.clues.push(c.id));
    return got;
  },
  clues() { return (NLS.CLUES || []).filter(c => this.S.clues.includes(c.id)); },
  solved() { return this.clues().some(c => c.solved); },
  // 手帳の追加より前のセーブには clues がない。章と日付から、もう気づいているはずのページを数える
  // point が 'finale' 以降なら、その章の物語の日と章の終わりのページも
  pastClues(chapter, day, point) {
    const late = ['finale', 'story2', 'exam', 'finale-exam'].includes(point);
    return (NLS.CLUES || []).filter(c => c.ch < chapter || (c.ch === chapter && (/^day/.test(c.at) ? +c.at.slice(3) <= day : late))).map(c => c.id);
  },
  // 店長の宿題。今の章の宿題と、その進み具合 { have, need, done, broken }（broken＝もう達成できない）
  task() { return (NLS.TASKS || {})[this.ch.id] || null; },
  taskProgress(t = this.task()) {
    if (!t) return null;
    const cs = this.S.cs, n = t.n;
    const v = { ok: cs.ok, best: cs.best, cheap: cs.cheap, her: cs.her, alone: cs.alone, trust: this.S.trust - cs.trust0, nopush: cs.ok, nolost: cs.ok, clean: cs.ok }[t.kind] || 0;
    const broken = (t.kind === 'nopush' && cs.push > 0) || (t.kind === 'nolost' && cs.lost > 0) || (t.kind === 'clean' && (cs.push > 0 || cs.lost > 0));
    return { have: Math.max(0, v), need: n, done: !broken && v >= n, broken, finished: this.S.tasks.includes(this.ch.id) };
  },
  // 章の終わりに宿題を見る。はじめて達成したら、小遣いを売上に足す。{ t, p, fresh } を返す
  finishTask() {
    const t = this.task(); if (!t) return null;
    const p = this.taskProgress(t), fresh = p.done && !this.S.tasks.includes(this.ch.id);
    if (fresh) { this.S.tasks.push(this.ch.id); this.S.cash += t.yen; this.S.yen += t.yen; }
    return { t, p: { ...p, finished: p.finished || fresh }, fresh };
  },
  // もらった品の一覧（章の順）
  gifts() { return this.S.tasks.slice().sort((a, b) => a - b).map(id => ({ id, ...NLS.TASKS[id] })).filter(t => t.gift); },

  // ── セーブ（ブラウザに保存） ──
  // point：どこから再開するか。'day'＝閉店後（次は翌日か物語の日）、'chapter'＝章のはじめ、'finale'＝章の終わり、'story2'＝二夜目の物語の日のはじめ、'exam'＝終章の総ざらいの、客を迎えるところ
  SAVE_KEY: 'nls-save-v1',
  save(point) {
    const S = this.S;
    const data = { v: 1, point, at: Date.now(), S: { ...S, miss: S.miss.map(q => q.id), seen: [...S.seen] } };
    try { localStorage.setItem(this.SAVE_KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
  },
  loadSave() {
    try {
      const d = JSON.parse(localStorage.getItem(this.SAVE_KEY));
      if (!d || d.v !== 1 || !NLS.CHAPTERS.some(c => c.id === d.S.chapter)) return null;
      return d;
    } catch (e) { return null; }
  },
  clearSave() { try { localStorage.removeItem(this.SAVE_KEY); } catch (e) {} },
  restore(d) {
    this.reset(); const S = this.S, x = d.S;
    this.setChapter(x.chapter);
    Object.assign(S, { day: x.day, yen: x.yen, trust: x.trust, shop: { ...S.shop, ...x.shop } });
    // 店の経営より前のセーブには cash / own がない。それまでの売上を cash に、吊るしのグラス（rack）は買ったことにする
    S.cash = x.cash ?? x.yen ?? 0;
    S.own = x.own || (x.shop && x.shop.rack ? ['glass'] : []);
    // 値段の仕組みより前のセーブには cs / hist がない。そのときは今の評判から数え始める
    S.cs = { ...this.newStats(x.trust), ...(x.cs || {}) }; S.hist = x.hist || []; S.ex = x.ex || null;
    // 目指すもの（手帳・宿題）より前のセーブには tasks / clues がない。宿題はなし、手帳はもう気づいたはずのページから
    S.tasks = x.tasks || [];
    S.clues = x.clues || this.pastClues(x.chapter, x.day, d.point);
    S.clueSeen = x.clueSeen ?? S.clues.length;
    S.miss = (x.miss || []).map(id => this.question(id)).filter(Boolean);
    S.seen = new Set((x.seen || []).filter(id => this.question(id)));
    // 二年目の夜のセーブ。今月の設定に差しかえる
    if (x.y2 && NLS.YEAR2) { S.y2 = { ...x.y2, bad: (x.y2.bad || []).filter(id => this.question(id)) }; this.ch = this.y2Chapter(S.y2.m); }
    return d.point;
  },
  storyEnding(k) {
    const e = this.storyObj().endings.find(e => e.k === k && this.st.d >= (e.minD ?? -Infinity));
    this.S.trust += e.trust;
    // いちばんの結末（その夜の結末でいちばん評判が上がるもの）なら、店長の宿題に数える
    if (e.trust > 0 && e.trust === Math.max(...this.storyObj().endings.map(x => x.trust))) this.S.cs.best++;
    return { ...e, cards: this.st.cards };
  }
};
E.reset();
})();
