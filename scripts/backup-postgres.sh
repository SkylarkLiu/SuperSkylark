#!/usr/bin/env sh

set -eu

BACKUP_DIR="${BACKUP_DIR:-./backups/postgres}"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
OUTPUT_FILE="${BACKUP_DIR}/superskylark-postgres-${TIMESTAMP}.sql"

mkdir -p "${BACKUP_DIR}"

echo "Creating PostgreSQL backup: ${OUTPUT_FILE}"
docker compose exec -T postgres pg_dump -U postgres -d superskylark > "${OUTPUT_FILE}"
echo "PostgreSQL backup complete."
