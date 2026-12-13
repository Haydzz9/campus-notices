require("dotenv").config({ quiet: true });
const { Pool } = require("pg");

// Jest sets NODE_ENV to "test" by itself, so tests use the second database.
const isTest = process.env.NODE_ENV === "test";
const pool = new Pool({
  connectionString: isTest ? process.env.DATABASE_TEST_URL : process.env.DATABASE_URL,
  // Encrypted; the certificate is not verified, which is fine for class.
  // Set DATABASE_SSL=false only for a local PostgreSQL that has no SSL.
  ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
