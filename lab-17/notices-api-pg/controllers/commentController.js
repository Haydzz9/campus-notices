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

// A student's comment waits for review; staff comments are approved at once.
// The author is the person in the token, never a value from the request body.
exports.create = asyncHandler(async (req, res) => {
  const isStaff = ["principal", "teacher"].includes(req.user.role);
  const { rows } = await db.query(
    `INSERT INTO comments (notice_id, person_id, body, status, reviewed_by, reviewed_at)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, body, status`,
    [req.params.id, req.user.personId, (req.body && req.body.body) || "",
     isStaff ? "approved" : "pending", isStaff ? req.user.personId : null, isStaff ? new Date() : null]);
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
  const { status } = req.body; // the reviewer is the logged-in teacher, not a value from the request
  if (!["approved", "rejected"].includes(status)) return res.status(400).json({ error: "Status must be approved or rejected." });
  const { rows } = await db.query(
    `UPDATE comments SET status = $1, reviewed_by = $2, reviewed_at = now()
     WHERE id = $3 AND status = 'pending' RETURNING id, status`, [status, req.user.personId, req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: "No pending comment with that id." });
  res.json(rows[0]);
});
