const express = require("express");
const { rateLimit } = require("express-rate-limit");
const c = require("../controllers/authController");

// At most 20 attempts from one address every 15 minutes, which makes guessing ID numbers and passwords slow.
// AUTH_RATE_LIMIT can raise it for automated tests only.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please wait a few minutes and try again." },
});

const router = express.Router();
router.use(limiter);
router.post("/register", c.register);
router.post("/verify", c.verifyEmail);
router.post("/resend", c.resendVerification);
router.post("/login", c.login);
router.post("/forgot", c.forgotPassword);
router.post("/reset", c.resetPassword);
module.exports = router;
