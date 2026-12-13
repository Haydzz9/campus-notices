const path = require("path");
const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Behind a host's proxy the real visitor address is in a header; the login rate limit needs it.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

// CLIENT_URL is the website allowed to call the API from a browser. When the site and the API
// share one address (production), the browser sends no cross-site request and this does not matter.
app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json());

if (process.env.NODE_ENV !== "test") {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });
}

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/categories", require("./routes/categories"));
app.use("/api/notices", require("./routes/notices"));
app.use("/api/comments", require("./routes/comments"));

// Unknown API routes get JSON, never the React page.
app.use("/api", (req, res) => res.status(404).json({ error: "Route not found" }));

// Production: serve the built React site and send every other address to index.html,
// so /verify and /reset open the React page when someone clicks an emailed link.
if (process.env.NODE_ENV === "production") {
  const dist = path.join(__dirname, "..", "notices-ui", "dist");
  app.use(express.static(dist));
  app.get(/^\/(?!api|assets).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler); // registered last, with four parameters

module.exports = app;
