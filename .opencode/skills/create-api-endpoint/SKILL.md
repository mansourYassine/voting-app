---
name: create-api-endpoint
description: Create or extend a complete Express + TypeScript REST API endpoint using the target project's existing architecture and conventions, with route, controller, service, and repository responsibilities. Detects the project's file layout, module system, validation library, database driver or ORM (PostgreSQL, MySQL, SQLite, MongoDB, Prisma, Drizzle, TypeORM, etc.), auth middleware, error handling, and response format before writing code. Use when adding a new resource, CRUD endpoint, or action to any Express/TypeScript backend.
---

# Create an API Endpoint (Express + TypeScript)

Build a complete endpoint as a vertical slice with four responsibilities:

1. **Route** — HTTP method, path, middleware wiring.
2. **Controller** — read the request and send the response.
3. **Service** — business rules, authorization scoping, orchestration.
4. **Repository** — all database/data-store access.

This skill is project-agnostic. Do not assume a folder layout, database, ORM,
validation library, module system, or response format. Inspect the target
project and mirror what it already does.

## Core rule: match the project, don't reshape it

- Read existing code before creating files.
- Reuse the project's existing folders, file naming, imports, response shape,
  error classes, validation library, and data-access style.
- If the project already has a feature module, copy its structure.
- If the project has no clear layering, keep the four responsibilities separate
  but place them wherever the project fits. Do not reorganize unrelated code.
- Do not add a new dependency (ORM, validation library, HTTP helper) unless the
  user approves it.
- Keep changes scoped to the requested endpoint.

## Step 1 — Discover the project conventions

Read these first:

1. `package.json` — dependencies, scripts, `"type": "module"` or CommonJS.
2. `tsconfig.json` — module/target, path aliases, strict flags.
3. One existing endpoint end-to-end, from route registration to database access.
4. The app entrypoint and how routers are mounted.
5. The database client or ORM configuration.
6. The validation approach (Zod, Joi, class-validator, Yup, manual, none).
7. Auth and authorization middleware, if any.
8. The global error handler and response envelope.
9. The test setup and available typecheck/lint commands.

Useful searches:

```bash
git status --short
rg "express\.Router|Router\(" src
rg "app\.use\(" src
rg "prisma|drizzle|typeorm|sequelize|knex|pg|mysql2|mongoose" package.json
```

Before coding, write down the conventions you found:

- Where routes, controllers, services, and repositories live.
- Whether imports need file extensions or path aliases.
- How database queries are written and parameterized.
- Which validation middleware is used and in what order.
- The success and error response shapes.
- How authentication and roles are enforced.
- The typecheck, lint, and test commands.

If the project has no existing endpoint to copy, ask the user for the preferred
layout, database layer, and validation approach before choosing one.

## Step 2 — Define the endpoint contract

Confirm:

1. Resource name and data store/table/collection.
2. Fields, types, required/optional status, and nullability.
3. HTTP methods, paths, and status codes.
4. Request body, path params, and query params.
5. Auth requirements and allowed roles.
6. Whether records are scoped to the current user or tenant.
7. Response shape for success and failure.

Example:

| Method | Path                    | Handler          | Auth             | Status |
| ------ | ----------------------- | ---------------- | ---------------- | ------ |
| GET    | `/api/projects`         | `getAllProjects` | authenticated    | 200    |
| GET    | `/api/projects/:id`     | `getProjectById` | authenticated    | 200    |
| POST   | `/api/projects`         | `createProject`  | admin            | 201    |
| PUT    | `/api/projects/:id`     | `updateProject`  | admin            | 200    |
| DELETE | `/api/projects/:id`     | `deleteProject`  | admin            | 200    |

If the data store schema does not exist or the fields are ambiguous, ask the
user. Do not guess table or column names.

## Step 3 — Implement the four layers

### Types / DTOs

Follow the project's existing type organization. If it separates database rows
from API DTOs, keep both: the row reflects the data-store shape, and the DTO
reflects the JSON shape.

```ts
// Adjust names and optionality to the project's actual schema and style.
export interface ProjectRow {
    id: number;
    owner_id: number;
    name: string;
    description: string | null;
    created_at: string;
}

export interface Project {
    id: number;
    ownerId: number;
    name: string;
    description: string | null;
    createdAt: string;
}
```

If the project returns database entities directly, do that instead. Never expose
password hashes, tokens, or internal-only columns.

### Validation

Use the project's existing validation library and middleware. The following is
only a Zod example; write the equivalent for Joi, class-validator, Yup, or
whatever the project already uses.

```ts
import { z } from "zod";

export const projectParamsSchema = z.object({
    id: z.string().regex(/^\d+$/, "Id must be numeric"),
});

export const createProjectSchema = z.object({
    name: z.string().trim().min(1, "Name is required!").max(100),
    description: z.string().trim().max(300).optional(),
});

export const updateProjectSchema = z.object({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().max(300).optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
```

Keep validation at the HTTP boundary (middleware or controller), not in the
repository.

### Repository

This is the only layer that talks to the database. Reuse the project's client,
query helper, or ORM. Always parameterize queries; never concatenate user input
into SQL.

```ts
// Use the project's actual client, imports, and query style.
export async function findById(projectId: number): Promise<ProjectRow | undefined> {
    // PostgreSQL example. Adapt to the project's driver or ORM.
    const result = await pool.query<ProjectRow>(
        "SELECT id, owner_id, name, description, created_at FROM project WHERE id = $1",
        [projectId],
    );

    return result.rows[0];
}
```

Common adaptations:

| Data layer | Find-by-id pattern |
| ---------- | ------------------ |
| `pg` | `const { rows } = await pool.query<Row>(sql, [id]); return rows[0];` |
| `mysql2` | `const [rows] = await pool.execute<Row[]>(sql, [id]); return rows[0];` |
| Prisma | `return prisma.project.findUnique({ where: { id } });` |
| Drizzle | `return db.select().from(projects).where(eq(projects.id, id)).limit(1);` |
| TypeORM | `return repository.findOneBy({ id });` |
| Mongoose | `return ProjectModel.findById(id).lean();` |

For inserts, updates, and deletes, follow the project's existing return
conventions: generated ID, created row, affected-row count, boolean, or void.
Do not assume `insertId`, `affectedRows`, or a specific result shape unless the
driver uses it.

### Mapper

If the project separates rows from DTOs, convert them in one place:

```ts
export function mapProjectRowToProject(row: ProjectRow): Project {
    return {
        id: row.id,
        ownerId: row.owner_id,
        name: row.name,
        description: row.description,
        createdAt: row.created_at,
    };
}
```

If the project already maps inside the repository or uses entities directly,
follow that pattern instead.

### Service

Put business rules, authorization scoping, related-record checks, and mapping
here. The service should not know about `Request` or `Response`.

```ts
export async function getById(projectId: number): Promise<Project> {
    const project = await projectRepository.findById(projectId);

    if (!project) {
        throw new NotFoundError(`Project with id ${projectId} not found!`);
    }

    return mapProjectRowToProject(project);
}

export async function store(
    user: User,
    projectToCreate: CreateProjectInput,
): Promise<Project> {
    const newProjectId = await projectRepository.insert(user.id, projectToCreate);
    const newProject = await projectRepository.findById(newProjectId);

    if (!newProject) {
        throw new Error(
            `Project ${newProjectId} was inserted but could not be retrieved!`,
        );
    }

    return mapProjectRowToProject(newProject);
}
```

Use the project's existing error classes. If it has no custom errors, use its
standard HTTP error mechanism or a plain `Error` handled by its error
middleware.

### Controller

The controller reads the request, calls the service, and sends the response.
Use the project's existing response envelope and Express typings.

```ts
export async function getProjectById(
    req: Request<{ id: string }>,
    res: Response,
): Promise<void> {
    const projectId = Number(req.params.id);
    const project = await projectService.getById(projectId);

    // Match the project's existing success response shape.
    res.status(200).json({ success: true, data: project });
}

export async function createProject(
    req: Request<{}, {}, CreateProjectInput>,
    res: Response,
): Promise<void> {
    const user = getUserFromRequest(req); // Or use the project's auth helper.
    const project = await projectService.store(user, req.body);

    res.status(201).json({ success: true, data: project });
}
```

- Do not put SQL or business rules in controllers.
- If the project uses Express 5, thrown async errors reach the error middleware
  automatically. If it uses Express 4, use the project's async wrapper or
  `try/catch` pattern so rejections are handled.
- Use the project's existing `req.user` helper or type augmentation instead of
  reading an untyped property.

### Route

Wire the route in the project's existing router style. Reuse its auth and
validation middleware, and keep middleware order consistent.

```ts
import { Router } from "express";
import {
    createProject,
    deleteProject,
    getAllProjects,
    getProjectById,
    updateProject,
} from "../controllers/project.controller";
import {
    createProjectSchema,
    projectParamsSchema,
    updateProjectSchema,
} from "../validations/project.validation";
import { validateBody, validateParams } from "../middlewares/validation";
import { authenticate, authorize } from "../middlewares/auth";

const router = Router();

router.use(authenticate); // Only if the project protects this resource.

router.get("/", authorize("admin", "employee"), getAllProjects);
router.get(
    "/:id",
    authorize("admin", "employee"),
    validateParams(projectParamsSchema),
    getProjectById,
);
router.post("/", authorize("admin"), validateBody(createProjectSchema), createProject);
router.put(
    "/:id",
    authorize("admin"),
    validateParams(projectParamsSchema),
    validateBody(updateProjectSchema),
    updateProject,
);
router.delete(
    "/:id",
    authorize("admin"),
    validateParams(projectParamsSchema),
    deleteProject,
);

export default router;
```

Adapt the middleware signatures and import paths to the project. Put static
paths such as `/stats` before parameterized paths such as `/:id`. Do not add
authentication or role checks if the project does not use them.

### Register the route

Mount the router wherever the project mounts its routes: the app entrypoint, a
central router, or a feature module. Use the project's existing base-path
convention and place it before the 404/not-found handler.

```ts
app.use("/api/projects", projectsRouter);
```

## Step 4 — Verify

Use the project's own scripts first:

```bash
npm run typecheck
npm run lint
npm test
```

If there is no typecheck script but TypeScript is installed:

```bash
npx tsc --noEmit
```

- Fix all type errors. Do not use `any`, `@ts-ignore`, or `@ts-expect-error` to
  hide real problems.
- Run the tests closest to the changed code, then the full suite if practical.
- Only start the dev server or hit a live database when the user asks or the
  environment is safe. Prefer existing mocks and test fixtures.
- Verify both success and failure responses, including validation errors and
  unauthorized/forbidden cases.

## Definition of done

- [ ] Existing project conventions were identified and followed.
- [ ] Route, controller, service, and repository responsibilities are separated.
- [ ] No folder layout, database, ORM, or validation library was imposed.
- [ ] Queries are parameterized and live only in the repository/data layer.
- [ ] Request validation uses the project's existing approach.
- [ ] Auth and authorization match the project's middleware.
- [ ] Success and error responses match the project's existing envelope.
- [ ] No sensitive fields are exposed in responses.
- [ ] The route is registered in the correct place.
- [ ] Typecheck, lint, and relevant tests pass.
- [ ] The created/modified files and final endpoints are reported to the user.

## Common mistakes to avoid

- Copying MySQL `?` placeholders into a PostgreSQL project; use `$1`, `$2`, etc.
- Assuming `insertId`/`affectedRows` when the ORM returns a different shape.
- Adding Zod/Joi/Prisma/etc. when the project already uses another tool.
- Creating a new folder structure instead of using the project's layout.
- Forgetting `.js` extensions in native ESM/NodeNext projects.
- Using `require` in an ESM project or `import` in a CommonJS project without
  following its transpilation setup.
- Forgetting validation or auth middleware on a new route.
- Putting database queries or business logic in controllers.
- Returning raw database rows or leaking password hashes/tokens.
- Swallowing errors that the project's global error handler should format.
- Breaking Express 4 apps by assuming async errors are forwarded automatically.
