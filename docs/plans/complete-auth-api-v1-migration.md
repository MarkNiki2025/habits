# Plan: Complete Auth Migration to /api/v1

## Objective

Complete and verify the auth API migration from `/auth` to `/api/v1/auth/*`, ensuring backend routes, frontend Axios calls, Vite/Nginx proxies, HttpOnly cookies, refresh/logout behavior, and integration tests agree on one canonical prefix.

## Analysis findings

- Backend mounts canonical auth routes under `/api/v1/auth/*`.
- Legacy `/auth` mounts are not present in the current `backend/src/app.ts`.
- Frontend auth API and Axios refresh calls use `/api/v1/auth/*`.
- Vite proxies `/api/v1` to `http://localhost:4000`.
- Nginx proxies `/api/v1/` to backend:4000 while preserving the request URI.
- Auth uses HttpOnly `accessToken` and `refreshToken` cookies.
- Frontend plan/docs still describe or assume some older contracts and may need synchronization.

## Options

### A. Remove legacy and verify canonical contract (recommended)

Use `/api/v1/auth/*` only and verify it end-to-end.

Advantages:

- One source of truth.
- No duplicate route/security/error contracts.
- Easier proxy and frontend configuration.

Risks:

- Older clients break; migration is intentionally complete rather than temporary.

### B. Temporary dual routes

Keep `/auth` compatibility while migrating clients.

Advantages:

- Graceful old-client migration.

Risks:

- Duplicate contracts and security/rate-limit surfaces.
- More code and tests.

### C. Permanent dual routes

Maintain both prefixes indefinitely.

Not recommended: ongoing maintenance and ambiguity.

## Implementation scope

1. Verify and, if needed, tighten auth mounts/rate-limit mounting.
2. Align frontend auth API/interceptor endpoint exclusions and refresh URL.
3. Align Vite and Nginx proxy behavior for `/api/v1`.
4. Update stale auth plan/docs to canonical `/api/v1/auth/*` and current cookie/error contracts.
5. Add focused backend integration tests:
   - register/login/me/refresh/logout canonical routes;
   - HttpOnly cookie presence/attributes;
   - legacy `/auth/*` returns 404;
   - refresh rotation and invalid/expired refresh behavior;
   - proxy-independent route behavior.

Frontend build/proxy review:

- Run frontend build.
- Verify no `/auth` runtime references remain.
- Verify Vite/Nginx proxy scope includes `/api/v1`.
- Keep cookie behavior same-origin in dev/proxy and production proxy deployment.

## Risks and constraints

- Do not weaken HttpOnly or cookie handling.
- Preserve JWT generation/verification and refresh rotation.
- Legacy removal can break external clients; this plan assumes canonical-only migration.
- Production cookie `Secure`, `SameSite`, domain, proxy TLS, and cross-origin deployment need environment-specific verification.
- Existing auth docs/contracts may be stale and must not be treated as runtime truth.

## Acceptance criteria

- `/api/v1/auth/*` is the only runtime auth prefix.
- Frontend and proxies use `/api/v1`.
- No legacy `/auth/*` runtime mount or frontend runtime call remains.
- Auth integration tests pass for the required flows.
- Frontend build passes.
- Backend build/tests pass.
- Canonical cookie and error behavior is documented/verified.
