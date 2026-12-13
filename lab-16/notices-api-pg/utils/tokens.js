const crypto = require("crypto");

// the long random string that goes in the email link
exports.newToken = () => crypto.randomBytes(32).toString("hex");

// only this hash is stored, so a copy of the database cannot be used to open anyone's link
exports.hashToken = (token) => crypto.createHash("sha256").update(String(token)).digest("hex");
