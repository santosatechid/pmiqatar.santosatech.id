#!/bin/sh
# Deploy script — jalankan di HOST (server), bukan di dalam container.
# Image runtime sengaja tidak memuat script ini: ia butuh git + docker CLI.
set -eu

cd "$(dirname "$0")"

: "${COMPOSE_PROJECT_NAME:=pmiqatar}"
export COMPOSE_PROJECT_NAME

if [ ! -f .env ]; then
  echo "ERROR: .env tidak ditemukan. Isi DATABASE_URL, BETTER_AUTH_URL, dll." >&2
  exit 1
fi

echo "== pull repository =="
git pull --ff-only

echo "== build app =="
docker compose build app

echo "== apply database migrations =="
# Worker stage memakai source lengkap + node_modules (termasuk Prisma CLI).
docker compose build worker
docker compose run --rm --no-deps worker bunx prisma migrate deploy

echo "== start app =="
docker compose up -d app

PORT="$(sed -n 's/^PORT=//p' .env | tr -d '"' | head -n1)"
PORT="${PORT:-3000}"
echo "== waiting for health on :$PORT =="
i=0
until curl -fsS "http://localhost:${PORT}/api/health" >/dev/null 2>&1; do
  i=$((i + 1))
  if [ "$i" -ge 30 ]; then
    echo "ERROR: app tidak sehat setelah 60 detik. Cek: docker logs ${COMPOSE_PROJECT_NAME}-web-app" >&2
    exit 1
  fi
  sleep 2
done
echo "OK: http://localhost:${PORT}"

# Aman: hanya cache/image dangling, bukan volume/data.
docker image prune -f >/dev/null 2>&1 || true
docker builder prune -f >/dev/null 2>&1 || true
