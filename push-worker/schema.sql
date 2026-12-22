CREATE TABLE IF NOT EXISTS devices (
  endpoint TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  subscription TEXT NOT NULL,
  due INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS by_player ON devices(uid);
CREATE INDEX IF NOT EXISTS reminders ON devices(due);
CREATE TABLE IF NOT EXISTS cooldown (
  sender TEXT NOT NULL,
  recipient TEXT NOT NULL,
  sent INTEGER NOT NULL,
  PRIMARY KEY(sender, recipient)
);
CREATE INDEX IF NOT EXISTS cooldown_expiry ON cooldown(sent);
