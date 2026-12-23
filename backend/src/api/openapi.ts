// ЕММММММ ии ну це цей опис брікпоінтів.
export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Habit Tracker API",
    version: "1.0.0",
    description: "HTTP API for authentication, habits, check-ins, and statistics.",
  },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: {
      accessCookie: { type: "apiKey", in: "cookie", name: "accessToken" },
    },
    schemas: {
      TimezoneUpdate: { type: "object", required: ["timezone"], properties: { timezone: { type: "string", example: "Europe/Kyiv" } } },
      Error: { type: "object", properties: { error: { type: "object", properties: { code: { type: "string" }, message: { type: "string" } } } } },
    },
  },
  paths: {
    "/auth/register": { post: { summary: "Register", responses: { "201": { description: "Created" }, "400": { description: "Invalid request" }, "409": { description: "Email already registered" } } } },
    "/auth/login": { post: { summary: "Login", responses: { "200": { description: "Authenticated" }, "401": { description: "Invalid credentials" } } } },
    "/auth/me": { get: { security: [{ accessCookie: [] }], summary: "Get current user", responses: { "200": { description: "Current user" }, "401": { description: "Unauthenticated" } } } },
    "/auth/me/timezone": { patch: { security: [{ accessCookie: [] }], summary: "Update timezone", requestBody: { required: true, content: { "application/json": { schema: { "$ref": "#/components/schemas/TimezoneUpdate" } } } }, responses: { "200": { description: "Timezone updated; stored calendar dates are unchanged" }, "400": { description: "Invalid timezone" }, "401": { description: "Unauthenticated" } } } },
    "/auth/refresh": { post: { summary: "Rotate refresh token", responses: { "200": { description: "Refreshed" }, "401": { description: "Unauthenticated" } } } },
    "/auth/logout": { post: { summary: "Logout", responses: { "204": { description: "Logged out" } } } },
    "/habits": { get: { security: [{ accessCookie: [] }], summary: "List habits", responses: { "200": { description: "Habit list" } } }, post: { security: [{ accessCookie: [] }], summary: "Create habit", responses: { "201": { description: "Created" } } } },
    "/habits/{id}": { get: { security: [{ accessCookie: [] }], summary: "Get habit", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Habit" }, "404": { description: "Not found" } } }, patch: { security: [{ accessCookie: [] }], summary: "Update habit", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Updated" } } } },
    "/habits/{id}/check-ins": { get: { security: [{ accessCookie: [] }], summary: "List check-ins", responses: { "200": { description: "Check-ins" } } }, post: { security: [{ accessCookie: [] }], summary: "Create scheduled check-in", responses: { "201": { description: "Created" }, "409": { description: "Date is not scheduled" } } } },
    "/habits/stats": { get: { security: [{ accessCookie: [] }], summary: "Get statistics for all active habits", parameters: [{ name: "days", in: "query", schema: { type: "integer", enum: [7, 30], default: 7 } }], responses: { "200": { description: "Array of statistics, one item per habit" }, "400": { description: "Invalid period" }, "401": { description: "Unauthenticated" } } } },
    "/habits/{id}/stats": { get: { security: [{ accessCookie: [] }], summary: "Get habit statistics", responses: { "200": { description: "Statistics" } } } },
  },
} as const;
