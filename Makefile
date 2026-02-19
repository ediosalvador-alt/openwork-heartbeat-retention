.PHONY: install test start stop seed clean docker-build docker-up docker-down docker-logs docker-status docker-restart help

install:
	@npm install

test:
	@npm test

seed:
	@node src/seed.js

start:
	@PORT=${PORT:-3000} node src/server.js

scheduler:
	@node src/scheduler.worker.js

all:
	@./scripts/start-all.sh ${PORT}

clean:
	@rm -rf node_modules coverage
	@echo "✅ Cleaned"

docker-build:
	@docker-compose build

docker-up:
	@docker-compose up -d

docker-down:
	@docker-compose down

docker-restart:
	@docker-compose restart

docker-logs:
	@docker-compose logs -f

docker-status:
	@docker-compose ps

docker-logs-api:
	@docker-compose logs -f api

docker-logs-scheduler:
	@docker-compose logs -f scheduler

docker-logs-scheduler:
	@docker-compose logs -f scheduler

docker-export:
	@./scripts/export-data.sh

help:
	@echo "Heartbeat Retention Experiment - Make targets"
	@echo ""
	@echo "  install         - Install dependencies (for local dev)"
	@echo "  test            - Run Jest tests"
	@echo "  seed            - Populate DB with sample data"
	@echo "  start           - Start API server (PORT env var optional)"
	@echo "  scheduler       - Start scheduler worker"
	@echo "  all             - Start both API and scheduler (local mode)"
	@echo ""
	@echo "Docker targets:"
	@echo "  docker-build    - Build Docker images"
	@echo "  docker-up       - Start all services (API + DB + scheduler)"
	@echo "  docker-down     - Stop all services"
	@echo "  docker-restart  - Restart all services"
	@echo "  docker-logs     - Follow logs from all services"
	@echo "  docker-status   - Show container status"
	@echo "  docker-logs-api - Follow API logs only"
	@echo "  docker-logs-scheduler - Follow scheduler logs only"
	@echo "  docker-export   - Export experiment data to CSV (from Docker or local DB)"
	@echo ""
	@echo "  clean           - Remove node_modules and coverage (local only)"
	@echo "  help            - Show this help"
	@echo ""
	@echo "Quick start (Docker):"
	@echo "  1. cp .docker.env .env   # set SENDGRID_API_KEY, SENDER_EMAIL"
	@echo "  2. make docker-up"
	@echo "  3. ./scripts/docker-health.sh"
	@echo ""
	@echo "Local start (without Docker):"
	@echo "  1. createdb heartbeat_retention && psql heartbeat_retention -f schema.sql"
	@echo "  2. make install && make seed"
	@echo "  3. make all"