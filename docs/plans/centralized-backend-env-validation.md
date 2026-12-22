# Plan: Centralized Backend Environment Validation

## Objective

Create a single Zod-based environment configuration for backend runtime modules. Startup should fail clearly when required variables are missing or invalid, and modules should consume the typed `env` object instead of reading `process.env` directly.

## Confirmed repository findings

The backend runtime currently reads these variables:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `PORT`
- `NODE_ENV`
- `CLIENT_URL`

Other names in env/example files are not part of the implementation currently:

- `SESSION_SECRET` has no code usage found.
- `ACCESS_TTL` and `REFRESH_TTL` have no code usage found.

They should not be added to the runtime env schema based on assumptions. `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are absent from the checked backend env key list and must be supplied or startup will fail as intended.

`prisma7.config.ts` also reads `DATABASE_URL` for Prisma CLI. This plan may keep that CLI-specific read; application runtime modules should use `env`.

## Implementation options

### Option A: Zod schema in `shared/config/env.ts`, plus targeted imports

Create `env.ts`, parse once at module initialization, and import `env` in modules that use environment variables.

Advantages:

- Single runtime source of truth.
- One startup validation point.
- Typed values for application modules.
- Small, targeted changes.

Disadvantages:

- Several modules need direct-environment reads replaced.
- Prisma CLI remains separate unless explicitly integrated.

### Option B: Config service wrapping Zod and lazy getters

Advantages:

- Central class/API and possible lazy access.

Disadvantages:

- More complexity.
- Lazy access can move validation from centralized startup to later requests.
- Not aligned with the requirement to validate once during initialization.

### Recommended: Option A

It satisfies one-time startup validation and typed configuration with minimal scope.

## Proposed schema behavior

- `DATABASE_URL`: required non-empty string (optionally URL-shaped validation supported by Zod).
- `JWT_ACCESS_SECRET`: required, not whitespace-only, at least 32 characters.
- `JWT_REFRESH_SECRET`: required, not whitespace-only, at least 32 characters.
- `PORT`: optional with default `4000`, positive integer.
- `NODE_ENV`: optional enum `development | test | production`, default `development`.
- `CLIENT_URL`: optional non-empty string, default `http://localhost:5173`.

The JWT checks should evaluate the actual value: whitespace-only must fail, and the length requirement should not be satisfied by padding whitespace.

## Proposed startup behavior

1. Load dotenv once in `env.ts`.
2. Parse `process.env` once.
3. On success, export typed `env`.
4. On failure, throw an uncaught/configuration error containing each invalid variable name and Zod issue.
5. The top-level uncaught error should terminate Node startup.

This avoids `process.exit()` inside reusable config code and keeps tests/build behavior understandable.

## Affected files

- `backend/src/shared/config/env.ts`: schema, parse, typed export.
- `backend/src/shared/config/db.ts`: use `env.DATABASE_URL`.
- `backend/src/api/auth/utils/jwt.ts`: use `env.JWT_ACCESS_SECRET` and `env.JWT_REFRESH_SECRET` only; JWT generation/verification logic unchanged.
- `backend/src/server.ts`: use `env.PORT`.
- `backend/src/app.ts`: use `env.CLIENT_URL`.
- `backend/src/api/auth/auth.controller.ts`: use `env.NODE_ENV`.

No JWT logic, `.env`, or `.env.example` changes are necessary for implementation unless approval identifies missing required `.env` keys.

The following should remain outside this scoped change:

- `SESSION_SECRET`, `ACCESS_TTL`, `REFRESH_TTL` unless a module is found to use them.
- Unrelated modules and JWT sign/verify algorithms.

## Verification

- Build with valid env.
- Confirm startup succeeds and `env` values are typed.
- Confirm missing `JWT_ACCESS_SECRET` produces a startup error naming that variable.
- Confirm missing `JWT_REFRESH_SECRET` produces a startup error naming that variable.
- Confirm whitespace-only and short JWT secrets fail.
- Confirm DATABASE_URL missing fails clearly.
- Run existing backend tests/build.
- Do not print secrets in logs or test output.

## Acceptance criteria

- Environment parsing happens once during configuration initialization.
- Required variables are validated once at startup.
- Errors identify the invalid variable.
- JWT generation/checking remains behaviorally unchanged.
- No secret or `.env` value is added to code or logs.
