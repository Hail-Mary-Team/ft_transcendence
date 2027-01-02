.PHONY: build up stop down logs clean

build:
	python3 infra/setup.py

up: build
	docker compose -f build/docker-compose.yml up -d --build

stop:
	docker compose -f build/docker-compose.yml stop

down:
	docker compose -f build/docker-compose.yml down

logs:
	docker compose -f build/docker-compose.yml logs -f

clean:
	docker compose -f build/docker-compose.yml down -v
	rm -rf build
