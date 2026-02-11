#!/bin/bash

# QuestLife Local Development Script
# Wrapper around Supabase CLI + npm for convenience.
# Prefer using the Makefile directly: `make help`
#
# Usage: ./dev.sh [command]
#
# Commands:
#   start     - Start all services (default)
#   stop      - Stop all services
#   restart   - Restart all services
#   logs      - Show Supabase logs
#   reset     - Reset database (applies migrations + seed)
#   status    - Show status of all services
#   shell     - Open psql shell to database
#   help      - Show this help message

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Project directory
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

print_header() {
    echo -e "${BLUE}"
    echo "╔═══════════════════════════════════════════╗"
    echo "║         QuestLife Dev Environment         ║"
    echo "╚═══════════════════════════════════════════╝"
    echo -e "${NC}"
}

print_urls() {
    echo -e "${GREEN}Services running:${NC}"
    echo -e "  Frontend:     ${YELLOW}http://localhost:5173${NC}"
    echo -e "  Supabase API: ${YELLOW}http://localhost:54321${NC}"
    echo -e "  Studio:       ${YELLOW}http://localhost:54323${NC}"
    echo -e "  Inbucket:     ${YELLOW}http://localhost:54324${NC} (email testing)"
    echo -e "  PostgreSQL:   ${YELLOW}localhost:54322${NC}"
    echo ""
    echo -e "${GREEN}Admin credentials:${NC}"
    echo -e "  Email:    ${YELLOW}admin@questlife.local${NC}"
    echo -e "  Password: ${YELLOW}admin123${NC}"
}

check_supabase_cli() {
    if ! command -v supabase &> /dev/null; then
        echo -e "${YELLOW}Supabase CLI not found. Installing...${NC}"

        # Detect OS and install
        if [[ "$OSTYPE" == "darwin"* ]]; then
            brew install supabase/tap/supabase
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            npm install -g supabase
        else
            echo -e "${RED}Please install Supabase CLI manually:${NC}"
            echo "https://supabase.com/docs/guides/cli/getting-started"
            exit 1
        fi
    fi
}

start() {
    print_header
    check_supabase_cli

    echo -e "${GREEN}Starting Supabase services...${NC}"
    supabase start

    echo ""
    print_urls

    echo ""
    echo -e "${GREEN}Starting frontend dev server...${NC}"
    echo -e "${YELLOW}Tip: Run 'make reset' to apply seed data (admin user) if this is a fresh setup${NC}"
    echo ""
    npm run dev
}

stop() {
    print_header
    echo -e "${YELLOW}Stopping services...${NC}"

    supabase stop 2>/dev/null || true

    echo -e "${GREEN}Services stopped.${NC}"
}

restart() {
    stop
    start
}

logs() {
    supabase logs
}

reset() {
    print_header
    check_supabase_cli

    echo -e "${YELLOW}Resetting database (migrations + seed)...${NC}"
    supabase db reset

    echo -e "${GREEN}Database reset complete.${NC}"
    echo -e "${GREEN}Admin user created:${NC}"
    echo -e "  Email:    ${YELLOW}admin@questlife.local${NC}"
    echo -e "  Password: ${YELLOW}admin123${NC}"
}

status() {
    print_header
    echo -e "${GREEN}Supabase services:${NC}"
    supabase status 2>/dev/null || echo "Supabase not running (run 'make start' or './dev.sh start')"
}

shell() {
    check_supabase_cli
    echo -e "${GREEN}Connecting to PostgreSQL...${NC}"
    supabase db shell
}

help() {
    print_header
    echo "Usage: ./dev.sh [command]"
    echo ""
    echo "Commands:"
    echo "  start     Start all services (default)"
    echo "  stop      Stop all services"
    echo "  restart   Restart all services"
    echo "  logs      Show Supabase logs"
    echo "  reset     Reset database (applies migrations + seed)"
    echo "  status    Show status of all services"
    echo "  shell     Open psql shell to database"
    echo "  help      Show this help message"
    echo ""
    echo "Note: You can also use the Makefile directly: make help"
    echo ""
    echo "First time setup:"
    echo "  1. make install     # Install npm dependencies"
    echo "  2. make start       # Start all services"
    echo "  3. make reset       # Creates admin user (if fresh DB)"
    echo "  4. Open http://localhost:5173"
}

# Main
case "${1:-start}" in
    start)
        start
        ;;
    stop)
        stop
        ;;
    restart)
        restart
        ;;
    logs)
        logs
        ;;
    reset)
        reset
        ;;
    status)
        status
        ;;
    shell)
        shell
        ;;
    help|--help|-h)
        help
        ;;
    *)
        echo -e "${RED}Unknown command: $1${NC}"
        help
        exit 1
        ;;
esac
