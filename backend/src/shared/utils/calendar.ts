export function isValidTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format();
    return true;
  } catch {
    return false;
  }
}

export function todayInTimezone(timezone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function parseCalendarDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

export function calendarDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addCalendarDays(value: string, amount: number): string {
  const date = parseCalendarDate(value);
  if (!date) throw new Error("Invalid calendar date");
  date.setUTCDate(date.getUTCDate() + amount);
  return calendarDateString(date);
}

export function compareCalendarDates(a: string, b: string): number {
  return a.localeCompare(b);
}

export function weekdayForCalendarDate(value: string): number {
  const date = parseCalendarDate(value);
  if (!date) throw new Error("Invalid calendar date");
  return date.getUTCDay();
}

export function validateSchedule(daysOfWeek: unknown): daysOfWeek is number[] {
  return (
    Array.isArray(daysOfWeek) &&
    daysOfWeek.length > 0 &&
    daysOfWeek.every((day) => Number.isInteger(day) && day >= 0 && day <= 6) &&
    new Set(daysOfWeek).size === daysOfWeek.length
  );
}
