const jwt = require("jsonwebtoken");

exports.requireAuth = (req, res, next) => {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Please log in." });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, personId: payload.personId, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: "Your session is invalid or has expired." });
  }
};

exports.requireRole = (...roles) => (req, res, next) =>
  req.user && roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: "You are not allowed to do that." });
