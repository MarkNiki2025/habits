export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
  };
}

export function defaultErrorCode(status: number): string {
  const codes: Record<number, string> = {
    400: "BAD_REQUEST",
    401: "UNAUTHENTICATED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    409: "CONFLICT",
    429: "TOO_MANY_REQUESTS",
    500: "INTERNAL_ERROR",
  };
  return codes[status] ?? "REQUEST_ERROR";
}

export function apiError(code: string, message: string): ApiErrorPayload {
  return { error: { code, message } };
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string = defaultErrorCode(status),
  ) {
    super(message);
    this.name = "HttpError";
  }
}
