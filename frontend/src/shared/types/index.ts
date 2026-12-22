export type User = {
  id: string;
  email: string;
  name: string;
  timezone: string;
  createdAt: string;
};

export type ApiErrorPayload = {
  error?:
    | {
        code?: string;
        message?: string;
      }
    | string
    | Record<string, unknown>;
};

export type HabitScheduleVersion = {
  id: string;
  daysOfWeek: number[];
  effectiveFrom: string;
  effectiveTo: string | null;
};

export type Habit = {
  id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
  archived: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  scheduleVersions: HabitScheduleVersion[];
};

export type CheckIn = {
  id: string;
  habitId: string;
  userId: string;
  date: string;
  createdAt: string;
};
