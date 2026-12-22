import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "../../shared/config/db.js";
import {
  createCheckIn,
  deleteCheckIn,
  listCheckIns,
} from "../../api/checkins/checkins.service.js";

const calendarDate = (value: string) => new Date(`${value}T00:00:00.000Z`);

describe("check-in ownership and data consistency", () => {
  let userId: string;
  let otherUserId: string;
  let habitId: string;

  beforeAll(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));

    const suffix = Date.now().toString();
    const user = await db.user.create({
      data: {
        email: `checkin-owner-${suffix}@example.com`,
        name: "Check-in owner",
        passwordHash: "runtime-check",
        timezone: "UTC",
      },
    });
    const otherUser = await db.user.create({
      data: {
        email: `checkin-other-${suffix}@example.com`,
        name: "Check-in other",
        passwordHash: "runtime-check",
        timezone: "UTC",
      },
    });
    userId = user.id;
    otherUserId = otherUser.id;

    const habit = await db.habit.create({
      data: {
        userId: user.id,
        name: "Check-in consistency",
        icon: "check",
        color: "#000000",
      },
    });
    habitId = habit.id;
    await db.habitScheduleVersion.create({
      data: {
        habitId: habit.id,
        daysOfWeek: [1, 4],
        effectiveFrom: calendarDate("2026-01-01"),
      },
    });
  });

  afterAll(async () => {
    vi.useRealTimers();
    await db.user.deleteMany({
      where: { id: { in: [userId, otherUserId].filter(Boolean) } },
    });
  });

  it("creates a scheduled check-in and does not duplicate repeated create", async () => {
    const date = "2026-01-15";
    const first = await createCheckIn(userId, habitId, { date });
    const second = await createCheckIn(userId, habitId, { date });
    expect(first.id).toBe(second.id);

    const rows = await db.checkIn.count({
      where: { habitId, date: calendarDate(date) },
    });
    expect(rows).toBe(1);
  });

  it("handles concurrent duplicate create without duplicate rows", async () => {
    const date = "2026-01-12";
    const results = await Promise.all([
      createCheckIn(userId, habitId, { date }),
      createCheckIn(userId, habitId, { date }),
    ]);
    expect(results[0].id).toBe(results[1].id);
    expect(await db.checkIn.count({
      where: { habitId, date: calendarDate(date) },
    })).toBe(1);
  });

  it("deletes an existing check-in and missing delete is idempotent", async () => {
    const date = "2026-01-15";
    await createCheckIn(userId, habitId, { date });
    await expect(deleteCheckIn(userId, habitId, date)).resolves.toEqual({ deleted: true });
    await expect(deleteCheckIn(userId, habitId, date)).resolves.toEqual({ deleted: true });
  });

  it("rejects future and too-old dates", async () => {
    await expect(createCheckIn(userId, habitId, { date: "2026-01-16" }))
      .rejects.toMatchObject({ status: 400 });
    await expect(createCheckIn(userId, habitId, { date: "2026-01-07" }))
      .rejects.toMatchObject({ status: 400 });
  });

  it("allows the earliest date in the 8-calendar-day window", async () => {
    await expect(createCheckIn(userId, habitId, { date: "2026-01-08" }))
      .resolves.toMatchObject({ habitId });
  });

  it("rejects a cross-user habit and check-in access", async () => {
    await expect(createCheckIn(otherUserId, habitId, { date: "2026-01-15" }))
      .rejects.toMatchObject({ status: 404 });
    await expect(deleteCheckIn(otherUserId, habitId, "2026-01-15"))
      .rejects.toMatchObject({ status: 404 });
    await expect(listCheckIns(otherUserId, habitId))
      .rejects.toMatchObject({ status: 404 });
  });

  it("rejects an unscheduled date", async () => {
    await expect(createCheckIn(userId, habitId, { date: "2026-01-14" }))
      .rejects.toMatchObject({ status: 409 });
  });
});
