import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "../../shared/config/db.js";
import { habitStats } from "../../api/stats/stats.service.js";

const calendarDate = (value: string) => new Date(`${value}T00:00:00.000Z`);

describe("habit 7/30-day statistics", () => {
  let userId: string | undefined;

  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
  });

  afterAll(async () => {
    vi.useRealTimers();
    if (userId) {
      await db.user.delete({ where: { id: userId } });
    }
  });

  it("uses effective schedule history and check-in counts for 7 and 30 days", async () => {
    const suffix = Date.now().toString();
    const user = await db.user.create({
      data: {
        email: `stats-period-${suffix}@example.com`,
        name: "Stats period",
        passwordHash: "runtime-check",
        timezone: "UTC",
      },
    });
    userId = user.id;

    const habit = await db.habit.create({
      data: {
        userId: user.id,
        name: "Stats runtime",
        icon: "chart",
        color: "#000000",
      },
    });

    await db.habitScheduleVersion.create({
      data: {
        habitId: habit.id,
        daysOfWeek: [1, 3],
        effectiveFrom: calendarDate("2025-12-01"),
        effectiveTo: calendarDate("2026-01-05"),
      },
    });
    await db.habitScheduleVersion.create({
      data: {
        habitId: habit.id,
        daysOfWeek: [2, 4],
        effectiveFrom: calendarDate("2026-01-06"),
      },
    });

    await db.checkIn.createMany({
      data: [
        { habitId: habit.id, userId: user.id, date: calendarDate("2026-01-13") },
        { habitId: habit.id, userId: user.id, date: calendarDate("2026-01-15") },
      ],
    });

    const sevenDays = await habitStats(user.id, habit.id, 7);
    expect(sevenDays.period).toEqual({
      from: "2026-01-09",
      to: "2026-01-15",
      days: 7,
    });
    expect(sevenDays.completionRate).toBe(100);
    expect(sevenDays.currentStreak).toBe(2);

    const thirtyDays = await habitStats(user.id, habit.id, 30);
    expect(thirtyDays.period).toEqual({
      from: "2025-12-17",
      to: "2026-01-15",
      days: 30,
    });
    expect(thirtyDays.completionRate).toBe(20);
  });
});
