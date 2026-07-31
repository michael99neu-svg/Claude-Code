import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "outreach.db");

const globalForDb = globalThis as unknown as { db?: Database.Database };

const db = globalForDb.db ?? new Database(dbPath);
if (process.env.NODE_ENV !== "production") globalForDb.db = db;

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS creators (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  instagram_handle TEXT,
  instagram_link TEXT,
  email TEXT,
  followers INTEGER,
  engagement_rate REAL,
  niche TEXT,
  rating TEXT NOT NULL DEFAULT 'medium' CHECK (rating IN ('high','medium','low')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS creator_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creator_id INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS outreach_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creator_id INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('dm','email')),
  message_type TEXT NOT NULL CHECK (message_type IN ('first_time','follow_up')),
  responded INTEGER NOT NULL DEFAULT 0,
  response_date TEXT,
  call_booked INTEGER NOT NULL DEFAULT 0,
  call_booked_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  creator_id INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  message_type TEXT NOT NULL CHECK (message_type IN ('first_time','follow_up')),
  channel TEXT NOT NULL CHECK (channel IN ('dm','email')),
  done INTEGER NOT NULL DEFAULT 0,
  outreach_event_id INTEGER REFERENCES outreach_events(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_outreach_creator ON outreach_events(creator_id);
CREATE INDEX IF NOT EXISTS idx_outreach_date ON outreach_events(date);
CREATE INDEX IF NOT EXISTS idx_outreach_response_date ON outreach_events(response_date);
CREATE INDEX IF NOT EXISTS idx_outreach_call_date ON outreach_events(call_booked_date);
CREATE INDEX IF NOT EXISTS idx_todos_date ON todos(date);
CREATE INDEX IF NOT EXISTS idx_notes_creator ON creator_notes(creator_id);
`);

export default db;
