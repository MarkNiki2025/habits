import { describe, expect, it } from "vitest";
import { addCalendarDays, parseCalendarDate, weekdayForCalendarDate } from "../../shared/utils/calendar.js";
import { calculateCompletionRate, calculateCurrentStreak, calculateLongestStreak } from "../../api/stats/streak.js";

describe("streak calculations", () => {
  it("calculates a daily streak", () => {
    const scheduledDates = ["2026-01-01", "2026-01-02", "2026-01-03"];
    expect(calculateCurrentStreak({
      scheduledDates,
      completedDates: scheduledDates,
      today: "2026-01-03",
      todayCompleted: true,
    })).toBe(3);
  });

  it("skips unscheduled days", () => {
    expect(calculateCurrentStreak({
      scheduledDates: ["2026-01-05", "2026-01-07"],
      completedDates: ["2026-01-05", "2026-01-07"],
      today: "2026-01-07",
      todayCompleted: true,
    })).toBe(2);
  });

  it("breaks a streak on a missed scheduled day", () => {
    expect(calculateCurrentStreak({
      scheduledDates: ["2026-01-05", "2026-01-06", "2026-01-07"],
      completedDates: ["2026-01-05", "2026-01-07"],
      today: "2026-01-07",
      todayCompleted: true,
    })).toBe(1);
  });

  it("keeps yesterday's streak active while today is incomplete", () => {
    expect(calculateCurrentStreak({
      scheduledDates: ["2026-01-06", "2026-01-07"],
      completedDates: ["2026-01-06"],
      today: "2026-01-07",
      todayCompleted: false,
    })).toBe(1);
  });

  it("handles schedule changes without applying the new schedule retroactively", () => {
    const oldScheduleDates = ["2026-01-05", "2026-01-07"];
    const newScheduleDates = ["2026-01-08", "2026-01-10"];
    expect(calculateLongestStreak([...oldScheduleDates, ...newScheduleDates], oldScheduleDates)).toBe(2);
  });

  it("handles month and year boundaries", () => {
    expect(addCalendarDays("2025-12-31", 1)).toBe("2026-01-01");
    expect(parseCalendarDate("2026-02-29")).toBeNull();
  });

  it("supports midnight and timezone date boundaries through calendar-day helpers", () => {
    expect(weekdayForCalendarDate("2026-01-01")).toBe(4);
    expect(addCalendarDays("2026-01-31", 1)).toBe("2026-02-01");
  });

  it("returns null completion rate when no scheduled days exist", () => {
    expect(calculateCompletionRate([], [])).toBeNull();
  });

  it("calculates completion from scheduled days only", () => {
    expect(calculateCompletionRate(["2026-01-05", "2026-01-07"], ["2026-01-05"])).toBe(50);
  });
});
