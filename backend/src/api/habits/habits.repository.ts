import { db } from "../../shared/config/db.js";
import type { Prisma , PrismaClient } from "@/generated/prisma/client.js";
import { UpdateHabitRequestDto, type CreateHabitRequestDto } from "./dto/request.dto.js";
import { HttpError } from "@/shared/utils/errors.js";

type HabitWithSchedule = Prisma.HabitGetPayload<{
  include: { scheduleVersions: true }
}>;

export async function findByIdOne(habitID:string, userId:string, client: Prisma.TransactionClient | PrismaClient = db) {
    return await client.habit.findFirst({
        where: {id: habitID, userId},
        include:  { scheduleVersions: { orderBy: { effectiveFrom: "desc" } } }
    })
}

export async function findAllHabits(userId: string, includeArchived: boolean, client: Prisma.TransactionClient | PrismaClient = db) {
    return await client.habit.findMany({
    where: { userId, ...(includeArchived ? {} : { archived: false }) },
    include: { scheduleVersions: { where: { effectiveTo: null } } },
    orderBy: [{ createdAt: "asc" }],
  });
}

export async function findUniqeUser(userId: string, client: Prisma.TransactionClient | PrismaClient = db) {
    return await client.user.findFirstOrThrow({
        where: { id: userId }
    })
}

export async function createHabitInDb(data:CreateHabitRequestDto,userId :string,effectiveFrom:Date|string) {
    return db.$transaction(async (tx) => {
        const habit = await tx.habit.create({
            data: {
                userId,
                name: data.name,
                icon: data.icon,
                color: data.color,
            }
        })
        await tx.habitScheduleVersion.create({
            data: { habitId: habit.id, daysOfWeek: data.daysOfWeek, effectiveFrom },
        });
        return findUniqeHabit(habit.id,tx)
    })
}

export async function findUniqeHabit(id:string,  client: Prisma.TransactionClient | PrismaClient = db) {
    return client.habit.findUnique({
      where: { id },
      include: { scheduleVersions: { where: { effectiveTo: null } } },
    });
}

export async function update(data:UpdateHabitRequestDto,userId :string,effectiveFrom:Date, habit : HabitWithSchedule, yesterday :Date | null) {
    return db.$transaction(async (tx) => {
        await tx.habit.update({
            where: { id: habit.id },
            data: {
                name: data.name,
                icon: data.icon,
                color: data.color,
            },
        });
         if (data.daysOfWeek) {
            const current = (await findByIdOne(habit.id,userId,tx))?.scheduleVersions.find((version) => version.effectiveTo === null);
            if (!current) {
                throw new HttpError(409, "Current schedule version not found")
            }
            const sameSchedule = current.daysOfWeek.length === data.daysOfWeek.length 
            && [...current.daysOfWeek].sort().join(",") === [...data.daysOfWeek].sort().join(",");

            if (!sameSchedule && current.effectiveFrom >= effectiveFrom) {
                // The version started today, so there is no history to keep.
                await tx.habitScheduleVersion.update({
                    where: { id: current.id },
                    data: { daysOfWeek: data.daysOfWeek },
                });
            } else if (!sameSchedule) {
                if (!yesterday) {
                    throw new HttpError(500, "Unable to determine schedule date")
                };
                    await tx.habitScheduleVersion.update({
                        where: { id: current.id },
                        data: { effectiveTo: yesterday },
                    });

                    await tx.habitScheduleVersion.create({
                        data: { habitId: habit.id, daysOfWeek: data.daysOfWeek, effectiveFrom: effectiveFrom },
                    });
            }
        }
        return findUniqeHabit(habit.id, tx);
    })
}

export async function setArchived( habitId: string, archived: boolean,client: Prisma.TransactionClient | PrismaClient = db) {
    return client.habit.update({ where: { id: habitId }, data: { archived } });
}