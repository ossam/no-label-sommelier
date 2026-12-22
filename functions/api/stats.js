// GET api/stats?key=<STATS_KEY>：遊ばれ方とアンケートの結果を見る（作る人だけ。STATS_KEY は Cloudflare Pages の環境変数）
import { readStats, page } from '../../server/stats.js';

export async function onRequestGet({ request, env }) {
  const key = new URL(request.url).searchParams.get('key') || '';
  if (!env.STATS_KEY || key !== env.STATS_KEY) return new Response('Not found', { status: 404 });
  if (!env.DB) return new Response('D1 データベース（変数名 DB）がまだ結びついていません。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(page(await readStats(env.DB)), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
