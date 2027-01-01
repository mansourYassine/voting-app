# voting-app

**CMC CS English Public Speaking Competition Platform**

A real-time web platform for running the CMC English public speaking competition. An admin controls the live competition from a dashboard, a committee of teachers votes from their phones, and a public main screen in the conference room shows the current speaker, per-judge scores, total result, deliberation phase, and final ranking.

All services run locally using Docker Compose.

## Features

- **Admin dashboard:** manage trainees and committee accounts, start/stop/end competitions, open speakers for voting, reveal scores and totals, start deliberation, set the final ranking, and vote as a committee member.
- **Committee voting:** responsive voting form for the five criteria, vote editing until scores are revealed, waiting/locked states, and a final completion screen.
- **Public display:** unauthenticated live screen for the conference room with standby/lobby states, speaker spotlight, judge score bar chart, total result, deliberation screen, animated top-three podium, and full official ranking. Includes a fullscreen toggle and reconnect recovery.
- **Real-time updates:** Socket.IO pushes role-filtered state snapshots to admin/committee clients and public snapshots to the display; REST handles every mutation.
- **Trainee photos:** optional photo upload (resized in the browser) shown across admin screens, committee voting, and the display.
- **Authentication and roles:** shared username/password login with JWT access tokens, httpOnly refresh cookies, bcrypt password hashes, and admin/committee role separation.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v8 |
| Backend | Node.js 24, Express 5, TypeScript, Socket.IO, Zod, bcrypt, jsonwebtoken, multer |
| Database | PostgreSQL 17 |
| Containerization | Docker, Docker Compose |

## Competition Rules and Flow

1. Admin starts a competition. Active admins and committee members and all trainees are snapshotted into the competition.
2. Admin opens any uncompleted trainee for voting. The current trainee cannot be switched once voting opens.
3. Every snapshotted judge (including the admin) scores five criteria from `0` to `20` as whole numbers:
   - Fluency and pronunciation
   - Body language
   - Content and relevance
   - Organization
   - Confidence
4. Judges may edit their vote until scores are revealed; every judge must vote before `Show scores` is allowed.
5. Admin reveals scores (judge averages out of 20), then reveals the total out of 100, then moves to the next trainee.
   - A judge's average is the sum of their criterion points divided by 5.
   - A trainee's total out of 100 is the sum of all snapshot judges' raw averages times 5, divided by the number of snapshot judges. Display values are rounded half-up to whole numbers; raw values remain server-side.
6. Once every trainee is completed, admin starts deliberation, arranges the full unique ranking (resolving ties manually), saves the draft, and publishes the final ranking.
7. Admin ends the competition. Admin setup unlocks for a new competition while old records are preserved, the committee sees a completion screen, and the display keeps the published ranking until a new competition starts.
8. `Stop competition` can be used in any active stage with confirmation: it aborts the competition (record kept), returns committee/display to idle/standby, and unlocks admin setup.

Privacy: committee members never receive score values, totals, results, or rankings; the admin sees only who has voted until scores are revealed; the public display receives only revealed/public data.

## Pages and Routes

| Route | Access | Purpose |
|---|---|---|
| `/login` | Public | Shared admin/committee login; redirects by role |
| `/admin` | Admin | Competition overview and start button; also trainee/committee links |
| `/admin/trainees` | Admin | Trainee list/create/edit/delete with optional photo |
| `/admin/judges` | Admin | Committee account list/create/edit/deactivate |
| `/admin/voting-dashboard` | Admin (active competition) | Live control panel for every competition stage |
| `/admin/voting-dashboard/ranking` | Admin (active competition) | Drag/drop (or mobile move buttons) final ranking draft and publish |
| `/committee` | Committee | Waiting, voting, voted, locked, and done states |
| `/display` | Public | Conference-room main screen for the live competition |

When a competition is active, setup routes (`/admin`, `/admin/trainees*`, `/admin/judges*`) redirect to the dashboard. When no competition is active, competition routes redirect back to `/admin`.

## Prerequisites

Before getting started, make sure you have installed:

- [Git](https://git-scm.com/)
- [Docker](https://docs.docker.com/get-docker/) with the Docker Compose plugin
- [Node.js 24](https://nodejs.org/) and npm (used to install frontend/backend dependencies on the host)
- [GNU Make](https://www.gnu.org/software/make/) (optional, for the Makefile commands)

You do not need to install PostgreSQL on your machine; it runs in the database container.

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/mansourYassine/voting-app
cd voting-app
```

### 2. Configure Environment Variables

Create your local environment file using the provided example:

```bash
cp env/.env.example env/.env
```

Open `env/.env` and configure your database credentials and secrets. A minimal local setup looks like:

```dotenv
DB_NAME=eps_competition
DB_USER=your_preferred_username
DB_PASSWORD=your_strong_password
DB_PORT=5432
DB_HOST=localhost
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGINS=http://localhost:5173
VITE_SERVER_URL=http://localhost:3000
```

- `JWT_SECRET` is required; the backend fails to start without it and there is no development fallback.
- `DB_HOST=localhost` is for host-side clients. Inside Docker Compose, the backend connects to the database service using hostname `postgres`.
- `CLIENT_ORIGINS` is a comma-separated list of browser origins allowed by REST and Socket.IO CORS.
- `VITE_SERVER_URL` is the backend base URL used by the frontend browser client.
- The example template also contains `SERVER_PORT`, but the backend currently listens on fixed internal port `3000` (mapped to host port `3000`).

Use your own credentials. The `env/.env` file is intended for local configuration and must not be committed to the repository. The `env/.env.example` file contains placeholders and can safely be shared.

### 3. Install Frontend and Backend Dependencies

Compose bind-mounts `./frontend` and `./backend` into the containers, which hides the `node_modules` installed in the image. Install both workspaces on the host once before starting (and again after dependency changes):

```bash
(cd frontend && npm install)
(cd backend && npm install)
```

### 4. Start the Project

You can manage the services using either the Makefile or Docker Compose directly. Both methods perform the same operations.

**Option A: Using Makefile**

```bash
make up
```

**Option B: Using Docker Compose**

```bash
docker compose --env-file env/.env up -d --build
```

The first startup may take a little longer because Docker needs to download the base images and build the containers.

### 5. Access the Services

Once all containers are running, the services are available at:

| Service | Address | Description |
|---|---|---|
| Frontend | http://localhost:5173 | React application served by Vite |
| Login | http://localhost:5173/login | Shared admin/committee sign-in |
| Public display | http://localhost:5173/display | Main screen for the conference room |
| Backend | http://localhost:3000 | Express + Socket.IO server |
| PostgreSQL | `localhost:5432` | Database connection endpoint |

**Note:** PostgreSQL is a database server, not a web server. Opening `localhost:5432` in a browser will not display a webpage. Use a PostgreSQL client to interact with it.

### 6. Create the First Admin Account

The database schema seeds five criteria and twelve example trainees, but **no user accounts**. Create an initial admin before logging in.

Generate a bcrypt hash for the admin password (minimum 8 characters):

```bash
docker compose --env-file env/.env exec backend node -e "const bcrypt = require('bcrypt'); bcrypt.hash('change-this-password', 12).then(console.log)"
```

Open `psql` as described in [Accessing the Database](#accessing-the-database) and insert the admin using the generated hash:

```sql
INSERT INTO users (username, password_hash, first_name, last_name, role, is_active)
VALUES ('admin', '<paste-the-bcrypt-hash-here>', 'Admin', 'User', 'ADMIN', TRUE);
```

Once logged in, the admin can create committee accounts and manage trainees from the admin pages. The admin is also a voting judge in every competition.

### LAN / Conference Room Setup

For phones and the display screen on other devices, set `VITE_SERVER_URL` to the host machine's LAN backend address (for example `http://192.168.1.50:3000`) and add the frontend LAN origin to `CLIENT_ORIGINS` (for example `http://192.168.1.50:5173`, keeping `http://localhost:5173` if needed). Then recreate the containers with `docker compose --env-file env/.env up -d`.

---

## Docker Management

All commands should be executed from the project root directory.

### Using the Makefile

The Makefile provides shortcuts for common Docker operations. Run `make` to display the available commands.

| Command | Description |
|---|---|
| `make up` | Build images and start all services in the background |
| `make build` | Build Docker images without starting containers |
| `make start` | Start existing stopped containers |
| `make stop` | Stop running containers |
| `make restart` | Restart the services |
| `make down` | Stop and remove containers and the project network |
| `make log` | Display a menu to select which service logs to follow |
| `make shell` | Display a menu to select a container and open its shell |
| `make help` | Display available commands |

For `make log` and `make shell`, select the desired service by entering its menu number.

Press `Ctrl+C` to stop following logs. Use `exit` to leave a container shell.

### Without the Makefile

The following commands provide the equivalent Docker Compose operations.

**Starting and managing services**

```bash
# Build images and start all services
docker compose --env-file env/.env up -d --build

# Build images only
docker compose --env-file env/.env build

# Start stopped containers
docker compose --env-file env/.env start

# Stop running containers
docker compose --env-file env/.env stop

# Restart services
docker compose --env-file env/.env restart

# Stop and remove containers and the project network
docker compose --env-file env/.env down
```

**Viewing logs**

```bash
# Follow logs from all services
docker compose --env-file env/.env logs -f

# Follow frontend logs
docker compose --env-file env/.env logs -f frontend

# Follow backend logs
docker compose --env-file env/.env logs -f backend

# Follow PostgreSQL logs
docker compose --env-file env/.env logs -f postgres
```

**Opening a container shell**

```bash
# Frontend
docker compose --env-file env/.env exec frontend sh

# Backend
docker compose --env-file env/.env exec backend sh

# PostgreSQL
docker compose --env-file env/.env exec postgres sh
```

---

## Accessing the Database

PostgreSQL can be accessed using its interactive terminal, `psql`, from inside the database container.

**Using the Makefile**

Run:

```bash
make shell
```

Select PostgreSQL from the menu, then execute:

```bash
psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
```

**Using Docker Compose directly**

```bash
docker compose --env-file env/.env exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

Once inside `psql`, you can use these commands:

| Command | Description |
|---|---|
| `\dt` | List database tables |
| `\d users` | Display the structure of the users table |
| `\q` | Exit the PostgreSQL terminal |
| `\?` | Display help for `psql` commands |

## Database Initialization and Persistence

The initial database schema is defined in:

```text
database/init/schema.sql
```

This file is mounted into PostgreSQL's initialization directory. When PostgreSQL initializes a new, empty database volume, it automatically executes the SQL file to create the tables, five scoring criteria, and twelve example trainees. It creates no user accounts.

Data model summary: `users` (admin/committee accounts), `trainees`, `criteria`, `competitions` (status `ACTIVE`/`COMPLETED`/`STOPPED`, stage `WAITING`/`VOTING`/`SCORES`/`TOTAL`/`DELIBERATION`/`FINAL`), snapshot tables `competition_judges` and `competition_trainees`, `votes`/`vote_details` scoped per competition, and `competition_rankings`.

Database files are stored in the Docker named volume `postgres_data`.

This means:

- `make stop` stops the containers without deleting them or their data.
- `make down` removes the containers and network but preserves the database volume.
- Starting the project again reuses the existing database data.
- The initialization SQL is executed only when PostgreSQL initializes a new, empty data volume.
- Changes made to `database/init/schema.sql` will not automatically affect an already initialized database. Apply them manually with `psql` or reset the volume destructively.

**Important:** Running `docker compose --env-file env/.env down -v` removes the named volume and permanently deletes the database data stored in it. Only use this command when you intentionally want to reset the local database.

## Trainee Photos

Trainee photos are optional. On create/edit, the admin can upload a JPEG, PNG, or WebP file up to 5 MB; the browser resizes it to at most 1200 px before upload.

- Files are saved under `backend/uploads/trainees/<uuid>.<ext>` on the host (gitignored) and mounted into the backend container.
- Photos are served publicly at `/uploads/...` so the unauthenticated display can load them.
- Replacing, removing, or deleting a trainee removes the old file; a trainee without a photo shows an initials avatar.
- Back up `backend/uploads/` if you want to preserve photos separately from the database.

## Development Notes

- The frontend runs Vite's dev server on `0.0.0.0:5173`; the backend runs `tsx watch` on `0.0.0.0:3000`. Both `./frontend` and `./backend` are bind-mounted into `/app`, so source edits hot-reload without rebuilding images.
- Rebuild/recreate containers after changing dependencies or Dockerfiles. If dependencies change, update the host `node_modules` and run `docker compose --env-file env/.env up -d --build`.
- Docker Compose creates a network where containers reach each other by service name (`postgres`, `backend`, `frontend`). Browser traffic uses `VITE_SERVER_URL` and `CLIENT_ORIGINS`.
- Backend code is ESM (`NodeNext`); relative TypeScript imports use `.js` extensions.
- No automated tests or CI are configured. Verify changes with:

```bash
docker compose --env-file env/.env exec frontend npm run lint
docker compose --env-file env/.env exec frontend npm run build
docker compose --env-file env/.env exec backend npm run build
```

## API Overview

All JSON API routes are CORS-protected and most require a Bearer access token. Socket.IO namespaces are `/competition` (JWT handshake auth) and `/display` (public); state mutations happen over REST only.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Trainees (admin) | `GET/POST /api/trainee`, `GET/PUT/DELETE /api/trainee/:id` (create/update accept optional multipart `photo` and `removePhoto`) |
| Committee (admin) | `GET/POST /api/committee`, `GET/PUT/DELETE /api/committee/:id` |
| Voting state | `GET /api/voting/state` (admin/committee) |
| Voting flow | `POST /api/voting/start`, `stop`, `end`, `trainees/:traineeId/open`, `reveal-scores`, `reveal-total`, `next-trainee`, `deliberation`, `publish-ranking` (admin) |
| Votes and ranking | `PUT /api/voting/votes/current` (admin/committee), `PUT /api/voting/ranking` (admin) |
| Public uploads | `GET /uploads/...` |

## Project Structure

```text
voting-app/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route handlers (no try/catch; HttpError-based)
│   │   ├── services/         # Business rules and competition state machine
│   │   ├── repositories/     # Parameterized PostgreSQL queries
│   │   ├── routes/           # Express routers
│   │   ├── middlewares/      # Auth, role guards, validation, error handling
│   │   ├── validations/      # Zod request schemas
│   │   ├── types/ | mappers/ # Row/DTO types and mapping
│   │   ├── socket/           # Socket.IO namespaces and broadcasts
│   │   └── utils/            # Tokens, passwords, uploads, helpers
│   ├── uploads/              # Runtime trainee photos (gitignored)
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── auth/             # Auth provider, guards, in-memory session
│   │   ├── competition/      # Live competition provider, stages, shared UI
│   │   ├── components/       # Layout and reusable UI components
│   │   ├── pages/            # Login, admin, committee, display pages
│   │   ├── lib/              # API/socket clients, formatting, helpers
│   │   └── types/ | schemas/ # TypeScript types and Zod schemas
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   └── init/
│       └── schema.sql        # Tables, enums, seed criteria and example trainees
│
├── env/
│   ├── .env                  # Local environment configuration (gitignored)
│   └── .env.example          # Environment configuration template
│
├── docker-compose.yml        # Docker services configuration
└── Makefile                  # Docker management shortcuts
```

## Stopping the Project

To stop the services while keeping the containers and database data, run:

```bash
make stop
```

Or, without the Makefile:

```bash
docker compose --env-file env/.env stop
```

To stop and remove the containers and network while preserving the database data, run:

```bash
make down
```

Or:

```bash
docker compose --env-file env/.env down
```

The PostgreSQL data remains stored in the named volume and will be available the next time the project starts.
