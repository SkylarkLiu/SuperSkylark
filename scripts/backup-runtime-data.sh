#!/usr/bin/env sh

set -eu

SOURCE_DIR="${SOURCE_DIR:-./data}"
BACKUP_DIR="${BACKUP_DIR:-./backups/runtime-data}"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
OUTPUT_FILE="${BACKUP_DIR}/superskylark-runtime-data-${TIMESTAMP}.tar.gz"

mkdir -p "${BACKUP_DIR}"

if [ ! -d "${SOURCE_DIR}" ]; then
  echo "Source directory not found: ${SOURCE_DIR}" >&2
  exit 1
fi

echo "Creating runtime data backup: ${OUTPUT_FILE}"
tar -czf "${OUTPUT_FILE}" -C "${SOURCE_DIR}" .
echo "Runtime data backup complete."
