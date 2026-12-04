-- Mini-Congkak Horror v2.1.0 shared scoreboard (Cloudflare D1)
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY, token TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  house TEXT NOT NULL CHECK (house IN ('tuah','jebat','lekir','lekiu')),
  gender TEXT NOT NULL DEFAULT 'm' CHECK (gender IN ('m','f')),
  wins INTEGER NOT NULL DEFAULT 0, best_score INTEGER NOT NULL DEFAULT 0,
  matches INTEGER NOT NULL DEFAULT 0, last_active TEXT NOT NULL,
  photo TEXT, photo_at TEXT
);
CREATE TABLE IF NOT EXISTS matches (
  id TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES players(id),
  house TEXT NOT NULL, season TEXT NOT NULL, week TEXT, seed TEXT NOT NULL, daily INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open', opponent TEXT NOT NULL DEFAULT 'Council Spirit',
  result TEXT, score INTEGER, captured INTEGER, magic_hits INTEGER,
  started_at TEXT NOT NULL, finished_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season, status, house);
CREATE INDEX IF NOT EXISTS idx_matches_week ON matches(week, status, house);
CREATE INDEX IF NOT EXISTS idx_matches_player ON matches(player_id, finished_at);
CREATE INDEX IF NOT EXISTS idx_matches_done ON matches(status, finished_at);
CREATE TABLE IF NOT EXISTS season_archive (
  season TEXT NOT NULL, house TEXT NOT NULL, points INTEGER NOT NULL, archived_at TEXT NOT NULL,
  PRIMARY KEY (season, house)
);
