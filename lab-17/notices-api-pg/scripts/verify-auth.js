// Checks every row of the two Week 16 Postman tables against a real server and a real database.
// Run: node scripts/verify-auth.js   (needs DATABASE_URL, and users.sql already applied)
// It reseeds the sample school first, so it wipes the notices, people and users tables.
const { spawn, execFileSync } = require("child_process");
const path = require("path");
const root = path.join(__dirname, "..");

const baseEnv = {
  ...process.env,
  JWT_SECRET: "test-secret-for-verify-script",
  APP_URL: "http://localhost:5173",
  MAIL_MODE: "console",
};

function startServer(port, extra = {}) {
  const log = { text: "", mails: [] };
  const child = spawn("node", ["server.js"], { cwd: root, env: { ...baseEnv, PORT: String(port), ...extra } });
  child.stdout.on("data", (d) => {
    log.text += d;
    for (const m of String(d).matchAll(/email to (\S+): (.+)\n[\s\S]*?\/(verify|reset)\?token=([a-f0-9]{64})/g)) {
      log.mails.push({ to: m[1].replace(":", ""), kind: m[3], token: m[4] });
    }
  });
  return new Promise((resolve) => {
    const t = setInterval(() => { if (/Running at/.test(log.text)) { clearInterval(t); resolve({ child, log, port }); } }, 50);
  });
}

let pass = 0, fail = 0;
const lines = [];
function check(label, expected, actual) {
  const ok = expected === actual;
  ok ? pass++ : fail++;
  lines.push(`${ok ? "PASS" : "FAIL"}  ${label}  (expected ${expected}, got ${actual})`);
}
const call = (srv) => async (method, url, body, token) => {
  const res = await fetch(`http://localhost:${srv.port}${url}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = {}; try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
};
const lastToken = (srv, kind, to) => [...srv.log.mails].reverse().find((m) => m.kind === kind && (!to || m.to === to))?.token;

(async () => {
  execFileSync("node", ["seed.js"], { cwd: root, env: baseEnv, stdio: "ignore" });
  const srv = await startServer(3016, { AUTH_RATE_LIMIT: "1000" });
  const api = call(srv);
  const pw = "password123";

  lines.push("--- Sign-up, verification, login, reset ---");
  let r = await api("POST", "/api/auth/register", { idNumber: "NOT-ON-LIST", name: "Ana Dizon", email: "ana@example.com", password: pw });
  check("register: ID number not on the list", 403, r.status);
  const msgA = r.json.error;
  r = await api("POST", "/api/auth/register", { idNumber: "2024-0001", name: "Ben Ramos", email: "ana@example.com", password: pw });
  check("register: Ana's ID with Ben's name", 403, r.status);
  check("register: the same message in both cases", true, r.json.error === msgA);
  r = await api("POST", "/api/auth/register", { idNumber: "2024 0001", name: "Dizon, Ana", email: "ana@example.com", password: pw });
  check("register: '2024 0001' and 'Dizon, Ana'", 201, r.status);
  check("register: response has no token", false, "token" in r.json);
  check("register: a verify link was printed", 1, srv.log.mails.filter((m) => m.kind === "verify").length);
  r = await api("POST", "/api/auth/register", { idNumber: "2024-0001", name: "Ana Dizon", email: "other@example.com", password: pw });
  check("register: same person again", 409, r.status);
  r = await api("POST", "/api/auth/register", { idNumber: "2024-0002", name: "Ben Ramos", email: "ana@example.com", password: pw });
  check("register: email already used", 409, r.status);
  r = await api("POST", "/api/auth/login", { email: "ana@example.com", password: pw });
  check("login before verifying", 403, r.status);
  check("login before verifying: code is unverified", "unverified", r.json.code);
  r = await api("POST", "/api/auth/verify", { token: "wrong" });
  check("verify: wrong token", 400, r.status);
  const verifyTok = lastToken(srv, "verify", "ana@example.com");
  r = await api("POST", "/api/auth/verify", { token: verifyTok });
  check("verify: token from the terminal", 200, r.status);
  r = await api("POST", "/api/auth/verify", { token: verifyTok });
  check("verify: same token again", 400, r.status);
  r = await api("POST", "/api/auth/login", { email: "ana@example.com", password: "wrong-password" });
  const wrongPw = r;
  check("login: wrong password", 401, r.status);
  r = await api("POST", "/api/auth/login", { email: "nobody@example.com", password: pw });
  check("login: unknown email gives the same message as a wrong password", true, r.status === 401 && r.json.error === wrongPw.json.error);
  r = await api("POST", "/api/auth/login", { email: "ana@example.com", password: pw });
  check("login after verifying", 200, r.status);
  check("login: role is student", "student", r.json.user && r.json.user.role);
  check("login: response never contains password_hash", false, /password_hash|\$2[aby]\$/.test(r.text));
  const student = r.json.token;
  const before = srv.log.mails.length;
  r = await api("POST", "/api/auth/forgot", { email: "nobody@example.com" });
  const forgotUnknown = r;
  check("forgot: unregistered email", 200, r.status);
  check("forgot: nothing printed for an unknown email", before, srv.log.mails.length);
  r = await api("POST", "/api/auth/forgot", { email: "ana@example.com" });
  check("forgot: Ana's email", 200, r.status);
  check("forgot: same message for both", true, r.json.message === forgotUnknown.json.message);
  check("forgot: a reset link was printed", before + 1, srv.log.mails.length);
  const resetTok = lastToken(srv, "reset", "ana@example.com");
  r = await api("POST", "/api/auth/reset", { token: resetTok, password: "abc" });
  check("reset: 3-character password", 400, r.status);
  r = await api("POST", "/api/auth/reset", { token: resetTok, password: "new-password-456" });
  check("reset: token still worked after the 400, new password accepted", 200, r.status);
  r = await api("POST", "/api/auth/reset", { token: resetTok, password: "another-pass-789" });
  check("reset: same token again", 400, r.status);
  r = await api("POST", "/api/auth/login", { email: "ana@example.com", password: pw });
  check("login with the old password", 401, r.status);
  r = await api("POST", "/api/auth/login", { email: "ana@example.com", password: "new-password-456" });
  check("login with the new password", 200, r.status);

  // verified teacher and principal accounts, made through the real sign-up flow
  async function makeAccount(idNumber, name, email) {
    await api("POST", "/api/auth/register", { idNumber, name, email, password: pw });
    await api("POST", "/api/auth/verify", { token: lastToken(srv, "verify", email) });
    return (await api("POST", "/api/auth/login", { email, password: pw })).json;
  }
  const teacher = (await makeAccount("T-1002", "Mario Reyes", "mario@example.com")).token;
  const principal = (await makeAccount("T-1001", "Elena Santos", "elena@example.com")).token;
  check("teacher account has role teacher", "teacher", JSON.parse(Buffer.from(teacher.split(".")[1], "base64url")).role);
  const studentLogin = await api("POST", "/api/auth/login", { email: "ana@example.com", password: "new-password-456" });
  const studentTok = studentLogin.json.token;

  lines.push("--- Roles ---");
  const note = { title: "Quiz bee", message: "Friday, Room 5", category_id: 1 };
  r = await api("POST", "/api/notices", note); check("POST /api/notices with no token", 401, r.status);
  const tampered = teacher.slice(0, -2) + (teacher.endsWith("A") ? "BB" : "AA");
  r = await api("POST", "/api/notices", note, tampered); check("POST /api/notices with a changed token", 401, r.status);
  r = await api("POST", "/api/notices", note, studentTok); check("POST /api/notices as a student", 403, r.status);
  r = await api("POST", "/api/notices", note, teacher); check("POST /api/notices as a teacher", 201, r.status);
  check("the poster is the teacher from the token", 2, r.json.posted_by);
  const newId = r.json.id;
  r = await api("PUT", `/api/notices/${newId}`, { title: "Changed", message: "x" }, studentTok); check("PUT /api/notices/ID as a student", 403, r.status);
  r = await api("POST", "/api/categories", { name: "sports" }, studentTok); check("POST /api/categories as a student", 403, r.status);
  r = await api("DELETE", "/api/notices/1", null, teacher); check("DELETE /api/notices/1 as a teacher", 403, r.status);
  r = await api("DELETE", "/api/notices/1", null, principal); check("DELETE /api/notices/1 as the principal", 204, r.status);
  r = await api("POST", "/api/notices/2/comments", { body: "Where do we meet?" }, studentTok);
  check("POST /api/notices/2/comments as a student", 201, r.status);
  check("the new comment is pending", "pending", r.json.status);
  const cid = r.json.id;
  r = await api("GET", "/api/notices/2/comments");
  check("GET /api/notices/2/comments is public", 200, r.status);
  check("the pending comment is not listed", false, r.json.some((c) => c.body === "Where do we meet?"));
  r = await api("GET", "/api/comments/pending", null, studentTok); check("GET /api/comments/pending as a student", 403, r.status);
  r = await api("GET", "/api/comments/pending", null, teacher); check("GET /api/comments/pending as a teacher", 200, r.status);
  r = await api("PATCH", `/api/comments/${cid}`, { status: "approved" }, studentTok); check("a student cannot approve their own comment", 403, r.status);
  r = await api("PATCH", `/api/comments/${cid}`, { status: "maybe" }, teacher); check("PATCH with status maybe, as a teacher", 400, r.status);
  r = await api("PATCH", `/api/comments/${cid}`, { status: "approved" }, teacher); check("PATCH with status approved, as a teacher", 200, r.status);
  r = await api("GET", "/api/notices/2/comments");
  check("the approved comment now appears for everyone", true, r.json.some((c) => c.body === "Where do we meet?"));
  r = await api("PATCH", `/api/comments/${cid}`, { status: "approved" }, teacher); check("reviewing the same comment twice", 404, r.status);
  r = await api("POST", "/api/notices/2/comments", { body: "Staff comment" }, teacher);
  check("a teacher's own comment is approved at once", "approved", r.json.status);
  r = await api("POST", "/api/notices/2/comments", { body: "  " }, studentTok); check("an empty comment", 400, r.status);
  srv.child.kill();

  lines.push("--- Rate limit (server started with the default limit of 20) ---");
  const lim = await startServer(3017);
  const apiLim = call(lim);
  let statuses = [];
  for (let i = 0; i < 21; i++) statuses.push((await apiLim("POST", "/api/auth/login", { email: "x@example.com", password: "nope" })).status);
  check("login requests 1 to 20 are answered normally (401)", true, statuses.slice(0, 20).every((s) => s === 401));
  check("the 21st login request", 429, statuses[20]);
  lim.child.kill();

  console.log(lines.join("\n"));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
