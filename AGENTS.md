# AGENTS.md

## Project

Competition voting platform: React 19 + Vite + Tailwind v4 frontend, Express 5 + TypeScript backend, PostgreSQL 17. Run everything through Docker Compose from the repo root; backend dependencies are installed on the host with `npm` (see Setup), and no local PostgreSQL install is required.

Services: frontend `:5173`, backend `:3000`, postgres `:5432` (containers use `node:24-alpine` / `postgres:17`).

## Product description

### 1. Main idea

A real-time voting web app for a public speaking competition organized at CMC (Cité des métiers et compétences). Each trainee gives a speech, and a committee of English teachers votes on each trainee using 5 criteria:

- Fluency and Pronunciation
- Body language
- Content and relevance
- Organization
- Confidence

#### Scoring rules

- Each criterion is scored as an integer from 0 to 20.
- Raw judge score (out of 20) = (sum of that judge's criterion points for the trainee) / (number of criteria scored, i.e. 5). Display score = that raw average rounded half-up to a whole number (`Math.floor(rawScore + 0.5)`).
- Raw trainee total (out of 100) = (sum of all criterion points from every snapshot judge for that trainee) / (number of snapshot judges). This is equivalent to `sum(rawJudgeScore * 5) / number of snapshot judges`. Display total = that raw total rounded half-up to a whole number (`Math.floor(rawTotal + 0.5)`).
- Example: with raw judge scores 16, 14, 15, 17, 13 the total is `(16+14+15+17+13) * 5 / 5 = 75/100`.
- The total is always out of 100, whatever the number of snapshot judges. Scoring uses raw values server-side; rounding is only for displayed DTO fields.

Everything is controlled live by the admin and shown on a big screen in the conference room: the current trainee, each judge's score, the total result, then a "Judges' deliberation" phase, and finally the official ranking and winners.

### 2. Users and roles

- Admin: also a committee member, so he can vote like the others. In addition, he manages trainees and committee accounts, controls the flow of the competition live, and sets the final ranking manually.
- Committee members (teachers): log in on their own phone or laptop and submit their votes.
- Audience: watches the main screen (no login, display only).

### 3. Pages and sections

#### Login page

- Username and password, shared by admin and committee.
- Redirects by role: admin to the admin dashboard, committee to the waiting/voting page.

#### Admin dashboard

- Overview of the competition status (current trainee, who has voted).
- Trainees CRUD: add, edit, delete, list (first name, last name, pole, field, academic year, photo).
- Committee CRUD: add, edit, delete, list (first name, last name, username, password, active/inactive).
- Competition control panel:
  - "Choose the next trainee" list with a Vote button to open voting for that trainee.
  - Buttons to control the main screen: Show scores, Show total result, Next trainee.
  - After the last trainee: a "Start deliberation" button that switches the main screen to the Judges' deliberation page.
- Admin voting: the admin has access to the same voting form as the committee members (he is a judge too).

#### Final ranking page (admin only)

- Needed because several trainees can get the same total score, so the ranking can't be computed automatically.
- Lists all trainees with their total scores, sorted by score by default.
- Admin manually sets the final rank of each trainee (e.g. drag and drop or rank inputs), especially to resolve ties, then saves.
- A "Show final ranking" / "Show winners" button publishes the result to the main screen.

#### Committee pages

- Waiting page: "Wait for the admin to choose a trainee".
- Voting form: trainee info plus the 5 criteria (0 to 20 each), with a Submit button and the computed average shown before submitting.
- "Voted" confirmation state.
- "You're done" page at the end of the competition.

#### Main screen (conference room display, read-only, real-time)

- Page 1: current trainee (image, full name, field).
- Page 2: score given by each judge (out of 20), displayed as a horizontal bar chart (one bar per judge, labeled with name and score).
- Page 3: total result out of 100 (e.g. 75/100).
- Judges' deliberation page: shown after the last trainee has performed, with a message like "The committee is deliberating", while the admin sets the final ranking.
- Final page: official ranking of all trainees and the winners (as set by the admin).
- The screen updates automatically when the admin takes an action (no manual refresh).

### Design requirements

- Elegant and formal mood, like an awards ceremony.
- Responsive: desktop and mobile for all screens, including login.
- Large, readable typography for the main screen.

## Git workflow

- Never make changes on `main`. Before starting a new feature, check the current branch; if not already on a feature branch, create and switch to a new one first.
- Do not commit changes until the user has reviewed the code.

## Setup and commands

- First run: `cp env/.env.example env/.env`, then `make up`.
- Every raw Compose command needs `--env-file env/.env`; Makefile targets already add it:
  `docker compose --env-file env/.env up -d --build`.
- Source edits hot-reload: Compose bind-mounts `./frontend` and `./backend` into `/app`, and both run watch-mode dev servers. Rebuild only after changing dependencies or Dockerfiles. The README note saying source changes require a rebuild is stale.
- The frontend still masks `/app/node_modules` with an anonymous volume, so frontend scripts run in the container. The backend no longer masks it: install backend dependencies on the host (`cd backend && npm install`) and they are bind-mounted into the container. Recreate the backend container once if it was created with the old anonymous volume.
  `docker compose --env-file env/.env exec frontend npm run lint`
  `docker compose --env-file env/.env exec frontend npm run build`
  `docker compose --env-file env/.env exec backend npm run build`
- Verification: frontend `npm run lint` then `npm run build` (`tsc -b && vite build`); backend `npm run build` (`tsc` to `dist/`). Neither package has tests, and there is no CI configuration.
- After changing Compose env/compose config, run `docker compose --env-file env/.env up -d` to recreate affected containers. Run `npm run build` inside the containers (host builds can hit root-owned `dist/` permissions).
- For ad-hoc commands use `docker compose --env-file env/.env exec <service> sh -c '...'` or `make shell` (interactive menu).
- Validate `database/init/schema.sql` against a fresh/temporary database before resetting the shared `postgres_data` volume.

## Entrypoints and conventions

### Active voting backend workflow

- The backend competition REST API (12 endpoints, `.opencode/plans/voting-backend-api.md`) is implemented in vertical slices: route → controller → Zod validation → service → repository, with types/mappers extended only as needed. All voting routes live under `/api/voting` behind `authenticate`, with admin-only `authorize('ADMIN')` except `GET /state` and `PUT /votes/current` (ADMIN + COMMITTEE).
- Endpoints: `POST /start` (201; creates `ACTIVE`/`WAITING`, snapshots active judges and all trainees), `POST /stop` (any active stage → `STOPPED`/`WAITING`, record kept), `POST /trainees/:traineeId/open` (`WAITING` → `VOTING`), `PUT /votes/current` (upsert/replace own vote while `VOTING`), `POST /reveal-scores` (`VOTING` → `SCORES` after every snapshot judge votes), `POST /reveal-total` (`SCORES` → `TOTAL`), `POST /next-trainee` (`TOTAL` → marks trainee completed and returns to `WAITING`), `POST /deliberation` (all snapshot trainees completed → `DELIBERATION`), `PUT /ranking` (save draft permutation during `DELIBERATION`), `POST /publish-ranking` (complete unique ranking → `FINAL`, sets `published_at`), `POST /end` (`FINAL` → `COMPLETED`, sets `ended_at`), and `GET /state`.
- State-changing voting operations lock the active competition row (`SELECT ... FOR UPDATE`) inside a transaction, enforce the stage guard, then update. Mutations return the caller's role-filtered state (`201` for `start`, `200` otherwise); admin idle state is `{ competition: null }`. Committee `GET /state` returns idle unless the latest competition (highest `id`) is `COMPLETED`, in which case it returns the completed done snapshot.
- Controllers stay try/catch-free and throw existing `HttpError`s: `400` validation/bad input or ranking not an exact snapshot permutation, `409` invalid stage/state transition or missing precondition (active competition, missing voters, incomplete ranking), `403` when caller is not a snapshot judge. Unknown/non-snapshot trainee open returns `404`.
- After every committed voting mutation controller (`start`, `stop`, `open`, `votes/current`, `reveal-scores`, `reveal-total`, `next-trainee`, `deliberation`, `ranking`, `publish-ranking`, `end`), `broadcastCompetitionState()` pushes per-user role-filtered `competition:state` snapshots and public `display:state`; failed validations/transitions never broadcast.
- Scoring math stays server-side. DTO display fields are rounded half-up to whole numbers; raw values remain internal for ordering. Criteria are returned ordered by `criteria.position`. Committee snapshots never include score values/totals/results/ranking; admin snapshots show only who voted until reveal, then revealed per-judge scores in `SCORES`/`TOTAL`, rounded total in `TOTAL`, and sorted `results` plus draft/published `ranking` in `DELIBERATION`/`FINAL`.

### Existing structure

- Backend entrypoint is `backend/src/server.ts` (listens on `0.0.0.0:3000`); it imports the Express app default export from `backend/src/index.ts`.
- Backend is ESM `NodeNext`: relative imports need a `.js` extension even from `.ts` files (e.g. `import app from "./index.js"`), and `verbatimModuleSyntax` requires `import { type Request } from 'express'`-style type imports.
- Frontend entrypoint is `frontend/src/main.tsx` → `frontend/src/App.tsx`. Tailwind is wired through `@tailwindcss/vite` and imported in `src/index.css`; React Router v8 is set up in `src/App.tsx` as a data router (`createBrowserRouter` from `react-router`, `RouterProvider` from `react-router/dom`) with the route table defined there.
- `backend/src/db.ts` exposes a `pg` `Pool` from `DATABASE_URL` (Compose sets it on the backend service); `frontend/src/api.ts` is the typed fetch wrapper (`credentials: 'include'`). Layers: `routes/` → `controllers/` → `services/` → `repositories/`, with row/DTO types in `types/`, snake_case→camelCase mapping in `mappers/`, Zod request validation in `validations/` applied through `middlewares/validation.middleware.ts` (`validateBody` and `validateParams`), and pg error matching in `utils/helpers.ts` backed by `constants.ts`. Controllers contain no try/catch: errors extend `HttpError` (`bad-request.error.ts`, `unauthorized.error.ts`, `not-found.error.ts`, `conflict.error.ts`, `forbidden.error.ts`, `duplicate-trainee.error.ts`) and are formatted by the global `middlewares/error.middleware.ts` registered after the routes, which returns JSON and maps unknown errors to 500. `GET /api/trainee` returns all trainees; `GET /api/trainee/:id` returns one (404 if missing, 400 if the id is not a positive integer); `POST /api/trainee` creates one from a camelCase JSON body (`firstName`, `lastName`, `fieldOfStudy`, `pole`, `academicYear`) and returns 201, or 409 when a trainee with identical values in all data columns already exists (compared case-insensitively; enforced by the `trainees_unique_data` unique index, with PostgreSQL error 23505 mapped to 409). `PUT /api/trainee/:id` replaces all fields using the same body shape and returns 200, or 400 (bad id/body), 404 (missing), 409 (would duplicate another trainee). `DELETE /api/trainee/:id` returns 204, or 400 (bad id), 404 (missing); related votes are removed by the `votes` foreign key cascade. Trainees include `photoUrl` (`null` when absent). `POST /api/trainee` and `PUT /api/trainee/:id` also accept optional `multipart/form-data` with a `photo` file (JPEG/PNG/WebP, max 5 MB; files are resized in the browser to max 1200 px) and, on update, `removePhoto=true`; JSON requests still work and an update without a file keeps the existing photo. Files are saved under `backend/uploads/trainees/<uuid>.<ext>` (host bind mount, gitignored) and served publicly at `/uploads` with `nosniff` so the display screen can load them; replaced, removed, deleted, and failed-create files are unlinked. Committee reads at `/api/committee` include both `COMMITTEE` and `ADMIN` users (the admin can vote) and return `role` in the DTO; create always inserts role `COMMITTEE` and takes `username`, `password`, `firstName`, `lastName`, optional `isActive`; update replaces all fields with an optional `password`; update/delete are committee-only and return 403 for the admin; API create/update hash passwords with bcrypt (12 salt rounds) and never return them; duplicate usernames return 409, and deleting a committee referenced by votes returns 409.
- `env/.env` is gitignored (`env/.env.example` is the tracked template). Compose consumes `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CLIENT_ORIGINS`, and `VITE_SERVER_URL`, and derives the backend's `DATABASE_URL` from the database values; `DB_HOST=localhost` is for host-side clients, while code inside containers must use hostname `postgres`. `CLIENT_ORIGINS` is a comma-separated list of allowed browser origins shared by Express and Socket.IO CORS (default `http://localhost:5173`); `VITE_SERVER_URL` (`http://localhost:3000` by default) is passed into the frontend container, and `frontend/src/config.ts` derives `SERVER_BASE_URL` from it plus `API_BASE_URL = SERVER_BASE_URL + "/api"`. For LAN devices, set `VITE_SERVER_URL` to the machine's backend address and include the frontend LAN origin in `CLIENT_ORIGINS`.
- Real-time: `backend/src/socket/index.ts` exports `initSocket(httpServer)`/`getIo()` and registers `/competition` (`competition.handlers.ts`: handshake `auth.token` verified with `getCurrentUser`, rejects invalid/inactive, emits `competition:state` using `getVotingState`) and public `/display` (`display.handlers.ts`: emits `display:state` from `getDisplayVotingState`, public/published data only). `broadcast.ts` pushes state after committed mutations. `frontend/src/lib/socket.ts` exports `createCompetitionSocket()` (dynamic Bearer token) and `createDisplaySocket()`; no client-to-server mutation events exist. `CompetitionProvider`/`useCompetition` handle REST `GET /api/voting/state` fallback, token refresh/reconnect, connection status, and all voting mutations (`start`, `stop`, `openTrainee`, `submitVote`, `revealScores`, `revealTotal`, `nextTrainee`, `startDeliberation`, `saveRanking`, `publishRanking`); `useDisplayCompetition` handles `/display` reconnect.

## Authentication

- `JWT_SECRET` is required. `backend/src/utils/token.ts` throws when it is missing, and Compose refuses to start without it (`${JWT_SECRET:?JWT_SECRET environment variable is required}`). There is no development fallback.
- Tokens are HS256 JWTs signed with `jsonwebtoken`. Access tokens last 8 hours and are returned as JSON `{ accessToken }`. Refresh tokens last 10 days and are sent only in the `refreshToken` `httpOnly` cookie (`SameSite=Lax`, `Path=/auth`, `Secure` when `NODE_ENV=production`).
- `POST /auth/login` validates `username`/`password` (`validations/auth.validation.ts`), verifies the bcrypt hash, rejects inactive users with 401, returns an access token, and sets the refresh cookie.
- `POST /auth/refresh` reads the refresh cookie, verifies its signature, expiry, and token type, checks that the user still exists and is active, and returns a new access token. It does not rotate the refresh cookie.
- `POST /auth/logout` clears the refresh cookie and returns 204. Refresh tokens are stateless JWTs, so a copied token remains valid until its 10-day expiry.
- `GET /auth/me` is protected by `middlewares/auth.middleware.ts` (`authenticate`). It expects `Authorization: Bearer <accessToken>`, verifies the access token and active user, attaches the committee DTO to `req.user` (typed via `types/auth.types.ts`), and returns that profile. Missing/invalid tokens and inactive users return 401.
- Auth routes are registered directly in `backend/src/index.ts` rather than through a router. Passwords are hashed with bcrypt (12 salt rounds) in `utils/password.ts`, and `verifyPassword` accepts only bcrypt hashes; `bcrypt`, `jsonwebtoken`, and their type packages are backend dependencies.

### Frontend authentication

- Auth client lives in `frontend/src/auth/`: `session.ts` keeps the access token in memory only (never `localStorage`/`sessionStorage`) plus a session-expired listener; `AuthContext.ts`, `AuthProvider.tsx`, and `useAuth.ts` expose `{ status: "loading" | "authenticated" | "anonymous", user, sessionExpired, login, logout }`. `AuthProvider` wraps `RouterProvider` in `src/App.tsx` and restores sessions on load via `POST /auth/refresh` then `GET /auth/me`; logout clears local state even if `POST /auth/logout` fails.
- `frontend/src/api.ts` sends `credentials: "include"`; it resolves `/auth/*` against `SERVER_BASE_URL` (from `VITE_SERVER_URL`) while endpoints such as `/trainee` use `API_BASE_URL` (`SERVER_BASE_URL + "/api"`). It attaches `Authorization: Bearer <token>` to protected requests, retries a `401` once after a single-flight `refreshAccessToken()` (deduplicating concurrent refreshes), skips auto-refresh for `/auth/login`, `/auth/refresh`, and `/auth/logout`, and notifies `AuthProvider` when refresh fails during an active session.
- Auth types and schemas mirror the backend: `src/types/auth.ts` (`LoginInput`, `AuthResponse`, `AuthUser = Judge`) and `src/schemas/auth.ts` (`loginFormSchema`). `LoginPage` uses `useZodForm` and shows API errors (invalid credentials, inactive account) plus a session-expired notice.
- Routes in `src/App.tsx`: `/login` and public `/display` are unauthenticated; `/admin/voting-dashboard` and `/admin/voting-dashboard/ranking` are standalone ADMIN pages guarded by `RequireActiveCompetition` (redirects to `/admin` when idle); `/admin`, `/admin/trainees*`, `/admin/judges*` are wrapped in `RequireNoActiveCompetition` + `AdminLayout` (redirect to the dashboard while a competition is active); `/committee` is wrapped with `RequireAuth` + `RequireRole role="COMMITTEE"` around state-driven `CommitteeHomePage`; `/` uses `RoleHomeRedirect`; `*` renders `NotFound` with an auth-aware back link. `RequireAuth` shows `AuthLoadingScreen` while restoring and redirects anonymous users to `/login` with `state.from`; `RequireRole` renders `Forbidden` on role mismatch. `roleHomePath` maps `ADMIN` → `/admin`, `COMMITTEE` → `/committee`.
- After login, `LoginPage` redirects by role: `ADMIN` returns to a preserved `/admin*` destination from `state.from` or `/admin`; `COMMITTEE` returns to a preserved `/committee*` destination or `/committee`. `OverviewPage` Start competition calls `POST /api/voting/start` and navigates to `/admin/voting-dashboard` (shows API errors). The dashboard and final ranking page share `CompetitionHeader` (connection badge, admin identity, sign out, Stop competition confirm dialog); the WAITING lobby lists snapshot trainees (photo/field/completed badges) and judges and, once every trainee is completed, offers Start deliberation. During DELIBERATION the dashboard `AdminDeliberationStage` shows the sorted results overview and links to the standalone `FinalRankingPage` (`/admin/voting-dashboard/ranking`), which supports drag-and-drop reorder + mobile up/down buttons, ranks `1..N`, Save draft (`PUT /api/voting/ranking`) with dirty/saved states, and "Show final ranking" with a confirmation dialog (`POST /api/voting/publish-ranking`) once a complete draft is saved; during FINAL the dashboard `AdminFinalStage` shows the published ranking preview and a confirmed End competition flow (`POST /api/voting/end` → redirect to `/admin`, setup unlocked), while `FinalRankingPage` becomes read-only/frozen with published feedback. `CommitteeHomePage` shows the waiting state ("Wait for the admin to choose a trainee"; idle after a stop), a locked state after scores are revealed, and a "You're done" state during DELIBERATION/FINAL/COMPLETED. `DisplayPage` shows standby/lobby waiting states with reconnect handling, the VOTING trainee page, the SCORES judge bar chart, the TOTAL result page, the DELIBERATION "The committee is deliberating" page, and the FINAL sequence (animated top-3 podium first, then full ordered ranking with top 3 highlighted; state-driven so refresh/reconnect recovers; keeps the published ranking after `end`, returns to standby on `stop`, and shows lobby on a new start; includes a fullscreen toggle, screen-reader stage announcements, and reduced-motion handling). `AdminLayout` shows the signed-in admin's avatar, name, username, role badge, and sign-out controls on the desktop sidebar and mobile header; Final ranking is not in the sidebar.
- Backend routes remain the source of truth: both `/api/trainee/*` and `/api/committee/*` currently require `authenticate` + `authorize('ADMIN')`, so committee tokens receive `403` from those APIs and the frontend role guards keep those pages admin-only.

## Database

- `database/init/schema.sql` is mounted into `/docker-entrypoint-initdb.d` and executes only when the `postgres_data` volume is first created.
- Schema edits do nothing to an existing database. Either apply them manually with `psql` / `make shell`, or reset destructively with `docker compose --env-file env/.env down -v` (deletes all local DB data).
- Data model: `users` (role `ADMIN`/`COMMITTEE`), `trainees` (with nullable `photo_url`), `criteria` (ordered by unique `position`), `competitions` (status `ACTIVE`/`COMPLETED`/`STOPPED`, stage `WAITING`/`VOTING`/`SCORES`/`TOTAL`/`DELIBERATION`/`FINAL`, at most one active via partial unique index), snapshot tables `competition_judges` and `competition_trainees` (`completed_at`), `votes` (one per competition + trainee + committee), `vote_details` (points 0–20 per criterion), and `competition_rankings` (unique rank per competition).
- `schema.sql` creates no seeded users (the old plaintext demo rows were removed); existing databases keep those rows until they are deleted or the volume is reset.

## Plans

- Feature design plans live in `.opencode/plans/`: `frontend-authentication.md` (implemented), `voting-competition.md` (updated 2027-01-01: Features 1–7 implemented and verified), and `voting-backend-api.md` (completed — all 12 REST endpoint slices implemented and end-to-end verified). Keep plans and this file updated as features land.

## Voting competition (Features 1–7 implemented)

The full design and feature plan are in `.opencode/plans/voting-competition.md`. Status: Feature 1 (live foundation, start/stop, lobby & standby), Feature 2 (open trainee + voting + display trainee page), Feature 3 (reveal scores + display bar chart), and Feature 4 (reveal total + next trainee + display total page) are implemented and verified — config/socket-CORS, `schema.sql`, all 12 `/api/voting` REST endpoints, authenticated `/competition` + public `/display` namespaces with broadcasts, competition/display providers, route guards, admin dashboard lobby, committee waiting page, and display standby/lobby; Feature 2 adds lobby Vote/open, shared `VotingForm` (ordered criteria, 0–20 whole numbers, live half-up average, submit/update), admin VOTING stage with trainee spotlight + admin form + live voter checklist (no values) + "Show scores" locked until all snapshot judges voted, committee voting view with trainee photo + "Vote recorded"/Edit before reveal, and display VOTING trainee page; Feature 3 adds the admin SCORES stage (`AdminScoresStage`: read-only revealed per-judge scores, voting locked), the committee locked/waiting state ("Votes are locked — waiting for the next speaker"), and the display SCORES horizontal bar chart (one labeled bar per judge, rounded /20); existing backend snapshots already provided admin/display `revealedScores` in `SCORES` and rejected post-reveal votes with 409, verified end-to-end. Committee snapshots stay value-free. Shared components live in `frontend/src/competition/` (`VotingForm`, `TraineePortrait`, `CompetitionHeader`, `AdminVotingStage`, `AdminScoresStage`, `AdminTotalStage`, `AdminDeliberationStage`, `AdminFinalStage`); Feature 4 adds "Show total" (`POST /api/voting/reveal-total`), the admin TOTAL stage with large rounded `/100` total, retained per-judge scores, and "Next trainee" (`POST /api/voting/next-trainee`), the lobby "Start deliberation" placeholder once all snapshot trainees are completed (action wired in Feature 5), the committee locked state for `SCORES`/`TOTAL`, and the display TOTAL page with large `/100` total plus compact per-judge scores; existing backend snapshots already provided rounded admin/display totals and updated completion flags on next-trainee, verified end-to-end. Feature 5 adds the working "Start deliberation" action (`POST /api/voting/deliberation`, blocked until every snapshot trainee is completed), `AdminDeliberationStage` with results overview and link to the standalone final ranking page, `FinalRankingPage` (drag-and-drop + mobile move buttons, ranks `1..N`, dirty/saved states, Save draft via `PUT /api/voting/ranking`), `CompetitionHeader` shared by dashboard and ranking pages, the committee "You're done" state for DELIBERATION/FINAL, and the display "The committee is deliberating" page; existing backend snapshots/broadcasts already provided admin sorted `results` and draft `ranking` in DELIBERATION, kept committee/display value-free (display shows no results or draft ranking), and persisted drafts across refresh/reconnect, verified end-to-end. Feature 6 adds the `publishRanking` mutation, the "Show final ranking" confirmation flow on `FinalRankingPage` (disabled until a complete draft is saved with no unsaved edits), frozen read-only FINAL ranking feedback, the dashboard `AdminFinalStage` published preview with disabled "End competition" placeholder, and the display FINAL podium animation then full ordered ranking with top-3 highlights; existing backend publish endpoint, completeness guard (`409` without saved complete ranking), FINAL freeze (`PUT /ranking` rejected), admin/display published snapshots, committee value-free state, and broadcasts already satisfied the feature and were verified end-to-end against an isolated temp database, including refresh/reconnect recovery. Feature 7 adds the `endCompetition` provider mutation and confirmed End competition flow on `AdminFinalStage` (redirect `/admin`, setup unlocked, new competition can start), double-submit guards across mutations/forms, and display fullscreen/stage-announcement/reduced-motion polish; verified existing backend end/stop broadcasts and state snapshots against an isolated temp database across every stage, plus invalid transitions, concurrent requests, empty roster start, unauthorized socket attempts, mid-vote reconnect, and backend restart recovery. All seven features are implemented and verified; work is delivered **one feature at a time**, each with backend changes, all affected frontend screens, backend build + frontend lint/build + end-to-end checks. The feature order was: 1) live foundation, start/stop, lobby & standby; 2) open trainee + voting + display trainee page; 3) reveal scores + display bar chart; 4) reveal total + next trainee + display total page; 5) deliberation + admin final ranking draft; 6) publish ranking + display podium/full ranking; 7) end competition, done states, hardening. Remaining items below are the agreed direction:

- **Schema (implemented in `schema.sql`; existing volumes need reset/manual SQL):** `competitions` (`status` `ACTIVE | COMPLETED | STOPPED`, `stage` `WAITING | VOTING | SCORES | TOTAL | DELIBERATION | FINAL`, one active via partial unique index), `competition_judges`, `competition_trainees` (`completed_at`), `competition_rankings` (unique rank per competition), `votes` scoped by `competition_id`, `criteria.position`, `trainees.photo_url`.
- **Flow rules:** admin picks any uncompleted trainee (no switching once voting opens); every snapshot judge must submit before scores can be revealed; judges can update their vote until reveal, which locks voting; deliberation only after all trainees are completed; ranking must cover all trainees with unique ranks and is frozen on publish; `End competition` completes, `Stop competition` aborts with record kept and unlocks setup.
- **Privacy:** role-filtered snapshots. Non-admin committee never receives score values; admin sees only who voted until reveal; public `/display` receives only revealed/public data.
- **Transport:** REST mutations under `/api/voting` with Zod + existing auth; Socket.IO namespaces `/competition` (JWT handshake auth, token refresh on reconnect) and public `/display` push full snapshots (`competition:state` / `display:state`). No mutations over sockets.
- **Scoring/display:** integer criterion points 0–20 in product order; server computes raw scores; UI rounds to whole numbers. Public `/display` is unauthenticated/fullscreen: standby → trainee → judge bar chart → total → deliberation → top-3 podium animation then full ranking.
- **Frontend routes/layout:** `/admin/voting-dashboard` and final ranking are standalone (not `AdminLayout`); remove Final ranking from sidebar; redirect active-competition setup routes (`/admin`, `/admin/trainees*`, `/admin/judges*`) to `/admin/voting-dashboard`; committee page is state-driven waiting/voting/voted/next/done; add public `/display`.
- **Photos:** trainee photo upload is implemented (`.opencode/plans/trainee-photo-upload.md`): optional multipart `photo`/`removePhoto` on trainee create/update, `multer` memory storage (host-installed dependency), browser-side resize (`frontend/src/lib/image.ts`), files in `backend/uploads/trainees/` served publicly at `/uploads`; `Avatar` supports `photoUrl` with initials fallback and `assetUrl()` resolves stored paths. Photos show in admin trainee list/form/overview and the live dashboard lobby; committee/display trainee screens should render `photoUrl` when added (DTOs already carry it).
- **Current state:** Features 1–7 are done (live foundation, lobby & standby; open trainee + voting on admin/committee/display; reveal scores with admin read-only scores, committee locked state, and display bar chart; reveal total + next trainee with admin TOTAL view, committee waiting-for-next, and display TOTAL page; deliberation with admin results overview, final ranking draft page at `/admin/voting-dashboard/ranking` with drag/arrow reorder and Save draft, committee "You're done", and display deliberation page; publish ranking with confirmation, frozen FINAL ranking view, dashboard published ranking preview, and display top-3 podium then full ranking; end competition with confirmed action and setup unlock, committee completed done state, display keeping the published ranking after end until a new competition starts, Stop available across all active stages with idle/standby reset, double-submit guards, display fullscreen/accessibility/reduced-motion polish, and hardening verified end-to-end).
