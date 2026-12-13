const express = require("express");
const c = require("../controllers/commentController");

const router = express.Router();
router.get("/pending", c.listPending); // open to everyone until Week 16
router.patch("/:id", c.review);
module.exports = router;
