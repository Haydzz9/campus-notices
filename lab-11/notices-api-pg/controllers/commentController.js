const db = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

// public: approved comments only
exports.listApproved = asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT c.id, c.body, c.created_at AS "createdAt", p.full_name AS author
     FROM comments c JOIN people p ON p.id = c.person_id
     WHERE c.notice_id = $1 AND c.status = 'approved'
     ORDER BY c.created_at`, [req.params.id]);
  res.json(rows);
});

// every new comment starts as pending (the column default)
exports.create = asyncHandler(async (req, res) => {
  const { body, person_id } = req.body; // Week 16 replaces person_id with the logged-in person
  const { rows } = await db.query(
    "INSERT INTO comments (notice_id, person_id, body) VALUES ($1, $2, $3) RETURNING id, body, status",
    [req.params.id, person_id, body]);
  res.status(201).json(rows[0]);
});

exports.listPending = asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT c.id, c.notice_id, c.body, c.created_at AS "createdAt", p.full_name AS author
     FROM comments c JOIN people p ON p.id = c.person_id
     WHERE c.status = 'pending' ORDER BY c.created_at`);
  res.json(rows);
});

// a pending comment can be reviewed once; the second try matches nothing and gets 404
exports.review = asyncHandler(async (req, res) => {
  const { status, reviewer_id } = req.body; // Week 16 replaces reviewer_id with the logged-in teacher
  if (!["approved", "rejected"].includes(status)) return res.status(400).json({ error: "Status must be approved or rejected." });
  const { rows } = await db.query(
    `UPDATE comments SET status = $1, reviewed_by = $2, reviewed_at = now()
     WHERE id = $3 AND status = 'pending' RETURNING id, status`, [status, reviewer_id || null, req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: "No pending comment with that id." });
  res.json(rows[0]);
});
