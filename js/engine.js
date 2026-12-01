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

  reset() { this.S = { chapter: 1, day: 0, yen: 0, trust: 0, miss: [], seen: new Set(), shop: { shelf: NLS.SHOP.base, rack: false, gold: false } }; this.D = null; this.st = null; this.setChapter(1); },
  setChapter(id) { this.S.chapter = id; this.ch = NLS.CHAPTERS.find(c => c.id === id); },
  nextChapter() { return NLS.CHAPTERS.find(c => c.id === this.ch.id + 1) || null; },
  story() { return NLS.STORIES[this.ch.id]; },

  // ── 問題 ──
  questions() { return NLS.QUESTIONS.filter(q => q.chapter === this.ch.id); },
  orders() { return this.questions().filter(q => !q.scene); },
  question(id) { return NLS.QUESTIONS.find(q => q.id === id); },
  options(q) { const o = [q.answer, ...q.wrong]; return q.shuffle === false ? o : shuffle(o); },

  // ── 日付 ──
  isStoryDay() { return this.S.day > this.ch.days.length; },
  date() { const d = this.ch.days[this.S.day - 1]; return d ? d.date : this.ch.storyDate; },
  isLastDay() { return this.S.day >= this.ch.days.length; },

  // 次の日へ。'day'（営業日）か 'story'（物語の日）を返す
  nextDay() {
    const S = this.S; S.day++;
    if (this.isStoryDay()) { this.D = null; return 'story'; }
    const cfg = this.ch.days[S.day - 1];
    const used = new Set(S.miss.map(q => q.id));
    const fresh = this.orders().filter(q => !used.has(q.id));
    this.D = {
      cfg, t: 0, next: 1.5, seats: [null, null, null, null, null], sel: null,
      spawned: 0, ok: 0, ng: 0, lost: 0, yen: 0, hints: this.ch.hints, pause: false, miss: [],
      // まちがえた客は翌日また来る（同じ注文で再挑戦）
      queue: S.miss.filter(q => !q.scene).slice(0, this.ch.revisitMax),
      // まだ見ていない注文を先に、見た注文はあとに
      pool: [...shuffle(fresh.filter(q => !S.seen.has(q.id))), ...shuffle(fresh.filter(q => S.seen.has(q.id)))]
    };
    S.miss = [];
    return 'day';
  },

  waiting() { return this.D.seats.filter(g => g && !g.served).length; },
  remaining() { return this.D.cfg.n - this.D.spawned; },
  patience(g) { return Math.max(0, 1 - (this.D.t - g.born) / g.pat); },

  spawn() {
    const D = this.D;
    const free = [0, 1, 2, 3, 4].filter(i => !D.seats[i]);
    if (!free.length || D.spawned >= D.cfg.n) return null;
    const i = pick(free);
    const fromQueue = D.queue.length > 0;
    const q = fromQueue ? D.queue.shift() : D.pool.shift();
    if (!q) return null;
    // ret：まちがえた客の再来店。'prev'＝前の章から、'yday'＝前の日から
    const ret = fromQueue ? (q.chapter !== this.ch.id ? 'prev' : 'yday') : '';
    D.seats[i] = { q, born: D.t, pat: D.cfg.pat, opts: this.options(q), out: [], hint: null, c: Math.floor(Math.random() * 12), ret };
    D.spawned++; this.S.seen.add(q.id);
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
        this.S.trust -= 1; D.lost++; D.miss.push(g.q); D.seats[i] = null;
        if (D.sel === i) D.sel = null;
        ev.push({ type: 'leave', seat: i });
      }
    });
    if (D.spawned >= D.cfg.n && D.seats.every(g => !g)) ev.push({ type: 'end' });
    return ev;
  },

  select(i) { if (this.D.pause) return false; this.D.sel = i; return true; },

  // 客に出す。結果を返し、時間を止める（closeServe で再開）
  serve(i, ans) {
    const D = this.D, S = this.S, g = D.seats[i], q = g.q, ok = ans === q.answer;
    g.served = true; g.face = ok ? 1 : -1; D.pause = true; D.sel = null;
    if (ok) { const pay = q.type === 'bottle' ? this.ch.pay : 0; S.yen += pay; D.yen += pay; S.trust += 1; D.ok++; }
    else { S.trust -= 1; D.ng++; D.miss.push(q); }
    return { ok, q, g };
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
  startStory() { this.st = { i: 0, d: 0, cards: [] }; },
  storyStep() { return this.story().story.steps[this.st.i]; },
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
  // ── 章が変わる ──
  // 次の章へ進め、そこまでの信用で店を育てる。章のあいだの画面に出す内容を返す
  advanceChapter() {
    const S = this.S, next = this.nextChapter();
    this.setChapter(next.id); S.day = 0;
    const before = { ...S.shop }, got = NLS.SHOP.steps.filter(s => S.trust >= s.trust);
    S.shop = {
      shelf: Math.max(before.shelf, NLS.SHOP.base + got.reduce((n, s) => n + (s.shelf || 0), 0)),
      rack: before.rack || got.some(s => s.rack),
      gold: before.gold || got.some(s => s.gold)
    };
    return {
      trust: S.trust, added: S.shop.shelf - before.shelf,
      rack: S.shop.rack && !before.rack, gold: S.shop.gold && !before.gold,
      revisit: Math.min(S.miss.filter(q => !q.scene).length, this.ch.revisitMax)
    };
  },
  // 試作用：第n章から始める（前の章までで信用を章ごとに+6、前の章で2人まちがえた状態）
  jumpToChapter(n) {
    this.reset(); const S = this.S;
    const before = NLS.QUESTIONS.filter(q => q.chapter < n && !q.scene);
    S.trust = 6 * (n - 1);
    S.yen = NLS.CHAPTERS.filter(c => c.id < n).reduce((y, c) => y + c.pay * 8, 0);
    before.forEach(q => S.seen.add(q.id));
    S.miss = shuffle(before.filter(q => q.chapter === n - 1)).slice(0, 2);
    this.setChapter(n - 1);
    return this.advanceChapter();
  },

  // ── セーブ（ブラウザに保存） ──
  // point：どこから再開するか。'day'＝閉店後（次は翌日か物語の日）、'chapter'＝章のはじめ、'finale'＝章の終わり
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
    S.miss = (x.miss || []).map(id => this.question(id)).filter(Boolean);
    S.seen = new Set((x.seen || []).filter(id => this.question(id)));
    return d.point;
  },
  storyEnding(k) {
    const e = this.story().story.endings.find(e => e.k === k && this.st.d >= (e.minD ?? -Infinity));
    this.S.trust += e.trust;
    return { ...e, cards: this.st.cards };
  }
};
E.reset();
})();
