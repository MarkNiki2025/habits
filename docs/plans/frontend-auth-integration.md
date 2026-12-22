# Implementation Plan: Frontend Auth Integration (7 Steps)

## 1. Objective & Expected Behavior

Connect the existing frontend authentication UI (`LoginPage`, `RegisterPage`, `authApi`, `apiClient`) into a complete, working end-to-end authentication flow against the existing backend `/auth` endpoints:

- Dev requests during `npm run dev` reach the backend on port `4000` without CORS/404 failures.
- Users can register (with automatically detected IANA timezone) and log in from the UI.
- Invalid credentials (`401`), duplicate emails (`409`), rate limiting (`429`), validation errors (`400`), and network errors display clear, accessible messages.
- Both pages show a submitting indicator and disable duplicate submissions while requests are in flight.
- Authenticated session state is restored on page reload via `GET /auth/me` and shared across the app through `AuthProvider` + `useAuth()`.
- Expired access tokens trigger a single, concurrency-safe `POST /auth/refresh` retry via an Axios interceptor; failed refreshes clear auth state cleanly.
- Private routes require authentication (`ProtectedRoute`), guest routes redirect signed-in users away (`GuestRoute`), and users land on a minimal authenticated `TodayPage` with a working Logout button.
- Small existing UI bugs and type placement issues are cleaned up.

> **Scope boundary:** This plan covers **frontend only**. Existing backend `/auth` routes and response shapes are preserved as-is. Backend standardization (e.g., error JSON format, `env.ts`, `trust proxy`, tests) should be handled in a separate backend task.

---

## 2. Selected Approach & Reasoning

**Selected approach:** React Context (`AuthContext.tsx` / `AuthProvider`) + `useAuth.ts` hook + single-flight Axios refresh interceptor in `apiClient.ts` (Option A).

### Alternatives Considered

| Option | How it works | Pros | Cons |
| --- | --- | --- | --- |
| **A. React Context + Axios Interceptor (Selected)** | `AuthProvider` manages `user`, `isLoading`, and actions; `apiClient.ts` handles 401 refresh with a shared in-flight queue and notifies React via a registered callback. | Zero new dependencies; matches existing repo structure (`useAuth.ts`); prevents parallel refresh-rotation races; easy to understand and debug. | Manual wiring for interceptor callback registration. |
| **B. External State Library (Zustand / Redux / TanStack Query)** | Moves auth state and/or fetching into a third-party store. | Rich tooling/caching for very large apps. | Adds unnecessary dependencies and lockfile changes for a small auth slice; heavier learning curve. |
| **C. Local `useState` inside `useAuth()` (No Context)** | Each component calling `useAuth()` keeps its own state. | Minimal initial code. | Broken architecture: components cannot share auth state, triggering duplicate `/auth/me` calls and failing to sync login/logout across routes. |

### Key Design Decisions
- **ESLint `react-refresh` compatibility:** Keep `AuthProvider` in `AuthContext.tsx` and the `useAuth` hook in `useAuth.ts` (separate modules).
- **No circular imports:** `apiClient.ts` must not import `AuthContext.tsx` or `authApi.ts`. Auth state registers an `onUnauthorized` callback via `setUnauthorizedHandler()` inside `useEffect`.
- **Single-flight refresh queue:** Because the backend uses **transactional refresh-token rotation** (revoking the old token immediately), two concurrent `401` responses calling `/auth/refresh` in parallel would race and log the user out. A shared `refreshPromise` ensures only one refresh request runs at a time, and waiting requests retry once it resolves.
- **No infinite refresh loops:** Requests to `/auth/login`, `/auth/register`, `/auth/refresh`, and `/auth/logout` (and requests already marked `_retry = true`) skip automatic refresh.
- **Compatible error parsing:** Backend currently returns `{ error: "string" }` or Zod error objects, while `AGENT.md` specifies `{ error: { code, message } }`. The helper `getApiErrorMessage()` will handle both shapes plus network errors so it works today and stays compatible after the backend error refactor.
- **TypeScript strictness:** `frontend/tsconfig.app.json` enables `verbatimModuleSyntax: true`, `erasableSyntaxOnly: true`, `noUnusedLocals`, and `noUnusedParameters`, so use `import type` for type-only imports and avoid enums.

---

## 3. Affected Files & Modules

### Modified
- `frontend/src/shared/types/index.ts` — Define shared `User` (and minimal API error) types.
- `frontend/src/features/auth/authApi.ts` — Reuse shared `User` type; add `timezone` parameter to `register()`.
- `frontend/vite.config.ts` — Add `server.proxy` for `/auth` → `http://localhost:4000` (matching production `nginx.conf`).
- `frontend/src/shared/utils/apiClient.ts` — Add single-flight 401 refresh interceptor and `setUnauthorizedHandler()`.
- `frontend/src/features/auth/useAuth.ts` — Implement `useAuth()` hook consuming `AuthContext`.
- `frontend/src/pages/TodayPage.tsx` — Minimal protected landing view showing user info and a Logout button.
- `frontend/src/App.tsx` — Wrap app in `AuthProvider`, add `ProtectedRoute` / `GuestRoute`, and wire `/`, `/login`, `/register`, `*`.
- `frontend/src/pages/LoginPage/LoginPage.tsx` — Connect `onSubmit`, show API error/loading states, navigate on success, resolve dead `Forgot password?` link.
- `frontend/src/pages/RegisterPage/RegisterPage.tsx` — Connect `onSubmit`, detect & send `timezone`, show API error/loading states, navigate on success, fix `autoComplete` and typo.

### Created
- `frontend/src/shared/utils/apiError.ts` — Pure helper to extract human-readable messages from Axios/backend/network errors (supports both `{ error: { code, message } }` and current `{ error: string | object }` responses).
- `frontend/src/features/auth/AuthContext.tsx` — `AuthContext` and `AuthProvider` managing auth state and actions.
- `frontend/src/features/auth/RouteGuards.tsx` — `ProtectedRoute` and `GuestRoute` components (with accessible loading state while bootstrapping).

---

## 4. Step-by-Step Implementation Instructions

### Step 1: Shared Types & Small UI Cleanup
1. Move `User` from `frontend/src/features/auth/authApi.ts` into `frontend/src/shared/types/index.ts` (and export `ApiErrorPayload` for `{ error?: { code?: string; message?: string } | string | object }`).
2. Re-export `type { User }` from `authApi.ts` (or update imports cleanly) so existing imports stay compatible without duplicating the type.
3. In `RegisterPage.tsx`:
   - Change `autoComplete="current-password"` → `autoComplete="new-password"`.
   - Fix typo `"Allready have an account?"` → `"Already have an account?"`.
4. In `LoginPage.tsx`:
   - Replace the dead `<a href="#forgot-password">Forgot password?</a>` link (there is no backend password-reset endpoint) with either a non-broken subtle removal or plain informational note. Removing the dead link avoids misleading users.

### Step 2: Vite Dev Proxy Configuration
1. Update `frontend/vite.config.ts` to add:
   ```ts
   server: {
     proxy: {
       '/auth': {
         target: 'http://localhost:4000',
         changeOrigin: true,
       },
     },
   },
   ```
   *(Mirrors production `frontend/nginx.conf`, which already proxies `/auth/` to `http://backend:4000`. Keeps `apiClient` `baseURL: "/"` unchanged so cookies remain first-party in both dev and Docker/Nginx.)*

### Step 3: Axios Refresh-Token Interceptor & Error Helper
1. Create `frontend/src/shared/utils/apiError.ts` with `getApiErrorMessage(error: unknown, fallback: string): string`:
   - If `axios.isAxiosError(error)`:
     - No `error.response` → network error message (e.g., `"Cannot reach the server. Check your connection and try again."`).
     - Status `429` → use backend message if present, else `"Too many attempts. Please wait and try again."`.
     - Parse `error.response.data?.error`:
       - If object with string `message` → return `message` (target `AGENT.md` shape).
       - If string → return it (current backend shape).
       - If Zod validation object (current backend `treeifyError`/`flatten` shape) → return a concise validation error fallback.
   - Otherwise return `fallback`.
2. Update `frontend/src/shared/utils/apiClient.ts`:
   - Track a module-level `refreshPromise: Promise<void> | null = null` and `onUnauthorized: (() => void) | null = null`.
   - Export `setUnauthorizedHandler(handler: (() => void) | null)`.
   - Skip refresh when:
     - `!error.response || error.response.status !== 401`, OR
     - `originalRequest` is missing or `originalRequest._retry === true`, OR
     - `originalRequest.url` matches an auth endpoint (`/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`).
   - Otherwise:
     - Mark `originalRequest._retry = true`.
     - If `!refreshPromise`, create it by calling a clean `axios.post("/auth/refresh", undefined, { withCredentials: true })` (bypassing `apiClient` response interceptors so it cannot recurse) and reset `refreshPromise = null` in `.finally()`.
     - `await refreshPromise` and retry `apiClient(originalRequest)`.
     - If refresh fails: call `onUnauthorized?.()` and rethrow the refresh error.
   - Note: Using a raw `axios.post` with `withCredentials: true` (or dedicated `refreshClient`) avoids recursive interceptor triggers cleanly.

### Step 4: Timezone Auto-Detection on Registration
1. Add a small helper (inline in `RegisterPage.tsx` or inside `authApi.ts` / `shared/utils/dateHelpers.ts` — keep minimal, e.g., `detectUserTimezone()`):
   - Reads `Intl.DateTimeFormat().resolvedOptions().timeZone`.
   - Validates that it is a non-empty valid IANA timezone (via `try { new Intl.DateTimeFormat("en", { timeZone }); }`); falls back to `"UTC"` if unavailable or invalid.
2. Update `register()` in `frontend/src/features/auth/authApi.ts` to accept `timezone: string` and include it in the `POST /auth/register` JSON body.
3. Optional user-visible readout in `RegisterPage.tsx`: auto-detect silently on submit (or include as a small editable/default field if desired — plan keeps it auto-detected with a validated fallback so the existing compact card layout stays clean; manual timezone editing can be expanded in a settings screen later).

### Step 5: Auth State Management (`AuthProvider` + `useAuth`)
1. Create `frontend/src/features/auth/AuthContext.tsx`:
   - State: `user: User | null`, `isLoading: boolean` (starts `true` while bootstrapping).
   - Derived: `isAuthenticated: Boolean(user)`.
   - On mount (`useEffect`):
     - Register `setUnauthorizedHandler(() => setUser(null))`, cleaning up with `setUnauthorizedHandler(null)` on unmount.
     - Run `getMe()` (with an `ignore` boolean flag for React `StrictMode` unmount safety):
       - Success → `setUser(me)`.
       - Failure → `setUser(null)` (expected when logged out).
       - Finally → `setIsLoading(false)`.
   - Expose memoized context actions:
     - `login(email, password)`: calls `authApi.login`, sets `user`, returns `user`.
     - `register(name, email, password, timezone)`: calls `authApi.register`, sets `user`, returns `user`.
     - `logout()`: calls `authApi.logout()` in `try/finally`, always sets `user(null)` locally even if network fails.
     - `refresh()`: calls `authApi.refresh()`, sets `user`, returns `user` (clears user on failure).
2. Implement `frontend/src/features/auth/useAuth.ts`:
   - Calls `useContext(AuthContext)`.
   - Throws a clear error if used outside `<AuthProvider>`.
   - Returns `{ user, isLoading, isAuthenticated, login, register, logout, refresh }`.

### Step 6: Protected Routes, Guest Redirects, Minimal `TodayPage` & Logout UI
1. Create `frontend/src/features/auth/RouteGuards.tsx`:
   - `AuthLoadingScreen`: centered, accessible status (`role="status"`, `aria-live="polite"`, text `"Loading..."`) shown while `isLoading === true`.
   - `ProtectedRoute`: if `isLoading`, render `AuthLoadingScreen`; if `!isAuthenticated`, `<Navigate to="/login" replace state={{ from: location }} />`; else `<Outlet />`.
   - `GuestRoute`: if `isLoading`, render `AuthLoadingScreen`; if `isAuthenticated`, `<Navigate to="/" replace />`; else `<Outlet />`.
2. Update `frontend/src/pages/TodayPage.tsx` with a **minimal** authenticated landing screen (placeholder for the future habits UI — do not build full habits functionality here):
   - Displays greeting with `user.name`, `user.email`, and `user.timezone`.
   - Includes a keyboard-accessible **Log out** button that calls `logout()`, disables while pending, and navigates to `/login`.
3. Update `frontend/src/App.tsx`:
   - Wrap `<Routes>` with `<AuthProvider>` inside `<BrowserRouter>`.
   - Route structure:
     - `<GuestRoute>` → `/login` (`LoginPage`), `/register` (`RegisterPage`).
     - `<ProtectedRoute>` → `/` (`TodayPage`).
     - `*` → `<Navigate to="/" replace />` (protected route then redirects unauthenticated users to `/login` automatically).

### Step 7: Connect Login & Register Forms to the API
1. Update `frontend/src/pages/LoginPage/LoginPage.tsx`:
   - Use `useAuth()` (`login`) and `useNavigate()` (+ `useLocation()` to honor `state.from` if present, ensuring internal relative path safety, defaulting to `/`).
   - Add `submitError` state (`string | null`), cleared on new submit.
   - Make `onSubmit` `async`:
     - Calls `await login(data.email, data.password)`.
     - On success → navigates to safe target route (`replace: true`).
     - On error → `setSubmitError(getApiErrorMessage(err, "Unable to sign in. Please try again."))`.
   - Render `submitError` inside an accessible error box (`role="alert"`).
   - While `isSubmitting`, disable the submit button and display `"Signing in..."`.
2. Update `frontend/src/pages/RegisterPage/RegisterPage.tsx`:
   - Use `useAuth()` (`register`) and `useNavigate()`.
   - Add `submitError` state (`string | null`), cleared on new submit.
   - Make `onSubmit` `async`:
     - Calls `detectUserTimezone()` and passes it to `await register(data.name, data.email, data.password, timezone)`.
     - On success → navigates to `/` (`replace: true`).
     - On error → `setSubmitError(getApiErrorMessage(err, "Unable to create account. Please try again."))`.
   - Render `submitError` inside an accessible error box (`role="alert"`).
   - While `isSubmitting`, disable the submit button and display `"Creating account..."`.

---

## 5. Testing & Verification Strategy

Frontend automated tests are optional per `AGENT.md` (and no frontend test runner is currently installed), so we will **not** add test dependencies in this task. Verification will consist of:

1. **Automated checks:**
   - `cd frontend && npm run build` (runs `tsc -b` + `vite build` — verifies TypeScript types, strictness, and bundling).
   - `cd frontend && npm run lint` (verifies ESLint including `react-hooks` and `react-refresh`).
2. **Manual verification checklist** *(when backend + PostgreSQL are running locally)*:
   - Register a new user with valid data → verify `POST /auth/register` payload includes browser IANA `timezone`, sets HttpOnly cookies, and redirects to `/`.
   - Register with an already-used email → verify `409` error message appears cleanly in `role="alert"`.
   - Log out from `TodayPage` → verify `POST /auth/logout` clears cookies and redirects to `/login`.
   - Try visiting `/` while logged out → redirects to `/login`.
   - Log in with wrong password → verify `401` error message appears and password isn't submitted twice.
   - Log in with valid credentials → redirects to `/`, and reloading `/` restores session via `GET /auth/me`.
   - Visit `/login` or `/register` while already logged in → redirects to `/`.
   - Verify expired access token (or clearing only `accessToken` cookie in DevTools while keeping `refreshToken`) triggers **one** `POST /auth/refresh` and recovers seamlessly.
   - Trigger rate limit (10+ auth attempts) → verify `429` error message displays cleanly.
   - Disconnect backend → verify friendly network error displays instead of crashing.
   - Check keyboard navigation and focus visibility on Login, Register, and Logout button.

---

## 6. Edge Cases, Risks & Security Considerations

- **Refresh-token rotation race:** Mitigated by single-flight `refreshPromise`. Without it, parallel 401s (or React `StrictMode` double-mount) can revoke each other's refresh token.
- **Rate limit impact on initial load:** When an unauthenticated visitor hits `/`, `getMe()` receives `401`, which causes the interceptor to attempt `POST /auth/refresh` once before failing. Because the backend applies `authRateLimit` (10 req / 15 min) to `/auth/refresh`, repeated unauthenticated reloads in dev can hit `429`. (Documented as a known limitation; backend rate-limit tuning or skipping refresh when no session hint exists can be considered later.)
- **Open redirect on `state.from`:** When redirecting after login from `ProtectedRoute`, only allow relative internal paths starting with `/` (and not `//`).
- **Backend error format drift:** `apiError.ts` handles both the current `{ error: string | object }` format and the target `{ error: { code, message } }` format.
- **No tokens in JS storage:** Cookies remain `HttpOnly`; frontend never reads, stores, or logs access/refresh tokens.
- **Vite dev proxy vs. Docker Nginx:** Both proxy `/auth` to backend port `4000`, so `apiClient` keeps `baseURL: "/"` and `withCredentials: true` everywhere without duplicating config.
- **Unrelated `backend/.env` / `.env.example` issue:** Remember from the audit that `backend/.env.example` lacks `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` and `backend/.env` may have trailing spaces before `=`. That is outside this frontend-only plan, but backend must start cleanly for manual testing.
- **React Router packages in `frontend/package.json`:** Both `react-router` v8 and `react-router-dom` v7 are currently listed. Do **not** touch `package.json`/lockfile in this task; keep using `react-router-dom` just as `App.tsx`, `LoginPage.tsx`, and `RegisterPage.tsx` already do.

---

## 7. Acceptance Criteria

- [ ] `npm run dev` proxies `/auth/*` to `http://localhost:4000`.
- [ ] `User` type lives in `frontend/src/shared/types/index.ts` and is reused by `authApi.ts` and `AuthContext.tsx`.
- [ ] `RegisterPage` sends a validated IANA `timezone` detected from the browser (with `"UTC"` fallback).
- [ ] `apiClient.ts` performs concurrency-safe single-flight refresh on `401` (skipping auth endpoints and retried requests) and triggers `onUnauthorized` on failure.
- [ ] `AuthProvider` bootstraps session via `getMe()`, handles StrictMode safely, and exposes `user`, `isLoading`, `isAuthenticated`, `login`, `register`, `logout`, `refresh` through `useAuth()`.
- [ ] `ProtectedRoute` guards `/` (`TodayPage`), `GuestRoute` redirects signed-in users away from `/login` and `/register`, and `TodayPage` includes a working Logout button.
- [ ] `LoginPage` and `RegisterPage` call the API on submit, disable buttons while submitting with loading text, show accessible `role="alert"` errors for `401`/`409`/`429`/validation/network failures, and redirect on success.
- [ ] Dead `Forgot password?` link resolved, `RegisterPage` `autoComplete` changed to `"new-password"`, and `"Allready"` typo fixed.
- [ ] `cd frontend && npm run build` and `cd frontend && npm run lint` both pass with zero errors.
