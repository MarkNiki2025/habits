const WEEKDAY_SHORT = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"] as const;

export function getCalendarDateInTimezone(now: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function addCalendarDays(date: string, amount: number): string {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid calendar date");
  }
  parsed.setUTCDate(parsed.getUTCDate() + amount);
  return parsed.toISOString().slice(0, 10);
}

export function getWeekStart(date: string): string {
  const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
  return addCalendarDays(date, -((weekday + 6) % 7));
}

export function getWeekDays(date: string): string[] {
  const monday = getWeekStart(date);
  return Array.from({ length: 7 }, (_, index) => addCalendarDays(monday, index));
}

export function getWeekdayIndex(date: string): number {
  return new Date(`${date}T00:00:00.000Z`).getUTCDay();
}

export function formatShortWeekday(date: string): string {
  return WEEKDAY_SHORT[getWeekdayIndex(date)] ?? "";
}

export function formatDayNumber(date: string): string {
  return String(Number(date.slice(8, 10)));
}

export function formatTodayHeading(date: string): string {
  const formatted = new Intl.DateTimeFormat("uk-UA", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T00:00:00.000Z`));
  return formatted.charAt(0).toLocaleUpperCase("uk-UA") + formatted.slice(1);
}

export function getScheduleText(days: number[]): string {
  if (days.length === 7) return "Щодня";
  const orderedDays = [...days].sort((a, b) => (a + 6) % 7 - (b + 6) % 7);
  return orderedDays.map((day) => WEEKDAY_SHORT[day]).join(", ");
}
