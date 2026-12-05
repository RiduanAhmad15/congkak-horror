import { replay, points, checkName, seasonOf, weekOf, VERSION, RULES } from '../public/engine.js';
const HOUSES = ['tuah', 'jebat', 'lekir', 'lekiu'];
const GENDERS = ['m', 'f'];
const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
const json = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });

// Ranked players for one period: each name's single best game (not a total). If a name beats its
// own top score, the new one counts. SQLite takes id, house and time from the row that holds MAX().
async function top(db, where, params, limit = 3, house = null) {
  const q = `SELECT p.id, p.name, p.gender, ${house ? 'm.house' : 'p.house'} house, MAX(m.score) points, m.finished_at at, COUNT(*) games
    FROM matches m JOIN players p ON p.id = m.player_id
    WHERE m.status = 'done' ${where ? 'AND ' + where : ''} ${house ? 'AND m.house = ?' : ''}
    GROUP BY lower(p.name) HAVING points > 0 ORDER BY points DESC, at ASC LIMIT ?`;
  return (await db.prepare(q).bind(...params, ...(house ? [house] : []), limit).all()).results;
}
async function period(db, where, params, n = 3) {
  const houses = {};
  for (const h of HOUSES) houses[h] = await top(db, where, params, n, h);
  return { overall: await top(db, where, params, n), houses };
}

// Titles for the current month: top scorer overall is Abang/Kakak Besar, top 2 of each house are Abang/Kakak.
async function titles(db) {
  const s = seasonOf(), map = {};
  const champ = (await top(db, 'm.season = ?', [s], 1))[0];
  for (const h of HOUSES) for (const p of await top(db, 'm.season = ?', [s], 2, h)) map[p.id] ||= p.gender === 'f' ? 'Kakak' : 'Abang';
  if (champ) map[champ.id] = champ.gender === 'f' ? 'Kakak Besar' : 'Abang Besar';
  return { map, champ };
}
// House totals add up each member's best game in the period.
const HOUSE_SUM = `SELECT house, SUM(best) points FROM (SELECT m.house house, MAX(m.score) best FROM matches m JOIN players p ON p.id = m.player_id
  WHERE m.season = ? AND m.status = 'done' GROUP BY m.house, lower(p.name)) GROUP BY house ORDER BY points DESC`;
const pub = (rows, t, me) => rows.map(({ id, at, ...r }) => ({ ...r, title: t.map[id] || '', me: !!me && me.id === id }));
const pubPeriod = (p, t, me) => ({ overall: pub(p.overall, t, me), houses: Object.fromEntries(HOUSES.map(h => [h, pub(p.houses[h], t, me)])) });

async function api(req, env, path) {
  const db = env.DB, now = new Date().toISOString();
  if (!db) return json({ error: 'database not configured' }, 503);
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '');
  const me = token ? await db.prepare('SELECT * FROM players WHERE token = ?').bind(token).first() : null;
  const url = new URL(req.url);

  if (path === '/api/version') return json({ version: VERSION });

  if (path === '/api/profile' && req.method === 'POST') {
    const c = checkName(body.name);
    if (c.error || !HOUSES.includes(body.house) || !GENDERS.includes(body.gender)) return json({ error: c.error || 'Choose a house and Abang or Kakak.' }, 400);
    if (me) {
      await db.prepare('UPDATE players SET name = ?, house = ?, gender = ?, last_active = ? WHERE id = ?').bind(c.name, body.house, body.gender, now, me.id).run();
      return json({ token });
    }
    const t = crypto.randomUUID() + crypto.randomUUID();
    await db.prepare('INSERT INTO players (id, token, name, house, gender, last_active) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), t, c.name, body.house, body.gender, now).run();
    return json({ token: t });
  }

  if (path === '/api/leaderboard') {
    const s = seasonOf(), house = url.searchParams.get('house'), t = await titles(db);
    const houses = (await db.prepare(HOUSE_SUM).bind(s).all()).results;
    const players = await top(db, 'm.season = ?', [s], 20, HOUSES.includes(house) ? house : null);
    const archive = (await db.prepare('SELECT season, house, points FROM season_archive ORDER BY season DESC, points DESC LIMIT 24').all()).results;
    return json({ season: s, houses, players: pub(players, t, me), archive });
  }

  if (path === '/api/winners') {
    const t = await titles(db), s = seasonOf(), w = weekOf();
    const weeks = (await db.prepare("SELECT DISTINCT week FROM matches WHERE status = 'done' AND week IS NOT NULL AND week < ? ORDER BY week DESC LIMIT 8").bind(w).all()).results;
    const past = [];
    for (const { week } of weeks) { const p = await period(db, 'm.week = ?', [week], 1); past.push({ week, ...pubPeriod(p, t, me) }); }
    let champion = null;
    if (t.champ) {
      const row = url.searchParams.has('nophoto') ? null : await db.prepare('SELECT photo FROM players WHERE id = ?').bind(t.champ.id).first();
      champion = { ...pub([t.champ], t, me)[0], photo: row?.photo || null };
    }
    return json({
      season: s, week: w, champion,
      thisWeek: pubPeriod(await period(db, 'm.week = ?', [w]), t, me),
      thisMonth: pubPeriod(await period(db, 'm.season = ?', [s]), t, me),
      allTime: pubPeriod(await period(db, '', []), t, me),
      pastWeeks: past
    });
  }

  if (path === '/api/recent') {
    const t = await titles(db);
    const rows = (await db.prepare(`SELECT p.id, p.name, p.gender, m.house, m.result, m.score, m.captured, m.daily, m.finished_at date
      FROM matches m JOIN players p ON p.id = m.player_id WHERE m.status = 'done' ORDER BY m.finished_at DESC LIMIT 30`).all()).results;
    return json({ matches: pub(rows, t, me) });
  }

  if (!me) return json({ error: 'sign in first' }, 401);

  if (path === '/api/me') {
    const history = (await db.prepare("SELECT finished_at date, opponent, result, score, captured, magic_hits FROM matches WHERE player_id = ? AND status = 'done' ORDER BY finished_at DESC LIMIT 20").bind(me.id).all()).results;
    const t = await titles(db);
    const { token: _, id, photo, ...profile } = me;
    return json({ profile: { ...profile, hasPhoto: !!photo }, title: t.map[id] || '', champion: t.champ?.id === id, history });
  }

  if (path === '/api/photo' && req.method === 'POST') {
    const t = await titles(db);
    if (t.champ?.id !== me.id) return json({ error: 'Only the current winner can post a photo.' }, 403);
    const photo = body.photo === null ? null : String(body.photo || '');
    if (photo !== null && (!PHOTO.test(photo) || photo.length > 200000)) return json({ error: 'Photo must be a JPEG under 150 KB.' }, 400);
    await db.prepare('UPDATE players SET photo = ?, photo_at = ? WHERE id = ?').bind(photo, photo ? now : null, me.id).run();
    return json({ ok: true });
  }

  if (path === '/api/match/start' && req.method === 'POST') {
    const daily = !!body.daily, id = crypto.randomUUID();
    // A board theme only applies once the player has enough verified wins for it.
    const theme = RULES[body.theme] && (me.wins || 0) >= RULES[body.theme].wins ? body.theme : 'wood';
    const seed = daily ? 'daily-' + new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10) : `L${[0, 1, 2].includes(body.level) ? body.level : 1}-T${theme}-${crypto.randomUUID()}`;
    await db.prepare('INSERT INTO matches (id, player_id, house, season, seed, daily, started_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id, me.id, me.house, seasonOf(), seed, +daily, now).run();
    return json({ id, seed, daily, theme: daily ? 'wood' : theme });
  }

  if (path === '/api/match/finish' && req.method === 'POST') {
    const m = await db.prepare("SELECT * FROM matches WHERE id = ? AND player_id = ? AND status = 'open'").bind(String(body.id), me.id).first();
    if (!m) return json({ error: 'no open match' }, 404);
    if (!Array.isArray(body.moves) || body.moves.length > 300) return json({ error: 'bad moves' }, 400);
    let s; try { s = replay(m.seed, !!m.daily, body.moves); } catch (e) { return json({ error: e.message }, 400); }
    // The daily layout is repeatable, so only the first finish per day scores.
    const repeat = m.daily && await db.prepare("SELECT 1 FROM matches WHERE player_id = ? AND seed = ? AND status = 'done'").bind(me.id, m.seed).first();
    const before = (await db.prepare("SELECT MAX(m.score) best FROM matches m JOIN players p ON p.id = m.player_id WHERE lower(p.name) = lower(?) AND m.season = ? AND m.status = 'done'").bind(me.name, seasonOf()).first())?.best || 0;
    const score = repeat ? 0 : points(s), result = s.board[5] > s.board[11] ? 'win' : s.board[5] < s.board[11] ? 'loss' : 'draw';
    const claim = await db.prepare("UPDATE matches SET status = 'done', result = ?, score = ?, captured = ?, magic_hits = ?, finished_at = ?, season = ?, week = ? WHERE id = ? AND status = 'open'")
      .bind(result, score, s.captured[0], s.hits[0], now, seasonOf(), weekOf(), m.id).run();
    if (!claim.meta.changes) return json({ error: 'already scored' }, 409);
    await db.prepare('UPDATE players SET matches = matches + 1, wins = wins + ?, best_score = MAX(best_score, ?), last_active = ? WHERE id = ?').bind(+(result === 'win'), score, now, me.id).run();
    return json({ score, result, best: Math.max(before, score), newBest: score > before });
  }
  return json({ error: 'not found' }, 404);
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env, pathname); } catch (e) { return json({ error: 'server error' }, 500); }
  },
  // Monthly reset: seasons are keyed by month, so this only archives the one that just ended.
  async scheduled(_, env) {
    if (!env.DB) return;
    const prev = seasonOf(new Date(Date.now() - 2 * 864e5));
    if (prev === seasonOf()) return;
    await env.DB.prepare("INSERT OR IGNORE INTO season_archive SELECT ?, house, points, ? FROM (" + HOUSE_SUM + ")").bind(prev, new Date().toISOString(), prev).run();
  }
};
