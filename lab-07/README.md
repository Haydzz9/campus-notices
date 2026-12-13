# Lab 7: notices table
- queries.sql: CREATE TABLE, constraint check, row level security, sample data, SELECT / UPDATE / DELETE, the two failing inserts (commented out, with the error and the constraint that rejects each), and the seven-day challenge query. It starts with DROP TABLE IF EXISTS, so it re-runs cleanly.
- query-run-output.txt: the file run twice on PostgreSQL 16, including the two errors and the DROP-then-rerun proof. This was a local PostgreSQL 16, not Supabase.

Your part: create the Supabase project (campus-notices), paste queries.sql into its SQL Editor, and take the Table Editor screenshot.

## The website for this week
campus-notices/ is the Lab 6 server and board plus a Database page (database.html, linked in the menu). That page shows the notices table design and the rows from queries.sql. It is a typed-in copy, not read live, and the page says so. The board is still on the in-memory API; it connects to the table in Lab 8.
Run `npm install` and `npm start` inside campus-notices, then open http://localhost:3001/index.html and the Database link. Checked in Chrome like Lab 6. Screenshots: screenshots/week-7-board.png and week-7-database-page.png.
Next to it, show your own Supabase Table Editor screenshot.
