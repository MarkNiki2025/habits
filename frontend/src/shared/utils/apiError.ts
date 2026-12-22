import axios from "axios";
import type { ApiErrorPayload } from "@/shared/types";

function extractPayloadMessage(data: ApiErrorPayload | undefined): string | null {
  const err = data?.error;

  if (typeof err === "string" && err.trim().length > 0) {
    return err;
  }

  if (err && typeof err === "object" && "message" in err && typeof err.message === "string" && err.message.trim().length > 0) {
    return err.message;
  }

  return null;
}

function isValidationObject(data: ApiErrorPayload | undefined): boolean {
  const err = data?.error;
  if (!err || typeof err !== "object") {
    return false;
  }

  return "fieldErrors" in err || "formErrors" in err || "properties" in err || "errors" in err;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorPayload>(error)) {
    return fallback;
  }

  if (!error.response) {
    return "Cannot reach the server. Check your connection and try again.";
  }

  const message = extractPayloadMessage(error.response.data);
  if (message) {
    return message;
  }

  if (error.response.status === 429) {
    return "Too many attempts. Please wait and try again.";
  }

  if (error.response.status === 400 && isValidationObject(error.response.data)) {
    return "Please check the entered data and try again.";
  }

  return fallback;
}
