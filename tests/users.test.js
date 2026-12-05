import request from "supertest";
import app from "../src/app.js";
import { AppDataSource } from "../src/data-source.js";

const testUser = {
  name: "Test User",
  email: `testuser_${Date.now()}@example.com`,
  password: "secret123",
};

describe("POST /users (integration)", () => {
  beforeAll(async () => {
    await AppDataSource.initialize();
  });

  afterAll(async () => {
    await AppDataSource.getRepository("User").delete({ email: testUser.email });
    await AppDataSource.destroy();
  });

  it("creates a user and stores it in the database", async () => {
    const res = await request(app).post("/users").send(testUser);

    expect(res.status).toBe(201);
    expect(res.body.email).toBe(testUser.email);
    expect(res.body.name).toBe(testUser.name);

    const saved = await AppDataSource.getRepository("User").findOneBy({
      email: testUser.email,
    });

    expect(saved).not.toBeNull();
    expect(saved.name).toBe(testUser.name);
    expect(saved.id).toBe(res.body.id);
  });
});