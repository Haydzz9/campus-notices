// The Week 6 validation, kept in front of create and update.
function validateNotice(body) {
  const { title, message } = body || {};
  if (typeof title !== "string" || title.trim() === "") return "Title is required.";
  if (typeof message !== "string" || message.trim() === "") return "Message is required.";
  if (title.trim().length > 100) return "Title must be 100 characters or fewer.";
  return null;
}

module.exports = (req, res, next) => {
  const problem = validateNotice(req.body);
  if (problem) return res.status(400).json({ error: problem });
  next();
};
