import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "../../shared/config/db.js";
import { createHabit, updateHabit } from "../../api/habits/habits.service.js";
import { calendarDateString } from "../../shared/utils/calendar.js";

describe("habit schedule edits", () => {
  let userId: string | undefined;

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
  });

  afterAll(async () => {
    vi.useRealTimers();
    if (userId) await db.user.delete({ where: { id: userId } });
  });

  it("updates today's version on repeated edits and starts a new one the next day", async () => {
    const user = await db.user.create({
      data: {
        email: `schedule-same-day-${crypto.randomUUID()}@example.com`,
        name: "Schedule same day",
        passwordHash: "runtime-check",
        timezone: "UTC",
      },
    });
    userId = user.id;

    const habit = await createHabit(user.id, {
      name: "Same-day edits",
      icon: "book",
      color: "#000000",
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    });
    const habitId = habit!.id;
    const versions = async () =>
      (await db.habitScheduleVersion.findMany({
        where: { habitId },
        orderBy: { effectiveFrom: "asc" },
      })).map((version) => ({
        daysOfWeek: version.daysOfWeek,
        from: calendarDateString(version.effectiveFrom),
        to: version.effectiveTo && calendarDateString(version.effectiveTo),
      }));

    await updateHabit(user.id, habitId, { daysOfWeek: [1, 2, 3] });
    await updateHabit(user.id, habitId, { daysOfWeek: [1, 2] });
    expect(await versions()).toEqual([{ daysOfWeek: [1, 2], from: "2026-01-15", to: null }]);

    vi.setSystemTime(new Date("2026-01-16T12:00:00Z"));
    await updateHabit(user.id, habitId, { daysOfWeek: [5] });
    await updateHabit(user.id, habitId, { daysOfWeek: [5, 6] });
    expect(await versions()).toEqual([
      { daysOfWeek: [1, 2], from: "2026-01-15", to: "2026-01-15" },
      { daysOfWeek: [5, 6], from: "2026-01-16", to: null },
    ]);
  });
});
