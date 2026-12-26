// 問題データの点検と、教本分野タグごとの問題数の集計
// 使い方：node tools/check-data.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="(data\/[^"]+)"><\/script>/g)].map(m => m[1]);
// 第4章〜終章（本編）は index.html に書かず js/store.js が読みこむので、data/story と data/questions の残りも足す
const chs = fs.readdirSync(path.join(root, 'data/questions')).filter(f => /^ch\d+\.js$/.test(f)).sort();
for (const f of chs) for (const d of ['story', 'questions']) { const p = `data/${d}/${f}`; if (!files.includes(p) && fs.existsSync(path.join(root, p))) files.push(p); }
const ctx = { window: {} }; ctx.NLS = ctx.window.NLS = {}; vm.createContext(ctx);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/window\.NLS = window\.NLS \|\| \{\};/, ''), ctx, { filename: f });
const { TAGS, QUESTIONS, CHAPTERS, STORIES } = ctx.NLS;

const errors = [], ids = new Set();
for (const q of QUESTIONS) {
  const at = q.id || '(idなし)';
  if (!q.id) errors.push(`${at}: id がない`);
  else if (ids.has(q.id)) errors.push(`${at}: id が重複している`); else ids.add(q.id);
  if (!['bottle', 'answer'].includes(q.type)) errors.push(`${at}: type は bottle か answer`);
  if (!CHAPTERS.some(c => c.id === q.chapter)) errors.push(`${at}: chapter ${q.chapter} が data/chapters.js にない`);
  if (!(q.level >= 1 && q.level <= 5)) errors.push(`${at}: level は 1〜5`);
  if (!q.tags || !q.tags.length) errors.push(`${at}: tags がない`);
  for (const t of q.tags || []) if (!TAGS[t]) errors.push(`${at}: タグ「${t}」が data/tags.js にない`);
  if (!q.scene && (q.wrong || []).length !== 3) errors.push(`${at}: 営業日の注文は誤答が3つ`);
  if ((q.wrong || []).includes(q.answer)) errors.push(`${at}: 誤答に正解が混じっている`);
  for (const k of ['who', 'say', 'answer', 'ok', 'ng']) if (!q[k]) errors.push(`${at}: ${k} がない`);
  if (!q.memo || !q.memo.title || !q.memo.body) errors.push(`${at}: memo { title, body } がない`);
  // 値段と予算（data/prices.js）。ボトルの注文は、選択肢すべてに値段があり、予算は正解の値段以上
  if (q.type === 'bottle' && !q.scene) {
    for (const o of [q.answer, ...(q.wrong || [])]) if (ctx.NLS.priceOf(o) == null) errors.push(`${at}: 「${o}」の値段が data/prices.js にない`);
    if (!(q.budget > 0)) errors.push(`${at}: budget（客の予算）がない`);
    else if (q.budget < ctx.NLS.priceOf(q.answer)) errors.push(`${at}: 予算 ${q.budget} が正解の値段 ${ctx.NLS.priceOf(q.answer)} より安い`);
  }
}
for (const c of CHAPTERS) {
  const s = STORIES[c.id];
  if (!s) { errors.push(`第${c.id}章: data/story に台詞がない`); continue; }
  if ((s.makanai || []).length < c.days.length) errors.push(`第${c.id}章: まかないの台詞が営業日の数より少ない`);
  for (const sy of s.stories || [s.story]) for (const st of sy.steps) if (st.quiz && !ids.has(st.quiz)) errors.push(`第${c.id}章: 物語のクイズ ${st.quiz} が問題データにない`);
  if (c.exam) for (const g of s.exam || []) { const n = QUESTIONS.filter(q => q.chapter === g.ch && !q.scene).length; if (n < c.exam.per) errors.push(`第${c.id}章: 総ざらいの客 ${g.name} の章の注文が ${n} 問しかない`); }
  if (c.exam && !(s.exam || []).length) errors.push(`第${c.id}章: 総ざらいの客（exam）がない`);
  const orders = QUESTIONS.filter(q => q.chapter === c.id && !q.scene).length, need = Math.max(...c.days.map(d => d.n));
  if (orders < need) errors.push(`第${c.id}章: 注文が ${orders} 問しかない（一晩 ${need} 人に足りない）`);
}

// 二年目の夜（data/story/ch13.js の YEAR2）：十二の月の台詞がそろっているか
const Y = ctx.NLS.YEAR2;
if (!Y) errors.push('YEAR2 がない');
else for (let m = 1; m <= 12; m++) if (!Y.months[m] || !Y.months[m].open || !Y.months[m].close) errors.push(`二年目の夜: ${m}月の台詞がない`);

console.log(`問題 ${QUESTIONS.length} 問（章 ${CHAPTERS.length}）\n\n教本分野タグごとの問題数`);
for (const [k, label] of Object.entries(TAGS)) {
  const n = QUESTIONS.filter(q => (q.tags || []).includes(k)).length;
  console.log(`  ${String(n).padStart(3)}  ${label}${n ? '' : '  ← まだない'}`);
}
if (errors.length) { console.log(`\n問題あり（${errors.length}件）`); errors.forEach(e => console.log('  - ' + e)); process.exit(1); }
console.log('\n問題なし');
