# Lab 14: fetching from the API with useEffect

The page loads notices from /api/notices. vite.config.js forwards /api to http://localhost:3001, so start the Lab 11 (or later) API first. Loading, error and empty states each have a screenshot. They show inside the page body, so the search box and the Refresh button stay on screen when something goes wrong.

Search sends ?search= to the server. A request counter in a useRef drops answers that arrive late, so typing fast cannot show old results.

Checked with the API running, with it stopped (the page shows "Server answered 502" and recovers after Refresh), and with an empty search result.

One difference from the brief: it says the page makes one request on load. In dev mode React StrictMode runs effects twice, so the Network tab shows two. A production build makes one. I left StrictMode on and you can mention this in your answer.

The form from Lab 13 is removed in this lab; the page is read-only until Lab 15.
