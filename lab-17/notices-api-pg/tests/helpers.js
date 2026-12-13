// tests/helpers.js
const jwt = require("jsonwebtoken");
const db = require("../db");
const { nameKey, idKey } = require("../utils/keys");

// Empty every table and put the three categories back.
exports.resetDatabase = async () => {
  await db.query("TRUNCATE auth_tokens, users, comments, notices, people, categories RESTART IDENTITY CASCADE");
  await db.query("INSERT INTO categories (name) VALUES ('academic'), ('events'), ('urgent')");
};

// Put a person on the school's list with a verified account, and return a login token for them.
// Registering needs an emailed link, so the test makes the account directly in the database.
exports.tokenFor = async (role) => {
  const name = "Test " + role, idNumber = "TEST-" + role;
  const person = await db.query(
    "INSERT INTO people (full_name, name_key, id_number, id_key, role) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [name, nameKey(name), idNumber, idKey(idNumber), role]);
  const user = await db.query(
    "INSERT INTO users (person_id, email, password_hash, email_verified_at) VALUES ($1, $2, 'unused', now()) RETURNING id",
    [person.rows[0].id, role + "@example.com"]);
  return jwt.sign({ sub: String(user.rows[0].id), personId: person.rows[0].id, role }, process.env.JWT_SECRET, { expiresIn: "2h" });
};
