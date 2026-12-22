import { describe, expect, it } from "vitest";
import { parseEnv } from "../../shared/config/environment.config.js";

const validEnv = {
  DATABASE_URL: "postgresql://user:password@localhost:5432/habit_tracker",
  JWT_ACCESS_SECRET: "a".repeat(32),
  JWT_REFRESH_SECRET: "b".repeat(32),
  PORT: "4000",
  NODE_ENV: "test",
  CLIENT_URL: "http://localhost:5173",
};

describe("environment configuration", () => {
  it("parses valid required variables", () => {
    expect(parseEnv(validEnv).PORT).toBe(4000);
  });

  it("reports a missing JWT access secret", () => {
    expect(() => parseEnv({ ...validEnv, JWT_ACCESS_SECRET: undefined }))
      .toThrow(/JWT_ACCESS_SECRET/);
  });

  it("rejects whitespace-only JWT secrets", () => {
    expect(() => parseEnv({ ...validEnv, JWT_REFRESH_SECRET: "   " }))
      .toThrow(/JWT_REFRESH_SECRET/);
  });

  it("rejects JWT secrets shorter than 32 characters", () => {
    expect(() => parseEnv({ ...validEnv, JWT_ACCESS_SECRET: "short" }))
      .toThrow(/JWT_ACCESS_SECRET/);
  });
});
