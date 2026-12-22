// POST api/hit {e:'ch1'}：どこまで遊ばれたかを一つ数える（名前・メール・IPアドレスは残さない。server/stats.js）
import { addHit } from '../../server/stats.js';
import { readJson } from '../../server/lib.js';

export async function onRequestPost({ request, env }) {
  try { if (env.DB) await addHit(env.DB, String((await readJson(request)).e || '')); } catch (e) {}
  return new Response(null, { status: 204 });
}
