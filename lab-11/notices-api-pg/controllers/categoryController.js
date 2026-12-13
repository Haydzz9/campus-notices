const db = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

exports.list = asyncHandler(async (req, res) => {
  const { rows } = await db.query("SELECT id, name FROM categories ORDER BY name");
  res.json(rows);
});

exports.create = asyncHandler(async (req, res) => {
  const name = String((req.body && req.body.name) || "").trim().toLowerCase();
  if (!name) return res.status(400).json({ error: "Name is required." });
  // a duplicate name raises 23505, which errorHandler turns into 409
  const { rows } = await db.query("INSERT INTO categories (name) VALUES ($1) RETURNING id, name", [name]);
  res.status(201).json(rows[0]);
});

// A category that a notice still uses raises 23503, which errorHandler turns into a clear 400.
exports.remove = asyncHandler(async (req, res) => {
  const result = await db.query("DELETE FROM categories WHERE id = $1", [req.params.id]);
  if (result.rowCount === 0) return res.status(404).json({ error: "Category not found." });
  res.status(204).end();
});
