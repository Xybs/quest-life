# QuestLife

A gamified productivity app that turns your daily tasks into an RPG adventure.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend:** Supabase (PostgreSQL, Auth, Edge Functions)

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Docker](https://www.docker.com/) (required by Supabase CLI)

## Quick Start

```bash
# Install dependencies
make install

# Start all services (Supabase + frontend)
make start
```

Open http://localhost:5173

## Admin Credentials

```
Email:    admin@questlife.local
Password: admin123
```

## Available Commands

| Command | Description |
|---------|-------------|
| `make install` | Install npm dependencies |
| `make start` | Start Supabase + frontend dev server |
| `make stop` | Stop all services |
| `make supabase` | Start Supabase only |
| `make frontend` | Start frontend only |
| `make build` | Build for production (outputs to ./dist) |
| `make reset` | Reset database with migrations + seed data |
| `make status` | Show status of all services |
| `make logs` | Show Supabase logs |
| `make lint` | Run ESLint |
| `make test` | Run tests |

## Service URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Supabase API | http://localhost:54321 |
| Supabase Studio | http://localhost:54323 |
| Inbucket (email) | http://localhost:54324 |
| PostgreSQL | localhost:54322 |

## Project Structure

```
quest-life/
├── src/                # React frontend source
├── supabase/
│   ├── migrations/     # Database migrations
│   ├── functions/      # Edge functions
│   ├── seed.sql        # Development seed data
│   └── config.toml     # Supabase configuration
├── public/             # Static assets
├── dist/               # Production build output
└── Makefile            # Development commands
```

## Development Workflow

1. Make changes to the frontend in `src/`
2. Database changes go in `supabase/migrations/`
3. Run `make reset` to apply migrations and reseed
4. Run `make build` to create production build

For detailed setup instructions, troubleshooting, and architecture details, see [docs/LOCAL_DEVELOPMENT.md](docs/LOCAL_DEVELOPMENT.md).
