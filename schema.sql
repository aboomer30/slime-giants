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
