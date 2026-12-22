export interface HabitStatsResponseDto {
  period: {
    from: string;
    to: string;
    days: number;
  };
  currentStreak: number;
  longestStreak: number;
  completionRate: number | null;
}
