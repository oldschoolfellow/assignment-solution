IMAGE_NAME ?= frontend
COMPOSE ?= docker compose

.PHONY: build up up-detached down logs prune

build:
	@docker build -t $(IMAGE_NAME) .

up:
	@$(COMPOSE) up

up-detached:
	@$(COMPOSE) up -d

down:
	@$(COMPOSE) down

logs:
	@$(COMPOSE) logs -f

prune:
	@docker system prune -f
