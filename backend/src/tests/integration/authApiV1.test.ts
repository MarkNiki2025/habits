import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { db } from "../../shared/config/db.js";

const testEmail = `auth-v1-${Date.now()}@example.com`;

describe("auth API v1 migration", () => {
  afterAll(async () => {
    await db.user.deleteMany({ where: { email: testEmail } });
  });

  it("uses canonical routes and HttpOnly cookies for register/me/refresh/logout", async () => {
    const agent = request.agent(app);

    const registered = await agent
      .post("/api/v1/auth/register")
      .send({
        name: "API V1 User",
        email: testEmail,
        password: "Password123!",
        timezone: "Europe/Kyiv",
      })
      .expect(201);

    expect(registered.body.user.email).toBe(testEmail);
    const setCookiesHeader = registered.headers["set-cookie"];
    const setCookies = (Array.isArray(setCookiesHeader)
      ? setCookiesHeader
      : typeof setCookiesHeader === "string"
        ? [setCookiesHeader]
        : []) as string[];
    expect(setCookies?.some((cookie) =>
      cookie.includes("accessToken=") && cookie.includes("HttpOnly"),
    )).toBe(true);
    expect(setCookies?.some((cookie) =>
      cookie.includes("refreshToken=") && cookie.includes("HttpOnly"),
    )).toBe(true);

    await agent.get("/api/v1/auth/me").expect(200);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await agent.post("/api/v1/auth/refresh").expect(200);
    await agent.post("/api/v1/auth/logout").expect(204);
    await agent.get("/api/v1/auth/me").expect(401);
  });

  it("does not expose legacy auth routes", async () => {
    await request(app).get("/auth/me").expect(404);
  });

  it("supports login on canonical route", async () => {
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await request(app)
      .post("/api/v1/auth/login")
      .send({ email: testEmail, password: "Password123!" })
      .expect(200);
  });
});
