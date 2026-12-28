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
-- SG-15. Public aliases and consent are separate from encrypted game saves.
CREATE TABLE IF NOT EXISTS crew(
 player TEXT PRIMARY KEY REFERENCES player_profiles(player) ON DELETE CASCADE,
 enabled INTEGER DEFAULT 0, seen INTEGER DEFAULT 0, home TEXT DEFAULT '{}',
 policy INTEGER DEFAULT 3, pass TEXT UNIQUE, expires INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS bonds(
 a TEXT REFERENCES crew(player) ON DELETE CASCADE, b TEXT REFERENCES crew(player) ON DELETE CASCADE,
 sender TEXT NOT NULL, accepted INTEGER DEFAULT 0, updated INTEGER DEFAULT (unixepoch()),
 PRIMARY KEY(a,b)
);
CREATE INDEX IF NOT EXISTS bonds_b ON bonds(b);
CREATE TABLE IF NOT EXISTS invites(
 sender TEXT REFERENCES crew(player) ON DELETE CASCADE, target TEXT REFERENCES crew(player) ON DELETE CASCADE,
 room TEXT, game INTEGER, deadline INTEGER, PRIMARY KEY(target,sender)
);
CREATE TABLE IF NOT EXISTS weekly_wins(
 player TEXT REFERENCES crew(player) ON DELETE CASCADE, week INTEGER, game INTEGER,
 wins INTEGER DEFAULT 0, PRIMARY KEY(player,week,game)
);
CREATE TABLE IF NOT EXISTS plaza_blocks(actor TEXT,peer TEXT,PRIMARY KEY(actor,peer));
CREATE INDEX IF NOT EXISTS blocked_peer ON plaza_blocks(peer);
CREATE TABLE IF NOT EXISTS plaza_flags(
 id INTEGER PRIMARY KEY, actor TEXT, peer TEXT, reason INTEGER, created INTEGER DEFAULT (unixepoch()), resolved INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS flags_review ON plaza_flags(resolved,id);
CREATE INDEX IF NOT EXISTS flags_sender ON plaza_flags(actor,created);
CREATE TABLE IF NOT EXISTS plaza_bans(peer TEXT PRIMARY KEY, since INTEGER DEFAULT (unixepoch()));
-- SG-24. One top-up request per account. state: 0 waiting, 1 approved, 2 declined. The id becomes the inbox gift id.
-- name is the in-game nickname, sent only when the player asks. Only the founder's page reads it.
CREATE TABLE IF NOT EXISTS asks(
 account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE,
 id TEXT UNIQUE NOT NULL, name TEXT NOT NULL, coins INTEGER NOT NULL, gems INTEGER NOT NULL, why INTEGER NOT NULL, wish INTEGER NOT NULL,
 created INTEGER NOT NULL DEFAULT (unixepoch()), state INTEGER NOT NULL DEFAULT 0, decided INTEGER, approved INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS asks_waiting ON asks(state,created);
-- One balance alert per account: a rise faster than play, sales and delivered gifts explain. first=1 is the first sync.
CREATE TABLE IF NOT EXISTS odd(
 account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE,
 revision INTEGER NOT NULL, coins INTEGER NOT NULL, gems INTEGER NOT NULL, first INTEGER NOT NULL,
 created INTEGER NOT NULL DEFAULT (unixepoch()), seen INTEGER NOT NULL DEFAULT 0
);
-- SG-26. The founder's own account: a badge in the game. guardian is the email link at the moment of choosing; it approves new owner devices.
CREATE TABLE IF NOT EXISTS founder(
 one INTEGER PRIMARY KEY CHECK(one=1), account TEXT UNIQUE NOT NULL REFERENCES game_saves(account) ON DELETE CASCADE,
 guardian TEXT, created INTEGER NOT NULL DEFAULT (unixepoch())
);
-- SG-28, SG-62. The account's name: for the founder's page and for accepted friends only. The game sends it after telling the player so.
CREATE TABLE IF NOT EXISTS names(account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS device_numbers(account TEXT PRIMARY KEY REFERENCES game_saves(account) ON DELETE CASCADE, ticket TEXT NOT NULL UNIQUE, envelope TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS number_tries(minute INTEGER PRIMARY KEY, n INTEGER NOT NULL);
-- SG-41. What accepted friends see of each other: room nickname, drawn face, and the room that is open right now (it expires by itself).
CREATE TABLE IF NOT EXISTS cards(
 player TEXT PRIMARY KEY REFERENCES crew(player) ON DELETE CASCADE,
 nick TEXT NOT NULL, face TEXT NOT NULL, room TEXT, game TEXT, until INTEGER NOT NULL DEFAULT 0
);
-- SG-47. Hearts for a friend's shop: one row for each pair of friends, one heart a day, only the count.
CREATE TABLE IF NOT EXISTS hearts(
 target TEXT NOT NULL REFERENCES crew(player) ON DELETE CASCADE, sender TEXT NOT NULL REFERENCES crew(player) ON DELETE CASCADE,
 n INTEGER NOT NULL DEFAULT 1, day INTEGER NOT NULL, PRIMARY KEY(target,sender)
) WITHOUT ROWID;
-- SG-68. Watering a friend's farm: same shape as hearts, one a day, only the count.
CREATE TABLE IF NOT EXISTS waters(
 target TEXT NOT NULL REFERENCES crew(player) ON DELETE CASCADE, sender TEXT NOT NULL REFERENCES crew(player) ON DELETE CASCADE,
 n INTEGER NOT NULL DEFAULT 1, day INTEGER NOT NULL, PRIMARY KEY(target,sender)
) WITHOUT ROWID;
-- SG-62. A child's own four digits for adding a friend. They work only while the child's add page is open; miss counts wrong tries in one hour.
CREATE TABLE IF NOT EXISTS pal_codes(
 player TEXT PRIMARY KEY REFERENCES crew(player) ON DELETE CASCADE,
 code TEXT, until INTEGER NOT NULL DEFAULT 0, miss INTEGER NOT NULL DEFAULT 0, hour INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS pal_codes_code ON pal_codes(code);
-- SG-76. One built level per child, open to every account. Only the short level code, the filtered room nickname and the drawn face; hidden is the owner's switch.
CREATE TABLE IF NOT EXISTS kid_maps(
 player TEXT PRIMARY KEY REFERENCES player_profiles(player) ON DELETE CASCADE,
 code TEXT NOT NULL, nick TEXT NOT NULL, face TEXT NOT NULL, updated INTEGER NOT NULL DEFAULT (unixepoch()),
 day INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 1, hidden INTEGER NOT NULL DEFAULT 0
);
-- One row for each child who played a level: counted once, with at most one heart.
CREATE TABLE IF NOT EXISTS map_plays(
 target TEXT NOT NULL REFERENCES kid_maps(player) ON DELETE CASCADE, sender TEXT NOT NULL REFERENCES player_profiles(player) ON DELETE CASCADE,
 heart INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(target,sender)
) WITHOUT ROWID;
-- SG-78. A challenge to a friend who is away: one open round for each pair, with the short movement text (no names, no free text). It goes away with the friendship, or after two weeks.
CREATE TABLE IF NOT EXISTS duels(
 target TEXT NOT NULL REFERENCES crew(player) ON DELETE CASCADE, sender TEXT NOT NULL REFERENCES crew(player) ON DELETE CASCADE,
 game TEXT NOT NULL, stage INTEGER NOT NULL, seed INTEGER NOT NULL, score INTEGER NOT NULL, path TEXT NOT NULL,
 result INTEGER, at INTEGER NOT NULL DEFAULT (unixepoch()), day INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(target,sender)
);
CREATE INDEX IF NOT EXISTS duels_sender ON duels(sender);
-- SG-87. The built island of a child, for accepted friends only: block numbers, no names and no words. It goes away with the friends page.
CREATE TABLE IF NOT EXISTS kid_isles(
 player TEXT PRIMARY KEY REFERENCES crew(player) ON DELETE CASCADE,
 code TEXT NOT NULL, grow INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL DEFAULT (unixepoch()),
 day INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 1
);
