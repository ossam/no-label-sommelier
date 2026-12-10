// GET api/paid（Authorization: Bearer <購入の印>）：本編（第4章〜終章）のデータを一本の JS で返す
// server/bundle.js は公開のときに tools/build-site.js が作る（リポジトリには入れない）
import bundle from '../../server/bundle.js';
import { checkToken, fail } from '../../server/lib.js';

export async function onRequestGet({ request, env }) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!(await checkToken(env, token))) return fail(401, 'license', '購入の印が確かめられませんでした。');
  return new Response(bundle, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'private, no-store' } });
}
