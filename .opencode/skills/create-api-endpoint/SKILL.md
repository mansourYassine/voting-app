---
name: create-api-endpoint
description: Create or extend a complete Express 5 + TypeScript (ESM/NodeNext) REST API endpoint in this PostgreSQL project, following its layered route → controller → service → repository architecture. Covers discovering current conventions; implementing typed rows/DTOs and mappers, Zod body and param validation middleware, parameterized `pg` queries, case-insensitive uniqueness, `HttpError` subclasses with centralized error handling, and Docker Compose build/API verification. Use when adding a new resource, CRUD endpoint, or action to this backend.
---

# Create an API Endpoint (Express + TypeScript)

Build each endpoint as a vertical slice: **route → controller → service → repository**, with types, mapper, validation, and errors as supporting layers. Inspect the project first and mirror its conventions.

## Project baseline (voting-app)

- Express 5 + TypeScript ESM (`NodeNext`): relative imports need `.js`, and `verbatimModuleSyntax` means `import { type Request } from 'express'`.
- Layers: `routes/` → `controllers/` → `services/` → `repositories/`; `types/`, `mappers/`, `validations/`, `middlewares/`, `errors/`, `utils/helpers.ts`, `constants.ts`.
- DB: `pg` Pool from `DATABASE_URL` in `db.ts`. Compose derives `DATABASE_URL` from `DB_*`; inside containers the host is `postgres`.
- Success responses are bare camelCase DTOs (no envelope). Errors are `{ message }`; validation errors are `{ message: "Validation failed", errors: [{ field, message }] }`.
- Statuses: `200` read/update, `201` create, `204` delete, `400` bad input, `404` missing, `409` duplicate, `500` unexpected.
- No backend tests or lint script; verification is `npm run build` (`tsc`) plus live API checks.

## Step 1 — Discover conventions

Read `AGENTS.md`, `backend/package.json`, `backend/tsconfig.json`, `backend/src/index.ts`, `db.ts`, and one existing endpoint end-to-end (route, controller, service, repository, validation, errors). Check whether helpers/constants already exist. If a user has edited files, preserve their changes (for example, a removed `ORDER BY` or added debug code) unless asked.

If an endpoint already exists, copy its shape instead of inventing folders or returning a different response format.

## Step 2 — Define the contract

Confirm table/columns, field types and limits, methods/paths, body and params, auth, and response shapes. Mirror the schema; never guess column names.

| Method | Path                | Status |
| ------ | ------------------- | ------ |
| GET    | `/api/<resource>`   | 200    |
| GET    | `/api/<resource>/:id` | 200 / 400 / 404 |
| POST   | `/api/<resource>`   | 201 / 400 / 409 |
| PUT    | `/api/<resource>/:id` | 200 / 400 / 404 / 409 |
| DELETE | `/api/<resource>/:id` | 204 / 400 / 404 |

## Step 3 — Implement the layers

### Types and mapper

Keep the DB row (snake_case) and API DTO (camelCase) separate. `pg` returns `BIGINT`/`int8` as a string and `TIMESTAMPTZ` as a `Date`:

```ts
export interface TraineeRow { id: string; first_name: string; /* ... */ created_at: Date; }
export interface Trainee { id: number; firstName: string; /* ... */ createdAt: string; }
export interface CreateTraineeInput { firstName: string; /* ... */ }
export type UpdateTraineeInput = CreateTraineeInput; // PUT replaces all fields
```

Map in `mappers/`: `Number(row.id)`, `row.created_at.toISOString()`, and rename fields. Never return raw rows.

### Validation (Zod)

Put schemas in `validations/`, typed to the input (`z.ZodType<CreateTraineeInput>`). Trim strings, enforce required/min/max matching column lengths. `updateSchema` can reuse the create schema for PUT.

For params, use **one** check; stacking `.regex()` and `.refine()` produces duplicate errors for the same value:

```ts
export const idParamsSchema = z.object({
    id: z.string().refine(
        (value) => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)),
        'Id must be a positive integer'
    ),
});
```

Validation middleware (`validateBody`, `validateParams`) calls `next(new BadRequestError('Validation failed', issues))`; it must not send responses itself.

### Repository

Only this layer touches the DB. Parameterize every query, select explicit columns, and use `RETURNING` for writes:

```ts
const result = await pool.query<TraineeRow>(
    `UPDATE trainees SET first_name = $1, /* ... */ WHERE id = $6
     RETURNING id, first_name, /* ... */`,
    [/* ... */]
);
return result.rows[0]; // undefined => not found
```

For delete, use `DELETE ... WHERE id = $1` and return `(rowCount ?? 0) > 0`.

### Service

Business rules and mapping live here; no `Request`/`Response`. Throw `NotFoundError` when a row is missing. Rely on the DB unique index (not a pre-check) for duplicates and map PostgreSQL error `23505` only when `error.constraint` matches the known index/constraint name; throw `DuplicateTraineeError`. A pre-check plus insert is racy — remove it once the DB enforces uniqueness.

### Errors and global handler

Use an `HttpError` base (`statusCode`, optional `details`) and subclasses: `BadRequestError(400)`, `NotFoundError(404)`, `DuplicateTraineeError(409)`. Register `errorHandler` in `index.ts` **after** the routers:

- `HttpError` → status + `{ message, errors? }`.
- Body-parser/Express errors exposing a 4xx `status` → that status + `{ message: "Invalid request" }` (malformed JSON must be 400, not 500).
- Unknown errors → log and `500 { message: "Internal server error" }`.
- If `res.headersSent`, delegate with `next(error)`.

Controllers then contain **no** `try/catch`, no error responses, and no id parsing: Express 5 forwards rejected async handlers.

### Controller and route

Controllers call the service and send the success response only:

```ts
const trainee = await getTraineeByIdService(Number(req.params.id));
res.status(200).json(trainee);
```

Routes apply param validation to `/:id` for GET/PUT/DELETE, body validation to POST/PUT, and keep static paths before parameterized ones. Register the router before the error handler and before any 404 handler. No auth exists in this project yet; do not invent it.

## Step 4 — Database changes

- `database/init/schema.sql` runs only when the `postgres_data` volume is first created. Update it for fresh installs, and apply the same change to the running DB with `psql`.
- Check for conflicting rows before adding a unique constraint. Ask the user before deleting existing data.
- Case-insensitive duplicates need an expression index, not a table `UNIQUE`:

```sql
CREATE UNIQUE INDEX IF NOT EXISTS trainees_unique_data
    ON trainees (lower(first_name), lower(last_name), lower(field_of_study),
                 lower(pole), lower(academic_year));
```

- Seed rows belong in `schema.sql` after the table; also insert them into the live DB. Sequences may skip ids after deleted test rows — that is normal.

## Step 5 — Verify

Run commands in containers from the repo root (source edits hot-reload; rebuild only dependencies/Dockerfiles):

```bash
docker compose --env-file env/.env up -d
docker compose --env-file env/.env exec backend npm run build
```

On Windows this environment may expose Docker only through WSL. If the host daemon is unavailable, use `wsl -d Ubuntu -e bash -lc "..."`; idle containers may have exited, so `up -d` first. For multi-step checks, write a temporary bash script under `/tmp` in WSL instead of fighting PowerShell quoting, then delete it.

Exercise the live API with `curl` and verify success plus failures: valid CRUD, invalid id, invalid/missing body, missing row, duplicate (including different casing), and malformed JSON. Create temporary rows through the API and delete them afterward; never delete pre-existing user data.

## Common mistakes to avoid

- Adding a duplicate pre-check and treating it as sufficient; enforce with a DB constraint and map `23505`.
- Mapping every `23505` to a resource conflict; check `error.constraint`.
- Sending validation responses inside controllers/middleware instead of the global handler.
- Forgetting to register the error handler after routes, or letting malformed JSON become a 500.
- Using `?` placeholders in PostgreSQL (use `$1`) or assuming `insertId`.
- Returning `BIGINT`/`Date` unchanged from `pg` without mapping.
- Missing `.js` extensions or type-only imports in `NodeNext`.
- Editing `schema.sql` and assuming an existing volume picks it up.
- Rebuilding containers for source-only changes, or running `npm` on the host.
- Reverting unrelated user edits or deleting rows/constraints without confirmation.

## Definition of done

- [ ] Route, controller, service, repository, types, mapper, and validation follow the existing layout.
- [ ] Queries are parameterized and isolated in the repository.
- [ ] Controllers have no error handling; `HttpError` subclasses flow to the global handler.
- [ ] Duplicate protection is enforced by the DB and mapped to 409.
- [ ] `GET/POST/PUT/DELETE` return the project's documented statuses and DTOs.
- [ ] `schema.sql` and the live DB both reflect any schema/seed change.
- [ ] `npm run build` passes and live API checks cover success and failure paths.
- [ ] `AGENTS.md` is updated and the changed files/endpoints are reported.
