const db = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

const SELECT = `SELECT n.id, n.title, n.message, n.pinned, n.created_at AS "createdAt", c.name AS category, n.category_id
  FROM notices n LEFT JOIN categories c ON c.id = n.category_id`;

// Filtering, sorting and pagination. Every value goes in as a placeholder.
exports.getAll = asyncHandler(async (req, res) => {
  const { category, pinned, search } = req.query;
  const where = [];
  const params = [];
  if (category) { params.push(category); where.push(`c.name = $${params.length}`); }
  if (pinned !== undefined) { params.push(pinned === "true"); where.push(`n.pinned = $${params.length}`); }
  if (search) { params.push(`%${search}%`); where.push(`n.title ILIKE $${params.length}`); }
  const whereSql = where.length ? " WHERE " + where.join(" AND ") : "";

  // total number of matches (same WHERE, no LIMIT), sent in a header for page links
  const total = await db.query(
    `SELECT COUNT(*)::int AS total FROM notices n LEFT JOIN categories c ON c.id = n.category_id${whereSql}`,
    params
  );

  const order = req.query.sort === "oldest" ? "ASC" : "DESC"; // chosen from a fixed list, never from user text
  const limit = Math.min(Number(req.query.limit) || 10, 50);
  const page = Math.max(Number(req.query.page) || 1, 1);
  params.push(limit, (page - 1) * limit);

  const { rows } = await db.query(
    `${SELECT}${whereSql} ORDER BY n.created_at ${order}, n.id ${order} LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.set("X-Total-Count", String(total.rows[0].total));
  res.set("Access-Control-Expose-Headers", "X-Total-Count");
  res.json(rows);
});

exports.getOne = asyncHandler(async (req, res) => {
  const { rows } = await db.query(`${SELECT} WHERE n.id = $1`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: "Notice not found." });
  res.json(rows[0]);
});

exports.search = asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `${SELECT} WHERE n.title ILIKE $1 ORDER BY n.created_at DESC`,
    [`%${req.query.search || ""}%`]
  );
  res.json(rows);
});

exports.create = asyncHandler(async (req, res) => {
  const { title, message, category_id } = req.body;
  // the poster comes from the token, never from the request body
  const { rows } = await db.query(
    `INSERT INTO notices (title, message, category_id, posted_by) VALUES ($1, $2, $3, $4)
     RETURNING id, title, message, pinned, created_at AS "createdAt", category_id, posted_by`,
    [title.trim(), message.trim(), category_id || null, req.user.personId]
  );
  res.status(201).json(rows[0]);
});

exports.update = asyncHandler(async (req, res) => {
  const { title, message, pinned, category_id } = req.body;
  // COALESCE keeps the old pinned value when the client does not send it.
  // category_id is always set from the request: send null to clear it.
  const { rows } = await db.query(
    `UPDATE notices SET title = $1, message = $2, pinned = COALESCE($3, pinned), category_id = $4
     WHERE id = $5
     RETURNING id, title, message, pinned, created_at AS "createdAt", category_id`,
    [title.trim(), message.trim(), pinned, category_id || null, req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ error: "Notice not found." });
  res.json(rows[0]);
});

exports.remove = asyncHandler(async (req, res) => {
  const result = await db.query("DELETE FROM notices WHERE id = $1", [req.params.id]);
  if (result.rowCount === 0) return res.status(404).json({ error: "Notice not found." });
  res.status(204).end();
});
