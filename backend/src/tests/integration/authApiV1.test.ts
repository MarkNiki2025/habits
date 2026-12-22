import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { db } from "../../shared/config/db.js";
import { signAccess } from "../../api/auth/utils/jwt.js";

const testEmail = `auth-v1-${Date.now()}@example.com`;
const timezoneEmail = `timezone-${Date.now()}@example.com`;

describe("auth API v1 migration", () => {
  afterAll(async () => {
    await db.user.deleteMany({ where: { email: { in: [testEmail, timezoneEmail] } } });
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

  it("persists valid timezone updates without rewriting calendar dates", async () => {
    const user = await db.user.create({
      data: {
        email: timezoneEmail,
        name: "Timezone API User",
        passwordHash: "runtime-check",
        timezone: "UTC",
      },
    });
    const habit = await db.habit.create({
      data: { userId: user.id, name: "Timezone habit", icon: "clock", color: "#000000" },
    });
    await db.habitScheduleVersion.create({
      data: { habitId: habit.id, daysOfWeek: [1, 2, 3, 4, 5, 6, 0], effectiveFrom: new Date("2026-01-01T00:00:00Z") },
    });
    const existingDate = new Date("2026-01-10T00:00:00Z");
    await db.checkIn.create({ data: { habitId: habit.id, userId: user.id, date: existingDate } });

    const response = await request(app)
      .patch("/api/v1/auth/me/timezone")
      .set("Cookie", `accessToken=${signAccess(user.id)}`)
      .send({ timezone: "Pacific/Honolulu" })
      .expect(200);

    expect(response.body.user.timezone).toBe("Pacific/Honolulu");
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).timezone).toBe("Pacific/Honolulu");
    expect(await db.checkIn.findUnique({ where: { habitId_date: { habitId: habit.id, date: existingDate } } })).not.toBeNull();
    await request(app)
      .patch("/api/v1/auth/me/timezone")
      .set("Cookie", `accessToken=${signAccess(user.id)}`)
      .send({ timezone: "Not/A-Timezone" })
      .expect(400);

  });
});
