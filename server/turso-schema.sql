-- ORTIUM Sanctuary — Turso (libSQL / SQLite) Schema
-- Apply with: turso db shell <your-db-name> < server/turso-schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS vault_stars (
  id              TEXT PRIMARY KEY,
  title           TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 48),
  message         TEXT NOT NULL CHECK (length(message) BETWEEN 4 AND 240),
  spectral_class  TEXT NOT NULL CHECK (spectral_class IN ('O', 'A', 'G', 'K', 'M')),
  x               REAL NOT NULL,
  y               REAL NOT NULL,
  z               REAL NOT NULL,
  created_at      TEXT NOT NULL,
  last_visited_at TEXT NOT NULL,
  visit_count     INTEGER NOT NULL DEFAULT 1 CHECK (visit_count >= 1),
  origin_region   TEXT DEFAULT NULL CHECK (origin_region IS NULL OR length(origin_region) <= 24),
  author_hash     TEXT NOT NULL,
  hidden          INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1))
);

CREATE INDEX IF NOT EXISTS idx_vault_stars_visible
  ON vault_stars (hidden, created_at DESC);

CREATE TABLE IF NOT EXISTS vault_star_reports (
  star_id       TEXT NOT NULL REFERENCES vault_stars(id) ON DELETE CASCADE,
  reporter_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  PRIMARY KEY (star_id, reporter_hash)
);

CREATE TABLE IF NOT EXISTS vault_daily_claims (
  observer_hash TEXT NOT NULL,
  utc_date      TEXT NOT NULL,
  star_id       TEXT REFERENCES vault_stars(id) ON DELETE SET NULL,
  PRIMARY KEY (observer_hash, utc_date)
);

CREATE INDEX IF NOT EXISTS idx_vault_daily_claims_date
  ON vault_daily_claims (utc_date);
