
import { db } from "../../shared/config/db.js";
import { Prisma } from "../../generated/prisma/client.js";

export function findCheckIn(habitId: string, date: Date) {
  return db.checkIn.findUnique({
    where: { habitId_date: { habitId, date } },
  });
}

export async function createCheckInRecord(
  habitId: string,
  userId: string,
  date: Date,
) {
  try {
    return await db.checkIn.create({
      data: { habitId, userId, date },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await findCheckIn(habitId, date);
      if (existing) return existing;
    }

    throw error;
  }
}

export function deleteCheckInRecords(
  habitId: string,
  userId: string,
  date: Date,
) {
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

// Отримати відмітки всіх звичок користувача
export function findAllCheckIns(
  userId: string,
  fromDate: Date | null,
  toDate: Date | null,
) {
  return db.checkIn.findMany({
    where: {
      userId,
      date: {
        ...(fromDate ? { gte: fromDate } : {}),
        ...(toDate ? { lte: toDate } : {}),
      },
    },
    orderBy: { date: "asc" },
  });
}
