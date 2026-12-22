import test from "node:test";
import assert from "node:assert/strict";
import { getCalendarDateInTimezone } from "./dateHelpers.ts";

test("gets calendar date in the user's timezone instead of UTC", () => {
  const instant = new Date("2026-12-22T01:00:00.000Z");

  assert.equal(getCalendarDateInTimezone(instant, "America/Los_Angeles"), "2026-12-21");
  assert.equal(getCalendarDateInTimezone(instant, "Asia/Tokyo"), "2026-12-22");
});
