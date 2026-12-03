CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY, token TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  house TEXT NOT NULL CHECK (house IN ('tuah','jebat','lekir','lekiu')),
  wins INTEGER NOT NULL DEFAULT 0, best_score INTEGER NOT NULL DEFAULT 0,
  matches INTEGER NOT NULL DEFAULT 0, last_active TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS matches (
  id TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES players(id),
  house TEXT NOT NULL, season TEXT NOT NULL, seed TEXT NOT NULL, daily INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open', opponent TEXT NOT NULL DEFAULT 'Council Spirit',
  result TEXT, score INTEGER, captured INTEGER, magic_hits INTEGER,
  started_at TEXT NOT NULL, finished_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season, status, house);
CREATE INDEX IF NOT EXISTS idx_matches_player ON matches(player_id, finished_at);
CREATE TABLE IF NOT EXISTS season_archive (
  season TEXT NOT NULL, house TEXT NOT NULL, points INTEGER NOT NULL, archived_at TEXT NOT NULL,
  PRIMARY KEY (season, house)
);
