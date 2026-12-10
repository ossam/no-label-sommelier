// 支払いの確認と、購入の印（ライセンス）。Cloudflare Pages Functions（functions/api/*）から使う
// 環境変数（Cloudflare Pages の設定 → 環境変数。どれも「暗号化」にする）
//   STRIPE_SECRET_KEY    Stripe のシークレットキー（sk_live_... / 試すときは sk_test_...）
//   LICENSE_SECRET       購入の印に署名する、長くてでたらめな文字列（自分で作る。変えると全員の印が無効になる）
//   STRIPE_PAYMENT_LINK  本編の支払いリンクの ID（plink_...）。定価と発売記念の2つはカンマ区切り。入れておくと、ほかの商品の支払いでは開かない
const enc = new TextEncoder();
const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const hmac = async (secret, text) => {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
};
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
export const fail = (status, error, message) => json({ error, message }, status);

// 購入の印：「v1.<支払いの番号>」に署名したもの
export const makeToken = async (env, sessionId) => { const p = b64u(enc.encode(`v1.${sessionId}`)); return `${p}.${await hmac(env.LICENSE_SECRET, p)}`; };
export const checkToken = async (env, token) => {
  const m = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(token || '');
  if (!m || !env.LICENSE_SECRET) return false;
  return same(m[2], await hmac(env.LICENSE_SECRET, m[1]));
};

export const stripe = async (env, path) => {
  const r = await fetch('https://api.stripe.com/v1/' + path, { headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error('stripe ' + r.status); e.status = r.status; e.body = j; throw e; }
  return j;
};
// 本編の支払いとして有効か（支払い済み・本編の支払いリンク・返金されていない）
export const paidSession = (env, s) => s && s.status === 'complete' && s.payment_status === 'paid'
  && (!env.STRIPE_PAYMENT_LINK || links(env).includes(s.payment_link))
  && !(s.payment_intent && s.payment_intent.latest_charge && s.payment_intent.latest_charge.refunded);
export const links = env => String(env.STRIPE_PAYMENT_LINK || '').split(',').map(x => x.trim()).filter(Boolean);
export const readJson = async request => { try { return await request.json(); } catch (e) { return {}; } };
export const ready = env => !!(env.STRIPE_SECRET_KEY && env.LICENSE_SECRET);
