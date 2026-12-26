PORT ?= 5180

.DEFAULT_GOAL := help
.PHONY: help install start test pages

help: ## List the targets
	@awk -F ':.*## ' '/^[a-z]+:.*## / {printf "make %-8s %s\n", $$1, $$2}' $(firstword $(MAKEFILE_LIST))

install: ## Install the packages the tests need
	npm install

start: ## Serve the site at http://localhost:5180 (or set PORT=8000)
	@if python3 -c 'import socket; socket.create_connection(("localhost", $(PORT)), 1)' 2>/dev/null; then \
		echo "Port $(PORT) is already in use. Stop what is using it, or run: make start PORT=8000" >&2; exit 1; \
	fi
	@echo "Open http://localhost:$(PORT)"
	@echo "Press Ctrl+C to stop"
	@python3 -m http.server $(PORT) --bind localhost >/dev/null

test: ## Run the tests (needs Node 22+ and Python 3)
	npm test

pages: ## Rebuild index.html and the pattern pages
	npm run pages
