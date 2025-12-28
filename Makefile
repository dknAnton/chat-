# Makefile for AI Chat Project

# Docker Compose
DC = docker compose

.PHONY: setup start stop restart logs shell-backend shell-frontend test

setup:
	@echo "Setting up project..."
	@cp -n backend/.env.example backend/.env || true
	@$(DC) up -d --build
	@$(DC) exec php composer install
	@$(DC) exec php php artisan key:generate
	@$(DC) exec php php artisan migrate
	@$(DC) exec php php artisan reverb:install
	@cd frontend && npm install
	@echo "Setup complete! Run 'make start' to launch."

start:
	@echo "Starting Docker containers..."
	@$(DC) up -d
	@echo "Starting Frontend..."
	@echo "Frontend will be available at http://localhost:5173"
	@echo "Backend API is at http://localhost:8000"
	@cd frontend && npm run dev

stop:
	@$(DC) down

restart: stop start

logs:
	@$(DC) logs -f

shell-backend:
	@$(DC) exec php bash

migrate:
	@$(DC) exec php php artisan migrate

test:
	@$(DC) exec php php artisan test
