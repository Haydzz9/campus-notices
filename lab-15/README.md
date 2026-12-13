# Lab 15: React talks to the full API (Track C)

src/api.js holds every request in one place. Components never call fetch. It turns a network failure into a plain message, and uses the server's own message for 400, 404 and 409 answers.

The page can now add, edit, delete and filter by category. Notices stay after a refresh because they come from the database. Screenshots: board-connected-to-api.png and server-down.png.

Checked in Chrome: a new notice survives F5, the server's "Title must be 100 characters or fewer." shows on the page, the empty title is caught in the browser first, edit and cancel, delete, the category filter, and the stopped-server message.

Your part: the exit ticket from the brief, and pushing the project.
