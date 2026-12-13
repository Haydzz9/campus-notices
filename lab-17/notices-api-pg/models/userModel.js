const db = require("../db");
const WITH_PERSON = `SELECT u.id, u.person_id, u.email, u.password_hash, u.email_verified_at, p.full_name, p.role
  FROM users u JOIN people p ON p.id = u.person_id`;

exports.findPersonByIdKey = async (key) => {
  const { rows } = await db.query("SELECT id, full_name, name_key, role FROM people WHERE id_key = $1", [key]);
  return rows[0];
};
exports.findByPersonId = async (personId) => {
  const { rows } = await db.query("SELECT id FROM users WHERE person_id = $1", [personId]);
  return rows[0];
};
exports.findByEmail = async (email) => {
  const { rows } = await db.query(WITH_PERSON + " WHERE u.email = $1", [email.toLowerCase()]);
  return rows[0];
};
exports.create = async ({ personId, email, passwordHash }) => {
  const { rows } = await db.query(
    "INSERT INTO users (person_id, email, password_hash) VALUES ($1, $2, $3) RETURNING id",
    [personId, email.toLowerCase(), passwordHash]);
  const full = await db.query(WITH_PERSON + " WHERE u.id = $1", [rows[0].id]);
  return full.rows[0];
};
exports.markVerified = (userId) =>
  db.query("UPDATE users SET email_verified_at = now() WHERE id = $1 AND email_verified_at IS NULL", [userId]);
exports.setPassword = (userId, passwordHash) =>
  db.query("UPDATE users SET password_hash = $1 WHERE id = $2", [passwordHash, userId]);
