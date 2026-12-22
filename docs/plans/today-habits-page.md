# Today page with today's habits

## Objective
Replace the authenticated `/` placeholder with a responsive Today screen based on the supplied mockup. Use the same warm cream, white, dark text, and green accent colors as the login screen. Show the signed-in user's habits scheduled for the current calendar date, and allow marking or unmarking today's check-in.

## Selected approach
Use the existing authenticated backend endpoints and keep the implementation in the frontend. The API already supports listing active habits (including schedule versions) and listing/creating/deleting check-ins. Do not add backend routes or invent response fields. The authenticated home route remains `/`; `/today` is not currently registered and is outside this page task unless later requested.

## Expected behavior
- Load active habits from `GET /api/v1/habits`; use the current schedule version's `daysOfWeek` to show only habits scheduled for the user's current local calendar day.
- For each scheduled habit, load today's check-in using `GET /api/v1/habits/:habitId/check-ins?from=YYYY-MM-DD&to=YYYY-MM-DD`.
- Toggle today's check-in using the existing `POST /api/v1/habits/:habitId/check-ins` and `DELETE /api/v1/habits/:habitId/check-ins/:date` endpoints. Preserve API client credentials and error handling; prevent duplicate toggles while a request is pending and expose failures accessibly.
- Show loading, error/retry, and empty states. Display completion count/progress from the loaded check-in state only; do not invent streak values (the frontend/backend stats path is not established for this view).
- Render a responsive header/navigation, a seven-day strip with today selected, date heading, progress, and habit rows following the mockup's hierarchy. Keep the colors aligned with login rather than the purple mockup palette.
- Preserve the existing logout behavior and user's name.

## Files/modules expected to change
- `frontend/src/pages/TodayPage.tsx`: compose the screen, load today's data, and handle retry/logout.
- `frontend/src/features/habits/habitsApi.ts` and `useHabits.ts`: typed active-habit loading using the existing API response shape.
- `frontend/src/features/checkins/checkinsApi.ts` and `useCheckins.ts`: typed today's check-in loading and toggle operations.
- `frontend/src/features/habits/HabitCard.tsx` and `frontend/src/features/checkins/CheckinCircle.tsx`: accessible row and pending-aware check-in control.
- `frontend/src/shared/types/index.ts`: frontend types matching verified backend DTOs, including schedule versions and check-ins.
- `frontend/src/shared/utils/dateHelpers.ts`: timezone-safe local calendar date and display helpers.
- `frontend/src/pages/TodayPage.test.tsx` (or the closest existing test setup): focused behavioral tests, if supported by the current frontend tooling. No test framework is currently declared, so first inspect available tooling; do not add dependencies without explaining and obtaining approval.

## Implementation steps
1. Verify the frontend route, API mount prefix, request/response details, and available test/build scripts before coding.
2. Add the smallest behavior test possible for filtering today's scheduled habits and rendering/toggling check-ins. If no test runner exists, report that constraint and use existing typecheck/build/lint plus a documented manual UI check; do not install a test dependency without approval.
3. Implement typed API functions and date handling based on the authenticated user's timezone. Avoid UTC `toISOString()` for calendar-date construction.
4. Implement the page and reusable row/check-in components using the login palette and responsive, keyboard-accessible controls.
5. Run focused tests if available, then frontend build and lint. Review `git diff` and `git status` for scope.

## Risks and constraints
- Habit schedule versions and the exact backend response serialization must be confirmed during implementation; use returned data rather than assuming a schema not present in the API.
- Current stats APIs may not provide streak data in a usable shape; omit streak numbers unless an existing verified contract supports them.
- Check-in date validation is based on the user's timezone and permits today plus seven preceding days; this screen only mutates today's date.
- No frontend test runner is declared in `package.json` at planning time; avoid dependency changes without approval.

## Acceptance criteria
- Authenticated home page displays only active habits scheduled for today, with completion state loaded from the existing API.
- User can check and uncheck a scheduled habit for today; failures are visible and pending actions cannot be double-submitted.
- Loading, error/retry, and no-scheduled-habits states are present.
- Layout follows the supplied mockup's structure, uses login-page colors, and works on narrow and wide screens with accessible controls.
- Frontend build and lint pass; task-relevant tests pass if supported. Any checks that cannot run are explicitly reported.
- No backend/API contract changes, unrelated changes, or automatic commit.
