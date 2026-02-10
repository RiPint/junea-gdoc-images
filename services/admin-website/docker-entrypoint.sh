#!/bin/sh
set -e

echo "=== Starting Junea Admin Dashboard ==="

echo "Starting Next.js server..."
exec bun services/admin-website/server.js
