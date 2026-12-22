
import { db } from "../../shared/config/db.js";
import { HttpError } from "../../shared/utils/errors.js";

import {
  addCalendarDays,
  compareCalendarDates,
  parseCalendarDate,
  todayInTimezone,
  weekdayForCalendarDate,
} from "../../shared/utils/calendar.js";

import { checkInDateSchema } from "./dto/request.dto.js";

import {
  createCheckInRecord,
  deleteCheckInRecords,
  findCheckIn,
  findCheckIns,
  findAllCheckIns,
} from "./checkins.repository.js";

async function ownedHabit(userId: string, habitId: string) {
  const habit = await db.habit.findFirst({
    where: { id: habitId, userId },
  });

  if (!habit) throw new HttpError(404, "Habit not found");

  return habit;
}

async function validateCheckInDate(
  userId: string,
  habitId: string,
  date: string,
) {
  const parsedDate = parseCalendarDate(date);

  if (!parsedDate) {
    throw new HttpError(400, "Invalid calendar date");
  }

  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
  });

  const today = todayInTimezone(user.timezone);
  const earliest = addCalendarDays(today, -7);

  if (compareCalendarDates(date, today) > 0) {
    throw new HttpError(400, "Future check-ins are not allowed");
  }

  if (compareCalendarDates(date, earliest) < 0) {
    throw new HttpError(400, "Check-in is older than the allowed window");
  }

  const habit = await ownedHabit(userId, habitId);

  const schedule = await db.habitScheduleVersion.findFirst({
    where: {
      habitId,
      effectiveFrom: { lte: parsedDate },
      OR: [
        { effectiveTo: null },
        { effectiveTo: { gte: parsedDate } },
      ],
    },
    orderBy: { effectiveFrom: "desc" },
  });

  if (!schedule) {
    throw new HttpError(409, "No effective schedule for check-in date");
  }

  if (!schedule.daysOfWeek.includes(weekdayForCalendarDate(date))) {
    throw new HttpError(409, "This date is not scheduled");
  }

  return { habit, parsedDate };
}

export async function createCheckIn(
  userId: string,
  habitId: string,
  input: unknown,
) {
  const { date } = checkInDateSchema.parse(input);

  const { parsedDate } = await validateCheckInDate(
    userId,
    habitId,
    date,
  );

  const existing = await findCheckIn(habitId, parsedDate);

  if (existing) return existing;

  return createCheckInRecord(habitId, userId, parsedDate);
}

export async function deleteCheckIn(
  userId: string,
  habitId: string,
  date: string,
) {
  const { parsedDate } = await validateCheckInDate(
    userId,
    habitId,
    date,
  );

  await deleteCheckInRecords(habitId, userId, parsedDate);

  return { deleted: true };
}

export async function listCheckIns(
  userId: string,
  habitId: string,
  from?: string,
  to?: string,
) {
  await ownedHabit(userId, habitId);

  const fromDate = from ? parseCalendarDate(from) : null;
  const toDate = to ? parseCalendarDate(to) : null;

  if ((from && !fromDate) || (to && !toDate)) {
    throw new HttpError(400, "Invalid calendar date range");
  }

  if (from && to && compareCalendarDates(from, to) > 0) {
    throw new HttpError(400, "Invalid calendar date range");
  }

  return findCheckIns(habitId, userId, fromDate, toDate);
}

// Отримати check-ins усіх звичок користувача
export async function listAllCheckIns(
  userId: string,
  from?: string,
  to?: string,
) {
  const fromDate = from ? parseCalendarDate(from) : null;
  const toDate = to ? parseCalendarDate(to) : null;

  if ((from && !fromDate) || (to && !toDate)) {
    throw new HttpError(400, "Invalid calendar date range");
  }

  if (from && to && compareCalendarDates(from, to) > 0) {
    throw new HttpError(400, "Invalid calendar date range");
  }

  return findAllCheckIns(userId, fromDate, toDate);
}
