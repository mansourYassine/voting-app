
# COLORS
RESET   := \033[0m
WHITE   := \033[1;37m
GREY    := \033[1;90m
RED     := \033[1;31m
GREEN   := \033[1;32m
YELLOW  := \033[1;33m
BLUE    := \033[1;34m
CYAN    := \033[1;36m
MAGENTA := \033[1;35m
ORANGE  := \033[1;38;5;208m

# VARIABLES
COMPOSE := docker compose --env-file env/.env
.DEFAULT_GOAL := help

# RULES
# Build images and start containers in the background
up:
	@printf "$(GREEN)Starting Platform containers...$(RESET)\n"
	@$(COMPOSE) up -d --build

# Build Docker images without starting containers
build:
	@printf "$(BLUE)Building Docker images...$(RESET)\n"
	@$(COMPOSE) build

# Start existing stopped containers
start:
	@printf "$(GREEN)Starting containers...$(RESET)\n"
	@$(COMPOSE) start

# Stop containers without removing them
stop:
	@printf "$(YELLOW)Stopping containers...$(RESET)\n"
	@$(COMPOSE) stop

# Restart containers
restart:
	@printf "$(CYAN)Restarting containers...$(RESET)\n"
	@$(COMPOSE) restart

# Stop and remove containers and the project network
down:
	@printf "$(YELLOW)Stopping and removing containers...$(RESET)\n"
	@$(COMPOSE) down

# Display logs of a selected service
log:
	@printf "$(CYAN)Choose a service to view logs:$(RESET)\n"; \
	printf "$(WHITE)1) All services$(RESET)\n"; \
	printf "$(BLUE)2) Frontend$(RESET)\n"; \
	printf "$(ORANGE)3) Backend$(RESET)\n"; \
	printf "$(GREEN)4) Database (PostgreSQL)$(RESET)\n"; \
	printf "Choice: "; \
	read -r choice; \
	case "$$choice" in \
		1) $(COMPOSE) logs -f ;; \
		2) $(COMPOSE) logs -f frontend ;; \
		3) $(COMPOSE) logs -f backend ;; \
		4) $(COMPOSE) logs -f postgres ;; \
		*) printf "$(RED)Invalid choice.$(RESET)\n"; exit 1 ;; \
	esac

# Open a shell inside a selected container
shell:
	@printf "$(CYAN)Choose a service to open a shell:$(RESET)\n"; \
	printf "$(BLUE)1) Frontend$(RESET)\n"; \
	printf "$(ORANGE)2) Backend$(RESET)\n"; \
	printf "$(GREEN)3) Database (PostgreSQL)$(RESET)\n"; \
	printf "Choice: "; \
	read -r choice; \
	case "$$choice" in \
		1) service=frontend; color="$(BLUE)" ;; \
		2) service=backend; color="$(ORANGE)" ;; \
		3) service=postgres; color="$(GREEN)" ;; \
		*) printf "$(RED)Invalid choice.$(RESET)\n"; exit 1 ;; \
	esac; \
	printf "$${color}Opening shell for $$service...$(RESET)\n"; \
	$(COMPOSE) exec "$$service" sh

# Display help message with available targets
help:
	@printf "\n$(WHITE)Platform - Docker Management$(RESET)\n\n"
	@printf "$(CYAN)Usage: make [target]$(RESET)\n\n"
	@printf "$(GREEN)  up       $(RESET): Build images and start containers.\n"
	@printf "$(BLUE)  build    $(RESET): Build Docker images.\n"
	@printf "$(GREEN)  start    $(RESET): Start stopped containers.\n"
	@printf "$(YELLOW)  stop     $(RESET): Stop containers.\n"
	@printf "$(CYAN)  restart  $(RESET): Restart containers.\n"
	@printf "$(RED)  down     $(RESET): Remove containers and network.\n"
	@printf "$(CYAN)  log      $(RESET): Select a service to view logs.\n"
	@printf "$(MAGENTA)  shell    $(RESET): Select a service to open its shell.\n"
	@printf "$(GREY)  help     $(RESET): Display this help message.\n\n"

.PHONY: up build start stop restart down log shell help
