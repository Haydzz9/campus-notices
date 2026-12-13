const express = require("express");
const c = require("../controllers/categoryController");

const router = express.Router();
router.get("/", c.list);
router.post("/", c.create);
router.delete("/:id", c.remove);
module.exports = router;
