# Lab 6: in-memory Notices API (Project Checkpoint 1)
- notices-api/server.js: logger, static page, GET / and /api/health, the five notices routes with validation, a 404 handler and a 4-argument error handler.
- notices-api/public/: the Week 3 page.
- notices-api/Notices API.postman_collection.json: 12 requests, every one with a pm.test. Includes empty title, no body, and unknown ids on GET, PUT and DELETE. Import it in Postman.
- test-results.txt: newman run, 12 of 12 requests and 24 of 24 assertions pass.

Run: cd notices-api, npm install, npm run dev (http://localhost:3001).
Restart the server before each full collection run so the data starts fresh.
express.static uses index:false so GET / still answers "Hello from Express".

## The website for this week
notices-api/public/ is now a working board. app.js loads /api/notices with fetch and builds the cards. The form posts a new notice, Edit fills the form and sends a PUT, Delete asks first and then sends a DELETE, and the search box sends ?search=. When the server answers 400 the page shows the server's own message, for example "Title is required." The server starts with one notice, so add a few while you present.
Run `npm install` and `npm start`, then open http://localhost:3001/index.html. The address / still says "Hello from Express".
Checked in Chrome: add, edit, delete, search, the 400 message, notices still there after F5. Screenshot: screenshots/week-6-board.png. The Postman collection result above is unchanged: only the public folder and the PORT line changed in server.js (PORT can now be set with an environment variable).
There are no categories on this board, because the API from the brief has no category field.
