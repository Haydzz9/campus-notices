-- CSAE 104 Labs 7 and 10: the whole schema, in the order I ran it.
-- Run this file top to bottom in the Supabase SQL Editor. It starts by dropping the
-- tables (children first) so it can be re-run safely.

DROP TABLE IF EXISTS comments, notices, people, categories CASCADE;

-- ======================= Week 7: the notices table =======================

CREATE TABLE notices (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (length(trim(title)) > 0)
);

-- Keep Supabase's public REST API away from the table; Express connects with pg.
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

INSERT INTO notices (title, message, pinned) VALUES
  ('Library hours extended', 'Open until 9 PM.', false),
  ('Foundation Day program', 'Gym, 8 AM.', true),
  ('Enrollment deadline', 'Submit forms by Friday.', true),
  ('Lost umbrella', 'Found near Room 102.', false);

-- ======================= Week 10 =======================

-- Step 1: check the Week 7 table
SELECT * FROM notices;

-- Step 2: the categories table
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(30) NOT NULL UNIQUE
);
INSERT INTO categories (name) VALUES ('academic'), ('events'), ('urgent');

-- Step 3: link notices to categories with a foreign key
ALTER TABLE notices
  ADD COLUMN category_id INTEGER REFERENCES categories(id);

UPDATE notices SET category_id = 1 WHERE title = 'Library hours extended';
UPDATE notices SET category_id = 2 WHERE title = 'Foundation Day program';
UPDATE notices SET category_id = 3 WHERE title = 'Enrollment deadline';
-- 'Lost umbrella' keeps category_id NULL on purpose (needed for Step 5).

-- Step 4: statements that must FAIL. They are commented out so the file runs top to bottom.
-- Uncomment one at a time to read the error.
--
-- INSERT INTO notices (title, message, category_id) VALUES ('Bad', 'No such category', 99);
--   Rejected by the FOREIGN KEY notices_category_id_fkey (error 23503): there is no category 99.
--
-- DELETE FROM categories WHERE id = 1;
--   Rejected by the same foreign key (23503): a notice still points at category 1, so the
--   parent row cannot be removed.
--
-- INSERT INTO categories (name) VALUES ('academic');
--   Rejected by the UNIQUE constraint categories_name_key (error 23505): the name already exists.

-- Step 5: inner join, then LEFT JOIN
SELECT n.title, c.name AS category
FROM notices n
JOIN categories c ON c.id = n.category_id;

SELECT n.title, c.name AS category
FROM notices n
LEFT JOIN categories c ON c.id = n.category_id;
-- 'Lost umbrella' appears only in the second result. The inner join keeps only rows that
-- have a match on both sides, and the umbrella has no category. LEFT JOIN keeps every
-- notice and fills the category with NULL when there is no match.

-- Step 6: notices per category
SELECT c.name, COUNT(n.id) AS total
FROM categories c
LEFT JOIN notices n ON n.category_id = c.id
GROUP BY c.name
ORDER BY total DESC;

INSERT INTO categories (name) VALUES ('lost-and-found');

SELECT c.name, COUNT(n.id) AS total
FROM categories c
LEFT JOIN notices n ON n.category_id = c.id
GROUP BY c.name
ORDER BY total DESC;
-- lost-and-found shows 0 because COUNT(n.id) counts only non-NULL ids, and the LEFT JOIN
-- gives it a NULL notice id. COUNT(*) would have shown 1, because it counts the joined
-- row itself even though it has no notice.

-- Step 7: the school's people (made-up names and ID numbers only)
CREATE TABLE people (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL,
  name_key VARCHAR(80) NOT NULL UNIQUE,
  id_number VARCHAR(30) NOT NULL,
  id_key VARCHAR(30) NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('principal', 'teacher', 'student'))
);

INSERT INTO people (full_name, name_key, id_number, id_key, role) VALUES
  ('Elena Santos', 'elena santos', 'T-1001', 'T1001', 'principal'),
  ('Mario Reyes', 'mario reyes', 'T-1002', 'T1002', 'teacher'),
  ('Lia Cruz', 'cruz lia', 'T-1003', 'T1003', 'teacher'),
  ('Ana Dizon', 'ana dizon', '2024-0001', '20240001', 'student'),
  ('Ben Ramos', 'ben ramos', '2024-0002', '20240002', 'student');

ALTER TABLE notices ADD COLUMN posted_by INTEGER REFERENCES people(id);
UPDATE notices SET posted_by = 1;

-- Statements that must FAIL (commented out):
-- INSERT INTO people (full_name, name_key, id_number, id_key, role)
--   VALUES ('Cruz Lia', 'cruz lia', 'T-2000', 'T2000', 'teacher');
--   Rejected by UNIQUE people_name_key_key (23505): the name key 'cruz lia' is taken.
-- INSERT INTO people (full_name, name_key, id_number, id_key, role)
--   VALUES ('Someone Else', 'else someone', 'T 1001', 'T1001', 'teacher');
--   Rejected by UNIQUE people_id_key_key (23505): the ID key T1001 is taken.

-- Step 8: comments that need approval
CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  notice_id INTEGER NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
  person_id INTEGER NOT NULL REFERENCES people(id),
  body TEXT NOT NULL CHECK (length(trim(body)) > 0 AND length(body) <= 500),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_by INTEGER REFERENCES people(id),
  reviewed_at TIMESTAMPTZ
);

-- People and comments hold ID numbers and student names, so lock the public API on them too.
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

INSERT INTO comments (notice_id, person_id, body, status, reviewed_by, reviewed_at) VALUES
  (1, 4, 'Thank you! Can we borrow books for the weekend?', 'approved', 2, now());
-- These two leave out status, so the DEFAULT makes them pending.
INSERT INTO comments (notice_id, person_id, body) VALUES
  (1, 5, 'Is the computer room open too?'),
  (2, 4, 'What should we wear on Foundation Day?');

-- Statements that must FAIL (commented out):
-- INSERT INTO comments (notice_id, person_id, body) VALUES (99, 4, 'No such notice');
--   Rejected by the FOREIGN KEY comments_notice_id_fkey (23503): notice 99 does not exist.
-- INSERT INTO comments (notice_id, person_id, body, status) VALUES (1, 4, 'Hello', 'maybe');
--   Rejected by CHECK comments_status_check (23514): 'maybe' is not pending, approved or rejected.
-- INSERT INTO comments (notice_id, person_id, body) VALUES (1, 4, ' ');
--   Rejected by CHECK comments_body_check (23514): the trimmed body is empty.

-- Step 9: query the comments
-- what the public sees: approved comments with the commenter's name
SELECT n.title, p.full_name AS commenter, c.body
FROM comments c
JOIN notices n ON n.id = c.notice_id
JOIN people p ON p.id = c.person_id
WHERE c.status = 'approved';

-- the moderation queue: pending comments, oldest first
SELECT c.id, n.title, p.full_name, c.body
FROM comments c
JOIN notices n ON n.id = c.notice_id
JOIN people p ON p.id = c.person_id
WHERE c.status = 'pending'
ORDER BY c.created_at;

-- approved comments per notice, with 0 for notices that have none
SELECT n.title, COUNT(c.id) AS approved
FROM notices n
LEFT JOIN comments c ON c.notice_id = n.id AND c.status = 'approved'
GROUP BY n.id, n.title
ORDER BY approved DESC;

-- same query with the status test moved from ON to WHERE
SELECT n.title, COUNT(c.id) AS approved
FROM notices n
LEFT JOIN comments c ON c.notice_id = n.id
WHERE c.status = 'approved'
GROUP BY n.id, n.title
ORDER BY approved DESC;
-- Notices with no approved comment disappear (Foundation Day, Enrollment deadline, Lost
-- umbrella). In the ON version the status test decides which comments are joined, so a notice
-- with none still gets one row with a count of 0. In the WHERE version the test runs after the
-- join and throws away every row whose status is NULL or not 'approved', and the notices go with them.

-- Step 10: an index on the foreign key
CREATE INDEX idx_notices_category ON notices (category_id);

EXPLAIN SELECT * FROM notices WHERE category_id = 2;
-- With four rows PostgreSQL still reads the whole table, because that is cheaper. I would add an
-- index on a column that is used often in WHERE or JOIN once the table has thousands of rows.

-- Challenge: categories that have no notices at all
SELECT c.name
FROM categories c
LEFT JOIN notices n ON n.category_id = c.id
WHERE n.id IS NULL;
