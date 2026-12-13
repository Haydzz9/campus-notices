// tests/notices.test.js
const request = require("supertest");
const app = require("../app");
const db = require("../db");
const { resetDatabase, tokenFor } = require("./helpers");

let teacher, student, principal;

beforeEach(async () => {
  await resetDatabase();
  teacher = await tokenFor("teacher");
  student = await tokenFor("student");
  principal = await tokenFor("principal");
});

afterAll(async () => {
  await db.pool.end(); // lets Jest exit cleanly
});

describe("POST /api/notices", () => {
  test("creates a notice and returns 201", async () => {
    const res = await request(app)
      .post("/api/notices")
      .set("Authorization", `Bearer ${teacher}`)
      .send({ title: "Hello", message: "World" });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Hello");
  });

  test("rejects an empty title with 400", async () => {
    const res = await request(app)
      .post("/api/notices")
      .set("Authorization", `Bearer ${teacher}`)
      .send({ title: "", message: "World" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test("rejects a request with no token with 401", async () => {
    const res = await request(app).post("/api/notices").send({ title: "Hi", message: "There" });
    expect(res.status).toBe(401);
  });

  test("a student cannot post (403)", async () => {
    const res = await request(app).post("/api/notices").set("Authorization", `Bearer ${student}`).send({ title: "Hi", message: "There" });
    expect(res.status).toBe(403);
  });
});

describe("GET /api/notices", () => {
  test("returns the list with each notice's category name", async () => {
    await request(app).post("/api/notices").set("Authorization", `Bearer ${teacher}`).send({ title: "A", message: "B", category_id: 1 });
    const res = await request(app).get("/api/notices");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].category).toBe("academic");
  });
});

describe("DELETE /api/notices/:id", () => {
  test("a teacher cannot delete (403) but the principal can (204)", async () => {
    const created = await request(app).post("/api/notices").set("Authorization", `Bearer ${teacher}`).send({ title: "A", message: "B" });
    const id = created.body.id;
    const byTeacher = await request(app).delete(`/api/notices/${id}`).set("Authorization", `Bearer ${teacher}`);
    expect(byTeacher.status).toBe(403);
    const byPrincipal = await request(app).delete(`/api/notices/${id}`).set("Authorization", `Bearer ${principal}`);
    expect(byPrincipal.status).toBe(204);
  });
});
