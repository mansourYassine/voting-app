# voting-app

**CMC CS English Public Speaking Competition Platform**

A web platform for managing an English public speaking competition. This repository contains the initial development environment, consisting of a React frontend, an Express backend, and a PostgreSQL database. All services run locally using Docker Compose.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 17 |
| Containerization | Docker, Docker Compose |

## Prerequisites

Before getting started, make sure you have installed:

- [Git](https://git-scm.com/)
- [Docker](https://docs.docker.com/get-docker/) with the Docker Compose plugin
- [GNU Make](https://www.gnu.org/software/make/) (optional, for the Makefile commands)

You do not need to install Node.js, npm, or PostgreSQL directly on your machine. They are used inside the Docker containers.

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

Open `env/.env` and configure your database credentials:

```dotenv
DB_NAME=eps_competition
DB_USER=your_preferred_username
DB_PASSWORD=your_strong_password
DB_PORT=5432
DB_HOST=localhost
```

Use your own credentials. The `env/.env` file is intended for local configuration and must not be committed to the repository.

The `env/.env.example` file contains placeholders and can safely be shared.

### 3. Start the Project

You can manage the services using either the Makefile or Docker Compose directly. Both methods perform the same operations.

**Option A: Using Makefile**

```bash
make up
```

This builds the Docker images and starts all services in the background.

**Option B: Using Docker Compose**

```bash
docker compose --env-file env/.env up -d --build
```

The first startup may take a little longer because Docker needs to download the required images and install the project dependencies.

### 4. Access the Services

Once all containers are running, the services are available at:

| Service | Address | Description |
|---|---|---|
| Frontend | http://localhost:5173 | React application served by Vite |
| Backend | http://localhost:3000 | Express server |
| PostgreSQL | `localhost:5432` | Database connection endpoint |

The backend currently exposes a simple test route at `/`:

```json
{
  "message": "hello browser!"
}
```

**Note:** PostgreSQL is a database server, not a web server. Opening `localhost:5432` in a browser will not display a webpage. Use a PostgreSQL client to interact with it.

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

This file is mounted into PostgreSQL's initialization directory. When PostgreSQL initializes a new, empty database volume, it automatically executes the SQL file to create the tables and insert the initial criteria.

Database files are stored in the Docker named volume `postgres_data`.

This means:

- `make stop` stops the containers without deleting them or their data.
- `make down` removes the containers and network but preserves the database volume.
- Starting the project again reuses the existing database data.
- The initialization SQL is executed only when PostgreSQL initializes a new, empty data volume.

**Important:** Running `docker compose down -v` removes the named volume and permanently deletes the database data stored in it. Only use this command when you intentionally want to reset the local database.

Changes made to `database/init/schema.sql` will not automatically affect an already initialized database. They are applied automatically only when PostgreSQL initializes a new, empty volume.

## Development Notes

- The frontend runs using Vite's development server.
- The backend runs using its development script inside the Node.js container.
- Application source files are copied into the Docker images during the build process. They are not currently mounted as live source folders.
- After modifying application source files, run `make up` to rebuild the images and start the updated services. You can also use the equivalent Docker Compose command.
- Docker Compose automatically creates a network that allows the containers to communicate using their service names. For example, the backend can reach PostgreSQL using the hostname `postgres` rather than `localhost`.
- The backend database connection has not yet been implemented.

## Project Structure

```text
voting-app/
├── backend/
│   ├── src/                 # Backend source code
│   └── Dockerfile
│
├── frontend/
│   ├── src/                 # Frontend source code
│   └── Dockerfile
│
├── database/
│   └── init/
│       └── schema.sql       # Initial database schema and seed data
│
├── env/
│   ├── .env                 # Local environment configuration
│   └── .env.example         # Environment configuration template
│
├── docker-compose.yml       # Docker services configuration
└── Makefile                 # Docker management shortcuts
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