-- db/schema.sql: the tables from Weeks 7 and 10, in the order they were created.
-- Run this first on a new database, then db/users.sql. It holds no sample rows.

-- Week 7: notices
CREATE TABLE IF NOT EXISTS notices (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (length(trim(title)) > 0)
);
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- Week 10: categories and the category_id column
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(30) NOT NULL UNIQUE
);
ALTER TABLE notices ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES categories(id);

-- Week 10: people, notices.posted_by and comments
CREATE TABLE IF NOT EXISTS people (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL,
  name_key VARCHAR(80) NOT NULL UNIQUE,
  id_number VARCHAR(30) NOT NULL,
  id_key VARCHAR(30) NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('principal', 'teacher', 'student'))
);
ALTER TABLE notices ADD COLUMN IF NOT EXISTS posted_by INTEGER REFERENCES people(id);

CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  notice_id INTEGER NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
  person_id INTEGER NOT NULL REFERENCES people(id),
  body TEXT NOT NULL CHECK (length(trim(body)) > 0 AND length(body) <= 500),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_by INTEGER REFERENCES people(id),
  reviewed_at TIMESTAMPTZ
);
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
