const express = require("express");
const c = require("../controllers/categoryController");
const { requireAuth, requireRole } = require("../middleware/auth");

const staff = requireRole("principal", "teacher");
const router = express.Router();
router.get("/", c.list);
router.post("/", requireAuth, staff, c.create);
router.delete("/:id", requireAuth, requireRole("principal"), c.remove);
module.exports = router;
