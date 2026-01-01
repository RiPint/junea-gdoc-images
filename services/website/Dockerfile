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
RUN bun run --filter @junea/website build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Install curl for healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

RUN groupadd --system --gid 1001 appgroup && useradd --system --uid 1001 --gid appgroup appuser

# Copy Next.js standalone output
COPY --from=builder /app/services/website/public ./services/website/public
COPY --from=builder --chown=appuser:appgroup /app/services/website/.next/standalone ./
COPY --from=builder --chown=appuser:appgroup /app/services/website/.next/static ./services/website/.next/static

# Copy database package for migrations
COPY --from=builder --chown=appuser:appgroup /app/shared/database/src ./shared/database/src
COPY --from=builder --chown=appuser:appgroup /app/shared/database/migrations ./shared/database/migrations
COPY --from=builder --chown=appuser:appgroup /app/shared/database/package.json ./shared/database/package.json
COPY --from=builder --chown=appuser:appgroup /app/shared/database/drizzle.config.ts ./shared/database/drizzle.config.ts

# Install database dependencies for migrations
RUN cd /app/shared/database && bun install --production

# Copy entrypoint script
COPY --chown=appuser:appgroup services/website/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

USER appuser
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Health check for Coolify
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]
