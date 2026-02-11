# QuestLife Makefile
# Local development - no containers for dev, Docker for production builds
# Usage: make [target]

.PHONY: help start stop logs reset status build test lint clean supabase frontend urls creds install

# Default target
.DEFAULT_GOAL := help

# Colors
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[1;33m
RED := \033[0;31m
NC := \033[0m

#==============================================================================
# Help
#==============================================================================

help: ## Show this help message
	@echo ""
	@echo "$(BLUE)QuestLife Development Commands$(NC)"
	@echo "$(YELLOW)Requires: Node.js, Supabase CLI$(NC)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-15s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(BLUE)Quick Start:$(NC)"
	@echo "  make install   # Install dependencies (first time)"
	@echo "  make start     # Start all services"
	@echo "  open http://localhost:5173"
	@echo ""
	@echo "$(BLUE)Admin Credentials:$(NC)"
	@echo "  Email:    admin@questlife.local"
	@echo "  Password: admin123"
	@echo ""

#==============================================================================
# Core Development Commands
#==============================================================================

install: ## Install npm dependencies
	@echo "$(GREEN)Installing dependencies...$(NC)"
	@npm install

start: ## Start all services (Supabase + frontend in watch mode)
	@echo "$(GREEN)Starting Supabase services...$(NC)"
	@supabase start
	@echo ""
	@$(MAKE) urls
	@$(MAKE) creds
	@echo "$(GREEN)Starting frontend dev server...$(NC)"
	@npm run dev

supabase: ## Start Supabase services only
	@echo "$(GREEN)Starting Supabase services...$(NC)"
	@supabase start
	@echo ""
	@$(MAKE) urls

frontend: ## Start frontend dev server only
	@echo "$(GREEN)Starting frontend dev server...$(NC)"
	@npm run dev

stop: ## Stop all services
	@echo "$(YELLOW)Stopping Supabase services...$(NC)"
	@supabase stop 2>/dev/null || true
	@echo "$(GREEN)All services stopped.$(NC)"

logs: ## Show Supabase logs
	@supabase logs

status: ## Show status of all services
	@echo "$(BLUE)Supabase services:$(NC)"
	@supabase status 2>/dev/null || echo "  Supabase not running (run 'make supabase')"

#==============================================================================
# Database Commands
#==============================================================================

reset: ## Reset database (apply migrations + seed with admin user)
	@echo "$(YELLOW)Resetting database...$(NC)"
	@supabase db reset
	@echo ""
	@echo "$(GREEN)Database reset complete.$(NC)"
	@$(MAKE) creds

migrate: ## Apply pending migrations
	@echo "$(GREEN)Applying migrations...$(NC)"
	@supabase db push --local

db-shell: ## Open PostgreSQL shell
	@supabase db shell

db-diff: ## Show diff between local migrations and database
	@supabase db diff

#==============================================================================
# Build Commands
#==============================================================================

build: ## Build for production (outputs to ./dist)
	@echo "$(GREEN)Building for production...$(NC)"
	@npm run build
	@echo "$(GREEN)Build complete. Output in ./dist$(NC)"

#==============================================================================
# Code Quality
#==============================================================================

lint: ## Run ESLint
	@npm run lint

test: ## Run tests
	@npm run test

#==============================================================================
# Utilities
#==============================================================================

urls: ## Show all service URLs
	@echo ""
	@echo "$(BLUE)Service URLs:$(NC)"
	@echo "  Frontend:     $(YELLOW)http://localhost:5173$(NC)"
	@echo "  Supabase API: $(YELLOW)http://localhost:54321$(NC)"
	@echo "  Studio:       $(YELLOW)http://localhost:54323$(NC)"
	@echo "  Inbucket:     $(YELLOW)http://localhost:54324$(NC) (email testing)"
	@echo "  PostgreSQL:   $(YELLOW)localhost:54322$(NC)"
	@echo ""

creds: ## Show admin credentials
	@echo "$(BLUE)Admin Credentials:$(NC)"
	@echo "  Email:    $(YELLOW)admin@questlife.local$(NC)"
	@echo "  Password: $(YELLOW)admin123$(NC)"
	@echo ""

open: ## Open frontend in browser
	@open http://localhost:5173

open-studio: ## Open Supabase Studio in browser
	@open http://localhost:54323

open-email: ## Open Inbucket (email testing) in browser
	@open http://localhost:54324

clean: ## Stop Supabase and clean build artifacts
	@echo "$(RED)Cleaning up...$(NC)"
	@supabase stop 2>/dev/null || true
	@rm -rf dist node_modules/.cache
	@echo "$(GREEN)Cleanup complete.$(NC)"
