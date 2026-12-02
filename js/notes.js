// 復習ノート：「あとで復習したい」印をつけた問題と、最近答えた問題をブラウザに覚えておく。ゲームの決まりごとは持たない
// 保存するのは問題の id だけ（中身は data/questions から引く）。セーブデータとは別なので、はじめからやり直しても消えない
(() => {
const NLS = window.NLS;
const KEY = 'nls-notes-v1', RECENT = 'nls-recent-v1', MAX_RECENT = 30;
const read = k => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let marks = read(KEY), recent = read(RECENT);
const listeners = [];

NLS.notes = {
  has(id) { return marks.some(m => m.id === id); },
  // 印をつける・外す。戻り値は、押したあとに印がついているか
  toggle(id) {
    marks = this.has(id) ? marks.filter(m => m.id !== id) : [{ id, at: Date.now() }, ...marks];
    write(KEY, marks); listeners.forEach(f => f());
    return this.has(id);
  },
  // 新しく印をつけたものが上
  list() { return marks.filter(m => NLS.QUESTIONS.some(q => q.id === m.id)); },
  // 答えた問題を記録（同じ問題は一番上に上げる）。ok：合っていたか
  answered(id, ok) { recent = [{ id, ok, at: Date.now() }, ...recent.filter(r => r.id !== id)].slice(0, MAX_RECENT); write(RECENT, recent); },
  recent() { return recent.filter(r => NLS.QUESTIONS.some(q => q.id === r.id)); },
  onChange(f) { listeners.push(f); },
};
})();
