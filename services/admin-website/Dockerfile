FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies and build
FROM base AS builder
COPY package.json bun.lock ./
COPY services/website/package.json ./services/website/
COPY services/admin-website/package.json ./services/admin-website/
COPY shared/database/package.json ./shared/database/
COPY shared/config/package.json ./shared/config/
COPY shared/utils/package.json ./shared/utils/
RUN bun install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run --filter @junea/admin-website build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Install curl for healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

RUN groupadd --system --gid 1001 appgroup && useradd --system --uid 1001 --gid appgroup appuser

# Copy Next.js standalone output
COPY --from=builder --chown=appuser:appgroup /app/services/admin-website/.next/standalone ./
COPY --from=builder --chown=appuser:appgroup /app/services/admin-website/.next/static ./services/admin-website/.next/static

# Copy entrypoint script
COPY --chown=appuser:appgroup services/admin-website/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

USER appuser
EXPOSE 3011
ENV PORT=3011
ENV HOSTNAME="0.0.0.0"

# Health check for Coolify
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:3011/api/health || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]
