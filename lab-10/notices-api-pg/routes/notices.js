const express = require("express");
const c = require("../controllers/noticeController");
const validateNotice = require("../middleware/validateNotice");

const router = express.Router();
router.get("/", c.getAll);
router.get("/search", c.search); // must come before /:id
router.get("/:id", c.getOne);
router.post("/", validateNotice, c.create);
router.put("/:id", validateNotice, c.update);
router.delete("/:id", c.remove);
module.exports = router;
