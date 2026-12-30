# Voting Backend API Plan (Phase 1, Task 3)

Scope: complete the backend competition service and REST API **one endpoint at a time**, in vertical slices, before returning to the main voting competition plan.

Status: **in progress** — slices 1–12 (`POST /api/voting/start`, `GET /api/voting/state`, `POST /api/voting/stop`, `POST /api/voting/trainees/:traineeId/open`, `PUT /api/voting/votes/current`, `POST /api/voting/reveal-scores`, `POST /api/voting/reveal-total`, `POST /api/voting/next-trainee`, `POST /api/voting/deliberation`, `PUT /api/voting/ranking`, `POST /api/voting/publish-ranking`, `POST /api/voting/end`) implemented; awaiting final review and end-to-end verification.
Date: 2026-12-27.

Related plan: `.opencode/plans/voting-competition.md` (Phase 1, third task).

## Working rule

For each endpoint, implement and review in this order:

1. **Route** — method/path, `authenticate`, `authorize`, validation middleware
2. **Controller** — typed request, call one service function, status/JSON response
3. **Zod validation** — only when the endpoint takes params/body
4. **Service** — state guard, business rule, transaction, call repository, map result
5. **Repository** — only the SQL needed by this endpoint
6. **Types/mappers** — only extend/add what this slice needs

Pause after each endpoint for review. Do not write all repositories/routes up front.

Reuse existing conventions:

- ESM `NodeNext` imports with `.js` extensions and `type` imports.
- Controllers have no try/catch; throw existing `HttpError` subclasses and let `error.middleware.ts` format responses.
- Validation through `validateBody` / `validateParams`.
- SQL only in repositories, snake_case rows mapped to camelCase DTOs.
- Multi-statement writes run in one transaction (`pool.connect()`, `BEGIN`/`COMMIT`/`ROLLBACK`).
- State-changing actions lock the active competition row (`SELECT ... FOR UPDATE`) inside the transaction before checking stage guards.
- Return the caller's role-filtered state after mutations: `201` for `start`, `200` for everything else.

## Baseline already done

- [x] Env/socket config: `CLIENT_ORIGINS`, `VITE_SERVER_URL`, shared frontend server/API URL derivation.
- [x] `database/init/schema.sql`: competitions, snapshots, scoped votes, rankings, criteria positions, trainee photo.
- [x] `backend/src/types/voting.types.ts`: row types, role-filtered state DTOs, inputs.
  - Extend only as needed; no bulk rewrites.
- [ ] Local database uses the new schema (reset volume or apply manual SQL before API testing).
- [x] Replace the placeholder `POST /api/voting/start` (`501`) in `voting.route.ts` / `voting.controller.ts`.

## Files expected to grow incrementally

| File | Introduced/used by |
|---|---|
| `backend/src/routes/voting.route.ts` | every endpoint |
| `backend/src/controllers/voting.controller.ts` | every endpoint |
| `backend/src/validations/voting.validation.ts` | endpoints with params/body (4, 5, 10) |
| `backend/src/services/voting.service.ts` | every endpoint |
| `backend/src/repositories/competition.repository.ts` | competition reads/writes, snapshots, rankings |
| `backend/src/repositories/vote.repository.ts` | voting/score queries |
| `backend/src/repositories/criteria.repository.ts` | ordered criteria (can be folded into competition repo if trivial) |
| `backend/src/mappers/voting.mapper.ts` | row → DTO mapping, snapshot builder pieces |
| `backend/src/db.ts` | transaction helper when first needed (endpoint 1) |
| `backend/src/constants.ts` / `backend/src/utils/helpers.ts` | only if a pg constraint mapping is needed |

## Shared response rules

- **Admin routes** return `AdminVotingState` (`{ competition: null }` when there is no active competition) and include revealed scores/totals/results/ranking only when the stage permits.
- **Committee GET state / vote** returns `CommitteeVotingState`: current trainee, criteria, own vote/`hasVoted`; never judge score values, totals, results, or ranking.
- **Idle** state is `{ competition: null }`.
- Committee GET state when there is no active competition:
  - if the latest competition is `COMPLETED`, return a committee snapshot (done state);
  - if latest is `STOPPED` or none, return `{ competition: null }`.
- Numeric display fields (`JudgeScore.score`, `TraineeResult.total`) are rounded half-up to whole numbers; raw values stay inside the service for ordering/decisions.
- Criteria are always ordered by `criteria.position`.

## Shared snapshot growth

Build the snapshot incrementally as endpoints need fields:

- Endpoints 1–2: competition summary, criteria, trainee snapshot, judge snapshot, `ownVote`/`hasVoted`.
- Endpoint 4: current trainee reflected in `competition.currentTrainee`.
- Endpoint 5: own vote and judge vote flags.
- Endpoint 6: `revealedScores` when stage is `SCORES` or later.
- Endpoint 7: `total` when stage is `TOTAL` or later.
- Endpoint 8: trainee `completed` flag.
- Endpoint 9: admin `results` with rounded totals sorted by raw total desc.
- Endpoints 10–11: admin `ranking` draft/published entries.
- Endpoints 3/12: admin idle state `{ competition: null }`.

## Endpoint slices

### 1. `POST /api/voting/start`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Reject with `409` if an active competition already exists.
  - Reject with `400` if there are no trainees or no active judges.
  - In one transaction: insert `competitions` (`ACTIVE`/`WAITING`), snapshot all active `ADMIN` + `COMMITTEE` users into `competition_judges`, snapshot all trainees into `competition_trainees`.
  - Return admin state `201`.
- **Repository:** active lookup, active judges, all trainees, insert competition, insert snapshot rows, criteria query.
- **Handles:** unique active partial-index conflict as `409`.
- **Verify:** build; second start → `409`; empty-trainee start → `400`; start → `201` with `WAITING` admin state.

### 2. `GET /api/voting/state`

- **Access:** ADMIN, COMMITTEE.
- **Body/params:** none.
- **Service rules:**
  - Admin: active competition admin snapshot, else idle.
  - Committee: active competition committee snapshot; else latest `COMPLETED` committee snapshot; else idle.
- **Repository:** find active, find latest completed, snapshot data, own vote query.
- **Privacy:** committee payload contains no score values/totals/results/ranking.
- **Verify:** build; admin idle/active; committee idle/active; no leaked fields.

### 3. `POST /api/voting/stop`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Require active competition (`409` otherwise).
  - Set `status = 'STOPPED'`, `stage = 'WAITING'`, `current_trainee_id = NULL`, `ended_at = now()` (keeps record and satisfies the stage check constraint).
  - Return admin idle state.
- **Repository:** locked active competition update.
- **Verify:** build; stop mid-competition → `200` idle; second stop → `409`; new competition can start afterward.

### 4. `POST /api/voting/trainees/:traineeId/open`

- **Access:** ADMIN.
- **Validation:** positive integer `traineeId` params schema.
- **Service rules:**
  - Require active competition in `WAITING` (`409`).
  - Trainee must exist in `competition_trainees` snapshot (`404` if not part of competition) and be uncompleted (`409` if already completed).
  - Set `current_trainee_id`, stage `VOTING`.
  - Return admin state.
- **Repository:** locked competition, snapshot trainee lookup, update competition.
- **Verify:** build; invalid id → `400`; non-snapshot trainee → `404`; completed trainee → `409`; valid open → `VOTING` with current trainee.

### 5. `PUT /api/voting/votes/current`

- **Access:** ADMIN, COMMITTEE.
- **Validation:** `{ scores: [{ criterionId, points }] }`; quantities are integers; `points` in `0..20`; no duplicate criterion IDs.
- **Service rules:**
  - Require active competition in `VOTING` with a current trainee (`409`).
  - Caller must be a snapshot judge in `competition_judges` (`403` otherwise).
  - Scores must cover exactly the database criteria set (`400` if missing/unknown).
  - Transaction: upsert `votes` for `(competition_id, trainee_id, committee_id)`, replace `vote_details`; update `updated_at`.
  - Return caller's role-filtered state (own vote saved; no reveal of other judge values).
- **Repository:** vote/details upsert, own vote query, voters query.
- **Verify:** build; admin and committee submit; update before reveal works; invalid/partial scores rejected; after reveal rejected (once endpoint 6 exists); no score leakage.

### 6. `POST /api/voting/reveal-scores`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Require active `VOTING` with current trainee.
  - Require every snapshot judge to have a vote for the current trainee (`409` with missing count/list in message).
  - Transaction: re-check votes, set stage `SCORES` (locks voting because votes only accepted in `VOTING`).
  - Compute per-judge average of 5 criterion points; return rounded scores in admin state, `total` still null.
- **Repository:** vote count for current trainee, per-judge score aggregation, stage update.
- **Verify:** build; reveal blocked while a judge is missing; succeeds when all snapshot judges voted; admin sees rounded scores; vote updates now rejected.

### 7. `POST /api/voting/reveal-total`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Require active `SCORES`.
  - Set stage `TOTAL`.
  - Compute raw total = sum of all criterion points / snapshot judge count; return rounded `total` plus existing revealed scores.
- **Repository:** total aggregation across votes/details; stage update.
- **Verify:** build; invalid stage → `409`; total matches formula rounded half-up.

### 8. `POST /api/voting/next-trainee`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Require active `TOTAL` with current trainee.
  - Transaction: set `competition_trainees.completed_at = now()` for current trainee, clear `current_trainee_id`, set stage `WAITING`.
  - Return admin state (scores/total cleared for new lobby state; completed flag updated).
- **Repository:** complete trainee row, update competition.
- **Verify:** build; invalid stage → `409`; trainee marked completed and cannot be reopened; stage `WAITING`.

### 9. `POST /api/voting/deliberation`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Require active `WAITING` with no current trainee and all snapshot trainees completed (`409` if any remain).
  - Set stage `DELIBERATION`.
  - Build admin `results`: all snapshot trainees with rounded totals, sorted by raw total descending then trainee name; `ranking` null (or existing draft if present in future).
- **Repository:** completion check, per-trainee total aggregation, stage update.
- **Verify:** build; blocked until every trainee completed; succeeds afterward; results ordered/rounded; committee state still value-free.

### 10. `PUT /api/voting/ranking`

- **Access:** ADMIN.
- **Validation:** `{ traineeIds: number[] }` — non-empty positive integers, no duplicates.
- **Service rules:**
  - Require active `DELIBERATION`.
  - `traineeIds` must be an exact permutation of the snapshot trainee IDs (`400` if missing/unknown/duplicate).
  - Transaction: replace `competition_rankings` rows with rank `1..N` in list order.
  - Return admin state with ranked `ranking` entries plus `results`.
- **Repository:** delete/insert rankings, ranking query joined with trainee info + totals.
- **Verify:** build; missing/extra/duplicate trainee rejected; save draft updates admin ranking; allowed to overwrite while still `DELIBERATION`.

### 11. `POST /api/voting/publish-ranking`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Require active `DELIBERATION`.
  - Require a saved ranking covering every snapshot trainee with unique ranks (`409` if incomplete/missing).
  - Set stage `FINAL`, `published_at = now()`.
  - Return admin state with frozen ranking; `PUT /ranking` now rejected because only `DELIBERATION` allows it.
- **Repository:** ranking completeness query, stage update.
- **Verify:** build; publish without complete ranking → `409`; publish → `FINAL`; later ranking edit → `409`.

### 12. `POST /api/voting/end`

- **Access:** ADMIN.
- **Body/params:** none.
- **Service rules:**
  - Require active `FINAL`.
  - Set `status = 'COMPLETED'`, `ended_at = now()` (keep stage `FINAL`, ranking, published timestamp).
  - Return admin idle state.
  - Committee `GET /state` thereafter returns the completed done snapshot; a new competition can be started.
- **Repository:** locked competition update; latest-completed read used by `/state`.
- **Verify:** build; end → admin idle; committee state done; start new competition works while old record remains.

## Definition of done

- [ ] All 12 endpoint slices implemented and reviewed one by one.
- [ ] `docker compose --env-file env/.env exec backend npm run build` passes after every slice.
- [ ] End-to-end REST flow verified against a fresh schema DB with temporary admin + committee accounts (removed afterwards).
- [ ] Committee responses never expose score values, totals, results, or ranking.
- [ ] Main plan `.opencode/plans/voting-competition.md` task 3 checkbox marked complete and `AGENTS.md` updated with the finalized voting endpoints/state behavior.
- [ ] Then move to Phase 1 task 4 (Socket.IO namespaces + snapshots).
