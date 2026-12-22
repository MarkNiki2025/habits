# Implementation Plan: Frontend Auth Integration (Zustand Edition)

> **Status:** Revised plan with confirmed architectural decisions — **awaiting explicit approval to begin implementation**.
>
> **Scope boundary:** Frontend only. Existing backend `/api/v1/auth` routes and response shapes remain unchanged.

---

## 1. Objective & Expected Behavior

Complete the frontend authentication flow against the existing backend `/api/v1/auth` endpoints using **Zustand** for client-side auth state, **Axios** (`apiClient` / `authApi`) for HTTP communication and token refresh, and **React Router** guards for navigation:

- Dev requests during `npm run dev` proxy `/api/v1` to `http://localhost:4000`.
- Users can register (sending a validated browser IANA timezone) and log in from the UI.
- Server errors (`400` validation, `401` invalid credentials, `409` duplicate email, `429` rate limit) and network errors display clearly with accessible `role="alert"` feedback.
- Submit buttons show loading text and prevent duplicate requests while pending.
- Auth state (`user`, initialization status, derived authenticated status) lives in a Zustand store—no React Context / `AuthProvider` wrapper needed.
- Refresh-token rotation is handled exclusively inside the Axios interceptor with a single-flight queue, retrying failed `401` requests at most once and synchronizing Zustand on refresh success or failure.
- Session initialization restores valid sessions on reload via `GET /api/v1/auth/me`, avoids unnecessary `/api/v1/auth/refresh` requests for already-logged-out visitors, and handles React `StrictMode` safely without duplicate initialization requests.
- Logout clears local auth state reliably even if the server request fails.
- Protected routes guard `/` (`TodayPage`), guest routes redirect signed-in users away from `/login` and `/register`, and `TodayPage` provides a working Logout button.

---

## 2. Current Repository & Backend Verification

### Already completed before this revision
- **Step 1 (committed in `bd5678a`):** `User` and `ApiErrorPayload` moved to `frontend/src/shared/types/index.ts`; `authApi.ts` re-exports `User`; `RegisterPage.tsx` typo (`Already`) and `autoComplete="new-password"` fixed; dead `Forgot password?` link removed from `LoginPage.tsx`.
- **Step 2 (committed in `353f0a5`):** `frontend/vite.config.ts` proxies `/api/v1` → `http://localhost:4000` (`changeOrigin: true`), mirroring `frontend/nginx.conf`.
- **Step 3 draft (uncommitted in working tree):** `frontend/src/shared/utils/apiError.ts` created and `frontend/src/shared/utils/apiClient.ts` updated with single-flight `401` refresh interceptor and `setUnauthorizedHandler`. **Needs small refinement** (see Step 2 below) to synchronize `user` on refresh success and support skipping refresh when no session hint exists.
- **Not yet installed (`zustand` approved for implementation):** `zustand` is not in `frontend/package.json` yet. Installing it (`cd frontend && npm install zustand`) is approved and will run as Step 1 once this plan is explicitly approved.
- **No `useAuth` references:** Verified `grep -rn "useAuth" frontend/src/` returned zero references to the empty `frontend/src/features/auth/useAuth.ts` placeholder.

### Verified backend `/api/v1/auth` contract (inspected from `backend/src/api/auth/*` and `backend/src/app.ts`)

| Endpoint | Rate-limited (`authRateLimit`) | Auth cookie read | Success response | Error response |
| --- | --- | --- | --- | --- |
| `POST /api/v1/auth/register` | Yes (10 / 15 min) | None | `201 { user }` + sets HttpOnly `accessToken` & `refreshToken` | `400 { error: z.treeifyError(...) }`, `409 { error: string }`, `429 { error: string }` |
| `POST /api/v1/auth/login` | Yes (10 / 15 min) | None | `200 { user }` + sets HttpOnly `accessToken` & `refreshToken` | `400 { error: parsed.error.flatten() }`, `401 { error: string }`, `429 { error: string }` |
| `GET /api/v1/auth/me` | **No** | `accessToken` only | `200 { user }` | `401 { error: "Not authenticated" }` (same whether cookie is missing **or** expired!) |
| `POST /api/v1/auth/refresh` | Yes (10 / 15 min) | `refreshToken` | `200 { user }` + sets new `accessToken` & rotated `refreshToken` | `401 { error: "Not authenticated" }`, `429 { error: string }` |
| `POST /api/v1/auth/logout` | **No** | `refreshToken` (optional) | `204` + clears both cookies (ignores invalid/expired tokens server-side) | Network/server error only |

**Critical backend findings shaping this design:**
1. `POST /api/v1/auth/refresh` **already returns `{ user }`**. The Axios interceptor should pass that `user` to the Zustand store via callback so the store stays synchronized immediately without an extra `/api/v1/auth/me` call.
2. `GET /api/v1/auth/me` returns the **exact same `401 { error: "Not authenticated" }`** whether the user has no cookies at all (never logged in) or has an expired `accessToken` with a valid `refreshToken`. Because both cookies are `HttpOnly`, JavaScript cannot inspect them directly.
3. `POST /api/v1/auth/refresh` uses **transactional rotation** (`rotateRefreshToken` revokes the old token immediately), so concurrent refresh requests will race and log the user out unless serialized with a single-flight promise.
4. `POST /api/v1/auth/refresh` is rate-limited (`10 req / 15 min` per IP), while `GET /api/v1/auth/me` is **not**. Blindly triggering `/api/v1/auth/refresh` after every logged-out `/api/v1/auth/me` `401` wastes rate-limit quota on unauthenticated visitors.
5. `backend/src/api/auth/auth.controller.ts` sets `secure: process.env.NODE_ENV === "production"` and `sameSite: "lax"`. Backend contract is kept untouched.
6. In `frontend/package.json`, both `react-router` v8 and `react-router-dom` v7 exist. Leave `package.json` alone except for adding `zustand` after approval; continue importing from `react-router-dom` like existing files.

---

## 3. Architecture & Separation of Responsibilities

### Layer Responsibilities

| Layer / Module | Responsibility | Must NOT do |
| --- | --- | --- |
| **`authStore.ts` (Zustand)** | Holds minimal **client-side auth state** (`user`, `status`, `initError`) and pure synchronous actions (`setUser`, `setStatus`, `setInitError`, `clearSession`), plus selector helpers (`selectIsAuthenticated`, `selectIsInitializing`, `selectIsInitError`). | Must **not** import Axios, `apiClient`, or `authApi`. Must **not** duplicate server data (habits, stats, etc.) or store tokens. |
| **`apiClient.ts` (Axios)** | Configured Axios instance (`baseURL: "/"`, `withCredentials: true`), single-flight `401` refresh interceptor, retry-once guard (`_retry`), skip flag (`_skipAuthRefresh`), auth endpoint exclusions, and `setAuthHandlers({ onRefreshSuccess, onUnauthorized })`. | Must **not** import `authStore`, `authApi`, or `authSession` (prevents circular imports). |
| **`apiError.ts`** | Pure helper converting Axios/network/validation/rate-limit errors into user-friendly strings (supports both target `{ error: { code, message } }` and current `{ error: string | object }` backend shapes). | Must **not** hold state or trigger navigation. |
| **`authApi.ts`** | Pure HTTP functions calling `apiClient`: `login`, `register`, `getMe`, `refresh`, `logout`. | Must **not** touch Zustand directly or manage React state. |
| **`sessionHint.ts` (tiny utility or helper in `authSession.ts`)** | Stores/clears a **non-secret boolean hint** in `localStorage` (`"1"` after successful login/register/refresh; cleared on logout and definitive `401` refresh failure) solely to prevent wasted `/api/v1/auth/refresh` requests for logged-out visitors. | Must **never** be treated as authentication proof, and must **not** store tokens, emails, user IDs, or any authorization data. |
| **`authSession.ts` (coordinator)** | Wires `apiClient` handlers to `useAuthStore.getState()`, exposes `initializeAuth()` (deduplicated against `StrictMode`), `loginUser()`, `registerUser()`, and `logoutUser()`. | Must **not** contain Axios interceptor logic or React components. |
| **`RouteGuards.tsx` & pages** | Read reactive state from `useAuthStore(...)` with selectors; call coordinator actions (`loginUser`, `registerUser`, `logoutUser`) and handle navigation/form errors. | Must **not** call `axios` directly or read cookies/tokens. |

### Acyclic Import Graph (Zero Circular Dependencies)

```text
shared/types/index.ts        (leaf — User, ApiErrorPayload)
        ▲
        ├── shared/utils/apiError.ts     (axios, types)
        ├── shared/utils/apiClient.ts    (axios, type User) — exports setAuthHandlers()
        ├── features/auth/authStore.ts   (zustand, type User) — pure state + actions
        │
        └── features/auth/authApi.ts     (apiClient, type User) — pure HTTP calls
                    ▲
                    └── features/auth/authSession.ts
                           (imports apiClient, authApi, authStore)
                           Registers apiClient handlers → updates authStore via getState()
                                ▲
                                ├── App.tsx          (calls initializeAuth() on mount)
                                ├── RouteGuards.tsx  (reads useAuthStore)
                                ├── LoginPage.tsx    (calls loginUser)
                                ├── RegisterPage.tsx (calls registerUser)
                                └── TodayPage.tsx    (reads useAuthStore, calls logoutUser)
```

Why this avoids circular dependencies completely:
- `apiClient.ts` never imports `authStore.ts` or `authApi.ts`.
- `authStore.ts` never imports `apiClient.ts` or `authApi.ts`.
- `authSession.ts` sits cleanly *above* all three, connecting them in one direction only.
- Using `useAuthStore.getState()` inside `authSession.ts` and interceptor callbacks works outside React components with zero extra providers or `useEffect` race conditions.

### Alternatives Considered

| Option | Pros | Cons |
| --- | --- | --- |
| **Zustand + Coordinator (`authSession.ts`) + Decoupled Axios Interceptor (Selected)** | Clear separation of concerns; zero circular imports; no `AuthProvider` wrapper; fine-grained selectors reduce re-renders; easy to read outside React (interceptor/guards). | Adds one small dependency (`zustand`) and one small coordinator file (`authSession.ts`). |
| **Zustand with async Axios actions directly inside the store** | One fewer file. | Mixes HTTP/side-effect logic into state management; violates the explicit separation requested in this revision. |
| **React Context (previous plan)** | Zero new dependencies. | Replaced per developer decision to use Zustand and avoid Context provider/re-render coupling. |

### Dependency Justification
- **`zustand` (approved for implementation, not yet installed):** Lightweight (~1 KB gzipped) external store providing reactive React hooks + non-React `.getState()` access so Axios refresh callbacks and session orchestration can update auth state without React Context or circular imports.
- **No other dependencies** will be added (no `immer`, no `persist` middleware needed because `HttpOnly` cookies—not `localStorage`—are the source of truth for auth).

---

## 4. Updated File & Module Structure

### New files (to create after approval)
- `frontend/src/features/auth/authStore.ts` — Pure Zustand store (`user`, `status`, `setUser`, `setStatus`, `clearSession`, selectors).
- `frontend/src/features/auth/authSession.ts` — Wires `setAuthHandlers`, manages `initializeAuth()` (with `StrictMode` deduplication + session hint), `loginUser`, `registerUser`, `logoutUser`.
- `frontend/src/features/auth/RouteGuards.tsx` — `ProtectedRoute` and `GuestRoute` reading `useAuthStore`.

### Existing files to update or remove (after approval)
- `frontend/package.json` & `frontend/package-lock.json` — Install `zustand` (`cd frontend && npm install zustand`, approved).
- `frontend/src/features/auth/useAuth.ts` — Re-check references, then **delete** this empty unused placeholder file.
- `frontend/src/shared/utils/apiClient.ts` — Refine uncommitted Step 3 draft: replace `setUnauthorizedHandler` with `setAuthHandlers({ onRefreshSuccess, onUnauthorized })`, pass refreshed `user` from `POST /api/v1/auth/refresh`, add `_skipAuthRefresh?: boolean` config flag.
- `frontend/src/features/auth/authApi.ts` — Add `timezone: string` to `register()`, allow optional request config (e.g., `skipAuthRefresh`) on `getMe()`.
- `frontend/src/pages/TodayPage.tsx` — Minimal signed-in shell displaying `user.name`, `user.email`, `user.timezone`, and a Logout button.
- `frontend/src/App.tsx` — Call `initializeAuth()` once on mount and wire `GuestRoute` (`/login`, `/register`) and `ProtectedRoute` (`/`).
- `frontend/src/pages/LoginPage/LoginPage.tsx` — Connect `onSubmit` to `loginUser`, display accessible `role="alert"` errors, loading state, safe redirect on success.
- `frontend/src/pages/RegisterPage/RegisterPage.tsx` — Connect `onSubmit` to `registerUser` with auto-detected IANA `timezone`, display accessible `role="alert"` errors, loading state, redirect on success.

### Removed from previous plan
- ~~`frontend/src/features/auth/AuthContext.tsx`~~ (replaced by `authStore.ts`).
- ~~`frontend/src/features/auth/useAuth.ts`~~ (empty placeholder with zero imports; will be re-checked and deleted during implementation).

### Already completed / unchanged
- `frontend/src/shared/types/index.ts` *(done in `bd5678a`)*
- `frontend/vite.config.ts` *(done in `353f0a5`)*
- `frontend/src/shared/utils/apiError.ts` *(uncommitted Step 3 draft — no changes needed unless review reveals an edge case)*

---

## 5. Session Initialization, Refresh & Logout Lifecycle

### Auth Store State Machine

```text
  idle  ──(initializeAuth)──▶  loading  ──(valid session)──────────────────▶  authenticated (user != null)
       ▲                          │   │                                             │
       │                          │   └──(no session / definitive 401)──────▶  unauthenticated (user = null)
       │                          │                                                 ▲
       │                          └──(429 / network / 5xx)──▶  error (hint kept)    │
       │                                                         │                  │
       └───────────────────────────(user clicks Retry)───────────┘                  │
                                                                                    │
  authenticated  ──(logoutUser or definitive refresh 401)───────────────────────────┘
```

Explicit status union (no `enum`, compatible with `erasableSyntaxOnly: true`):
```ts
export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated" | "error";
```
State fields:
- `user: User | null`
- `status: AuthStatus`
- `initError: string | null` (populated only when `status === "error"`; cleared on `setStatus("loading")`, `setUser`, and `clearSession`)

Derived selectors (no duplicate stored booleans that can fall out of sync with `user`):
- `selectIsAuthenticated = (s: AuthState) => s.status === "authenticated" && s.user !== null`
- `selectIsInitializing = (s: AuthState) => s.status === "idle" || s.status === "loading"`
- `selectIsInitError = (s: AuthState) => s.status === "error"`

### A. App Bootstrap (`initializeAuth()`) & Avoiding Unnecessary Refresh

1. Register `apiClient` handlers idempotently (`setAuthHandlers({ onRefreshSuccess, onUnauthorized })`) **before** calling `getMe()`.
2. **StrictMode / duplicate-call guard:**
   - If `initPromise` is already in flight → return `initPromise` (ensures React `StrictMode` double `useEffect` fires only **one** `GET /api/v1/auth/me` request).
   - If `status` is already `"authenticated"` or `"unauthenticated"` → return immediately (do not re-bootstrap).
   - If `status` is `"error"` → allow retry so clicking the inline **Retry** button re-runs initialization cleanly.
3. Set `useAuthStore.getState().setStatus("loading")` (which also clears `initError`).
4. Read the non-secret session hint (`hasSessionHint()` from `localStorage` key `"habitly_has_session"` inside `try/catch` in case storage is blocked). **The hint is strictly a request-optimization signal and is never treated as authentication proof:**
   - **If no hint exists:** Call `authApi.getMe({ skipAuthRefresh: true })`.
     - If `200 { user }` (e.g., user still has a valid `accessToken` cookie even though `localStorage` was cleared) → `setSessionHint()`, `setUser(user)`.
     - If `401` → **stop immediately**! Do **not** call `POST /api/v1/auth/refresh`. Call `clearSession()`.
     - If `429`, network/offline, or `5xx` → **preserve hint state** and call `setInitError(getApiErrorMessage(err, "Unable to verify your session. Please try again."))`.
     - *Result:* Logged-out visitors trigger **zero** `POST /api/v1/auth/refresh` requests and consume **zero** `authRateLimit` quota.
   - **If hint exists:** Call `authApi.getMe()` (refresh allowed).
     - If `200 { user }` → `setUser(user)`.
     - If `accessToken` expired (`401`) → Axios interceptor runs single-flight `POST /api/v1/auth/refresh`:
       - On refresh `200 { user }` → interceptor calls `onRefreshSuccess(user)` (updates hint + Zustand `user`/`authenticated`), retries `GET /api/v1/auth/me`, resolves cleanly.
       - On refresh `401` (definitive failure) → interceptor calls `onUnauthorized()` (clears hint + Zustand `clearSession()`).
       - On refresh `429`, network/offline, or `5xx` (temporary failure) → **preserve the session hint**, do **not** transition to `"unauthenticated"`, and call `setInitError(getApiErrorMessage(err, "Unable to verify your session. Please try again."))` so the user sees an inline **Retry** option.
     - If `getMe()` itself fails with `429`, network/offline, or `5xx` → same retryable `"error"` state preserving the session hint.
5. Clear `initPromise = null` in `.finally()`.

### B. Single-Flight Refresh Lifecycle (During Active Session)

1. Protected request returns `401`.
2. Interceptor checks skip conditions:
   - Missing `error.response` or status !== `401` → reject immediately.
   - Missing `originalRequest`, `originalRequest._retry === true`, OR `originalRequest._skipAuthRefresh === true` → reject immediately.
   - Normalized request pathname is in `{"/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/refresh", "/api/v1/auth/logout"}` → reject immediately.
3. Set `originalRequest._retry = true`.
4. If `!refreshPromise`, create it via raw `axios.post<{ user: User }>("/api/v1/auth/refresh", undefined, { withCredentials: true })` (bypasses `apiClient` interceptor so it cannot recurse):
   - On success: call `onRefreshSuccess?.(response.data.user)` (syncs Zustand `user` + `status: "authenticated"` + keeps session hint).
   - On error:
     - If `axios.isAxiosError(err) && err.response?.status === 401` → call `onUnauthorized?.()` (clears session hint + `clearSession()`).
     - *(If `429` or transient network error, do **not** falsely clear the session hint; just reject so the UI can show a temporary error / retry.)*
   - In `.finally()`: reset `refreshPromise = null`.
5. `await refreshPromise`.
6. Retry `apiClient(originalRequest)` exactly once.

### C. Login & Register Lifecycle
- `loginUser(email, password)`:
  1. Calls `authApi.login(email, password)`.
  2. On success: `setSessionHint()`, `useAuthStore.getState().setUser(user)`, return `user`.
  3. On failure: throw error to form (form displays `getApiErrorMessage`).
- `registerUser(name, email, password, timezone)`:
  1. Calls `authApi.register(name, email, password, timezone)`.
  2. On success: `setSessionHint()`, `useAuthStore.getState().setUser(user)`, return `user`.
  3. On failure: throw error to form.

### D. Logout Lifecycle (`logoutUser()`)
1. Guard/UI disables the Logout button while pending.
2. Call `await authApi.logout()` inside `try / finally`.
3. In `finally` (**always runs**, even if `POST /api/v1/auth/logout` fails with `500`, timeout, or offline network error):
   - `clearSessionHint()`.
   - `useAuthStore.getState().clearSession()` (`user: null`, `status: "unauthenticated"`).
4. Caller (`TodayPage`) navigates to `/login` with `{ replace: true }`.
5. **Known behavior if server logout failed:** Client immediately behaves as logged out; if the browser is offline, the `HttpOnly` refresh cookie cannot be cleared/revoked server-side until connectivity returns or the token expires naturally. Return a boolean or optional error status if we want `TodayPage` to display a subtle notice or silently proceed to `/login` (plan defaults to silent local clear + redirect, logging a dev warning via `console.warn` without any token/secret data).

---

## 6. Step-by-Step Implementation Plan (Remaining Steps)

*(Steps 1 and 2 from the earlier plan are already committed; Step 3 draft is uncommitted in the working tree.)*

1. **Install `zustand`** *(approved; run after final plan approval)*:
   - Run `cd frontend && npm install zustand`.
   - Inspect `package.json` / `package-lock.json` diff.
2. **Refine `apiClient.ts` for Zustand sync & skip flag:**
   - Replace `setUnauthorizedHandler` with `setAuthHandlers({ onRefreshSuccess, onUnauthorized })`.
   - Add `_skipAuthRefresh?: boolean` to `RetryableRequestConfig`.
   - Read `{ user }` from `POST /api/v1/auth/refresh` and pass to `onRefreshSuccess`.
   - Only invoke `onUnauthorized` when refresh fails with HTTP `401` (not transient network/`429`/`5xx` errors).
   - Keep `apiError.ts` as-is (verify no changes needed).
3. **Update `authApi.ts`:**
   - Add `timezone: string` parameter to `register(name, email, password, timezone)`.
   - Add optional `getMe(options?: { skipAuthRefresh?: boolean })` passing `_skipAuthRefresh` via typed config (no `any`).
   - Add `detectUserTimezone()` helper (using `Intl.DateTimeFormat().resolvedOptions().timeZone`, validated via `Intl.DateTimeFormat("en", { timeZone })`, fallback `"UTC"`).
4. **Create `frontend/src/features/auth/authStore.ts` and remove unused `useAuth.ts`:**
   - Pure Zustand store with `user: User | null`, `status: AuthStatus`, `initError: string | null`, actions `setUser`, `setStatus`, `setInitError`, `clearSession`, and exported selectors `selectIsAuthenticated`, `selectIsInitializing`, `selectIsInitError`.
   - Zero Axios/API imports.
   - Re-verify there are zero references to `useAuth.ts`, then delete the empty placeholder file.
5. **Create `frontend/src/features/auth/authSession.ts`:**
   - Safe `localStorage` session hint helpers (`try/catch`), updated on login/register/refresh success and cleared on logout and definitive `401` refresh failure (never treated as auth proof).
   - Idempotent `registerAuthHandlers()` wired to `apiClient.setAuthHandlers`.
   - `initializeAuth()` with module-level `initPromise` (`StrictMode` safe), session-hint check, and retryable `"error"` state on `429`/network/`5xx` failures (preserving hint).
   - `loginUser`, `registerUser`, `logoutUser` coordinating `authApi` ↔ `useAuthStore.getState()`.
6. **Create `RouteGuards.tsx`, update `TodayPage.tsx`, and wire `App.tsx`:**
   - `ProtectedRoute` and `GuestRoute` read `useAuthStore(selectIsInitializing)`, `useAuthStore(selectIsInitError)`, and `useAuthStore(selectIsAuthenticated)`.
   - Accessible loading screen (`role="status"`, `aria-live="polite"`) while initializing.
   - Accessible retryable error screen (`role="alert"`) displaying `initError` and a keyboard-operable **Retry** button calling `initializeAuth()` when `status === "error"`.
   - `TodayPage.tsx`: minimal greeting showing `user.name`, `user.email`, `user.timezone`, and a Logout button calling `logoutUser()` + navigating to `/login`.
   - `App.tsx`: call `initializeAuth()` in `useEffect` on mount; configure `GuestRoute` (`/login`, `/register`), `ProtectedRoute` (`/`), and `*` → `/`.
7. **Connect `LoginPage.tsx` and `RegisterPage.tsx`:**
   - Call `loginUser` / `registerUser` (with `detectUserTimezone()`) inside async `onSubmit`.
   - Show `submitError` in accessible `role="alert"` box using `getApiErrorMessage`.
   - Disable submit button and show `"Signing in..."` / `"Creating account..."` while `isSubmitting`.
   - Honor `location.state?.from` on login only when it is a safe internal relative path (starts with `/` and not `//`).
   - Resolve the 2 pre-existing ESLint `_data` unused-var errors naturally.

---

## 7. Error Handling & Edge Cases

| Case | Expected behavior |
| --- | --- |
| **First visit (logged out, no hint)** | `GET /api/v1/auth/me` with `_skipAuthRefresh: true` returns `401` → store transitions to `unauthenticated`; **zero** `/api/v1/auth/refresh` calls. |
| **Reload with valid `accessToken` cookie** | `GET /api/v1/auth/me` returns `200 { user }` → store becomes `authenticated` (even if `localStorage` hint was cleared). |
| **Reload with expired `accessToken` + valid `refreshToken` + hint** | `GET /api/v1/auth/me` `401` → single-flight `POST /api/v1/auth/refresh` returns `200 { user }` → `onRefreshSuccess(user)` syncs store → retries `GET /api/v1/auth/me` → stays logged in. |
| **Reload with expired `refreshToken` + stale hint** | `GET /api/v1/auth/me` `401` → `POST /api/v1/auth/refresh` `401` → `onUnauthorized()` clears hint & store → redirects to `/login`. |
| **React `StrictMode` double mount in dev** | Shared `initPromise` prevents duplicate `GET /api/v1/auth/me` and duplicate refresh requests. |
| **Multiple concurrent `401`s while logged in** | Shared `refreshPromise` triggers exactly **one** `POST /api/v1/auth/refresh`; all queued requests retry once after success. |
| **Refresh fails with `429`, offline/network, or `5xx` during bootstrap** | Preserves the session hint; transitions store to `status: "error"` with `initError` message and displays an inline **Retry** button (never transitions to `"unauthenticated"` on temporary failures). |
| **Refresh fails with `429` or network error during active session** | Preserves session hint and current auth state; rejects original request so the caller can show a temporary error without logging the user out. |
| **Logout fails (offline / `500`)** | `finally` still clears session hint & Zustand store and navigates to `/login`. |
| **Malformed `localStorage` / blocked storage** | Hint helpers wrapped in `try/catch`; safely fall back to `"no hint"` (`false`). |
| **`401` on `/api/v1/auth/login` or `/api/v1/auth/register`** | Excluded from refresh interceptor; displays `"Invalid email or password"` or server message in `role="alert"`. |
| **`409` duplicate email / `429` rate limit / `400` Zod** | Handled by `getApiErrorMessage()` (supports both current `{ error: string | object }` and target `{ error: { code, message } }`). |
| **Open redirect via `state.from`** | Validate `from` starts with `/` and not `//` before navigating; otherwise default to `/`. |
| **XSS / token exposure** | No JWTs or secrets are ever read or stored in JS or `localStorage`; only a `"1"` boolean hint is stored. |

---

## 8. Testing & Verification Strategy

Frontend automated tests are optional per `AGENT.md` (and no test runner is currently installed in `frontend/`). We will **not** add test dependencies in this task.

1. **Automated checks:**
   - `cd frontend && npm run build` (`tsc -b && vite build` — checks strict TypeScript rules including `verbatimModuleSyntax` and `erasableSyntaxOnly`).
   - `cd frontend && npm run lint` (ESLint must pass with **0 errors**, including `react-hooks` and `react-refresh`).
2. **Manual verification checklist** *(with PostgreSQL + backend running)*:
   - Logged-out load of `/` → Network tab shows **one** `GET /api/v1/auth/me` (`401`) and **zero** `POST /api/v1/auth/refresh`, then redirects to `/login`.
   - Register new account → verify payload includes valid IANA `timezone`, sets hint + HttpOnly cookies, redirects to `/`.
   - Register duplicate email → `409` error shown in `role="alert"`.
   - Log out → `POST /api/v1/auth/logout` returns `204`, hint cleared, redirects to `/login`; reloading `/` makes zero `/api/v1/auth/refresh` calls.
   - Disconnect backend and click Logout → UI still clears session and redirects to `/login`.
   - Wrong password login → `401` error shown; no refresh attempted.
   - Valid login → redirects to `/`; reloading `/` restores session.
   - Delete only `accessToken` cookie in DevTools (keep `refreshToken` + hint) and reload `/` → single `POST /api/v1/auth/refresh` succeeds, Zustand updates with refreshed `user`, user stays on `/`.
   - Trigger two parallel authenticated requests with expired `accessToken` → verify only **one** `POST /api/v1/auth/refresh` fires.
   - Delete both cookies while keeping hint and reload `/` → `POST /api/v1/auth/refresh` `401` clears hint + redirects to `/login`.
   - Visit `/login` or `/register` while authenticated → redirects to `/`.
   - Stop backend (or trigger `429`) and reload `/` while hint exists → verify inline retryable error screen (`role="alert"`) appears, hint is preserved, and clicking **Retry** after restarting backend restores the session.
   - Stop backend during login/register/active request → friendly network error shown, no crashes.
   - Keyboard navigation & visible focus on forms and Logout button.

---

## 9. Acceptance Criteria

- [ ] `zustand` is installed via `cd frontend && npm install zustand`, with no other new dependencies.
- [ ] `authStore.ts` holds only client-side state (`user`, `status`, `initError`) and synchronous actions—no Axios or `authApi` imports; unused `useAuth.ts` placeholder is removed after re-checking references.
- [ ] `apiClient.ts` has zero circular imports, runs a single-flight `401` refresh queue, retries failed requests at most once, skips `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/refresh`, `/api/v1/auth/logout` and `_skipAuthRefresh` requests, and syncs Zustand on refresh success (`user`) and definitive `401` failure.
- [ ] Non-secret `localStorage` session hint is updated on login/register/refresh success, cleared on logout and definitive `401` refresh failure, and never treated as authentication proof.
- [ ] `initializeAuth()` handles `StrictMode` double-mount without duplicate `GET /api/v1/auth/me` requests, skips `POST /api/v1/auth/refresh` when no session hint is present, and enters a retryable `"error"` state (preserving the hint) on `429`/network/`5xx` failures instead of transitioning to `"unauthenticated"`.
- [ ] `logoutUser()` clears local Zustand state and session hint even if `POST /api/v1/auth/logout` fails.
- [ ] `RouteGuards.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`, and `TodayPage.tsx` read Zustand directly and use `authSession.ts` actions.
- [ ] Backend code and API contract remain unchanged.
- [ ] `cd frontend && npm run build` and `cd frontend && npm run lint` pass with **0 errors**.

---

## 10. Confirmed Decisions & Remaining Risks

### Confirmed Decisions
- **Session hint (`localStorage`):** Approved non-secret boolean hint (`"1"`) updated after successful login/register/refresh, cleared on logout and definitive `401` refresh failure, and **never** treated as authentication proof.
- **`useAuth.ts`:** Approved for deletion during implementation after re-checking references (currently 0 references in `frontend/src/`).
- **Bootstrap temporary errors (`429` / network / `5xx`):** Separate retryable `"error"` state preserving the session hint and showing an inline **Retry** button (never automatically transitioning to `"unauthenticated"`).
- **`zustand` dependency:** Approved (`cd frontend && npm install zustand` during implementation).

### Remaining Risks & Notes
- **Session hint edge case:** If a user clears `localStorage` (without clearing cookies) after the 15-minute `accessToken` expires while the 7-day `refreshToken` is still valid, they will be redirected to `/login` instead of silently refreshing. (Future backend improvement: return distinct `NO_SESSION` vs `TOKEN_EXPIRED` error codes or a non-HttpOnly indicator cookie.)
- **Uncommitted Step 3 files:** `frontend/src/shared/utils/apiClient.ts` and `frontend/src/shared/utils/apiError.ts` already exist uncommitted in the working tree. After approval, Step 2 of this plan will refine `apiClient.ts` in place rather than rewriting from scratch.
- **Backend `.env` / `.env.example` (outside scope):** Remember `backend/.env.example` still lists `SESSION_SECRET` instead of `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` and `backend/.env` may have trailing whitespace before `=`. Must be working for manual end-to-end tests.
