# AGENT.md

## Purpose

This repository is an Express/TypeScript + Prisma/PostgreSQL backend and Vite/React/TypeScript frontend for the Habit Tracker project. Use this file as the project-level operating guide.

The project is not complete: many backend feature folders and frontend pages/components exist as scaffolding or partial implementations. Before changing a feature, verify its implementation and do not assume placeholders are complete.

## Repository layout

- `backend/`: Express API, Prisma schema/migrations, TypeScript tests, Dockerfile.
- `backend/src/api/`: feature modules organized as routes/controllers/services/repositories/DTOs.
- `backend/src/shared/`: cross-cutting configuration, middleware, errors, and utilities.
- `backend/src/tests/`: unit and integration test locations.
- `backend/src/generated/prisma/`: generated Prisma client code; normally do not edit manually.
- `backend/prisma/schema.prisma`: source Prisma schema.
- `frontend/`: Vite React application.
- `frontend/src/features/`: feature APIs and hooks/components.
- `frontend/src/pages/`: route-level screens.
- `frontend/src/shared/`: shared components, hooks, types, and utilities.
- `docker/docker-compose.yml`: local PostgreSQL/backend/frontend orchestration.
- `.env.example` files: environment templates; never commit real secrets.

## Current implementation status

- PostgreSQL/Prisma is configured.
- Authentication has been started, including JWT cookie handling, refresh-token logic, DTO validation, and login rate limiting. Verify and preserve behavior before editing.
- Backend habit, check-in, and stats folders exist and may contain partial or placeholder code.
- Frontend has auth and feature/page scaffolding, but routes/UI are not complete. The router currently exposes login/register and is not the final application navigation.
- `backend/src/api/stats/streak.ts` is a placeholder/clean-function location, not evidence of a complete streak implementation.
- Swagger is not connected. Use code-first `swagger-jsdoc` + `swagger-ui-express` with JSDoc annotations when implemented.
- Vitest is not yet configured for backend tests.

## Working agreements

1. Make the smallest complete change for the requested feature.
2. Before implementing, trace the relevant existing routes, DTOs, repositories/schema, services, frontend API/hooks/pages, and environment/proxy configuration end to end. Reproduce the current data flow and identify which pieces are placeholders or complete.
3. Do not silently invent API contracts or database fields; confirm conventions from existing code and update connected backend/frontend code together.
4. Reuse existing feature-module patterns: DTO/schema -> routes/controller -> service -> repository.
5. Keep shared concerns centralized (authentication, authorization, errors, environment, date/time helpers).
6. Do not edit `backend/src/generated/prisma/` manually. Change `backend/prisma/schema.prisma`, then generate/migrate using the project toolchain.
7. Preserve existing behavior unless the task intentionally changes it.
8. Report uncertainty and blockers explicitly; do not present guessed validation or test results as facts.

## API conventions

- All new API routes must use the `/api/v1` prefix (for example, `/api/v1/habits`).
- Existing `/auth` routes are legacy/compatibility implementation details. Do not add new legacy routes or migrate existing routes casually: inspect frontend proxy/reverse-proxy and Nginx configuration first.
- Use REST resources and authenticated user context for ownership checks.
- List endpoints that support normal paging should accept `page` and `limit`.
- Use one error JSON shape:

  ```json
  {
    "error": {
      "code": "STABLE_ERROR_CODE",
      "message": "Human-readable message"
    }
  }
  ```

- Keep validation errors clear and stable; map Zod/DTO failures to 400-level errors through the centralized error handler.
- Authentication is cookie/JWT based. Access and refresh cookies must remain HttpOnly in production; do not log tokens or secrets.
- Apply `requireAuth`/equivalent authorization before feature mutations and verify resource ownership.

## Data and date rules

- PostgreSQL and Prisma are the database of record.
- Store check-in dates as calendar dates, not timestamps representing server instants.
- Store timezone as an IANA identifier. Detect a timezone automatically where appropriate, allow manual changes, persist the selected value, and validate it.
- Changing timezone must not shift or rewrite stored calendar dates. It changes only how "today", allowed historical windows, and end-of-day/grace boundaries are interpreted for the user.
- Derive "today" and day boundaries using the user's timezone, not the backend/server timezone. Be explicit about DST and midnight-transition behavior in tests and implementation.
- Historical check-ins are immutable calendar-day facts; timezone changes must not reinterpret or move those dates. Streak calculations should use the schedule effective for each date (persist schedule history/effective schedule where needed); do not silently apply a newly changed schedule retroactively to unrelated history.
- A check-in may be selected for today plus 7 preceding calendar days (8 calendar days total, per project decision). Future dates and dates older than today minus 7 are invalid.
- Repeated check-in requests must not create duplicates; removal/toggling must be idempotent where applicable.
- Backend owns streak/stat calculations; frontend renders returned values only.
- Unscheduled weekdays do not break or increase a streak.
- Missing a scheduled day breaks the streak only after that day ends.
- If yesterday was completed and today is still in progress, keep the streak active/grace period.
- Completing a scheduled day increases the streak by one.
- A streak is the count of consecutive successfully completed scheduled days, skipping unscheduled days. Track current streak, longest streak, and completion rate separately.

## Backend guidelines

- Runtime: Express 5, TypeScript ESM (`"type": "module"`), Prisma 7/PostgreSQL.
- Follow existing `api/<feature>` structure: DTO, routes, controller, service, repository.
- Put pure streak/stat calculations in testable functions that do not depend on Express or the database.
- Do not put authorization checks only in the frontend.
- Add centralized 401/403/404/400/409/500 handling and avoid ad hoc response formats.
- Preserve password hashing and HttpOnly refresh/access cookie behavior.
- Keep login attempts rate-limited.
- Environment variables should be read/validated centrally and documented in `.env.example`.
- Add Swagger JSDoc annotations near the real Express routes/controllers and expose Swagger UI only according to environment policy.

## Frontend guidelines

- Runtime: Vite, React, React Router, TypeScript.
- Keep feature code under `frontend/src/features/<feature>` and route screens under `frontend/src/pages`.
- Use shared API/client helpers and existing auth/hooks patterns; do not duplicate base URL/cookie configuration.
- Loading, error, empty, and unauthorized states are required for data screens.
- Check-in UI should optimistically update and roll back on failure.
- Adapt to mobile/desktop and provide keyboard-operable controls, visible focus, labels, and accessible status feedback.
- Do not calculate streaks or authoritative statistics on the frontend.
- UI may follow the provided mockups broadly; exact pixel identity is not specified.

## Testing

Mandatory backend tests:

- Vitest unit tests for streak calculation must cover:
  - daily habits;
  - selected/scheduled days;
  - skipped unscheduled days;
  - missed scheduled days;
  - schedule changes;
  - today-not-yet-completed grace behavior;
  - midnight/timezone transitions;
  - month/year boundaries;
  - DST or timezone-date boundary behavior where applicable.
- At least five streak cases are required, with the edge cases above included as applicable.
- A test proving one user cannot modify another user's habit.
- Critical backend integration/API flows using Vitest + Supertest where practical.

Frontend tests are optional for the current priority. Backend correctness comes first.

Run the smallest relevant test/lint/build command after changes.

## Commands

Run commands from the directories indicated unless the project scripts change.

Backend:

- `cd backend && npm install`
- `cd backend && npm run build`
- `cd backend && npm test`
- Prisma commands should be run only after checking the installed Prisma 7 setup/configuration.

Frontend:

- `cd frontend && npm install`
- `cd frontend && npm run dev`
- `cd frontend && npm run build`
- `cd frontend && npm run lint`

Docker Compose:

- `cd docker && docker compose up --build -d`
- `cd docker && docker compose ps`
- `cd docker && docker compose down`

Compose paths are relative to `docker/docker-compose.yml`; inspect that file and env files before changing service names, ports, or database variables.

## Environment and secrets

- Use environment variables rather than hard-coded URLs, secrets, database credentials, or ports.
- Do not commit `.env`, real credentials, tokens, or private keys.
- Keep `.env.example` synchronized with required variables, but do not copy real secrets into it.
- The backend currently includes auth/database environment configuration; inspect `backend/.env.example`, `backend/src/shared/config/*`, and Compose env handling before adding variables.

## Seed data and demo accounts

Seed/demo requirements:

- Four users with distinct emails and a shared documented test password: `123456789`.
- Demo names may be selected by the implementing agent.
- Create demo habits and history for all four users.
- Seeded accounts must be documented in README with credentials and must not contain real/private data.
- Seeds should be repeatable or clearly resettable.

## Swagger/OpenAPI

- Use `swagger-jsdoc` + `swagger-ui-express`.
- Keep the existing Express architecture unchanged.
- Generate documentation from JSDoc route annotations.
- Keep schemas/DTO names and OpenAPI descriptions synchronized with actual request/response behavior.
- Do not claim Swagger is complete until routes, schemas, auth security, and UI are actually wired.

## README and delivery

When finalizing the project, README should document:

- prerequisites and setup;
- Docker/local run commands;
- environment variables;
- test accounts/password;
- architecture and accepted decisions;
- implemented/known incomplete work;
- migration/seed commands;
- Swagger URL if enabled.

Keep `.env.example`, seed data, and README accurate when adding configuration or demo accounts.

## Commit and change safety

- Create focused commits with Conventional Commit-style subjects.
- Type for the Conventional Commit subject is lowercase.
- Optional scope identifies a module/component, e.g. `feat(auth): ...`.
- Do not commit unrelated changes, generated artifacts, secrets, or local `.env` files.
- Before destructive operations or schema resets, inspect Git status and confirm scope. Never use broad recursive deletion or reset the worktree as a shortcut.
- Do not amend an existing commit unless explicitly requested.
