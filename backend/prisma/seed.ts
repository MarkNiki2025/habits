import bcrypt from "bcrypt";
import { db } from "../src/shared/config/db.js"
import {
  addCalendarDays,
  parseCalendarDate,
  todayInTimezone,
  weekdayForCalendarDate,
} from "../src/shared/utils/calendar.js";

const DEMO_PASSWORD = "123456789";
const seedUsers = [
  { email: "olena@example.com", name: "Olena", timezone: "Europe/Kyiv" },
  { email: "andrii@example.com", name: "Andrii", timezone: "Europe/Kyiv" },
  { email: "maria@example.com", name: "Maria", timezone: "Europe/Kyiv" },
  { email: "maksym@example.com", name: "Maksym", timezone: "Europe/Kyiv" },
] as const;

const habitTemplates = [
  [
    { name: "Drink 2L of water", icon: "droplet", color: "#4A90E2", daysOfWeek: [0, 1, 2, 3, 4, 5, 6] },
    { name: "Read 20 minutes", icon: "book", color: "#F5A623", daysOfWeek: [1, 3, 5] },
  ],
  [
    { name: "Morning walk", icon: "walk", color: "#7ED321", daysOfWeek: [1, 2, 3, 4, 5] },
    { name: "No sweets", icon: "apple", color: "#BD10E0", daysOfWeek: [0, 1, 2, 3, 4, 5, 6] },
  ],
];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await db.$transaction(async (tx) => {
    for (let userIndex = 0; userIndex < seedUsers.length; userIndex++) {
      const seedUser = seedUsers[userIndex];
      const user = await tx.user.upsert({
        where: { email: seedUser.email },
        create: { ...seedUser, passwordHash },
        update: { name: seedUser.name, timezone: seedUser.timezone, passwordHash },
      });

      // Reset habits and their cascaded check-ins while retaining the user and refresh tokens.
      await tx.habit.deleteMany({ where: { userId: user.id } });
      const today = todayInTimezone(seedUser.timezone);
      const historyFrom = addCalendarDays(today, -59);
      const effectiveFrom = parseCalendarDate(historyFrom);
      if (!effectiveFrom) throw new Error(`Invalid history date for ${seedUser.email}`);

      const templates = habitTemplates[userIndex % habitTemplates.length];
      for (let habitIndex = 0; habitIndex < templates.length; habitIndex++) {
        const template = templates[habitIndex];
        const habit = await tx.habit.create({
          data: {
            userId: user.id,
            name: template.name,
            icon: template.icon,
            color: template.color,
            sortOrder: habitIndex,
          },
        });

        await tx.habitScheduleVersion.create({
          data: {
            habitId: habit.id,
            daysOfWeek: [...template.daysOfWeek],
            effectiveFrom,
          },
        });

        const checkIns = [];
        for (let dayIndex = 0; dayIndex < 60; dayIndex++) {
          const dateString = addCalendarDays(historyFrom, dayIndex);
          const date = parseCalendarDate(dateString);
          if (!date) throw new Error(`Invalid check-in date: ${dateString}`);
          if (
            template.daysOfWeek.includes(weekdayForCalendarDate(dateString)) &&
            (dayIndex + habitIndex + userIndex) % 4 !== 0
          ) {
            checkIns.push({ habitId: habit.id, userId: user.id, date });
          }
        }

        if (checkIns.length > 0) {
          await tx.checkIn.createMany({ data: checkIns, skipDuplicates: true });
        }
      }
    }
  });

  console.log(`Seeded ${seedUsers.length} demo users with 2 habits and 60-day history.`);
}

main()
  .catch((error) => {
    console.error("Demo seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
