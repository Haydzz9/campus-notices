# Lab 10: relational design (categories, people, comments)

queries.sql builds the whole schema from scratch and can be re-run: it starts with DROP TABLE IF EXISTS. It covers categories with a foreign key on notices, people, notices.posted_by, comments with a pending/approved/rejected status, the join and COUNT queries, and an index. Every statement that must fail is commented out, with the name of the constraint that rejects it.

notices-api-pg/seed.js is the seed script from the brief. It truncates the tables and inserts 5 made-up people, 4 notices and 4 comments, so running it twice gives the same result.

query-run-output.txt shows what happened when I ran the file against a local PostgreSQL 16: it ran top to bottom, the 8 failing statements each produced the expected error, and seed.js printed the same counts twice.

Additions of mine: row level security on categories, people and comments (the same reason as the notices table: people holds ID numbers), and the optional challenge query.

Your part: run queries.sql in your own Supabase SQL Editor, take the Table Editor screenshot, and write the short answers the brief asks for in your own words.
