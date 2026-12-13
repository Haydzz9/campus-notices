# Lab 8: persistent API on PostgreSQL (Project Checkpoint 2)
notices-api-pg/ has the layout from the brief: app.js, server.js, db.js, controllers/, routes/, middleware/ (asyncHandler, errorHandler, plus validateNotice), and a /search route placed before /:id. Every query uses $1, $2 placeholders.

Setup: copy .env.example to .env, paste your Supabase Session pooler string, then `npm install` and `npm run dev`. `node check.js` prints the time if the connection works.

Tested against a local PostgreSQL 16 (set DATABASE_SSL=false for that). Results in test-results.txt: 12 of 12 requests and 24 assertions pass.
Checked by hand: GET /abc gives 400, unknown ids give 404, no title gives 400, the injection string in /search returns [] and all 4 rows stay in the table, and notices are still there after a restart.

Differences from Week 6 worth writing down for Step 7:
- Search moved from /api/notices?search= to /api/notices/search?search=.
- Newest notices come first (ORDER BY created_at DESC).
- /api/notices/abc is a 400 here. In memory it was a 404.
- PUT keeps the old "pinned" value when the client does not send it (COALESCE).

Your part: connect to your real Supabase project, run the debugging clinic with your partner, and submit your GitHub link for Checkpoint 2.

## The website for this week
notices-api-pg/public/ is the board, now backed by PostgreSQL. Same page as Lab 6, plus a Pin and Unpin button on every card, which sends a PUT with pinned. Search uses /api/notices/search, which is where Lab 8 moved it. Add a notice, restart the server, and it is still there: that is the thing to show.
Open http://localhost:3001/index.html. Checked in Chrome against a local PostgreSQL 16: add, edit, search, pin, delete, still there after F5, the 400 message, and no sideways scrolling at 375px wide. Screenshot: screenshots/week-8-board.png.
