export interface AuthUserResponseDto {
  id: string;
  email: string;
  name: string;
  timezone: string;
  createdAt: string;
}

export interface AuthSessionResponseDto {
  user: AuthUserResponseDto;
}
