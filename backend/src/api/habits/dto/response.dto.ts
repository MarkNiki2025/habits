export interface HabitResponseDto {
  id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
  archived: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
