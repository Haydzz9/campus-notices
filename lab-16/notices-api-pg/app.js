const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(express.static("public", { index: false }));
app.get("/", (req, res) => res.send("Hello from Express"));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/categories", require("./routes/categories"));
app.use("/api/notices", require("./routes/notices"));
app.use("/api/comments", require("./routes/comments"));

app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler); // registered last, with four parameters

module.exports = app;
