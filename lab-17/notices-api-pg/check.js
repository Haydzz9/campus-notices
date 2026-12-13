// temporary check, run with: node check.js
const db = require("./db");
db.query("SELECT now()").then((r) => { console.log(r.rows[0]); process.exit(); });
