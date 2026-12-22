import { describe, expect, it } from "vitest";
import {
  addCalendarDays,
  parseCalendarDate,
  todayInTimezone,
  weekdayForCalendarDate,
} from "../../shared/utils/calendar.js";
import {
  calculateCompletionRate,
  calculateCurrentStreak,
  calculateLongestStreak,
  resolveScheduleVersion,
  scheduledDatesForRange,
} from "../../api/stats/streak.js";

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

  it("uses the old effective schedule for history after a schedule change", () => {
    const versions = [
      { effectiveFrom: "2026-01-01", effectiveTo: "2026-01-07", daysOfWeek: [1, 3] },
      { effectiveFrom: "2026-01-08", effectiveTo: null, daysOfWeek: [2, 4] },
    ];
    expect(resolveScheduleVersion(versions, "2026-01-07")?.daysOfWeek).toEqual([1, 3]);
    expect(resolveScheduleVersion(versions, "2026-01-08")?.daysOfWeek).toEqual([2, 4]);
    expect(scheduledDatesForRange(versions, "2026-01-05", "2026-01-09")).toEqual([
      "2026-01-05",
      "2026-01-07",
      "2026-01-08",
    ]);
  });

  it("handles month and year boundaries", () => {
    expect(addCalendarDays("2025-12-31", 1)).toBe("2026-01-01");
    expect(parseCalendarDate("2026-02-29")).toBeNull();
  });

  it("supports midnight and timezone date boundaries", () => {
    expect(weekdayForCalendarDate("2026-01-01")).toBe(4);
    expect(addCalendarDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(todayInTimezone("Asia/Tokyo", new Date("2026-01-01T15:30:00Z"))).toBe("2026-01-02");
    expect(todayInTimezone("America/Los_Angeles", new Date("2026-01-01T07:30:00Z"))).toBe("2025-12-31");
  });

  it("handles DST transitions without changing calendar dates", () => {
    expect(todayInTimezone("America/New_York", new Date("2026-03-09T03:30:00Z"))).toBe("2026-03-08");
    expect(todayInTimezone("America/New_York", new Date("2026-03-09T04:30:00Z"))).toBe("2026-03-09");
    expect(addCalendarDays("2026-03-07", 1)).toBe("2026-03-08");
    expect(addCalendarDays("2026-03-08", 1)).toBe("2026-03-09");
  });

  it("returns null completion rate when no scheduled days exist", () => {
    expect(calculateCompletionRate([], [])).toBeNull();
  });

  it("calculates completion from scheduled days only", () => {
    expect(calculateCompletionRate(["2026-01-05", "2026-01-07"], ["2026-01-05"])).toBe(50);
  });

  it("calculates longest and current streak independently", () => {
    const scheduledDates = ["2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08"];
    expect(calculateLongestStreak(scheduledDates, ["2026-01-05", "2026-01-06", "2026-01-08"])).toBe(2);
    expect(calculateCurrentStreak({
      scheduledDates,
      completedDates: ["2026-01-05", "2026-01-06", "2026-01-08"],
      today: "2026-01-08",
      todayCompleted: true,
    })).toBe(1);
  });
});
