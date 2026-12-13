# Lab 5: Fetch and Node
- fetch-posts/: loads 100 posts, shows 10 cards, "Loading..." while waiting, a friendly message on failure, and a title search.
- notices-cli/: package.json (start and dev scripts, nodemon in devDependencies), .gitignore, hello.js, cli.js (list and add), notices.json, and server.js (plain http, port 3001).
- cli-output.txt: the commands from Steps 8 and 10 with their real output.

The sandbox could not reach jsonplaceholder.typicode.com, so I checked the fetch page with the API mocked (10 cards, and the error message on a 404). Open it once on your own computer to see the real posts.
Step 12 asks for "the server from the lecture". server.js is a standard no-library http server, so swap in your lecture version if it differs.

## The website for this week
campus-notices/ is the board again, now loading its notices from notices.json with fetch. Run `node serve.js` inside that folder and open http://localhost:3000 (fetch does not work from file:// pages). It shows "Loading notices...", then the cards. If the file cannot be loaded, the page shows a message and a Try again button: rename notices.json to show this in class, then rename it back. Search, the category filter and the form work as in Lab 4, and register and login are still there.
Checked in Chrome: 6 cards from the file, search, posting, the error message with the file blocked, and Try again bringing the cards back. Screenshots: screenshots/week-5-board.png and week-5-load-error.png.
New notices are still only on the page, not saved. Lab 6 fixes that.
fetch-posts/ and notices-cli/ stay as the exercises.
