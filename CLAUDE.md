# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

QuestLife is a gamified productivity app (RPG-style) built with React/TypeScript and Supabase. All UI text is in Brazilian Portuguese.

## Development Commands

```bash
# Primary workflow (via Makefile)
make start          # Start Supabase + frontend dev server
make stop           # Stop Supabase
make frontend       # Frontend only (localhost:5173)
make build          # Production build
make reset          # Reset DB: re-run all migrations + seed
make test           # Run tests (vitest run)
make lint           # ESLint

# npm scripts
npm run dev         # Vite dev server (port 5173)
npm run test:watch  # Vitest in watch mode
npx vitest run src/test/someFile.test.ts  # Single test file

# Database
make migrate        # Apply pending migrations
make db-shell       # PostgreSQL shell
make db-diff        # Show migration diff
```

**Admin credentials:** admin@questlife.local / admin123

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite (SWC), Tailwind CSS, shadcn/ui (Radix)
- **State:** React Query (TanStack) for server state, AuthContext for auth
- **Forms:** React Hook Form + Zod validation
- **Backend:** Supabase (PostgreSQL, Auth, Edge Functions)
- **Routing:** React Router DOM v6

## Architecture

### Data Flow Pattern
AuthProvider (context) wraps the app. Each domain (tasks, goals, habits, rewards, base, attributes) has a dedicated custom hook in `src/hooks/` that encapsulates Supabase queries via React Query. Hooks return query results and mutation functions. Components consume hooks directly.

### Key Abstractions
- **`src/contexts/AuthContext.tsx`** - Global auth state: user, session, profile, isAdmin, signIn/signOut/refreshProfile
- **`src/hooks/use*.ts`** - Domain hooks (useTasks, useGoals, useHabits, useRewards, useBase, useAdmin, useWeeklySummary, useMentor, useAvatarFF). Each manages CRUD + React Query cache invalidation. Utility hooks: `use-mobile` (responsive breakpoint), `use-toast` (toast notifications).
- **`src/types/database.ts`** - All TypeScript interfaces, enums, and game constants (XP tables, difficulty mappings, attribute categories)
- **`src/integrations/supabase/`** - Supabase client setup and auto-generated types

### Important Supabase RPCs
Business logic lives in PostgreSQL functions called via `supabase.rpc()`:
- `complete_task` - Awards XP/shards, checks level-up
- `increment_habit` - Increments progress, awards on completion
- `initialize_player_rpg` - Sets up base, structures, attributes for new players

### Game Systems
- **XP/Leveling:** XP awarded per task/habit completion, level thresholds in `getXpForNextLevel()`
- **Shards:** Currency earned from tasks, spent on rewards
- **Base Building:** Levels 1-5, structures (campfire), tied to streak/level progression
- **Attributes:** Strength, Resilience, Intellect, Focus, Vitality
- **Avatar:** Gender, body parts, color customization stored in `avatar` table

### Admin Tools
- **`src/components/AdminDrawer.tsx`** - Slide-out panel (red tab, bottom-right) visible only to admin users. Provides shortcuts for testing scenarios (streak manipulation, level adjustments, etc.).

### Routing
Protected routes via `ProtectedRoute` component. Pages in `src/pages/`. Route definitions in `App.tsx`.

## Path Alias

`@/*` maps to `./src/*` (configured in vite.config.ts and tsconfig).

## Environment Setup

Copy `.env.local.example` to `.env.local`. Variables prefixed with `VITE_` are exposed to frontend via `import.meta.env`.

## TypeScript Config

Strict mode is OFF (noImplicitAny: false, strictNullChecks: false). This is intentional for flexibility with React Query data types.

## Database Migrations

Migrations live in `supabase/migrations/` (ordered by timestamp). Seed data in `supabase/seed.sql`. Run `make reset` to rebuild from scratch.
