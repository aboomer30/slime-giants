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
