// POST api/restore { email, receipt }：買ったときのメールアドレスと、Stripe のレシートの領収書番号で、購入の印をもう一度渡す
import { fail, json, makeToken, paidSession, readJson, ready, stripe } from '../../server/lib.js';

const digits = s => String(s || '').replace(/\D/g, '');

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return fail(503, 'not_ready', '販売の準備ができていません。');
  const body = await readJson(request), email = String(body.email || '').trim().slice(0, 200), no = digits(body.receipt);
  if (!/^[^@\s]+@[^@\s]+$/.test(email) || no.length < 4) return fail(400, 'bad_input', 'メールアドレスと領収書番号を確かめてください。');
  // Stripe は customer_details と payment_link を同時に絞れないので、メールで絞って支払いリンクは paidSession で確かめる
  const emails = [...new Set([email, email.toLowerCase()])];
  try {
    for (const e of emails) {
      const list = await stripe(env, `checkout/sessions?status=complete&limit=50&customer_details[email]=${encodeURIComponent(e)}&expand[]=data.payment_intent.latest_charge`);
      const hit = (list.data || []).find(s => paidSession(env, s) && digits(s.payment_intent && s.payment_intent.latest_charge && s.payment_intent.latest_charge.receipt_number) === no);
      if (hit) return json({ token: await makeToken(env, hit.id), email: (hit.customer_details && hit.customer_details.email) || e });
    }
  } catch (e) { console.log('stripe', e.status, JSON.stringify(e.body || {}), String(e)); return json({ error: 'stripe', message: '確認ができませんでした。少し待ってから試してください。' }, 502); }
  return fail(404, 'not_found', '見つかりませんでした。メールアドレスと領収書番号を確かめてください。');
}
