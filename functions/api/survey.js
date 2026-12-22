// POST api/survey {fun:1〜5, buy:'yes'|'maybe'|'no', rec:0〜10, note:'ひとこと'}：無料の章を終えた人のアンケート（server/stats.js）
import { addSurvey, addHit } from '../../server/stats.js';
import { readJson, json } from '../../server/lib.js';

export async function onRequestPost({ request, env }) {
  try { if (env.DB && await addSurvey(env.DB, await readJson(request))) await addHit(env.DB, 'survey'); } catch (e) { return json({ ok: false }); }
  return json({ ok: true });
}
