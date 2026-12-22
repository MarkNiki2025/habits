import "dotenv/config";
import { z } from "zod";

const secretSchema = z
  .string()
  .refine((value) => value.trim().length > 0, "must not be empty or whitespace")
  .refine((value) => value.trim().length >= 32, "must be at least 32 characters");

export const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .trim()
    .min(1, "DATABASE_URL is required")
    .refine((value) => {
      try {
        const url = new URL(value);
        return url.protocol === "postgres:" || url.protocol === "postgresql:";
      } catch {
        return false;
      }
    }, "DATABASE_URL must be a valid PostgreSQL URL"),
  JWT_ACCESS_SECRET: secretSchema,
  JWT_REFRESH_SECRET: secretSchema,
  PORT: z.coerce.number().int().positive().max(65535).default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  CLIENT_URL: z.string().trim().url("CLIENT_URL must be a valid URL").default("http://localhost:5173"),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(input: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(input);
  if (result.success) return result.data;

  const details = result.error.issues
    .map((issue) => {
      const variable = issue.path.join(".") || "environment";
      return `- ${variable}: ${issue.message}`;
    })
    .join("\n");

  throw new Error(`Invalid environment configuration:\n${details}`);
}

export const env = parseEnv(process.env);
