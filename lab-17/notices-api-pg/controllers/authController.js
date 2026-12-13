const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const Token = require("../models/tokenModel");
const asyncHandler = require("../middleware/asyncHandler");
const { nameKey, idKey } = require("../utils/keys");
const { newToken, hashToken } = require("../utils/tokens");
const { sendMail } = require("../utils/mailer");

const signToken = (user) =>
  jwt.sign({ sub: String(user.id), personId: user.person_id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "2h" });
const publicUser = (u) => ({ id: u.id, personId: u.person_id, name: u.full_name, email: u.email, role: u.role });

// make a token, store its hash, and email the link (the link opens a page of your React app)
async function sendLink(user, purpose, page, minutes, subject, intro) {
  const token = newToken();
  await Token.create(user.id, purpose, hashToken(token), minutes);
  await sendMail({
    to: user.email,
    subject,
    text: `${intro}\n\n${process.env.APP_URL}/${page}?token=${token}\n\nThis link works once and expires in ${minutes} minutes.`,
  });
}

exports.register = asyncHandler(async (req, res) => {
  const { idNumber, name, email, password } = req.body;
  if (!idNumber || !name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: "ID number, name, email and a password of 8 or more characters are required." });
  }
  // the ID number finds the person, and the name must belong to the same person
  const person = await User.findPersonByIdKey(idKey(idNumber));
  if (!person || person.name_key !== nameKey(name)) {
    return res.status(403).json({ error: "We could not match that ID number and name to the school's list. Check them, or ask your school." });
  }
  if (await User.findByPersonId(person.id)) {
    return res.status(409).json({ error: "This person already has an account." });
  }
  if (await User.findByEmail(email)) {
    return res.status(409).json({ error: "That email is already registered." });
  }
  const user = await User.create({ personId: person.id, email, passwordHash: await bcrypt.hash(password, 10) });
  await sendLink(user, "verify", "verify", 24 * 60, "Verify your email", "Please confirm that this email address is yours:");
  // no token here: the person is not logged in until the email is verified
  res.status(201).json({ message: "Account created. We sent a link to your email. Open it to verify your address, then log in." });
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  const row = await Token.consume(hashToken(req.body.token), "verify");
  if (!row) return res.status(400).json({ error: "This link is not valid any more. Ask for a new one." });
  await User.markVerified(row.user_id);
  res.json({ message: "Your email is verified. You can log in now." });
});

exports.resendVerification = asyncHandler(async (req, res) => {
  const user = req.body.email && (await User.findByEmail(req.body.email));
  if (user && !user.email_verified_at) {
    await sendLink(user, "verify", "verify", 24 * 60, "Verify your email", "Please confirm that this email address is yours:");
  }
  // the same answer whether or not the account exists
  res.json({ message: "If that address needs verifying, we sent a new link." });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = email && (await User.findByEmail(email));
  const ok = user && password && (await bcrypt.compare(password, user.password_hash));
  if (!ok) return res.status(401).json({ error: "Invalid email or password." });
  if (!user.email_verified_at) {
    return res.status(403).json({ error: "Please verify your email first. Check your inbox.", code: "unverified" });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = req.body.email && (await User.findByEmail(req.body.email));
  if (user && user.email_verified_at) {
    await sendLink(user, "reset", "reset", 30, "Reset your password", "Someone asked to reset the password of your account. If it was you, open this link:");
  }
  // the same answer whether or not the account exists, so nobody can test which emails are registered
  res.json({ message: "If that email has an account, we sent a link to reset the password." });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!password || password.length < 8) {
    return res.status(400).json({ error: "The new password needs 8 or more characters." });
  }
  const row = await Token.consume(hashToken(token), "reset");
  if (!row) return res.status(400).json({ error: "This link is not valid any more. Ask for a new one." });
  await User.setPassword(row.user_id, await bcrypt.hash(password, 10));
  await Token.expireAll(row.user_id, "reset");
  res.json({ message: "Your password was changed. You can log in now." });
});
