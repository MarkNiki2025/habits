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
