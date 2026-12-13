module.exports = (err, req, res, next) => {
  if (err.code === "22P02") return res.status(400).json({ error: "Invalid id." });
  if (err.code === "23502" || err.code === "23514") return res.status(400).json({ error: "Invalid data." });
  if (err.code === "23503") {
    // a foreign key was broken: the category does not exist, is still in use, or some other link is missing
    const message = String(err.constraint || "").includes("category")
      ? "That category does not exist, or is still in use."
      : "A related record does not exist, or is still in use.";
    return res.status(400).json({ error: message });
  }
  if (err.code === "23505") return res.status(409).json({ error: "Already exists." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
};
