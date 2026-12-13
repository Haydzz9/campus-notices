-- db/users.sql: run once in the Supabase SQL Editor (after the Week 10 schema)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  person_id INTEGER NOT NULL UNIQUE REFERENCES people(id),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- one row per emailed link: "verify" links and "reset" links
CREATE TABLE IF NOT EXISTS auth_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify', 'reset')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;       -- keeps Supabase's public API away from these tables
ALTER TABLE auth_tokens ENABLE ROW LEVEL SECURITY;
