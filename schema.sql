CREATE TABLE IF NOT EXISTS admins(device TEXT PRIMARY KEY, created INTEGER DEFAULT (unixepoch()));
CREATE TABLE IF NOT EXISTS gifts(code TEXT PRIMARY KEY, coins INTEGER NOT NULL, gems INTEGER NOT NULL, extras TEXT NOT NULL, created INTEGER DEFAULT (unixepoch()), claimed TEXT, canceled INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS gift_date ON gifts(created DESC);
CREATE TABLE IF NOT EXISTS game_saves(
  account TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  payload TEXT NOT NULL,
  previous TEXT,
  operation TEXT NOT NULL,
  updated INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS device_links (
  account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE,
  ticket TEXT NOT NULL UNIQUE,
  envelope TEXT NOT NULL,
  deadline INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS device_link_expiry ON device_links(deadline);
CREATE TABLE IF NOT EXISTS player_profiles(
 account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE,
 player TEXT UNIQUE NOT NULL,
 joined INTEGER NOT NULL DEFAULT (unixepoch()),
 last_seen INTEGER NOT NULL DEFAULT (unixepoch()),
 done INTEGER NOT NULL, made INTEGER NOT NULL, sold INTEGER NOT NULL,
 coins INTEGER NOT NULL, gems INTEGER NOT NULL, inventory TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS profiles_rank ON player_profiles(done DESC,made DESC,player);
CREATE TABLE IF NOT EXISTS parent_links(
 account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE,
 guardian TEXT NOT NULL, envelope TEXT NOT NULL, created INTEGER DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS parents_by_user ON parent_links(guardian);
CREATE TABLE IF NOT EXISTS reviews(
 account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE,
 stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5), note TEXT NOT NULL, updated INTEGER DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS inbox(
 id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES game_saves(account) ON DELETE CASCADE,
 coins INTEGER NOT NULL, gems INTEGER NOT NULL, extras TEXT NOT NULL,
 created INTEGER NOT NULL DEFAULT (unixepoch()), claimed INTEGER, canceled INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS inbox_players ON inbox(account,claimed,canceled);

CREATE TABLE IF NOT EXISTS island_events(
 id TEXT PRIMARY KEY, theme TEXT NOT NULL, code TEXT UNIQUE, begins INTEGER NOT NULL, ends INTEGER NOT NULL,
 coins INTEGER NOT NULL, gems INTEGER NOT NULL, extras TEXT NOT NULL, stopped INTEGER NOT NULL DEFAULT 0,
 created INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS event_window ON island_events(stopped,ends);
CREATE TABLE IF NOT EXISTS island_race(
 week INTEGER NOT NULL, account TEXT NOT NULL REFERENCES game_saves(account) ON DELETE CASCADE,
 label TEXT NOT NULL, ticket TEXT, start_ms INTEGER, ms INTEGER, finished INTEGER,
 PRIMARY KEY(week,account)
);
CREATE INDEX IF NOT EXISTS week_results ON island_race(week,ms,finished);
CREATE TABLE IF NOT EXISTS island_rounds(
 account TEXT NOT NULL REFERENCES game_saves(account) ON DELETE CASCADE, run TEXT NOT NULL,
 day INTEGER NOT NULL, stage INTEGER NOT NULL, seconds INTEGER NOT NULL, lost INTEGER NOT NULL,
 PRIMARY KEY(account,run)
);
CREATE INDEX IF NOT EXISTS rounds_day ON island_rounds(day,stage);
