const express = require("express");
const c = require("../controllers/noticeController");
const comments = require("../controllers/commentController");
const validateNotice = require("../middleware/validateNotice");
const { requireAuth, requireRole } = require("../middleware/auth");

const staff = requireRole("principal", "teacher");
const router = express.Router();

router.get("/", c.getAll); // anyone may read
router.get("/search", c.search); // must come before /:id
router.get("/:id", c.getOne);
router.post("/", requireAuth, staff, validateNotice, c.create); // teachers and the principal post
router.put("/:id", requireAuth, staff, validateNotice, c.update); // editing is staff-only too
router.delete("/:id", requireAuth, requireRole("principal"), c.remove);
router.get("/:id/comments", comments.listApproved); // approved comments are public
router.post("/:id/comments", requireAuth, comments.create); // any signed-in person may comment
module.exports = router;
