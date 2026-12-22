# AGENT.md

## Purpose

Project-level operating guide for the **Habit Tracker** repository (Express 5 / TypeScript / Prisma 7 / PostgreSQL backend and Vite / React / TypeScript frontend).

The repository contains scaffolding and partial implementations alongside working code. Treat this file as the authoritative guide for conventions, safety, and workflow—while always verifying actual code state before acting.

Because the developer is actively learning software development, prioritize clear explanations of architectural decisions, trade-offs, and implementation details over merely producing code.

## Repository Layout

- `backend/`: Express API, Prisma schema/migrations, tests, Dockerfile.
  - `backend/src/api/<feature>/`: Feature modules structured as DTO/schema → routes → controller → service → repository.
  - `backend/src/shared/`: Cross-cutting config, middleware, errors, types, and utilities.
  - `backend/src/tests/`: `unit/` and `integration/` tests.
  - `backend/src/generated/prisma/`: Generated Prisma client; **never edit manually**.
  - `backend/prisma/`: `schema.prisma`, migrations, and Prisma config.
- `frontend/`: Vite React application.
  - `frontend/src/features/<feature>/`: Feature API clients, hooks, and components.
  - `frontend/src/pages/`: Route-level screens.
  - `frontend/src/shared/`: Shared components, hooks, types, and utilities.
- `docker/`: `docker-compose.yml` for local PostgreSQL, backend, and frontend orchestration.
- `docs/plans/`: Markdown implementation plans (create if it does not exist).
- `.env.example` files: Environment variable templates (never store real secrets).

## Implementation Status (Snapshot — Verify Before Relying)

> This section is a historical snapshot, **not** permanent truth. Always inspect the actual repository before assuming what is implemented or missing.

- PostgreSQL and Prisma are configured.
- Authentication has started (JWT cookie handling, refresh-token logic, DTO validation, login rate limiting).
- Backend `habits`, `checkins`, and `stats` folders contain partial or placeholder code (including `backend/src/api/stats/streak.ts` as a pure-function placeholder).
- Frontend has auth and feature/page scaffolding, but routes/UI are incomplete (initial router exposes login/register only).
- Swagger (`swagger-jsdoc` + `swagger-ui-express`) is not connected yet.
- Vitest is not yet configured for backend tests.

## Development Workflow (Mandatory)

Follow this sequence for every new development task:

**Task → Analysis → Implementation Options → Plan → Explicit Approval → Implementation → Verification → Final Response & Commit Command**

### 1. Task Analysis
- Check `git status` and read relevant parts of `AGENT.md` and the codebase.
- Trace the existing end-to-end flow: routes, DTOs, controllers, services, repositories/schema, frontend API/hooks/pages, and env/proxy/Nginx config as applicable.
- Identify what is complete vs. placeholder; do not assume existing code works as intended.
- Report uncertainties or blockers explicitly.

### 2. Present Implementation Options
Before writing a plan or code, present viable implementation approaches. For each option:
- Explain how it works.
- List advantages and disadvantages.
- Note architectural implications and complexity.
- Recommend the best option and justify why.

### 3. Create an Implementation Plan
After discussing options, write a concise but sufficiently detailed Markdown plan in `docs/plans/` (create the directory if missing), using a descriptive filename (e.g., `docs/plans/implement-habit-streaks.md`). Do not create duplicate plans for the same task without a clear reason.

Include:
- Task objective and expected behavior.
- Selected approach and reasoning.
- Affected files and modules.
- Step-by-step implementation instructions.
- Backend, frontend, database, and API changes (where applicable).
- Testing strategy and expected test cases.
- Edge cases, risks, and security considerations.
- Acceptance criteria.

Write plans clearly so a developer who is still learning can follow the reasoning.

### 4. Wait for Explicit Approval (Mandatory Checkpoint)
- **Allowed before approval:** Reading the repo and creating/updating documentation inside `docs/plans/`.
- **Forbidden before approval:** Modifying application code, configuration, dependencies, lockfiles, database schemas, migrations, or any other implementation-related file.
- Approval must be **explicit**. Silence, partial comments, or ambiguous replies are **not** approval.
- Allow time to review, ask questions, discuss alternatives, and revise the plan before proceeding.

### 5. Implementation
After explicit approval:
- Follow the approved plan and implement the smallest complete solution.
- Preserve existing architecture, behavior, and conventions; avoid unrelated refactoring.
- Do not silently invent API contracts or database fields; confirm from existing code and update connected backend/frontend code together.
- **Minor details** that do not change the approved architecture or scope may be handled without asking for approval on every line.
- **Significant issues or scope changes** (architectural changes, unexpected constraints, or expanding scope) require stopping, explaining why, and obtaining approval before proceeding.
- Briefly explain key technical decisions so the developer can learn from them.

### 6. Verification & Diff Review
- Run relevant tests, type checks, linting, and builds (see [Testing & Verification](#testing--verification)).
- Inspect the final `git diff` and `git status` to confirm changes are minimal, scoped, and clean.
- Prepare the final report following [Final Response Format](#final-response-format).

## Repository Safety & Change Control

- Check `git status` before starting any task.
- Never overwrite or discard unrelated uncommitted changes.
- Never run destructive Git commands (e.g., `git reset --hard`, `git clean`, force push, history rewrites) without explicit approval.
- Never amend existing commits unless explicitly requested.
- Never run database resets or destructive migrations without explicit approval; inspect `git status` and confirm scope first.
- Do not install dependencies or modify lockfiles unless required for the approved task. Explain why any new dependency is needed before adding it.
- Never edit generated files manually (including `backend/src/generated/prisma/`); update source files (e.g., `backend/prisma/schema.prisma`) and regenerate via the project toolchain.
- Do not commit automatically unless explicitly asked.
- Never run `git add .` blindly; stage specific files to avoid committing unrelated changes, secrets, `.env` files, or generated artifacts.

## Architecture & Coding Conventions

### Core Principles
- Reuse the backend feature-module flow: `DTO/schema → routes → controller → service → repository`.
- Keep shared concerns centralized: authentication, authorization, error handling, environment config, and date/time helpers.
- Put pure streak and statistics calculations in testable functions with zero Express or database dependencies.
- Keep environment variables read/validated centrally instead of hard-coding URLs, secrets, credentials, or ports.

### API Conventions
- Prefix all new API routes with `/api/v1` (e.g., `/api/v1/habits`).
- Treat existing `/auth` routes as legacy/compatibility details. Do not add new legacy routes or migrate existing routes casually—inspect frontend proxy/reverse-proxy and Nginx configuration first.
- Use REST resource design and derive ownership from the authenticated user context.
- Paginated list endpoints should accept `page` and `limit`.
- Return all errors using one centralized JSON shape (covering `400`, `401`, `403`, `404`, `409`, and `500`; avoid ad hoc responses):

  ```json
  {
    "error": {
      "code": "STABLE_ERROR_CODE",
      "message": "Human-readable message"
    }
  }
  ```

- Map Zod/DTO validation failures to `400`-level errors via the centralized error handler with clear, stable codes.

### Authentication & Security
- Cookie/JWT-based auth. Preserve existing password hashing, refresh-token behavior, and login rate limiting unless a task intentionally changes them.
- Access and refresh cookies must remain `HttpOnly` in production.
- Never log tokens, passwords, or secrets.
- Always enforce authentication (`requireAuth` or equivalent) and resource ownership on the backend before mutations—never rely on frontend-only authorization checks.

### Data, Calendar Dates, Timezones & Streaks
- **Database of record:** PostgreSQL via Prisma 7.
- **Calendar dates:** Store check-in dates as calendar dates, not timestamps representing server instants.
- **Timezones:** Store user timezone as a validated IANA identifier. Auto-detect where appropriate, allow manual changes, and persist the selected value.
- **Immutability:** Historical check-ins are immutable calendar-day facts. Changing timezone must never shift or rewrite stored dates—it only changes how "today", the allowed check-in window, and end-of-day/grace boundaries are interpreted.
- **Day boundaries:** Derive "today" and day boundaries from the user's timezone, not the server timezone. Handle DST and midnight transitions explicitly in implementation and tests.
- **Check-in window:** Users may select **today plus the 7 preceding calendar days** (8 calendar days total). Future dates and dates older than `today - 7` are invalid.
- **Idempotency:** Repeated check-in requests must not create duplicates; removal/toggling must be idempotent where applicable.
- **Effective schedules:** Streak calculations must use the schedule effective on each date (persist schedule history where needed); never silently apply a newly changed schedule retroactively to unrelated history.
- **Streak rules** (calculated strictly by the backend; frontend renders returned values only):
  - A streak counts consecutive completed scheduled days, skipping unscheduled days.
  - Unscheduled weekdays neither break nor increment a streak.
  - Missing a scheduled day breaks the streak only after that day ends.
  - Grace period: if yesterday was completed and today is still in progress, keep the streak active.
  - Completing a scheduled day increments the streak by one.
  - Track **current streak**, **longest streak**, and **completion rate** separately.

### Backend Guidelines
- Runtime: Express 5, TypeScript ESM (`"type": "module"`), Prisma 7, PostgreSQL.
- Follow the `api/<feature>` structure, centralized error handling, and pure calculation helpers described above.
- Validate environment variables centrally and keep `.env.example` synchronized.
- Add Swagger JSDoc annotations near actual Express routes/controllers and gate Swagger UI by environment policy.

### Frontend Guidelines
- Runtime: Vite, React, React Router, TypeScript.
- Organize feature code under `frontend/src/features/<feature>` and route screens under `frontend/src/pages`.
- Use shared API/client helpers and existing auth/hook patterns; do not duplicate base URL or cookie configuration.
- Provide loading, error, empty, and unauthorized states on data screens.
- Optimistically update check-in UI and roll back on failure.
- Support mobile and desktop layouts with keyboard-operable controls, visible focus indicators, labels, and accessible status feedback.
- Never calculate streaks or authoritative statistics on the frontend.
- Follow provided mockups broadly; exact pixel identity is not required.

## Testing & Verification

Distinguish clearly between three test categories—do **not** force unrelated integration or frontend tests into every task:

1. **Mandatory project tests** (required for overall project completeness):
   - Vitest unit tests for streak calculation (at least 5 cases) covering:
     - daily habits;
     - selected/scheduled days;
     - skipped unscheduled days;
     - missed scheduled days;
     - schedule changes;
     - today-not-yet-completed grace behavior;
     - midnight/timezone transitions;
     - month/year boundaries;
     - DST or timezone-date boundary behavior where applicable.
   - A test proving one user cannot modify another user's habit.
   - Critical backend integration/API flows using Vitest + Supertest where practical.
2. **Task-relevant tests** (required for every approved implementation task):
   - Test the actual changed behavior and important edge cases.
   - Verify authorization and resource ownership whenever endpoints or data access change.
3. **Optional tests** (beneficial, not blocking current priority):
   - Frontend tests are optional; backend correctness comes first.

**Verification rules:**
- Run the smallest relevant set of tests, type checks, linting, and builds after changes.
- Report the exact commands executed and their real outcomes, explicitly separating **passed**, **failed**, **skipped**, and **could not be executed**.
- Never claim something was tested or works without actually verifying it.

## Documentation, Environment, Seeds & Swagger

### Documentation Maintenance
- Update only documentation relevant to the task; avoid unrelated documentation edits.
- Keep `.env.example`, seed data, API docs, and `README.md` synchronized when affected by your changes.

### Environment & Secrets
- Never commit `.env` files, real credentials, tokens, or private keys.
- Keep `.env.example` synchronized with required variables without copying real secrets into it.
- Before adding variables, inspect `backend/.env.example`, `backend/src/shared/config/*`, and Docker Compose env handling.

### Seed Data & Demo Accounts
- Provide 4 demo users with distinct emails and the shared documented test password `123456789` (demo names may be chosen by the implementing agent).
- Create demo habits and check-in history for all 4 users with no real/private data.
- Make seeds repeatable or clearly resettable, and document credentials in `README.md`.

### Swagger / OpenAPI
- Use `swagger-jsdoc` + `swagger-ui-express` without altering the Express architecture.
- Generate documentation from JSDoc annotations near actual routes/controllers.
- Keep schemas/DTO names and descriptions synchronized with real request/response behavior.
- Do not claim Swagger is complete until routes, schemas, auth security, and UI are actually wired.

### README & Delivery
When finalizing the project, ensure `README.md` documents:
- prerequisites and setup;
- Docker and local run commands;
- environment variables;
- demo test accounts and password;
- architecture and accepted decisions;
- implemented vs. known incomplete work;
- migration and seed commands;
- Swagger URL (if enabled).

## Commands

Run from the indicated directory unless project scripts change. Only run `npm install` when required for the approved task.

**Backend:**
- `cd backend && npm run build`
- `cd backend && npm test`
- `cd backend && npm install` *(only when needed)*
- Prisma commands: inspect the installed Prisma 7 config/setup before running.

**Frontend:**
- `cd frontend && npm run dev`
- `cd frontend && npm run build`
- `cd frontend && npm run lint`
- `cd frontend && npm install` *(only when needed)*

**Docker Compose** (paths relative to `docker/docker-compose.yml`; inspect it and env files before changing services, ports, or DB variables):
- `cd docker && docker compose up --build -d`
- `cd docker && docker compose ps`
- `cd docker && docker compose down`

## Final Response Format

After completing an approved task and running verification, structure your response with:

1. **Implemented:** What changed.
2. **Technical decisions:** Important decisions and their reasoning (brief, clear for learning).
3. **Files changed:** Relevant files and their purpose.
4. **Verification:** Exact commands run and real results (passed / failed / skipped / could not be executed).
5. **Remaining issues:** Known limitations, blockers, or incomplete work.
6. **Git commit:** A ready-to-copy Conventional Commit command staging only relevant files (never `git add .`).

### Conventional Commit Format
```text
<type>(<optional-scope>): <short description>
```
Both `<type>` and `<optional-scope>` must be lowercase English.

Types:
- `feat`: New functionality.
- `fix`: Bug fixes.
- `refactor`: Code restructuring without changing behavior.
- `docs`: Documentation-only changes.
- `test`: Adding or updating tests.
- `chore`: Maintenance, dependencies, build configuration, CI.
- `style`: Formatting without changing functionality.
- `perf`: Performance improvements.

Examples:
- `feat(auth): implement refresh token rotation`
- `fix(habits): prevent duplicate check-ins`
- `test(stats): cover streak calculation edge cases`
- `docs: update project setup instructions`
