#!/usr/bin/env bash
# Starts the mocks and the app in the background, then returns (proto-build §4).
set -euo pipefail
cd "$(dirname "$0")/.."
port="$(node -e 'const [port] = require("./.devcontainer/devcontainer.json").forwardPorts; if (!Number.isInteger(port)) throw new Error("Missing app port"); console.log(port)')"
mkdir -p .scratch
docker compose up -d --wait
[ -f app/.env ] || cp app/.env.example app/.env
[ -x node_modules/.bin/next ] || yarn install --frozen-lockfile --non-interactive
if curl -fs -o /dev/null --max-time 3 "http://localhost:$port"; then
  echo "the app already answers on port $port"
  exit 0
fi
nohup setsid yarn --cwd app dev --hostname 0.0.0.0 --port "$port" > .scratch/app.log 2>&1 < /dev/null &
pid=$!
for _ in $(seq 60); do
  curl -fs -o /dev/null --max-time 3 "http://localhost:$port" && { echo "the app answers on port $port"; exit 0; }
  kill -0 "$pid" 2>/dev/null || break
  sleep 2
done
echo "the app did not answer on port $port: see .scratch/app.log" >&2
exit 1
