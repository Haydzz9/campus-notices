module.exports = (err, req, res, next) => {
  if (err.code === "22P02") return res.status(400).json({ error: "Invalid id." });
  if (err.code === "23502" || err.code === "23514") return res.status(400).json({ error: "Invalid data." });
  if (err.code === "23505") return res.status(409).json({ error: "Already exists." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
};
