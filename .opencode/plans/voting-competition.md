# Voting Competition Plan

Status: **Features 1–7 landed** (backend + admin + committee + main screen per feature).
Date: 2026-12-31 (updated from 2026-12-26 design).
Related: `.opencode/plans/voting-backend-api.md` (complete), `.opencode/plans/frontend-authentication.md` (complete), `.opencode/plans/trainee-photo-upload.md` (complete).

## Goal

Turn the existing trainee/committee/admin CRUD app into the live competition system:

- Admin starts a competition, controls every live step from a dedicated dashboard, votes as a judge, and sets the final ranking.
- Committee members vote from their phones and never see score values.
- A public conference-room display at `/display` shows the trainee, per-judge scores, total, deliberation, and final ranking in real time.
- State is persisted in PostgreSQL so refreshes and backend restarts recover the live competition.

## Locked decisions

- **Multiple competitions:** `competitions` table; votes/rankings scoped to a competition; stopping/restarting never deletes or conflicts with old data.
- **Flow:** `start` → lobby (`WAITING`) → admin opens any uncompleted trainee → all snapshot judges vote → reveal scores (locks voting) → reveal total → next trainee; when every trainee is scored, `start deliberation` becomes available; admin ranks all trainees with unique ranks, publishes (immutable), then presses `end competition`.
- **Trainee selection:** any uncompleted trainee, any order; no switching once voting is open.
- **All judges must vote before reveal:** every active `ADMIN` + `COMMITTEE` account snapshotted at start (including the admin) must have submitted for the current trainee before `Show scores` is allowed. No override; `Stop competition` is the only escape.
- **Vote editing:** a judge may update their vote until scores are revealed; revealing locks voting permanently.
- **Stop vs end:** `Stop competition` requires confirmation, marks the competition `STOPPED` (record kept), returns judges/display to idle/waiting, and unlocks admin setup. `End competition` is the normal completion after publishing the final ranking.
- **Privacy:** non-admin committee members only ever receive waiting / voting form / voted / waiting-for-next / done states — never score values. The admin only sees who has voted (not values) until reveal. Server sends role-filtered snapshots.
- **Display:** public `/display` route, no login, fullscreen. Final page plays a top-3 podium animation first, then shows the full ordered list with the top 3 highlighted. Unique final ranks (admin resolves ties).
- **Admin layout:** the voting dashboard does **not** live inside `AdminLayout`. Competition pages use a standalone layout/header with a Stop competition button. `Final ranking` is not in the sidebar.
- **Setup lockout:** while a competition is active, `/admin`, `/admin/trainees*`, and `/admin/judges*` automatically redirect to `/admin/voting-dashboard`. If no competition is active, `/admin/voting-dashboard` redirects to `/admin`.
- **Transport:** REST for every mutation (Zod + existing auth); Socket.IO only pushes updated state snapshots to clients. No mutations over sockets.
- **Scoring input/display:** whole numbers 0–20 only (no decimals); criteria form order follows product description; raw averages/totals stay server-side, displayed values round half-up to whole numbers (including the voting-form average).
- **Ranking interaction:** drag-and-drop reorder on desktop, with move up/down buttons as mobile fallback; ranks `1..N` shown.
- **Persistence:** competition status, stage, current trainee, rosters, votes, and rankings persisted in PostgreSQL.
- **Photos:** trainee photo upload/display throughout the app (upload + admin UI already done; show on committee/display/ranking with the features below).
- **Schema:** `database/init/schema.sql` is the source of truth (already updated).

## Baseline already done

- [x] Env/CORS/socket config (`CLIENT_ORIGINS`, `VITE_SERVER_URL`, frontend `config.ts`, `lib/socket.ts` using `SERVER_BASE_URL`).
- [x] `schema.sql` with competitions, snapshots, scoped votes/rankings, criteria positions, trainee photo.
- [x] All 12 `/api/voting` REST endpoints, role-filtered state DTOs, scoring math, Zod validation, transactions, state machine.
- [x] Auth (login/refresh/logout/me, guards, role routing) and admin CRUD for trainees/committee.
- [x] Trainee photo upload/remove backend + static serving + admin form/list/overview (`Avatar`, `photoUrl`).

## Current state after Feature 7

- Backend Socket.IO: `backend/src/socket/competition.handlers.ts` (authenticated `/competition`), `display.handlers.ts` (public `/display`), `broadcast.ts` (role-filtered `competition:state` + public `display:state` after every committed voting mutation); test `voting.handlers.ts` removed.
- Frontend live foundation: `src/competition/` has `CompetitionProvider`/`useCompetition` (socket auth + token refresh/reconnect + REST fallback, plus `openTrainee`/`submitVote`/`revealScores`/`revealTotal`/`nextTrainee` mutations), `useDisplayCompetition`, route guards, connection/loading components, `AdminLobby`, `AdminVotingStage`, shared `VotingForm`, `TraineePortrait`; voting API client functions in `src/api.ts`.
- Routes: public `/display`; standalone `/admin/voting-dashboard` (active competition required) with Stop confirm dialog; setup routes redirect there while active; `/committee` is state-driven; `/admin` Overview starts via `POST /api/voting/start`; Final ranking removed from sidebar.
- Feature 2 voting flow: lobby Vote buttons open a trainee via `POST /api/voting/trainees/:traineeId/open`; admin VOTING stage shows trainee spotlight, shared voting form (prefilled own vote, submit/update), live voter checklist, and "Show scores" locked until every snapshot judge has voted (the button already calls `reveal-scores`; the SCORES screen itself is Feature 3); committee shows trainee info + photo, voting form, and "Vote recorded" with Edit before reveal, resetting to waiting/next form on stage/trainee change; display shows a large trainee photo/name/field VOTING page. Committee snapshots stay value-free.
- Feature 3 reveal-scores flow: verified existing backend snapshots/broadcasts already carried rounded admin/display `revealedScores` in `SCORES`, kept committee snapshots value-free, and rejected post-reveal votes with `409` (no backend code changes needed); frontend adds `AdminScoresStage` (read-only per-judge scores, voting locked), committee locked/waiting state, and display SCORES horizontal bar chart with animated bars, plus reconnect/refresh recovery.
- Feature 4 reveal-total/next flow: verified existing backend snapshots/broadcasts already carried rounded admin/display `total` in `TOTAL`, retained `revealedScores`, kept committee snapshots value-free, and updated completion flags/cleared `currentTrainee` on `next-trainee` (no backend code changes needed); frontend adds "Show total" to `AdminScoresStage`, `AdminTotalStage` (large `/100` total, retained per-judge scores, "Next trainee"), lobby "Start deliberation" placeholder when every snapshot trainee is completed (action wired in Feature 5), committee locked state for `SCORES`/`TOTAL` returning to waiting after next trainee, and display `TOTAL` page with large `/100` total plus compact per-judge scores (lobby copy now says "next speaker").
- Feature 5 deliberation/ranking draft flow: verified existing backend `deliberation` and `PUT /ranking` snapshots/broadcasts already carried admin sorted `results` (rounded totals, raw ordering) and draft `ranking`, kept committee snapshots value-free, exposed only the DELIBERATION state on `/display` (no results/draft), and persisted draft rankings across refresh/reconnect (no backend code changes needed); frontend adds the working lobby "Start deliberation" action (`POST /api/voting/deliberation`, blocked until every snapshot trainee is completed), `AdminDeliberationStage` dashboard state with results overview and link to `/admin/voting-dashboard/ranking`, standalone `FinalRankingPage` (shared `CompetitionHeader` with Stop confirm, default raw-total order, drag-and-drop on desktop, move up/down buttons for mobile, ranks `1..N`, dirty/saved badges, Save draft via `PUT /api/voting/ranking` with error feedback, redirects outside DELIBERATION), committee "You're done" state for DELIBERATION/FINAL, and display "The committee is deliberating" page.
- Feature 6 publish/podium flow: verified existing backend `publish-ranking` endpoint, completeness guard (`409` without a saved complete ranking), `FINAL` freeze (`PUT /ranking` rejected, repeat publish rejected), admin/display published ranking snapshots, committee value-free state, and broadcasts already satisfied the feature (no backend code changes needed); frontend adds the `publishRanking` provider mutation, "Show final ranking" confirmation flow on `FinalRankingPage` (disabled until a complete draft is saved with no unsaved edits), read-only/frozen `FINAL` ranking view with published feedback, dashboard `AdminFinalStage` with published ranking preview and disabled placeholder "End competition" (wired in Feature 7), and display `FINAL` sequence: animated top-3 podium first, then full ordered ranking with top 3 highlighted, driven by state so refresh/reconnect recovers; committee "You're done" FINAL state already worked.
- Feature 7 end/hardening/polish flow: verified existing backend `end`/`stop` endpoints and broadcasts already return admin `{ competition: null }`, a committee completed FINAL snapshot (done state), and a display snapshot that keeps the published ranking after `end` until a new competition starts; `stop` returns committee/display to idle/standby and unlocks setup, and a new competition starts while old records remain. Frontend adds the `endCompetition` provider mutation and confirmed "End competition" flow on `AdminFinalStage` (`POST /api/voting/end` → redirect `/admin`, setup unlocked) with error/loading states; double-submit guards across mutations/forms; display fullscreen toggle, screen-reader stage announcements, reduced-motion podium skip, and wrapping header polish. End-to-end verification against an isolated temp database covered end/stop at every stage, invalid transitions, concurrent requests, empty roster start, unauthorized socket attempts, mid-vote reconnect, restart recovery, and privacy; backend build + frontend lint/build passed.

## Working rules (feature by feature)

- Each feature delivers its **backend** changes and **all affected frontend screens** (admin, committee, main screen), even if some are only new states of an existing screen.
- **Backend:** reuse existing services/repositories/state guards. Only add/extend types, mappers, snapshot fields, or Socket.IO broadcasts needed by the feature. ESM `NodeNext` `.js` imports + `type` imports; controllers stay try/catch-free.
- **Frontend:** reuse existing UI components (`Panel`, `Button`, `Avatar`, `Alert`, `Dialog`, `TextField`, etc.), Tailwind, React Router conventions. Keep competition code under `frontend/src/competition/` (providers/hooks/components) and pages under `frontend/src/pages/...`.
- **Per-feature verification:** backend `npm run build` (in container), frontend `npm run lint` then `npm run build` (in container), plus manual/API+socket verification of the feature end-to-end.
- **Pause after each feature** for review before starting the next.
- After each landed feature: tick its checkboxes, update `AGENTS.md` with what landed, and keep this file current.

## Feature 1 — Live foundation, start/stop, lobby & standby

Backend:
- [x] Replace test socket handler: register `/competition` (auth handshake `auth.token`, verify access token + active user with existing utils, reject invalid/inactive) and public `/display` namespaces; remove `message` test broadcast.
- [x] `/competition`: emit `competition:state` on connect using the same role-filtered snapshot logic as `GET /api/voting/state`; admin receives admin snapshot, committee receives committee snapshot (value-free).
- [x] `/display`: emit `display:state` with only public data (stage, current trainee + photo, revealed scores, total, published ranking; never draft ranking/unrevealed scores/voter details).
- [x] Shared broadcast helper (e.g. `broadcastCompetitionState(competitionId)`) called after every voting service mutation (all 12 endpoints) after commit; build display snapshot mapper/DTO; never broadcast on failed validation/transition.
- [x] Verify no client-to-server mutation events exist on sockets.

Frontend:
- [x] Voting API client functions in `frontend/src/api.ts` (start/stop/state + the rest as features need them).
- [x] Competition provider/context/hook (`useCompetition`): `/competition` socket with Bearer token, token refresh + reconnect on auth error, initial REST `GET /api/voting/state` fallback, loading/reconnecting/disconnected states, disconnect on logout.
- [x] Public display provider/hook: `/display` socket, `display:state`, reconnect handling.
- [x] Routes/guards: `/admin/voting-dashboard` standalone layout (own header + Stop competition with confirm dialog), requires active competition else redirect `/admin`; setup routes (`/admin`, `/admin/trainees*`, `/admin/judges*`) redirect to dashboard while active; `/committee` becomes state-driven page shell; public `/display` route.
- [x] Overview Start competition button calls `POST /api/voting/start`, navigates to dashboard, shows API errors (e.g. empty roster).
- [x] Admin lobby (`WAITING`, no current trainee): snapshot trainee list with photo/name/field/completed badges, judges summary (Vote buttons wired in Feature 2).
- [x] Committee waiting page (idle/WAITING): "Wait for the admin to choose a trainee" + header/logout.
- [x] Display standby (idle/stopped) and lobby waiting state.
- [x] Verify: start → all 3 clients update live; refresh/reconnect recovers on each; stop with confirm → all idle; setup lockout works; unauthorized/invalid socket token rejected.

## Feature 2 — Open trainee and voting (admin + committee) + display trainee page

Backend:
- [x] Ensure VOTING snapshots contain what the screens need: admin current trainee + judges with `hasVoted` + `ownVote`; committee current trainee (with `photoUrl`) + criteria ordered by `position` + `ownVote`/`hasVoted`; display only current trainee. Extend only if missing; broadcasts already wired in Feature 1. (Verified: existing snapshots already carried all of these.)

Frontend:
- [x] Admin: lobby Vote button calls `POST /api/voting/trainees/:traineeId/open`; VOTING dashboard shows current trainee card, admin voting form, live voter checklist (who voted, no values), "Show scores" disabled with reason until every snapshot judge has voted.
- [x] Shared voting form component: 5 criteria in product order, integer 0–20 inputs, live computed average out of 20 displayed as whole number (half-up), submit/update (`PUT /api/voting/votes/current`), API error handling.
- [x] Committee: voting view with trainee info + photo, voting form, "Vote recorded" confirmation state with Edit before reveal, returning to waiting after open change.
- [x] Display: VOTING page with large trainee photo, full name, field.
- [x] Verify: admin opens trainee → all screens update live; admin and committee submit and update votes; invalid/partial scores rejected; voter checklist updates live; display shows trainee.

## Feature 3 — Reveal scores + display bar chart

Backend:
- [x] Ensure `reveal-scores` broadcast includes admin `revealedScores` (rounded per-judge /20), display scores, and committee snapshot stays value-free in `SCORES` stage; votes now rejected (`409`). (Existing snapshot logic already satisfied this; verified end-to-end.)

Frontend:
- [x] Admin: "Show scores" calls `POST /api/voting/reveal-scores` (only enabled when all snapshot judges voted); SCORES view shows revealed per-judge scores read-only; voting form hidden/locked.
- [x] Committee: after reveal, form replaced by locked/waiting state ("Votes are locked — waiting for the next speaker"); no score values exposed.
- [x] Display: SCORES horizontal bar chart, one bar per judge labeled with name + rounded score /20; leaves room for the total button later; responsive/fullscreen.
- [x] Verify: blocked while a judge is missing; succeeds when all voted; vote updates after reveal rejected; committee payload has no values; display bar chart; refresh recovers.

## Feature 4 — Reveal total and next trainee + display total page

Backend:
- [x] Ensure `reveal-total` and `next-trainee` broadcasts carry admin rounded total, display total, and updated completion flags/current trainee. (Existing snapshot/broadcast logic already satisfied this; verified end-to-end.)

Frontend:
- [x] Admin: "Show total" calls `POST /api/voting/reveal-total`; TOTAL view shows big rounded total /100 (+ retained per-judge scores); "Next trainee" calls `POST /api/voting/next-trainee`, returns to lobby with the trainee marked completed; when all snapshot trainees are completed, lobby shows "Start deliberation" (action wired in Feature 5).
- [x] Committee: TOTAL / waiting-for-next state returns to "Wait for the admin to choose a trainee" after next trainee.
- [x] Display: TOTAL page with large result out of 100; next trainee returns to lobby/waiting.
- [x] Verify: total matches scoring formula rounded half-up; full per-trainee cycle repeatable; all-3-screens transitions; refresh recovers.

## Feature 5 — Deliberation and admin final ranking (draft)

Backend:
- [x] Ensure `deliberation` and `PUT /ranking` broadcasts include admin `results` (rounded totals sorted by raw total desc) and draft `ranking`; committee stays value-free; display deliberation state; publishing not yet in this feature. (Existing snapshots/broadcasts already satisfied this; verified end-to-end, including no draft/results leak to display/committee.)

Frontend:
- [x] Admin: "Start deliberation" in lobby (only when all snapshot trainees completed) calls `POST /api/voting/deliberation`; DELIBERATION dashboard state links to final ranking page.
- [x] Final ranking page (`/admin/voting-dashboard/ranking`, standalone, not in sidebar): all snapshot trainees with photo + rounded totals, sorted by raw total descending by default; drag-and-drop reorder + move up/down buttons (mobile fallback); ranks `1..N` shown; Save draft (`PUT /api/voting/ranking`) with dirty-state indicator, saved feedback, error handling.
- [x] Committee: DELIBERATION shows done/waiting page ("You're done"), no scores.
- [x] Display: DELIBERATION page ("The committee is deliberating").
- [x] Verify: deliberation blocked until every trainee completed; reorder + save persists and survives refresh/reconnect; display deliberation; committee done.

## Feature 6 — Publish ranking + display podium and full ranking

Backend:
- [x] Ensure `publish-ranking` broadcast freezes ranking (`PUT /ranking` rejected in `FINAL`); admin frozen ranking; display public final ranking; committee stays done. (Existing endpoint, snapshots/broadcasts, and freeze guard already satisfied this; verified end-to-end against an isolated temp database.)

Frontend:
- [x] Admin: "Show final ranking" on the ranking page (requires saved complete ranking) calls `POST /api/voting/publish-ranking`; FINAL makes ranking read-only/frozen with feedback; dashboard FINAL state shows ranking preview + "End competition" button (wired in Feature 7).
- [x] Display: FINAL plays top-3 podium animation first, then shows full ordered ranking with top 3 highlighted; persists across refresh/reconnect; responsive/fullscreen.
- [x] Verify: publish without complete ranking → 409; publish freezes edits; podium animation then full list; committee unaffected.

## Feature 7 — End competition, done states, and hardening

Backend:
- [x] Ensure `end` broadcast: admin idle `{ competition: null }`, committee completed done snapshot, display keeps final ranking after end until a new competition starts; new competition can start while old record remains.
- [x] Stop competition broadcast returns display/committee to idle/standby and unlocks admin setup.

Frontend:
- [x] Admin: "End competition" (confirm) calls `POST /api/voting/end` → redirect to `/admin`, setup routes unlocked, new competition can start; Stop competition available across all active stages.
- [x] Committee: completion shows final "You're done" page; stopped → idle/waiting state.
- [x] Display: keeps published ranking after end; new competition start → lobby/waiting; Stop → standby.
- [x] Hardening: invalid transitions, double submits, mid-vote disconnects, backend restart recovery, unauthorized socket attempts, empty roster start errors.
- [x] Responsive/fullscreen/accessibility polish across admin, committee, and display.
- [x] Verify: end → admin setup unlocked, committee done, display keeps ranking; new competition starts; stop at every stage behaves correctly.
- [x] Final checks: `docker compose --env-file env/.env exec frontend npm run lint`, `docker compose --env-file env/.env exec frontend npm run build`, `docker compose --env-file env/.env exec backend npm run build`.

## Assumptions and risks

- No admin override for a missing judge vote: all snapshotted judges must vote before reveal, or the admin must Stop.
- Judges/trainees are snapshotted at start; inactive accounts excluded, admin always included.
- Display keeps final ranking after `End competition`; `Stop competition` returns it to standby.
- Raw scores are compared for default ranking order while the UI shows whole-number rounded values.
- Frontend network config (`VITE_SERVER_URL`, CORS origins) must support LAN devices, not only `localhost`.
