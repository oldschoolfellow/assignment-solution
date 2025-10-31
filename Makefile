COMPOSE ?= docker compose

.PHONY: build up up-detached down logs restart clean backend-shell frontend-shell

build:
	$(COMPOSE) build

up:
	$(COMPOSE) up

up-detached:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

restart:
	$(COMPOSE) down && $(COMPOSE) up

clean:
	$(COMPOSE) down -v --remove-orphans

backend-shell:
	$(COMPOSE) exec backend sh

frontend-shell:
	$(COMPOSE) exec frontend sh
