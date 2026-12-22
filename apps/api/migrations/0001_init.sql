-- D1 operational coordination schema for Paham.in API
-- Stores only internal random user IDs, hashed opaque sessions, challenges,
-- revisions, idempotency records, and Sheets sync outbox. Never stores ID tokens,
-- emails, full names, passwords, or learner code.

CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  google_sub_hash TEXT NOT NULL UNIQUE,
  locale TEXT NOT NULL DEFAULT 'id',
  sync_consent_at TEXT,
  revision INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS auth_challenges (
  challenge_id TEXT PRIMARY KEY,
  nonce TEXT NOT NULL,
  purpose TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS progress_records (
  user_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  content_version INTEGER NOT NULL,
  completed_lesson_ids TEXT NOT NULL,
  best_score INTEGER NOT NULL,
  passed_challenge_ids TEXT NOT NULL,
  bookmark INTEGER NOT NULL,
  last_checkpoint TEXT,
  revision INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  sheet_row_hint INTEGER,
  PRIMARY KEY (user_id, module_id)
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  user_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  response_json TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  PRIMARY KEY (user_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS sync_outbox (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_outbox_user_status ON sync_outbox(user_id, status);
