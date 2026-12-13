# Lab 17: tests, environment variables and deployment

Layout: notices-api-pg/ and notices-ui/ side by side, with package.json, .gitignore and the README files in this folder. This folder is the root of the repository.

## Tests
`cd notices-api-pg`, then `npm test`. Six tests run with Jest and Supertest against a second database, chosen by db.js when NODE_ENV is test (Jest sets that itself). They need DATABASE_TEST_URL and JWT_SECRET in .env. The schema for that database is db/schema.sql followed by db/users.sql. Do not run seed.js on it.

- test-results.txt: 6 passed.
- test-break-on-purpose.txt: I changed the 400 in middleware/validateNotice.js to 200. The empty-title test failed and named expected 400, received 200. In this API that check lives in validateNotice.js, not in the controller, so that was the line to change. I put it back and all six pass again.

Run here against a local PostgreSQL 16 (database labtest), not Supabase, because the sandbox cannot reach Supabase. Set DATABASE_SSL=false for a local database; leave it out for Supabase.

## Settings
.env.example lists every setting with fake values. .env is in .gitignore. The port, both database addresses, JWT_SECRET, CLIENT_URL (CORS), APP_URL (the address inside emailed links) and the mail settings all come from environment variables.

## One address in production
app.js serves notices-ui/dist when NODE_ENV=production and sends any other non-API address to index.html, so /verify and /reset open the React page. Unknown /api routes still give JSON 404, and a missing file under /assets gives a real 404. I removed the Week 6 public folder and the "Hello from Express" route, because they would hide the React page. /api/health is kept.

    npm run build          (in this folder)
    cd notices-api-pg
    NODE_ENV=production node server.js     then open http://localhost:3001

I did this and checked /, /verify, /reset, /api/health and /api/notices. I also registered, verified and logged in through the built page. screenshots/production-build-localhost-3001.png is your fallback screenshot.

## What I could not do from here
- Deploy to a live host, create the notices-test Supabase project, or take Supabase screenshots. These need your accounts.
- Push to GitHub, submit Checkpoint 5, or talk to your school's contact person.
- Send real email. Until MAIL_MODE=smtp and SMTP_URL are set, links only print in the server log.

## Handover notes (for the repository README)
- Where the secrets are: only in the host's environment settings and in each person's own .env. Never in Git. The school's owner account should set a new JWT_SECRET and database password.
- Adding a person to the school's list: insert a row in people with full_name, name_key, id_number, id_key and role. nameKey and idKey in utils/keys.js build the two key columns, so the simplest way is a small script that calls them, like seed.js does. The person then signs up with that exact ID number and name.
- Moving the hosting and database: create the new accounts under the school, set the same environment variables on the new host, run db/schema.sql and db/users.sql on the new Supabase project, load the school's list, then point DATABASE_URL at it and remove the old project.

## What is left before this is really handed over
See README-for-the-school.md for the one-page guide. The open items are: written permission, the school's real list loaded by the school, a school-owned hosting and Supabase account, an email address the school owns for SMTP, and removal of demo accounts and sample notices.
