import { beforeEach, describe, expect, it, vi } from "vitest";

const { habitFindFirst } = vi.hoisted(() => ({ habitFindFirst: vi.fn() }));

vi.mock("../../shared/config/db.js", () => ({
  db: {
    habit: {
      findFirst: habitFindFirst,
    },
  },
}));

describe("habit ownership", () => {
  beforeEach(() => {
    habitFindFirst.mockReset();
  });

  it("does not allow a user to access another user's habit", async () => {
    habitFindFirst.mockResolvedValue(null);
    const { getHabit } = await import("../../api/habits/habits.service.js");

    await expect(getHabit("user-a", "habit-b")).rejects.toMatchObject({
      status: 404,
    });
  });
});
