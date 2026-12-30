.PHONY: config infra-up up down logs tools-up obs-up test-ai eval-ai k6-smoke k6-load

config:
	docker compose config

infra-up:
	docker compose up -d postgres redis kafka kafka-init minio

up:
	docker compose --profile app up -d --build

tools-up:
	docker compose --profile tools up -d

obs-up:
	docker compose --profile app --profile observability up -d

down:
	docker compose --profile app --profile tools --profile observability down

logs:
	docker compose logs -f --tail=100

test-ai:
	cd ai/ai-service && pytest -q

eval-ai:
	cd ai/ai-service && python eval/run_eval.py

k6-smoke:
	k6 run performance-tests/k6_smoke.js

k6-load:
	k6 run performance-tests/k6_load.js

