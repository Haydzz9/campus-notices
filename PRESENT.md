# Presenting the Campus Notices Board week by week

Each week's folder holds the website as it stands that week, so you can open it in class. The same board grows from a plain HTML page into an app with a database. All names and ID numbers in the sample data are made up.

| Week | Open this | What the class sees | New this week |
|------|-----------|---------------------|---------------|
| 1 | lab-01/campus-notices/index.html | Plain HTML page: headings, notices, form, table | Document structure, links, forms |
| 2 | lab-02/campus-notices/index.html | Same page with colours, fonts, spacing | CSS and variables |
| 3 | lab-03/campus-notices/index.html | Same page that reflows on a phone, tablet and laptop | Flexbox, Grid, media queries |
| 4 | lab-04/campus-notices/index.html (or splash.html first) | Notices built by JavaScript. Search, category filter, posting a notice, register and login | DOM, events, forms, storage |
| 5 | lab-05/campus-notices, run `node serve.js`, open http://localhost:3000 | Same board, but the notices arrive with fetch from notices.json. Loading text, an error message and a Try again button | fetch, async/await, Node |
| 6 | lab-06/notices-api, run `npm install` then `npm start`, open http://localhost:3001/index.html | The board talks to the Express API. Post, edit, delete and search all go through the server | REST API, in-memory data |
| 7 | lab-07/campus-notices, same commands, plus database.html | Same board, plus a page that shows the notices table design and its rows | SQL table and queries |
| 8 | lab-08/notices-api-pg, needs .env with your database address, open http://localhost:3001/index.html | Same board, now saved in PostgreSQL. Notices survive a server restart. Pin and unpin | Database connected to Express |

Weeks 12 to 17 are the React version of the same board (notices-ui in each folder). Week 17 is the finished app served from one address.

## Things to know before you present
- Weeks 1 to 4 open by double-clicking the HTML file. Week 5 needs `node serve.js`, because browsers block fetch on file:// pages.
- Weeks 6 to 8 start at /index.html. The address / still answers "Hello from Express", as the Week 6 brief asks.
- The category tags and filter belong to weeks 4 and 5. The Week 6 to 8 API has no categories yet, because the brief adds them in Week 10. The board loses the tags for those weeks and gets them back in the Week 11 API.
- In Week 7 the board is still using the in-memory API. The database page is a typed-in copy of the first SELECT result, and it says so on the page. Show your own Supabase Table Editor next to it.
- Every folder has a screenshots folder with what I saw when I ran it.
