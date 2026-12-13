const db = require("../db");

exports.create = (userId, purpose, tokenHash, minutes) =>
  db.query(
    `INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(mins => $4))`,
    [userId, purpose, tokenHash, minutes]);

// Marks the token as used and returns its user, in ONE statement.
// A token that is wrong, expired or already used matches nothing, so it can be used only once.
exports.consume = async (tokenHash, purpose) => {
  const { rows } = await db.query(
    `UPDATE auth_tokens SET used_at = now()
     WHERE token_hash = $1 AND purpose = $2 AND used_at IS NULL AND expires_at > now()
     RETURNING user_id`,
    [tokenHash, purpose]);
  return rows[0];
};

exports.expireAll = (userId, purpose) =>
  db.query("UPDATE auth_tokens SET used_at = now() WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL", [userId, purpose]);
