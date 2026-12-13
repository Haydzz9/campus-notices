# Lab 16: sign-up, login and roles

notices-api-pg/ adds bcryptjs, jsonwebtoken, nodemailer and express-rate-limit. Sign-up only works for people on the school's list (matched by ID number and name). Email verification and password reset links are one-use, expire, and only a sha256 hash is stored. MAIL_MODE=console prints the email in the server terminal instead of sending it; MAIL_MODE=smtp sends real mail.

notices-ui/ adds Register, Login (with "Send the link again" for unverified accounts), Forgot password, the /verify and /reset pages, comments under each notice, and a Moderation list for staff. The session is kept in localStorage, so it survives a refresh, and a 401 from the server sends the page back to the guest view.

Where I went past the brief (check these match what you want):
- Editing a notice (PUT) and creating or deleting categories are protected too, not only POST and DELETE on notices. Staff create and edit, only the principal deletes.
- AUTH_RATE_LIMIT overrides the 20 per 15 minutes limit. It exists so the test scripts do not lock themselves out. Leave it unset in real use.

What was run:
- scripts/verify-auth.js starts the server, reads the links from its output, and checks every row of both tables in the brief plus the rate limit: 53 passed, 0 failed (verify-auth-results.txt).
- The "Roles" folder of the Postman collection ran in newman: 18 requests, 23 assertions, all passed (newman-roles-results.txt).
- The "Sign-up flow" folder needs the verify and reset tokens pasted by hand from the server terminal, so newman did not run it. Run it yourself in Postman.
- The React screens were driven in Chrome: wrong ID, registering, login before verifying, resend, the verify page, student comment waiting for approval, teacher approving, principal deleting, forgot and reset, and a bad token returning to the guest view. Screenshots are in screenshots/.

Everything ran against a local PostgreSQL 16 with made-up people: Elena Santos T-1001 (principal), Mario Reyes T-1002 and Lia Cruz T-1003 (teachers), Ana Dizon 2024-0001 and Ben Ramos 2024-0002 (students). Put your school's real list in yourself, never in the repository.

Your part: run db/users.sql in Supabase, set JWT_SECRET in .env, and do the sign-up through a real inbox if you set up SMTP.
