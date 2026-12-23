# Frontend Authentication & Authorization Plan

## Decisions

- **Access token storage:** memory only; restore sessions on page load via `POST /auth/refresh` + `GET /auth/me`.
- **Committee users:** minimal `/committee` placeholder page showing name/role and a logout button (to be replaced by the real waiting/voting UI later).
- **Language:** English only.
- **Backend:** no changes needed. Auth endpoints and role protection already exist.

## Backend contract

- `POST /auth/login` — body `{ username, password }`; returns `{ accessToken }`; sets `refreshToken` httpOnly cookie (`Path=/auth`).
- `POST /auth/refresh` — reads refresh cookie; returns `{ accessToken }`.
- `POST /auth/logout` — clears refresh cookie; returns `204`.
- `GET /auth/me` — requires `Authorization: Bearer <accessToken>`; returns committee DTO:
  `id`, `username`, `firstName`, `lastName`, `role` (`ADMIN` | `COMMITTEE`), `isActive`, `createdAt`.
- `/api/trainee/*` and `/api/committee/*` require a Bearer token and role `ADMIN`.

## Implementation phases

### Phase 1 — Auth foundation (types, schema, API, token handling)

- [x] Add `src/types/auth.ts`: `LoginInput`, `AuthResponse` (`{ accessToken }`), and a session user type sharing/matching the `Judge` user shape.
- [x] Add `src/schemas/auth.ts`: Zod login schema mirroring backend rules (`username` trimmed non-empty, `password` non-empty).
- [x] Add `src/auth/session.ts` (no React): in-memory access token accessor plus session-expired listener hook.
- [x] Extend `src/api.ts`:
  - `login`, `refreshAccessToken`, `logout`, `getCurrentUser` functions.
  - Attach `Authorization: Bearer <token>` to protected requests.
  - On `401` from protected requests, do a single-flight refresh, then retry the original request once.
  - Exclude `/auth/login` and `/auth/refresh` from automatic refresh/retry.
  - On refresh failure, clear the token and notify the session-expired listener.

### Phase 2 — Auth state and route guards

- [ ] Add `src/auth/AuthProvider.tsx` + `src/auth/useAuth.ts`:
  - Context exposes `status` (`loading | authenticated | anonymous`), `user`, `login`, `logout`.
  - On mount: attempt `refresh` then `getCurrentUser` to restore session.
  - `login`: call API login, store token, fetch current user, update state.
  - `logout`: call API logout, clear token/user regardless of request outcome.
  - Listen for session expiry and clear user state.
- [ ] Add `src/auth/RequireAuth.tsx` and `src/auth/RequireRole.tsx`:
  - `RequireAuth`: full-page loading spinner while bootstrapping; redirect anonymous users to `/login` preserving intended destination in `state.from`.
  - `RequireRole`: redirect/forbid authenticated users whose role is not allowed.
- [ ] Add role home helper (`ADMIN` → `/admin/trainees`, `COMMITTEE` → `/committee`).

### Phase 3 — Login page, placeholder page, and routes

- [ ] Add `src/pages/LoginPage.tsx`:
  - Existing visual language (navy/gold, `BrandMark`, `Panel`, `TextField`, `PasswordField`, `Alert`, `Button`).
  - `useZodForm` + login schema; show API errors (“Invalid username or password”, “Account is inactive”).
  - Already-authenticated users redirect to their role home.
  - After login, redirect `ADMIN` to preserved admin destination or `/admin/trainees`; `COMMITTEE` to `/committee`.
- [ ] Add `src/pages/committee/CommitteeHomePage.tsx` placeholder showing the user's name, role, and logout button.
- [ ] Add `src/pages/Forbidden.tsx`.
- [ ] Update `src/App.tsx`:
  - Wrap router in `AuthProvider` (or wrap `App` in `main.tsx`).
  - Add public `/login` route.
  - Guard `/admin` with `RequireAuth` + `RequireRole role="ADMIN"`.
  - Add `/committee` guarded by `RequireAuth` + `RequireRole role="COMMITTEE"`.
  - Update `/` redirect to depend on auth state/role.
  - Keep `*` → `NotFound`; ensure NotFound back link respects role/auth.

### Phase 4 — Admin shell integration

- [ ] Update `AdminLayout` to show the logged-in user (avatar, name, role badge) and a logout button on desktop and mobile.
- [ ] On logout, clear session and navigate to `/login`.
- [ ] Show a “session expired” notice on `/login` when redirected due to expired/revoked session.
- [ ] Ensure `403` responses from the API are handled gracefully (alert/message, no crash).

### Phase 5 — Verification

- [ ] `npm run lint` and `npm run build`.
- [ ] Manual checks with Docker Compose:
  - Login as admin → `/admin/trainees`.
  - Reload preserves session via refresh cookie; protected API calls carry Bearer token.
  - Logout clears session and lands on `/login`.
  - Committee account can log in but is redirected away from `/admin/*`.
  - Invalid credentials/inactive account show clear errors.
  - Unauthenticated admin URL redirects to `/login` and returns to intended page after login.
