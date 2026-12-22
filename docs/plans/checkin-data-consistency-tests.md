# Plan: Check-in Ownership and Data Consistency Tests

## Objective

Add integration coverage for check-in create/delete behavior and ownership:

- duplicate check-ins;
- delete existing/non-existing check-ins;
- future dates;
- dates older than the allowed 8-calendar-day window;
- cross-user habit/check-in access;
- unscheduled dates;
- valid scheduled-date create/delete.

The goal is to prove the current service behavior and fix only narrowly identified defects.

## Repository findings

- Check-in routes use `requireAuth`.
- `checkins.service.ts` validates ownership, timezone-derived today, 8-day window, effective schedule, and weekday.
- Check-in repository uses Prisma and DB unique `(habitId, date)`.
- Duplicate create currently performs find-then-create, which is not fully atomic under concurrent requests.
- Delete uses `deleteMany` and can report success for an absent row.
- Cross-user habit lookup is owner-scoped.
- `204` delete controller calls `send(...)`; Express 204 normally suppresses a body, so response shape for delete should be verified.

## Options

### Option A: service-level integration tests against real PostgreSQL

Create users/habits/schedules/check-ins and call check-in service functions.

Advantages:

- Directly exercises real Prisma and PostgreSQL constraints.
- Lower Express/auth setup complexity.
- Covers repository, schedule, ownership, and date logic.

Disadvantages:

- Does not prove HTTP status/routing/middleware behavior.
- Need timezone/time freezing strategy.

### Option B: Express/Supertest integration tests

Create/authenticated requests to `/api/v1/habits/:habitId/check-ins`.

Advantages:

- Covers routes, auth middleware, status codes, and JSON.
- Closest to API behavior.

Disadvantages:

- Cookie/JWT test setup more complex.
- Real app DB/env bootstrap needs controlled setup.

### Option C: combination

Service-level tests for business rules and a small Supertest suite for critical route/status/ownership behavior.

Advantages:

- Strongest coverage.
- Separates business rules from HTTP adapter behavior.

Disadvantages:

- More setup and tests.

## Recommended

Use Option C: real-PostgreSQL Vitest service tests plus focused Supertest route tests for create/delete/cross-user behavior. Keep tests targeted to avoid broad refactoring.

## Before implementation

Confirm/choose:

- Whether duplicate create should return existing 200/201 or 409.
- Whether delete of missing check-in is 204 idempotent or 404.
- Whether unscheduled date is 409 or 400.
- Today source in tests: fake system time or inject now.

If contracts are not already established, use existing code convention: duplicate may return existing, delete missing remains idempotent 204, unscheduled 409.

## Planned affected files

- `backend/src/tests/integration/checkInsDataConsistency.test.ts`
- Possibly `checkins.service.ts` for atomic duplicate handling.
- Possibly `checkins.repository.ts` for create-or-find/constraint handling.
- Possibly `checkins.controller.ts` for correct 204 behavior.
- No auth, DTO, or Prisma schema changes unless tests expose a defect.

## Test cases

1. Valid scheduled date creates check-in once.
2. Repeat create returns existing record/no duplicate row.
3. Concurrent duplicate create should not violate unique constraint or create duplicates.
4. Delete removes existing check-in.
5. Delete missing check-in is idempotent and does not delete another check-in.
6. Future date rejects.
7. Date older than today minus 7 rejects.
8. Boundary date today minus 7 is allowed if scheduled.
9. Cross-user habit cannot be read/created/deleted.
10. Unscheduled date rejects.

If HTTP tests are included:

- create status/duplicate behavior;
- delete status 204;
- 403/404 cross-user privacy behavior;
- 400/409 date/schedule errors.

## Implementation approach

- Use isolated test users/habits and cleanup.
- Freeze or control “today” consistently in UTC/IANA timezone tests.
- Create effective schedule covering test dates.
- Query count/rows after operations.
- Test repository/service; add Supertest only if auth and app setup is stable.

## Acceptance criteria

- Required cases pass against real PostgreSQL.
- No duplicate CheckIn rows.
- No cross-user read/create/delete.
- Date bounds and unscheduled rules are proven.
- Existing build/tests remain passing.
