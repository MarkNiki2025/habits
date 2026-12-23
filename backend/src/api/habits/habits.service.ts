import { HttpError } from "../../shared/utils/errors.js";
import { addCalendarDays, parseCalendarDate, todayInTimezone } from "../../shared/utils/calendar.js";
import { createHabitSchema, updateHabitSchema } from "./dto/request.dto.js";
import { createHabitInDb, findAllHabits, findByIdOne, findUniqeUser, setArchived, update } from "./habits.repository.js";

async function ownedHabit(userId: string, habitId: string) {
  const habit = await findByIdOne(habitId,userId);
  if (!habit) throw new HttpError(404, "Habit not found");
  return habit;
}

export async function listHabits(userId: string, includeArchived: boolean) {
  return findAllHabits(userId,includeArchived);
}

export async function createHabit(userId: string, input: unknown) {
  const data = createHabitSchema.parse(input);
  const user = await findUniqeUser(userId);
  const today =  todayInTimezone(user.timezone);
  const effectiveFrom = parseCalendarDate(today);
  if (!effectiveFrom) throw new HttpError(500, "Unable to determine current calendar date");

  return await createHabitInDb(data,userId,effectiveFrom);
}

export async function getHabit(userId: string, habitId: string) {
  return ownedHabit(userId, habitId);
}

export async function updateHabit(userId: string, habitId: string, input: unknown) {
  const data = updateHabitSchema.parse(input);
  const habit = await ownedHabit(userId, habitId);
  const user = await findUniqeUser(userId);
  const today = todayInTimezone(user.timezone)
  const todayDate = parseCalendarDate(today);
  const yesterday = parseCalendarDate(addCalendarDays(today, -1));
  if (!todayDate) throw new HttpError(500, "Unable to determine current calendar date");

  return update(data,userId,todayDate,habit,yesterday);
}

export async function setHabitArchived(userId: string, habitId: string, archived: boolean) {
  await ownedHabit(userId, habitId);
  return setArchived(habitId,archived);
}
