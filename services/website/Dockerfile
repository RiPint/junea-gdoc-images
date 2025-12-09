FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json bun.lock ./
COPY services/website/package.json ./services/website/
COPY services/admin-website/package.json ./services/admin-website/
COPY shared/database/package.json ./shared/database/
COPY shared/config/package.json ./shared/config/
COPY shared/utils/package.json ./shared/utils/
RUN bun install --frozen-lockfile

# Build the application
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/services/website/node_modules ./services/website/node_modules
COPY --from=deps /app/shared/database/node_modules ./shared/database/node_modules
COPY --from=deps /app/shared/config/node_modules ./shared/config/node_modules
COPY --from=deps /app/shared/utils/node_modules ./shared/utils/node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run --filter @junea/website build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN groupadd --system --gid 1001 appgroup && useradd --system --uid 1001 --gid appgroup appuser

COPY --from=builder /app/services/website/public ./services/website/public
COPY --from=builder --chown=appuser:appgroup /app/services/website/.next/standalone ./
COPY --from=builder --chown=appuser:appgroup /app/services/website/.next/static ./services/website/.next/static

USER appuser
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["bun", "services/website/server.js"]
