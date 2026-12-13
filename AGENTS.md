# AGENTS.md

## Project

Competition voting platform: React 19 + Vite + Tailwind v4 frontend, Express 5 + TypeScript backend, PostgreSQL 17. Run everything through Docker Compose from the repo root; local Node/PostgreSQL installs are not required.

Services: frontend `:5173`, backend `:3000`, postgres `:5432` (containers use `node:24-alpine` / `postgres:17`).

## Setup and commands

- First run: `cp env/.env.example env/.env`, then `make up`.
- Every raw Compose command needs `--env-file env/.env`; Makefile targets already add it:
  `docker compose --env-file env/.env up -d --build`.
- Source edits hot-reload: Compose bind-mounts `./frontend` and `./backend` into `/app`, and both run watch-mode dev servers. Rebuild only after changing dependencies or Dockerfiles. The README note saying source changes require a rebuild is stale.
- Run package scripts inside containers (host `node_modules` is masked by an anonymous volume):
  `docker compose --env-file env/.env exec frontend npm run lint`
  `docker compose --env-file env/.env exec frontend npm run build`
  `docker compose --env-file env/.env exec backend npm run build`
- Verification: frontend `npm run lint` then `npm run build` (`tsc -b && vite build`); backend `npm run build` (`tsc` to `dist/`). Neither package has tests, and there is no CI configuration.
- For ad-hoc commands use `docker compose --env-file env/.env exec <service> sh -c '...'` or `make shell` (interactive menu).

## Entrypoints and conventions

- Backend entrypoint is `backend/src/server.ts` (listens on `0.0.0.0:3000`); it imports the Express app default export from `backend/src/index.ts`.
- Backend is ESM `NodeNext`: relative imports need a `.js` extension even from `.ts` files (e.g. `import app from "./index.js"`), and `verbatimModuleSyntax` requires `import { type Request } from 'express'`-style type imports.
- Frontend entrypoint is `frontend/src/main.tsx` → `frontend/src/App.tsx`. Tailwind is wired through `@tailwindcss/vite` and imported in `src/index.css`; React Router is installed but unused.
- `backend/src/db.ts` exposes a `pg` `Pool` from `DATABASE_URL` (Compose sets it on the backend service); `frontend/src/api.ts` is still an empty placeholder. Layers: `routes/` → `controllers/` → `services/` → `repositories/`, with row/DTO types in `types/`, snake_case→camelCase mapping in `mappers/`, Zod request validation in `validations/` applied through `middlewares/validation.middleware.ts` (`validateBody` and `validateParams`), and pg error matching in `utils/helpers.ts` backed by `constants.ts`. Controllers contain no try/catch: errors extend `HttpError` (`bad-request.error.ts`, `not-found.error.ts`, `duplicate-trainee.error.ts`) and are formatted by the global `middlewares/error.middleware.ts` registered after the routes, which returns JSON and maps unknown errors to 500. `GET /api/trainee` returns all trainees; `GET /api/trainee/:id` returns one (404 if missing, 400 if the id is not a positive integer); `POST /api/trainee` creates one from a camelCase JSON body (`firstName`, `lastName`, `fieldOfStudy`, `pole`, `academicYear`) and returns 201, or 409 when a trainee with identical values in all data columns already exists (compared case-insensitively; enforced by the `trainees_unique_data` unique index, with PostgreSQL error 23505 mapped to 409). `PUT /api/trainee/:id` replaces all fields using the same body shape and returns 200, or 400 (bad id/body), 404 (missing), 409 (would duplicate another trainee). `DELETE /api/trainee/:id` returns 204, or 400 (bad id), 404 (missing); related votes are removed by the `votes` foreign key cascade. Committee reads at `/api/committee` include both `COMMITTEE` and `ADMIN` users (the admin can vote) and return `role` in the DTO; create always inserts role `COMMITTEE` and takes `username`, `password`, `firstName`, `lastName`, optional `isActive`; update replaces all fields with an optional `password`; update/delete are committee-only and return 403 for the admin; API create/update hash passwords with scrypt and never return them (the `schema.sql` seed rows intentionally store plaintext passwords for local demo data); duplicate usernames return 409, and deleting a committee referenced by votes returns 409.
- `env/.env` is gitignored (`env/.env.example` is the tracked template). Compose consumes `DB_NAME`, `DB_USER`, and `DB_PASSWORD`, and derives the backend's `DATABASE_URL` from them; `DB_HOST=localhost` is for host-side clients, while code inside containers must use hostname `postgres`.

## Database

- `database/init/schema.sql` is mounted into `/docker-entrypoint-initdb.d` and executes only when the `postgres_data` volume is first created.
- Schema edits do nothing to an existing database. Either apply them manually with `psql` / `make shell`, or reset destructively with `docker compose --env-file env/.env down -v` (deletes all local DB data).
- Data model: `users` (role `ADMIN`/`COMMITTEE`), `trainees`, `criteria`, `votes` (one per trainee+committee), `vote_details` (points 0–20 per criterion).
