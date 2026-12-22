# Plan: Backend Demo Seed

## Objective

Add a repeatable Prisma seed that creates four demo users, habits, schedule versions, and check-in history, with documented shared password `123456789`.

## Findings

- Prisma schema has `User`, `Habit`, `HabitScheduleVersion`, and `CheckIn`.
- No seed script or Prisma seed configuration/package script exists.
- Shared password must satisfy auth minimum length (8 characters).
- Prisma 7 uses `prisma7.config.ts`; seed registration needs to be compatible with the installed Prisma version.
- Schedule constraints require exactly one open schedule version per habit and prohibit overlapping ranges.
- Demo history should respect schedule days and avoid unscheduled check-ins.

## Options

### A. Dedicated `prisma/seed.ts` with npm script

Run via `npm run prisma:seed` and optional Prisma seed hook.

Advantages:

- Explicit and easy to document.
- Fits project scripts.
- Repeatable with deterministic cleanup/upsert.

Risks:

- Prisma 7 seed configuration/CLI differences need verification.

### B. SQL seed migration

Advantages:

- Simple database-only execution.

Risks:

- Password hashing cannot rely on application bcrypt safely.
- Less maintainable and not environment-aware.

### C. Seed inside backend startup

Advantages:

- Automatically available.

Risks:

- Production side effects; unsafe/non-repeatable.
- Violates separation of concerns.

## Recommended

Option A. Keep seed explicit and idempotent.

## Proposed seed shape

Four users with distinct emails and shared password:

- `olena@example.com`
- `andrii@example.com`
- `maria@example.com`
- `maksym@example.com`

For every user:

- bcrypt hash of `123456789`;
- timezone (for example Europe/Kyiv or UTC);
- 2-3 demo habits;
- one open schedule version per habit;
- check-in history over a recent period, only on scheduled dates.

Seed should be repeatable:

- Use deterministic email-based upsert/delete-recreate strategy.
- Existing refresh tokens should not be deleted unless deliberately documented.
- Demo habits/check-ins should be reset so rerunning seed does not duplicate history.

## Implementation steps

1. Verify installed Prisma 7 seed registration/config conventions.
2. Add `backend/prisma/seed.ts`.
3. Add seed npm script.
4. Configure seed through supported Prisma 7 mechanism if applicable.
5. Hash shared password with bcrypt.
6. Upsert four users and reset their demo habits/check-ins.
7. Create valid open schedules and no-overlap history.
8. Create scheduled demo check-ins for recent dates.
9. Document accounts/command/README.
10. Run seed twice and verify row counts/data; run backend build/tests.

## Constraints and risks

- Do not put real credentials/secrets in the seed.
- No unscheduled check-ins.
- Account password is demo-only and should be labeled clearly.
- Relative seed dates prevent stale demo history.
- Schedule constraints and unique check-in `(habitId, date)` must pass.
- Existing production data must not be deleted automatically.

## Acceptance criteria

- Exactly four demo users exist (or exactly 4 seed-managed accounts).
- All use shared documented password `123456789`.
- Each user has demo habits and check-in history.
- Rerunning seed does not create duplicates or violate constraints.
- `README` documents command and credentials.
