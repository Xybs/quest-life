# QuestLife Local Development

This guide explains how to set up and run QuestLife locally using the Supabase CLI and Makefile.

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [Supabase CLI](https://supabase.com/docs/guides/cli/getting-started)
- [Docker](https://www.docker.com/) (required by Supabase CLI to run local services)

## Quick Start

1. **Install dependencies:**
   ```bash
   make install
   ```

2. **Copy the environment file:**
   ```bash
   cp .env.local.example .env.local
   ```
   (Or use the existing `.env.local` if already configured)

3. **Start the development environment:**
   ```bash
   make start
   ```
   This starts Supabase services (via Docker under the hood) and the Vite dev server.

4. **Open the app:**
   - Frontend: http://localhost:5173
   - Login with admin credentials (see below)

## Services

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:5173 | React app with hot reload (Vite) |
| Supabase API | http://localhost:54321 | REST API endpoint |
| Studio | http://localhost:54323 | Supabase admin dashboard |
| Inbucket | http://localhost:54324 | Email testing (catches all emails) |
| PostgreSQL | localhost:54322 | Direct database access |

## Test Credentials

**Admin User:**
- Email: `admin@questlife.local`
- Password: `admin123`

This user has `is_admin = true` and can use the Admin Drawer (red tab, bottom-right).

## Makefile Commands

All development commands are run via `make`. Run `make help` to see the full list.

```bash
# Core
make start          # Start Supabase + frontend dev server
make stop           # Stop all services
make supabase       # Start Supabase services only
make frontend       # Start frontend dev server only
make status         # Show status of all services
make logs           # Show Supabase logs

# Database
make reset          # Reset database (re-run all migrations + seed)
make migrate        # Apply pending migrations
make db-shell       # Open PostgreSQL shell
make db-diff        # Show diff between local migrations and database

# Build & Quality
make build          # Production build (outputs to ./dist)
make lint           # Run ESLint
make test           # Run tests (vitest)

# Utilities
make open           # Open frontend in browser
make open-studio    # Open Supabase Studio in browser
make open-email     # Open Inbucket in browser
make clean          # Stop services and clean build artifacts
```

## Working with Migrations

### Adding a new migration

1. Make your schema changes in Supabase Studio or write SQL directly
2. Run `make db-diff` to generate a migration file from the diff
3. Or create a migration file manually in `supabase/migrations/` (timestamped)
4. Run `make reset` to verify migrations apply cleanly with seed data

### Applying migrations

- **Locally:** `make migrate` applies pending migrations to your local database
- **Full reset:** `make reset` drops the database and re-applies all migrations + seed data
- **Production:** `supabase db push` pushes migrations to the remote Supabase project

### Seed data

`supabase/seed.sql` runs after migrations on `make reset`. It creates the admin user with a full RPG setup (base, structures, attributes, avatar, sample tasks/habits/goals/rewards).

## Architecture

```
┌─────────────┐
│   Frontend  │
│  (Vite Dev) │
│  :5173      │
└──────┬──────┘
       │ HTTP
       ▼
┌──────────────────────────────────────────┐
│         Supabase CLI (local)             │
│                                          │
│  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │   Auth   │  │   REST   │  │ Studio │ │
│  │ (GoTrue) │  │(PostgREST)│ │ :54323 │ │
│  │          │  │          │  │        │ │
│  └────┬─────┘  └────┬─────┘  └───┬────┘ │
│       └──────────────┼────────────┘      │
│                      ▼                   │
│              ┌──────────────┐            │
│              │  PostgreSQL  │            │
│              │    :54322    │            │
│              └──────────────┘            │
└──────────────────────────────────────────┘
```

All backend services are managed by the Supabase CLI (`supabase start`/`supabase stop`). Docker runs under the hood but you interact only through the CLI and Makefile.

## Troubleshooting

### Services won't start

1. Check if ports are in use:
   ```bash
   lsof -i :5173,54321,54322,54323,54324
   ```

2. Check Supabase status and logs:
   ```bash
   make status
   make logs
   ```

3. Try a full reset:
   ```bash
   make stop
   make start
   ```

### Database issues

1. Check Supabase is running:
   ```bash
   make status
   ```

2. Open a PostgreSQL shell to inspect:
   ```bash
   make db-shell
   ```

3. Reset database to a clean state:
   ```bash
   make reset
   ```

### Auth not working

1. Ensure Supabase services are running (`make status`)
2. Check that `.env.local` has the correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Run `make reset` to recreate the admin user

### Changes not reflecting

1. **Frontend changes:** Should auto-reload via Vite HMR
2. **Database schema changes:** Run `make reset` to re-apply migrations
3. **Environment variable changes:** Restart the dev server (`make stop` then `make start`)

## Differences from Production

| Aspect | Local | Production |
|--------|-------|------------|
| Email | Caught by Inbucket | Real SMTP |
| Auth confirmation | Auto-confirmed | Email verification |
| Database | Supabase CLI (Docker) | Supabase managed |
| SSL | None (HTTP) | HTTPS |

## Tips

1. **Use Studio** for quick database inspection: http://localhost:54323 (or `make open-studio`)
2. **Check emails** at Inbucket when testing password reset: http://localhost:54324 (or `make open-email`)
3. **Use Admin Drawer** (red tab, bottom-right when logged in as admin) to quickly set up test scenarios
4. **Database shell** for complex queries: `make db-shell`
5. **View logs**: `make logs`
