import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { signAccess } from "../../api/auth/utils/jwt.js";
import { db } from "../../shared/config/db.js";
import { addCalendarDays, todayInTimezone } from "../../shared/utils/calendar.js";

const calendarDate = (value: string) => new Date(`${value}T00:00:00.000Z`);
const everyDay = [0, 1, 2, 3, 4, 5, 6];

describe("GET /api/v1/habits/stats", () => {
  const userIds: string[] = [];

  afterAll(async () => {
    await db.user.deleteMany({ where: { id: { in: userIds } } });
  });

  async function createUser(label: string) {
    const user = await db.user.create({
      data: {
        email: `all-stats-${label}-${Date.now()}@example.com`,
        name: label,
        passwordHash: "runtime-check",
        timezone: "UTC",
      },
    });
    userIds.push(user.id);
    return user;
  }

  async function createHabit(userId: string, name: string, checkedDates: string[], archived = false) {
    return db.habit.create({
      data: {
        userId,
        name,
        archived,
        icon: "chart",
        color: "#000000",
        scheduleVersions: {
          create: { daysOfWeek: everyDay, effectiveFrom: calendarDate("2026-01-01") },
        },
        checkIns: {
          create: checkedDates.map((date) => ({ userId, date: calendarDate(date) })),
        },
      },
    });
  }

  function getStats(userId: string, path: string) {
    return request(app).get(`/api/v1/habits${path}`).set("Cookie", `accessToken=${signAccess(userId)}`);
  }

  it("returns the same stats as the single-habit endpoint, only for own active habits", async () => {
    const today = todayInTimezone("UTC");
    const owner = await createUser("owner");
    const stranger = await createUser("stranger");

    const first = await createHabit(owner.id, "First", [today, addCalendarDays(today, -1)]);
    const second = await createHabit(owner.id, "Second", []);
    await createHabit(owner.id, "Archived", [today], true);
    await createHabit(stranger.id, "Foreign", [today]);

    const all = await getStats(owner.id, "/stats?days=30").expect(200);
    const firstOnly = await getStats(owner.id, `/${first.id}/stats?days=30`).expect(200);
    const secondOnly = await getStats(owner.id, `/${second.id}/stats?days=30`).expect(200);

    expect(all.body).toEqual([
      { habitId: first.id, ...firstOnly.body },
      { habitId: second.id, ...secondOnly.body },
    ]);
    expect(all.body[0].currentStreak).toBe(2);
    expect(all.body[1].currentStreak).toBe(0);
  });

  it("returns an empty array without habits and rejects an unknown period", async () => {
    const user = await createUser("empty");

    const response = await getStats(user.id, "/stats?days=7").expect(200);
    expect(response.body).toEqual([]);
    await getStats(user.id, "/stats?days=14").expect(400);
  });

  it("requires authentication", async () => {
    await request(app).get("/api/v1/habits/stats").expect(401);
  });
});
