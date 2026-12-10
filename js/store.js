// 本編（第4章〜終章）の買い切り。設定は data/store.js
// ・販売前（enabled:false）：第4章からのデータをこの場で読みこむだけ（今までどおり全章無料）
// ・販売中：買った人（このブラウザに購入の印がある人）にだけ、api/paid から本編のデータを届けてもらう
// ・Stripe の支払いのあと ?paid=<支払いの番号> で戻ってくる → api/claim で確かめて、購入の印をもらう
// ・別の端末やブラウザでは「購入を復元」：買ったときのメールアドレスと、レシートの領収書番号で api/restore
(() => {
const NLS = window.NLS, C = NLS.STORE;
const KEY = 'nls-license-v1';
const get = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
const put = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
const pad = n => String(n).padStart(2, '0');

// 本編のデータが届いたかどうか（届いた章の番号）
const loaded = new Set();
const markLoaded = () => (NLS.QUESTIONS || []).forEach(q => loaded.add(q.chapter));

// ファイルを一つずつ <script> で読む（file:// でも動く）
const addScript = src => new Promise((ok, ng) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ng(new Error(src)); document.head.appendChild(s); });
const localChapters = async () => {
  for (let i = C.paidFrom; i <= C.paidTo; i++) { await addScript(`data/story/ch${pad(i)}.js`); await addScript(`data/questions/ch${pad(i)}.js`); }
};
// 買った人：本編をまとめた一本の JS を受けとって実行する
const paidChapters = async token => {
  const r = await fetch(C.api + 'paid', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' });
  if (r.status === 401 || r.status === 403) { const e = new Error('license'); e.license = true; throw e; }
  if (!r.ok) throw new Error('paid ' + r.status);
  const url = URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' }));
  try { await addScript(url); } finally { URL.revokeObjectURL(url); }
};
const post = async (path, body) => {
  const r = await fetch(C.api + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok || !j.token) { const e = new Error(j.error || 'error ' + r.status); e.msg = j.message; throw e; }
  return j;
};
const unlock = async j => { put({ token: j.token, email: j.email || '', at: Date.now() }); await paidChapters(j.token); markLoaded(); };

// 発売記念の値段の期間か（until の日の終わりまで）
const onSale = () => { const x = C.sale; return !!(x && x.until && x.buyUrl && Date.now() < new Date(x.until + 'T23:59:59+09:00').getTime()); };
const S = NLS.store = {
  price: () => onSale() ? C.sale.price : C.price,
  sale: () => onSale() ? { price: C.sale.price, until: C.sale.until, regular: C.price } : null,
  on: !!C.enabled,
  owned: () => !C.enabled || !!get(),
  free: id => !C.enabled || id <= C.freeUpTo,
  // この章を遊べるか（無料の章か、本編のデータが届いている）
  canPlay: id => S.free(id) || loaded.has(id),
  email: () => (get() || {}).email || '',
  justBought: false,   // 支払いから戻ってきて、本編が開いたところ（main.js がお礼を出す）
  error: '',           // 読みこめなかったときの説明（main.js が出す）
  buy() { const u = onSale() ? C.sale.buyUrl : C.buyUrl; if (u) location.href = u; },
  // 購入を復元する。成功したら本編のデータまで読みこむ
  async restore(email, receipt) { await unlock(await post('restore', { email, receipt })); },
  ready: null
};

S.ready = (async () => {
  if (!C.enabled) { try { await localChapters(); } catch (e) { S.error = '第4章からのデータを読みこめませんでした。ページを開きなおしてください。'; } markLoaded(); return; }
  // 支払いから戻ってきた（?paid=cs_...）。アドレスから番号を消してから確かめる
  const q = new URLSearchParams(location.search), sid = q.get('paid');
  if (sid) {
    q.delete('paid'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    try { await unlock(await post('claim', { session_id: sid })); S.justBought = true; return; }
    catch (e) { S.error = e.msg || '支払いの確認ができませんでした。少し待ってから「遊び方・設定」の「購入を復元」を試してください。'; }
  }
  const L = get();
  if (L && L.token) {
    try { await paidChapters(L.token); markLoaded(); }
    catch (e) {
      if (e.license) { try { localStorage.removeItem(KEY); } catch (x) {} S.error = '購入の印が確かめられませんでした。「購入を復元」をお試しください。'; }
      else S.error = '本編のデータを受けとれませんでした（通信を確かめて、ページを開きなおしてください）。第1〜3章は遊べます。';
    }
  }
})();
})();
