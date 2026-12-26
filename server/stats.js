// 試遊と発売後の「どこまで遊ばれたか」の記録。名前・メール・IPアドレスは残さない
// Cloudflare Pages の設定 → バインディングで、D1 データベースを変数名 DB として結びつけると動く（なければ何も記録しない）
// 結果は api/stats?key=<STATS_KEY> で見る（STATS_KEY は環境変数。入れていなければ誰にも見えない）
export const EVENTS = ['start', 'night1', 'ch1', 'ch2', 'ch3', 'survey', 'buyview', 'buyclick', 'bought', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11', 'ch12', 'ch13', 'y2'];
export const LABELS = { start: '物語を始めた', night1: '最初の夜を終えた', ch1: '第1章を終えた', ch2: '第2章を終えた', ch3: '第3章を終えた', survey: 'アンケートに答えた', buyview: '購入画面を見た', buyclick: '「本編を買う」を押した', bought: '買った',
  ch4: '第4章を終えた', ch5: '第5章を終えた', ch6: '第6章を終えた', ch7: '第7章を終えた', ch8: '第8章を終えた', ch9: '第9章を終えた', ch10: '第10章を終えた', ch11: '第11章を終えた', ch12: '第12章を終えた', ch13: '終章を終えた', y2: '二年目の夜を始めた' };
export const BUY = { yes: '買いたい', maybe: '迷う', no: '買わない' };

export const setup = db => db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS hits (e TEXT NOT NULL, d TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (e, d))'),
  db.prepare('CREATE TABLE IF NOT EXISTS survey (id INTEGER PRIMARY KEY AUTOINCREMENT, d TEXT NOT NULL, fun INTEGER, buy TEXT, rec INTEGER, note TEXT)')
]);
// 日本時間の日付（YYYY-MM-DD）
export const today = (now = Date.now()) => new Date(now + 9 * 3600e3).toISOString().slice(0, 10);
export const addHit = async (db, e, d = today()) => {
  if (!EVENTS.includes(e)) return false;
  await setup(db);
  await db.prepare('INSERT INTO hits (e, d, n) VALUES (?, ?, 1) ON CONFLICT (e, d) DO UPDATE SET n = n + 1').bind(e, d).run();
  return true;
};
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
export const addSurvey = async (db, a, d = today()) => {
  const fun = int(a.fun, 1, 5), rec = int(a.rec, 0, 10), buy = Object.keys(BUY).includes(a.buy) ? a.buy : null;
  const note = String(a.note || '').trim().slice(0, 500);
  if (fun == null && buy == null && rec == null && !note) return false;
  await setup(db);
  await db.prepare('INSERT INTO survey (d, fun, buy, rec, note) VALUES (?, ?, ?, ?, ?)').bind(d, fun, buy, rec, note).run();
  return true;
};
export const readStats = async db => {
  await setup(db);
  const hits = (await db.prepare('SELECT e, d, n FROM hits ORDER BY d').all()).results || [];
  const survey = (await db.prepare('SELECT d, fun, buy, rec, note FROM survey ORDER BY id DESC LIMIT 500').all()).results || [];
  return { hits, survey };
};

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
// 結果のページ（数字だけの、かんたんな表）
export const page = ({ hits, survey }) => {
  const total = {}; hits.forEach(h => { total[h.e] = (total[h.e] || 0) + h.n; });
  const base = total.start || 0;
  const rows = EVENTS.filter(e => total[e] || ['start', 'night1', 'ch1', 'ch2', 'ch3', 'buyview', 'buyclick', 'bought'].includes(e))
    .map(e => `<tr><td>${esc(LABELS[e])}</td><td class="n">${total[e] || 0}</td><td class="n">${pct(total[e] || 0, base)}</td></tr>`).join('');
  const days = [...new Set(hits.map(h => h.d))].sort().reverse().slice(0, 30);
  const cols = ['start', 'night1', 'ch1', 'ch2', 'ch3', 'buyview', 'buyclick', 'bought'];
  const byDay = days.map(d => `<tr><td>${esc(d)}</td>${cols.map(e => `<td class="n">${(hits.find(h => h.d === d && h.e === e) || {}).n || 0}</td>`).join('')}</tr>`).join('');
  const funs = survey.filter(s => s.fun != null), recs = survey.filter(s => s.rec != null), buys = survey.filter(s => s.buy);
  const avg = (a, k) => a.length ? (a.reduce((x, s) => x + s[k], 0) / a.length).toFixed(1) : '—';
  const buyLine = Object.keys(BUY).map(k => `${BUY[k]} ${buys.filter(s => s.buy === k).length}人（${pct(buys.filter(s => s.buy === k).length, buys.length)}）`).join('　');
  const notes = survey.filter(s => s.note).map(s => `<li><span class="d">${esc(s.d)}　面白さ${s.fun == null ? '—' : s.fun}　${esc(BUY[s.buy] || '—')}　すすめたい${s.rec == null ? '—' : s.rec}</span><br>${esc(s.note)}</li>`).join('');
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>今夜のワインは、ぼくに選ばせてください。　遊ばれ方</title>
<style>body{font:15px/1.7 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:16px;color:#222}h1{font-size:20px}h2{font-size:16px;margin-top:28px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left;font-size:14px}.n{text-align:right;font-variant-numeric:tabular-nums}.d{color:#777;font-size:12px}li{margin-bottom:10px}.big{font-size:18px}.scroll{overflow-x:auto}</style></head><body>
<h1>今夜のワインは、ぼくに選ばせてください。　遊ばれ方</h1><p class="d">${esc(today())} 現在。一台のブラウザにつき、それぞれ一回だけ数えています。名前やメールは記録していません。</p>
<h2>どこまで進んだか（合計）</h2><table><tr><th>できごと</th><th class="n">人数</th><th class="n">始めた人のうち</th></tr>${rows}</table>
<h2>アンケート（${survey.length}人）</h2>
<p class="big">面白さ　平均 ${avg(funs, 'fun')} / 5　　すすめたい度　平均 ${avg(recs, 'rec')} / 10</p><p>${buyLine}</p>
<h2>ひとこと</h2><ul>${notes || '<li>まだありません。</li>'}</ul>
<h2>日ごと（新しい順、30日ぶん）</h2><div class="scroll"><table><tr><th>日</th>${cols.map(e => `<th class="n">${esc(LABELS[e])}</th>`).join('')}</tr>${byDay}</table></div>
</body></html>`;
};
