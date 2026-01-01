#!/bin/sh
set -e

echo "=== Starting Junea Website ==="

echo "Running database migrations..."
cd /app/shared/database
bun run src/migrate.ts

if [ $? -ne 0 ]; then
  echo "ERROR: Database migrations failed!"
  exit 1
fi

echo "Migrations completed successfully"

echo "Starting Next.js server..."
cd /app
exec bun services/website/server.js
