import 'server-only';
import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

let db: DatabaseSync | undefined;

export function store() {
  if (db) return db;
  mkdirSync('.data', { recursive: true, mode: 0o700 });
  db = new DatabaseSync(process.env.APP_DATABASE_PATH || '.data/vrindel.sqlite');
  db.exec(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      user_id TEXT PRIMARY KEY,
      plan TEXT NOT NULL,
      status TEXT NOT NULL,
      provider TEXT NOT NULL,
      customer_id TEXT,
      subscription_id TEXT,
      renews_at TEXT,
      cancel_at TEXT,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS webhook_events (
      id TEXT PRIMARY KEY,
      received_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      model_id TEXT NOT NULL,
      pinned INTEGER NOT NULL DEFAULT 0,
      archived INTEGER NOT NULL DEFAULT 0,
      draft TEXT NOT NULL DEFAULT '',
      branch TEXT NOT NULL DEFAULT 'main',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      thread_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      parent_id TEXT,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      model_id TEXT,
      model_name TEXT,
      status TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      branch TEXT NOT NULL DEFAULT 'main',
      attachments TEXT NOT NULL DEFAULT '[]',
      sources TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );
  `);
  try { db.exec('ALTER TABLE messages ADD COLUMN version_of TEXT'); } catch { /* Column already exists on older databases. */ }
  return db;
}
