// どこまで遊ばれたかを、サーバーに一つずつ数えてもらう（functions/api/hit、server/stats.js）
// 名前もメールも送らない。送るのは「第1章を終えた」のような印だけで、同じ印は一台のブラウザから一回だけ
window.NLS = window.NLS || {};
NLS.stats = (() => {
  const KEY = 'nls-stats-v1', api = () => (NLS.STORE && NLS.STORE.api) || 'api/';
  const off = location.protocol === 'file:';   // ファイルを直接開いているとき（作る人の確認）は送らない
  const sent = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const post = (path, body) => { try { return fetch(api() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => null); } catch (e) { return Promise.resolve(null); } };
  return {
    has(e) { return sent().includes(e); },
    // 送らずに、この端末に印だけ残す（アンケートを答えずに閉じたとき）
    mark(e) { const s = sent(); if (!s.includes(e)) try { localStorage.setItem(KEY, JSON.stringify([...s, e])); } catch (x) {} },
    hit(e) {
      const s = sent(); if (s.includes(e)) return;
      try { localStorage.setItem(KEY, JSON.stringify([...s, e])); } catch (x) {}
      if (!off) post('hit', { e });
    },
    // アンケート（data/story/common.js の survey）。答えは一回だけ
    survey(a) { const s = sent(); try { localStorage.setItem(KEY, JSON.stringify([...s, 'survey'])); } catch (x) {} return off ? Promise.resolve(null) : post('survey', a); }
  };
})();
