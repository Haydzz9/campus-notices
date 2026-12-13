require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Encrypted; the certificate is not verified, which is fine for class.
  // Set DATABASE_SSL=false only for a local PostgreSQL that has no SSL.
  ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
});

module.exports = { query: (text, params) => pool.query(text, params), pool };
