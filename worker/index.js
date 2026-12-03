import { replay, points, checkName } from '../public/engine.js';
const HOUSES = ['tuah','jebat','lekir','lekiu'];
const json = (d, status = 200) => Response.json(d, { status });
const season = (d = new Date()) => new Date(d.getTime() + 8 * 36e5).toISOString().slice(0, 7); // MYT/SGT

async function api(req, env, path) {
  const db = env.DB, now = new Date().toISOString();
  if (!db) return json({ error: 'database not configured' }, 503);
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '');
  const me = token ? await db.prepare('SELECT * FROM players WHERE token=?').bind(token).first() : null;

  if (path === '/api/profile' && req.method === 'POST') {
    const c = checkName(body.name);
    if (c.error || !HOUSES.includes(body.house)) return json({ error: c.error || 'bad house' }, 400);
    if (me) { await db.prepare('UPDATE players SET name=?, house=?, last_active=? WHERE id=?').bind(c.name, body.house, now, me.id).run(); return json({ token }); }
    const t = crypto.randomUUID() + crypto.randomUUID();
    await db.prepare('INSERT INTO players (id,token,name,house,last_active) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(), t, c.name, body.house, now).run();
    return json({ token: t });
  }
  if (path === '/api/leaderboard') {
    const s = season(), house = new URL(req.url).searchParams.get('house');
    const houses = (await db.prepare("SELECT house, SUM(score) points FROM matches WHERE season=? AND status='done' GROUP BY house ORDER BY points DESC").bind(s).all()).results;
    const q = `SELECT p.name, p.house, SUM(m.score) points, MAX(m.score) best FROM matches m JOIN players p ON p.id=m.player_id
      WHERE m.season=? AND m.status='done' ${HOUSES.includes(house) ? 'AND m.house=?' : ''} GROUP BY p.id ORDER BY points DESC LIMIT 20`;
    const players = (await db.prepare(q).bind(...(HOUSES.includes(house) ? [s, house] : [s])).all()).results;
    const archive = (await db.prepare('SELECT season, house, points FROM season_archive ORDER BY season DESC, points DESC LIMIT 24').all()).results;
    return json({ season: s, houses, players, archive });
  }
  if (!me) return json({ error: 'sign in first' }, 401);
  if (path === '/api/me') {
    const history = (await db.prepare("SELECT finished_at date, opponent, result, captured, magic_hits FROM matches WHERE player_id=? AND status='done' ORDER BY finished_at DESC LIMIT 20").bind(me.id).all()).results;
    const { token: _, id, ...profile } = me;
    return json({ profile, history });
  }
  if (path === '/api/match/start' && req.method === 'POST') {
    const daily = !!body.daily, id = crypto.randomUUID();
    const seed = daily ? 'daily-' + new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10) : crypto.randomUUID();
    await db.prepare('INSERT INTO matches (id,player_id,house,season,seed,daily,started_at) VALUES (?,?,?,?,?,?,?)').bind(id, me.id, me.house, season(), seed, +daily, now).run();
    return json({ id, seed, daily });
  }
  if (path === '/api/match/finish' && req.method === 'POST') {
    const m = await db.prepare("SELECT * FROM matches WHERE id=? AND player_id=? AND status='open'").bind(String(body.id), me.id).first();
    if (!m) return json({ error: 'no open match' }, 404);
    if (!Array.isArray(body.moves) || body.moves.length > 300) return json({ error: 'bad moves' }, 400);
    let s; try { s = replay(m.seed, !!m.daily, body.moves); } catch (e) { return json({ error: e.message }, 400); }
    // The daily layout is repeatable, so only the first finish per day scores.
    const repeat = m.daily && await db.prepare("SELECT 1 FROM matches WHERE player_id=? AND seed=? AND status='done'").bind(me.id, m.seed).first();
    const score = repeat ? 0 : points(s), result = s.board[5] > s.board[11] ? 'win' : s.board[5] < s.board[11] ? 'loss' : 'draw';
    const claim = await db.prepare("UPDATE matches SET status='done', result=?, score=?, captured=?, magic_hits=?, finished_at=? WHERE id=? AND status='open'")
      .bind(result, score, s.captured[0], s.hits[0], now, m.id).run();
    if (!claim.meta.changes) return json({ error: 'already scored' }, 409);
    await db.prepare('UPDATE players SET matches=matches+1, wins=wins+?, best_score=MAX(best_score,?), last_active=? WHERE id=?').bind(+(result === 'win'), score, now, me.id).run();
    return json({ score, result });
  }
  return json({ error: 'not found' }, 404);
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    return pathname.startsWith('/api/') ? api(req, env, pathname) : env.ASSETS.fetch(req);
  },
  // Monthly reset: seasons are keyed by month, so this only archives the one that just ended.
  async scheduled(_, env) {
    if (!env.DB) return;
    const prev = season(new Date(Date.now() - 2 * 864e5));
    if (prev === season()) return;
    await env.DB.prepare("INSERT OR IGNORE INTO season_archive SELECT season, house, SUM(score), ? FROM matches WHERE season=? AND status='done' GROUP BY season, house").bind(new Date().toISOString(), prev).run();
  }
};
