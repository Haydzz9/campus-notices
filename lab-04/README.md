# Lab 4: HTTP and JavaScript
- http-trace.txt: the four values and the three answers. Fill in your own screenshot of the Network tab (one 200 and one 404).
- js-practice/: index.html, main.js, notices.js, plus splash, register and login pages with auth.css. Open with Live Server or `npx serve`, because modules do not load from file://.
- js-practice/exercises.mjs: the arrow function, array method and spread exercises. `node exercises.mjs` output is in exercises-output.txt.
- splash.png, notices-page.png: screenshots of the working flow.

Tested in Chrome: every register error message, duplicate email, login with a wrong email or short password, search ("wi" shows only Wi-Fi), log out, and redirect to the splash page when not logged in. No console errors.
Live link to submit: .../lab-04/js-practice/splash.html

## The website for this week
campus-notices/ is the board you can present. It is the Lab 3 page with the notices built by JavaScript (notices.js and app.js): search as you type, a category filter, and a form that adds a notice to the top of the list. The header shows Log in and Register, or "Hello, name" and Log out. splash.html, register.html and login.html are the pages from the exercise, joined to the board. The board is public, and the splash page has a "Just look at the notices" button. Open campus-notices/index.html straight from the folder; no server is needed.
Checked in Chrome from file://: 6 cards, search, filter, posting, the empty form message, register then login then logout, the splash buttons after 2 seconds, no console errors. Screenshot: screenshots/week-4-board.png.
A posted notice only lives on the page and is gone after a refresh. That is the point to raise before Lab 5 and Lab 6.
js-practice/ stays as the exercise folder.
