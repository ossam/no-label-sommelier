// POST api/claim { session_id }：Stripe の支払いのあと、戻ってきた人に購入の印を渡す
import { fail, json, makeToken, paidSession, readJson, ready, stripe } from '../../server/lib.js';

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return fail(503, 'not_ready', '販売の準備ができていません。');
  const { session_id: id } = await readJson(request);
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id || '')) return fail(400, 'bad_session', '支払いの番号が正しくありません。');
  let s;
  try { s = await stripe(env, `checkout/sessions/${id}?expand[]=payment_intent.latest_charge`); }
  catch (e) { console.log('stripe', e.status, JSON.stringify(e.body || {})); return e.status === 404 ? fail(404, 'not_found', '支払いが見つかりませんでした。') : fail(502, 'stripe', '支払いの確認ができませんでした。少し待ってから試してください。'); }
  if (!paidSession(env, s)) return fail(402, 'not_paid', '支払いがまだ終わっていないようです。少し待ってから「購入を復元」を試してください。');
  return json({ token: await makeToken(env, s.id), email: (s.customer_details && s.customer_details.email) || '' });
}
