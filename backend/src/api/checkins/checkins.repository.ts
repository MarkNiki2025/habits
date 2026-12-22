import { db } from "../../shared/config/db.js";

export function findCheckIn(habitId: string, date: Date) {
  return db.checkIn.findUnique({
    where: { habitId_date: { habitId, date } },
  });
}

export function createCheckInRecord(habitId: string, userId: string, date: Date) {
  return db.checkIn.create({
    data: { habitId, userId, date },
  });
}

export function deleteCheckInRecords(habitId: string, userId: string, date: Date) {
  return db.checkIn.deleteMany({
    where: { habitId, userId, date },
  });
}

export function findCheckIns(
  habitId: string,
  userId: string,
  fromDate: Date | null,
  toDate: Date | null,
) {
  return db.checkIn.findMany({
    where: {
      habitId,
      userId,
      date: {
        ...(fromDate ? { gte: fromDate } : {}),
        ...(toDate ? { lte: toDate } : {}),
      },
    },
    orderBy: { date: "asc" },
  });
}
