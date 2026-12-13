-- CSAE 104 Lab 7: notices table and CRUD queries (Supabase / PostgreSQL)
-- Run this whole file in the Supabase SQL Editor, top to bottom.

-- Step 1: check the connection
SELECT version();
SELECT now();

-- Step 2: list the tables in the public schema (empty on a new project)
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';

-- Re-run helper (Step 8): remove the table if it is already there
DROP TABLE IF EXISTS notices;

-- Step 3: create the notices table
CREATE TABLE notices (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (length(trim(title)) > 0)
);

-- Step 4: list the primary key and the CHECK rule
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'notices'::regclass;

-- Step 4: block Supabase's public REST API; the Express server connects with pg instead
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- Step 5: insert sample data
-- id was filled by SERIAL (the sequence default) and created_at by DEFAULT now().
INSERT INTO notices (title, message, pinned) VALUES
  ('Library hours extended', 'Open until 9 PM.', false),
  ('Foundation Day program', 'Gym, 8 AM.', true),
  ('Enrollment deadline', 'Submit forms by Friday.', true),
  ('Lost umbrella', 'Found near Room 102.', false);

-- Step 6: read with SELECT, WHERE and ORDER BY
-- all rows
SELECT * FROM notices;

-- pinned notices, newest first
SELECT id, title FROM notices WHERE pinned = true ORDER BY created_at DESC;

-- case-insensitive search in the title
SELECT title FROM notices WHERE title ILIKE '%library%';

-- my own query: the three newest notices
SELECT * FROM notices ORDER BY created_at DESC LIMIT 3;

-- Step 7: update and delete
UPDATE notices SET pinned = false WHERE title = 'Foundation Day program';
DELETE FROM notices WHERE title = 'Lost umbrella';

-- Step 7: these two statements must FAIL, so they stay commented out here.
-- Uncomment one at a time in the SQL Editor to see the error.
--
-- INSERT INTO notices (title, message) VALUES (NULL, 'No title');
--   ERROR: null value in column "title" of relation "notices" violates not-null constraint
--   Rejected by: the NOT NULL constraint on title (error code 23502).
--
-- INSERT INTO notices (title, message) VALUES (' ', 'Blank title');
--   ERROR: new row for relation "notices" violates check constraint "notices_title_check"
--   Rejected by: CHECK (length(trim(title)) > 0) (error code 23514). A single space is
--   not NULL, so NOT NULL lets it through, but trim(' ') is empty and its length is 0.

-- Step 7: put the Lost umbrella notice back, so there are four notices again
INSERT INTO notices (title, message, pinned)
VALUES ('Lost umbrella', 'Found near Room 102.', false);

-- Challenge: notices created in the last seven days
SELECT id, title, created_at
FROM notices
WHERE created_at > now() - interval '7 days'
ORDER BY created_at DESC;
