const db = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

const COLUMNS = `id, title, message, pinned, created_at AS "createdAt"`;

exports.getAll = asyncHandler(async (req, res) => {
  const { rows } = await db.query(`SELECT ${COLUMNS} FROM notices ORDER BY created_at DESC`);
  res.json(rows);
});

exports.getOne = asyncHandler(async (req, res) => {
  const { rows } = await db.query(`SELECT ${COLUMNS} FROM notices WHERE id = $1`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: "Notice not found." });
  res.json(rows[0]);
});

// Search with a placeholder: the user's text is passed as data, never joined into the SQL.
exports.search = asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT ${COLUMNS} FROM notices WHERE title ILIKE $1 ORDER BY created_at DESC`,
    [`%${req.query.search || ""}%`]
  );
  res.json(rows);
});

exports.create = asyncHandler(async (req, res) => {
  const { title, message } = req.body;
  const { rows } = await db.query(
    `INSERT INTO notices (title, message) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [title.trim(), message.trim()]
  );
  res.status(201).json(rows[0]);
});

exports.update = asyncHandler(async (req, res) => {
  const { title, message, pinned } = req.body;
  // COALESCE keeps the old value of pinned when the client does not send it
  const { rows } = await db.query(
    `UPDATE notices SET title = $1, message = $2, pinned = COALESCE($3, pinned) WHERE id = $4 RETURNING ${COLUMNS}`,
    [title.trim(), message.trim(), pinned, req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ error: "Notice not found." });
  res.json(rows[0]);
});

exports.remove = asyncHandler(async (req, res) => {
  const result = await db.query("DELETE FROM notices WHERE id = $1", [req.params.id]);
  if (result.rowCount === 0) return res.status(404).json({ error: "Notice not found." });
  res.status(204).end();
});
