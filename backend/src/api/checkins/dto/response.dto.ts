export interface CheckInResponseDto {
  id: string;
  habitId: string;
  userId: string;
  date: string;
  createdAt: string;
}

export interface DeleteCheckInResponseDto {
  deleted: boolean;
}
