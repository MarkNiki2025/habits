import { afterAll, describe, expect, it } from "vitest";
import { db } from "../../shared/config/db.js";

const calendarDate = (value: string) => new Date(`${value}T00:00:00.000Z`);

describe("schedule history runtime", () => {
  let userId: string | undefined;

  afterAll(async () => {
    if (userId) {
      await db.user.delete({ where: { id: userId } });
    }
  });

  it("rejects overlapping open schedules and resolves effective history", async () => {
    const suffix = Date.now().toString();
    const user = await db.user.create({
      data: {
        email: `schedule-history-${suffix}@example.com`,
        name: "Schedule history",
        passwordHash: "runtime-check",
        timezone: "UTC",
      },
    });
    userId = user.id;

    const habit = await db.habit.create({
      data: {
        userId: user.id,
        name: "Runtime check",
        icon: "check",
        color: "#000000",
      },
    });

    const oldSchedule = await db.habitScheduleVersion.create({
      data: {
        habitId: habit.id,
        daysOfWeek: [1, 3],
        effectiveFrom: calendarDate("2026-01-01"),
      },
    });

    let overlapRejected = false;
    try {
      await db.habitScheduleVersion.create({
        data: {
          habitId: habit.id,
          daysOfWeek: [2],
          effectiveFrom: calendarDate("2026-01-10"),
        },
      });
    } catch {
      overlapRejected = true;
    }
    expect(overlapRejected).toBe(true);

    await db.$transaction(async (tx) => {
      await tx.habitScheduleVersion.update({
        where: { id: oldSchedule.id },
        data: { effectiveTo: calendarDate("2026-01-07") },
      });
      await tx.habitScheduleVersion.create({
        data: {
          habitId: habit.id,
          daysOfWeek: [2, 4],
          effectiveFrom: calendarDate("2026-01-08"),
        },
      });
    });

    const versions = await db.habitScheduleVersion.findMany({
      where: { habitId: habit.id },
      orderBy: { effectiveFrom: "asc" },
    });
    const effectiveFor = (date: Date) =>
      [...versions]
        .reverse()
        .find(
          (version) =>
            version.effectiveFrom <= date &&
            (version.effectiveTo === null || version.effectiveTo >= date),
        );

    expect(effectiveFor(calendarDate("2026-01-05"))?.daysOfWeek).toEqual([1, 3]);
    expect(effectiveFor(calendarDate("2026-01-08"))?.daysOfWeek).toEqual([2, 4]);
  });
});
