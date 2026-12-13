const express = require("express");
const c = require("../controllers/commentController");
const { requireAuth, requireRole } = require("../middleware/auth");

const staff = requireRole("principal", "teacher");
const router = express.Router();
router.get("/pending", requireAuth, staff, c.listPending);
router.patch("/:id", requireAuth, staff, c.review);
module.exports = router;
