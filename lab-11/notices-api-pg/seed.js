// seed.js: rebuilds the sample school. Run with: node seed.js
const db = require("./db");

// Keys used to match a person at sign-up. In Week 16 these two functions move into utils/keys.js.
const nameKey = (name) =>
  name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean).sort().join(" ");
const idKey = (id) => id.toUpperCase().replace(/[^A-Z0-9]/g, "");

const people = [
  { name: "Elena Santos", idNumber: "T-1001", role: "principal" },
  { name: "Mario Reyes", idNumber: "T-1002", role: "teacher" },
  { name: "Lia Cruz", idNumber: "T-1003", role: "teacher" },
  { name: "Ana Dizon", idNumber: "2024-0001", role: "student" },
  { name: "Ben Ramos", idNumber: "2024-0002", role: "student" },
];
const notices = [
  { title: "Library hours extended", message: "Open until 9 PM.", category: "academic", pinned: false },
  { title: "Foundation Day program", message: "Gym, 8 AM.", category: "events", pinned: true },
  { title: "Enrollment deadline", message: "Submit forms by Friday.", category: "urgent", pinned: true },
  { title: "Lost umbrella", message: "Found near Room 102.", category: null, pinned: false },
];
const comments = [
  { notice: "Library hours extended", by: "Ana Dizon", body: "Thank you! Can we borrow books for the weekend?", status: "approved" },
  { notice: "Library hours extended", by: "Ben Ramos", body: "Is the computer room open too?", status: "pending" },
  { notice: "Foundation Day program", by: "Ana Dizon", body: "What should we wear?", status: "pending" },
  { notice: "Enrollment deadline", by: "Mario Reyes", body: "Please remind your advisory class.", status: "approved" },
];

async function seed() {
  await db.query("TRUNCATE comments, notices, people, categories RESTART IDENTITY");
  const cats = await db.query("INSERT INTO categories (name) VALUES ('academic'), ('events'), ('urgent') RETURNING id, name");
  const catId = Object.fromEntries(cats.rows.map((r) => [r.name, r.id]));

  const personId = {};
  for (const p of people) {
    const { rows } = await db.query(
      "INSERT INTO people (full_name, name_key, id_number, id_key, role) VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [p.name, nameKey(p.name), p.idNumber, idKey(p.idNumber), p.role]);
    personId[p.name] = rows[0].id;
  }
  const noticeId = {};
  for (const n of notices) {
    const { rows } = await db.query(
      "INSERT INTO notices (title, message, category_id, pinned, posted_by) VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [n.title, n.message, n.category ? catId[n.category] : null, n.pinned, personId["Elena Santos"]]);
    noticeId[n.title] = rows[0].id;
  }
  for (const c of comments) {
    const reviewed = c.status !== "pending";
    await db.query(
      "INSERT INTO comments (notice_id, person_id, body, status, reviewed_by, reviewed_at) VALUES ($1, $2, $3, $4, $5, $6)",
      [noticeId[c.notice], personId[c.by], c.body, c.status, reviewed ? personId["Elena Santos"] : null, reviewed ? new Date() : null]);
  }
  console.log("Seeded", people.length, "people,", notices.length, "notices and", comments.length, "comments");
  await db.pool.end();
}
seed().catch((err) => { console.error(err); process.exit(1); });
