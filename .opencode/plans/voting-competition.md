# Voting Competition Plan

Status: **agreed design, not implemented yet** (only the WIP Socket.IO scaffold exists).
Date: 2026-12-26.

## Goal

Turn the existing trainee/committee/admin CRUD app into the live competition system:

- Admin starts a competition, controls every live step from a dedicated dashboard, votes as a judge, and sets the final ranking.
- Committee members vote from their phones and never see score values.
- A public conference-room display at `/display` shows the trainee, per-judge scores, total, deliberation, and final ranking in real time.
- State is persisted in PostgreSQL so refreshes and backend restarts recover the live competition.

## Locked decisions

- **Multiple competitions:** add a `competitions` table; votes and rankings are scoped to a competition; stopping/restarting never deletes or conflicts with old data.
- **Flow:** `start` → lobby (`WAITING`) → admin opens any uncompleted trainee → all judges vote → reveal scores (locks voting) → reveal total → next trainee; when every trainee is scored, `start deliberation` becomes available; admin ranks all trainees with unique ranks, publishes (immutable), then presses `end competition`.
- **Trainee selection:** any uncompleted trainee, any order; no switching once voting is open.
- **All judges must vote before reveal:** every active `ADMIN` + `COMMITTEE` account snapshotted at start (including the admin) must have submitted for the current trainee before `Show scores` is allowed. There is no override; `Stop competition` is the only escape.
- **Vote editing:** a judge may update their vote until scores are revealed; revealing locks voting permanently.
- **Stop vs end:** `Stop competition` requires confirmation, marks the competition `STOPPED` (record kept), returns judges/display to idle/waiting, and unlocks admin setup pages so a new competition can start. `End competition` is the normal completion after publishing the final ranking.
- **Privacy:** non-admin committee members only ever receive waiting / voting form / voted / waiting-for-next / done states — never score values. The admin only sees who has voted (not values) until reveal. The server enforces this by sending role-filtered payloads.
- **Display:** public `/display` route, no login, fullscreen. Final page plays a top-3 podium animation first, then shows the full ordered list with the top 3 highlighted. Unique final ranks (admin resolves ties).
- **Admin layout:** the voting dashboard does **not** live inside `AdminLayout`. Competition pages use a standalone layout/header with a Stop competition button. `Final ranking` is removed from the sidebar entirely.
- **Setup lockout:** while a competition is active, `/admin`, `/admin/trainees*`, and `/admin/judges*` automatically redirect to `/admin/voting-dashboard`. If no competition is active, `/admin/voting-dashboard` redirects to `/admin`.
- **Transport:** REST for every mutation (with Zod validation + existing auth); Socket.IO only pushes updated state snapshots to clients.
- **Scoring input/display:** whole numbers 0–20 only (no decimals); criteria form order follows the product description; raw averages/totals stay server-side, displayed values round to whole numbers.
- **Persistence:** competition status, stage, current trainee, rosters, votes, and rankings are persisted in PostgreSQL.
- **Photos:** add trainee photo upload/display throughout the app.
- **Schema changes:** edit `database/init/schema.sql` directly (existing Docker volumes need a reset or manual ALTERs).

## Current Socket.IO scaffolding review

Existing WIP files (uncommitted) that Phase 1 must replace/clean up:

- `backend/src/server.ts`, `backend/src/socket/index.ts`: `intiSocket(httpServer)` typo; CORS hardcoded to `http://localhost:5173`; no auth/rooms/role separation.
- `backend/src/socket/voting.handlers.ts`: test-only `message` broadcast to all clients on connection.
- `backend/src/routes/voting.route.ts`, `backend/src/controllers/voting.controller.ts`: empty `GET /api/voting/start` (wrong verb), misspelled `startCompetion`, unused `app` import (remove — avoid circular import).
- `frontend/src/lib/socket.ts`: hardcoded `http://localhost:3000`; derive from `VITE_SERVER_URL`.
- `frontend/src/pages/admin/voting/VotingDashboard.tsx`: test page outside `AdminLayout`; connects on mount and shows a test message.
- `frontend/src/pages/admin/OverviewPage.tsx`: navigates to `/admin/voting-dashboard` without calling a start API.
- Config: Express + Socket.IO CORS origins and frontend socket URL must come from env/config so phones on the LAN can connect (`VITE_SERVER_URL` must actually be passed to the frontend container).

## Data model (`database/init/schema.sql`)

- `trainees`: add nullable `photo_url TEXT`.
- `criteria`: add `position SMALLINT NOT NULL UNIQUE` and reseed in product order:
  1. Fluency and pronunciation
  2. Body language
  3. Content and relevance
  4. Organization
  5. Confidence
- `competitions`:
  - `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
  - `status`: enum `ACTIVE | COMPLETED | STOPPED`
  - `stage`: enum `WAITING | VOTING | SCORES | TOTAL | DELIBERATION | FINAL`
  - `current_trainee_id` nullable FK → `trainees(id)`
  - `started_at`, `ended_at`, `published_at`
  - Partial unique index enforcing at most one row with `status = 'ACTIVE'`.
- `competition_judges (competition_id, user_id)`: snapshot of active `ADMIN` + `COMMITTEE` users at start; admin included.
- `competition_trainees (competition_id, trainee_id, completed_at)`: snapshot of all trainees at start; `completed_at` set when their total is shown and admin moves on.
- `votes`: add `competition_id NOT NULL` FK → `competitions`; uniqueness becomes `(competition_id, trainee_id, committee_id)`.
- `vote_details`: unchanged (`points` check 0–20, PK `(vote_id, criterion_id)`).
- `competition_rankings (competition_id, trainee_id, rank)`: PK `(competition_id, trainee_id)`, unique `(competition_id, rank)`, `rank > 0`. Holds draft order during `DELIBERATION`; stage `FINAL` means published and immutable.

Schema edits only apply to a fresh volume: reset with
`docker compose --env-file env/.env down -v` or apply equivalent SQL manually.

## Backend

### State machine

| Action | Guard | Result |
|---|---|---|
| `start` | no active competition; ≥1 trainee and ≥1 active judge | create competition `ACTIVE / WAITING`, snapshot judges + trainees |
| `open trainee` | `WAITING`; trainee in snapshot not completed | `VOTING`, set current trainee |
| `submit/update vote` | `VOTING`; user in snapshot judges; all 5 criteria, integer points 0–20 | upsert vote + vote_details (transaction) |
| `reveal scores` | `VOTING`; every snapshot judge has voted for current trainee | `SCORES`, lock voting |
| `reveal total` | `SCORES` | `TOTAL` |
| `next trainee` | `TOTAL` | mark trainee completed, clear current trainee, `WAITING` |
| `start deliberation` | `WAITING`; all snapshot trainees completed | `DELIBERATION` |
| `save draft ranking` | `DELIBERATION`; every snapshot trainee exactly once, unique ranks | upsert draft rankings |
| `publish ranking` | `DELIBERATION`; complete unique ranking exists | `FINAL`, set `published_at`; ranking immutable |
| `end competition` | `FINAL` | `COMPLETED`, set `ended_at`; unlock admin setup |
| `stop competition` | any `ACTIVE` stage | `STOPPED`, set `ended_at`; unlock admin setup |

Scoring (server-side only):

- Judge score = average of their 5 criterion points (out of 20).
- Total = sum of all criterion points across submitted judges / number of snapshot judges (out of 100); equivalent to the product formula.
- Keep raw fractions internal; UI rounds to whole numbers (half-up).

### REST API

All routes under `/api/voting` use `authenticate`; admin commands also `authorize('ADMIN')`. Zod validation via existing middleware; invalid transitions return `409`, validation failures `400`, auth failures use existing errors.

| Route | Access | Purpose |
|---|---|---|
| `GET /api/voting/state` | ADMIN, COMMITTEE | Role-filtered snapshot (initial load / fallback) |
| `POST /api/voting/start` | ADMIN | Start competition |
| `POST /api/voting/stop` | ADMIN | Abort active competition |
| `POST /api/voting/trainees/:traineeId/open` | ADMIN | Open voting for trainee |
| `PUT /api/voting/votes/current` | ADMIN, COMMITTEE | Submit/update own vote for current trainee |
| `POST /api/voting/reveal-scores` | ADMIN | Reveal scores, lock voting |
| `POST /api/voting/reveal-total` | ADMIN | Show total |
| `POST /api/voting/next-trainee` | ADMIN | Finish current trainee |
| `POST /api/voting/deliberation` | ADMIN | Enter deliberation |
| `PUT /api/voting/ranking` | ADMIN | Save draft ordered list `{ traineeIds: [...] }` |
| `POST /api/voting/publish-ranking` | ADMIN | Publish and freeze ranking |
| `POST /api/voting/end` | ADMIN | Complete competition after publication |

Vote body: `{ scores: [{ criterionId, points }] }` — exactly all criteria, integer `0..20`.
Photo endpoints: `POST /api/trainee/:id/photo` (ADMIN, multipart `photo`), optional delete/replace handling.

### Socket.IO

- **`/competition`** namespace: authenticated admin + committee clients.
  - Handshake `auth: { token: accessToken }`; verify with existing access-token/active-user logic; reject inactive/invalid.
  - Frontend refreshes token and reconnects once on auth `connect_error`.
  - Server emits `competition:state` on connect and after every mutation.
  - Admin payload: competition info, trainees/judges, who has voted, own vote, revealed scores/totals only after reveal, ranking data in deliberation/final.
  - Committee payload: current trainee, criteria, own vote, has-voted flag; no other judges' values or totals.
- **`/display`** namespace: public, unauthenticated, read-only.
  - Server emits `display:state` on connect and after every mutation.
  - Only public data: standby/waiting, current trainee + photo, revealed judge scores, total, deliberation message, final ranking.
- No client-to-server mutations on sockets. Commands go through REST; the service executes the transaction and broadcasts snapshots.

## Frontend

### Routes and guards

- Shared competition provider for authenticated admin/committee: opens `/competition` socket with access token, stores latest snapshot, exposes loading/reconnecting state, refreshes token on auth errors, disconnects on logout.
- Setup routes under `AdminLayout` (overview, trainees, judges) wrapped by a guard: active competition → redirect `/admin/voting-dashboard`.
- `AdminLayout`: remove `Final ranking` sidebar entry.
- `/admin/voting-dashboard`: protected admin, standalone competition layout with Stop competition (confirm dialog). Requires an active competition; otherwise redirect `/admin`.
- Final ranking page: standalone competition page reached from the dashboard during deliberation; not in the sidebar.
- `/committee`: live competition views (no active/WAITING → waiting message; VOTING → form; submitted → “Vote recorded” + edit; after reveal → waiting; deliberation/final/completed → “You’re done”; stopped → idle).
- `/display`: public standalone page using `/display` socket snapshot.

### Admin dashboard by stage

- Lobby (`WAITING`): trainee list with photo/info, completion badges, “Vote” button for uncompleted trainees; judges summary.
- `VOTING`: current trainee card; admin voting form (criteria in product order, integers 0–20, live average, submit/update); live list of who has voted; “Show scores” disabled until everyone has voted.
- `SCORES` / `TOTAL`: revealed values and advance buttons.
- All trainees completed: “Start deliberation”.
- `DELIBERATION`: open final ranking page.
- `FINAL`: published ranking preview + “End competition”.
- Stop competition with confirmation available throughout active stages.

### Final ranking page (admin)

- Lists all snapshot trainees with rounded totals, sorted by raw total descending by default.
- Admin reorders (drag/drop or rank inputs) to assign unique ranks `1..N`, resolving displayed ties.
- Save draft via `PUT /ranking`; publish via `POST /publish-ranking`; frozen after publish; then End competition.

### Public display stages

- Idle/stopped: standby branding; lobby `WAITING`: waiting/standby message.
- `VOTING`: large trainee photo, name, field.
- `SCORES`: horizontal bar chart, one bar per judge labeled with name + rounded score /20.
- `TOTAL`: large result /100.
- `DELIBERATION`: “The committee is deliberating”.
- `FINAL`: top-3 podium animation, then full ordered list with top 3 highlighted.
- Completed: keep final ranking visible until a new competition starts.

### Trainee photos

- `photo_url` in trainees + `photoUrl` in DTOs.
- Upload via `multer` (add dependency on host, like other backend deps), validate JPEG/PNG/WebP and size (e.g. 5 MB), generate filenames, delete replaced files.
- Store under `backend/uploads/trainees/`, serve statically at `/uploads`, gitignore `uploads/`.
- `Avatar` supports image with initials fallback; update trainee forms (preview/remove), overview, lists, voting forms, display, final ranking.

## Assumptions and risks

- No admin override for a missing judge vote: all snapshotted judges must submit before reveal, or the admin must Stop.
- Judges/trainees are snapshotted at start; inactive accounts are excluded, admin always included.
- Display keeps final ranking after `End competition`; `Stop competition` returns it to standby.
- Raw scores are compared for default ranking order while the UI shows whole-number rounded values.
- Frontend network config (`VITE_SERVER_URL`, CORS origins) must support LAN devices, not only `localhost`.

## Implementation phases

### Phase 1 — Foundation

- [x] Fix config/socket setup: env-based CORS origins (Express + Socket.IO), derive server/socket URL and API base from `VITE_SERVER_URL`, expose `VITE_SERVER_URL` to frontend container, remove unused imports/typos.
- [x] Update `schema.sql` with competitions, snapshots, scoped votes/rankings, criteria position, trainee photo.
- [x] Backend competition types/repository/service/state machine, Zod validations, REST routes/controllers.
- [ ] `/competition` authenticated + `/display` public namespaces and role-filtered snapshots.
- [ ] Frontend competition provider, authenticated socket connection with token refresh, setup redirect guard, route restructuring, sidebar cleanup.

### Phase 2 — Start/stop and lobby

- [ ] Start competition endpoint + wire Overview/Start button; redirect when already active.
- [ ] Standalone competition layout/header with Stop confirmation.
- [ ] Admin lobby trainee list; committee waiting page; display standby.
- [ ] Refresh/reconnect recovery from persisted state.

### Phase 3 — Photo upload

- [x] Backend photo storage, static serving, upload/remove support on trainee create/update, DTO changes (`.opencode/plans/trainee-photo-upload.md`).
- [x] Trainee form preview/remove, `Avatar` image support, admin list/overview photos.
- [ ] Show photos on committee and display pages once those views are built (voting snapshots already carry `photoUrl`).

### Phase 4 — Voting and reveal

- [ ] Criteria ordering; vote upsert endpoint with transaction; all-voted validation; lock on reveal.
- [ ] Committee voting form, computed average, confirmation + edit before reveal.
- [ ] Admin vote form + live voter checklist (no values before reveal).
- [ ] Reveal scores/total, next trainee; display trainee, bar chart, and total pages.

### Phase 5 — Deliberation, ranking, completion

- [ ] Start deliberation only when all snapshot trainees completed.
- [ ] Admin ranking page with rounded totals, draft save, unique-rank validation, publishing freeze.
- [ ] Display podium animation + full ranking; committee done page; End competition flow.

### Phase 6 — Hardening and verification

- [ ] Invalid transitions, double submits, mid-vote disconnects, restart recovery, unauthorized socket attempts, empty roster errors.
- [ ] Responsive/fullscreen polish and accessibility.
- [ ] `docker compose --env-file env/.env exec frontend npm run lint`
- [ ] `docker compose --env-file env/.env exec frontend npm run build`
- [ ] `docker compose --env-file env/.env exec backend npm run build`
