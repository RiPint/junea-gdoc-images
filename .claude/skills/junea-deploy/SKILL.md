---
name: junea-deploy
description: "Use when deploying to Coolify, configuring Docker, or troubleshooting production issues. Triggers on: coolify, docker, deployment, production, health check, PPR, Suspense, build error, container."
---

# Junea Deployment (Coolify + Docker)

## Overview

- Website deployed to Coolify via GitHub webhook
- Build: Coolify pulls from GitHub, builds `services/website/Dockerfile`
- Migrations: Run at container startup via `docker-entrypoint.sh`
- Health Check: `/api/health` for zero-downtime deployments

## Deployment Flow

1. Push to GitHub (main branch)
2. Coolify receives webhook, pulls code
3. Docker build runs (`services/website/Dockerfile`)
4. Container starts, runs migrations via entrypoint
5. Health check passes → old container replaced

## Required Environment Variables (Coolify)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | NextAuth secret (`openssl rand -base64 32`) |
| `AUTH_URL` | Public app URL (e.g., `https://app.junea.fr`) |
| `AUTH_AUTHENTIK_ISSUER` | Authentik issuer URL |
| `AUTH_AUTHENTIK_CLIENT_ID` | Authentik OAuth client ID |
| `AUTH_AUTHENTIK_CLIENT_SECRET` | Authentik OAuth client secret |
| `AUTH_AUTHENTIK_API_TOKEN` | Authentik API token (for user registration) |
| `NEXT_PUBLIC_APP_URL` | Public app URL (exposed to browser) |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog project API key |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog host (`https://eu.i.posthog.com`) |

## Dockerfile Structure

```dockerfile
# Key requirements in services/website/Dockerfile:

# 1. Install curl for healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# 2. Copy database package for migrations
COPY --from=builder /app/shared/database/src ./shared/database/src
COPY --from=builder /app/shared/database/migrations ./shared/database/migrations
COPY --from=builder /app/shared/database/package.json ./shared/database/package.json
COPY --from=builder /app/shared/database/drizzle.config.ts ./shared/database/drizzle.config.ts
RUN cd /app/shared/database && bun install --production

# 3. Entrypoint for migrations
COPY services/website/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh
ENTRYPOINT ["/app/docker-entrypoint.sh"]

# 4. Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1
```

## Health Check Endpoint

`app/api/health/route.ts` returns:
- `200 OK`: `{ status: "healthy", database: "connected", timestamp: "..." }`
- `500 Error`: `{ status: "unhealthy", database: "disconnected", error: "...", timestamp: "..." }`

Used for zero-downtime rolling deployments.

---

# Next.js 16 Partial Pre-Rendering (PPR)

## Suspense Requirements

Components MUST be wrapped in `<Suspense>` if they:
1. Fetch data (even with caching)
2. Use `Math.random()` or non-deterministic functions
3. Access cookies, headers, or search params
4. Use `useSearchParams()` or similar dynamic hooks

## Common Build Errors

**"Uncached data was accessed outside of a \<Suspense\>"**

```tsx
// WRONG
export default function Page() {
  return <DataComponent />;
}

// CORRECT
export default function Page() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <DataComponent />
    </Suspense>
  );
}
```

**"Math.random() cannot be used in this context"**

```tsx
// WRONG - component uses Math.random() internally
export default function Page() {
  return <FormBuilder />;
}

// CORRECT
export default function Page() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <FormBuilder />
    </Suspense>
  );
}
```

## Loading Skeletons

```tsx
function ComponentSkeleton() {
  return (
    <div className="rounded-2xl border border-cream-100 bg-cream-50 p-8">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  );
}
```

---

# Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| `curl: not found` | oven/bun image missing curl | Add `apt-get install curl` to Dockerfile |
| Migrations fail | DATABASE_URL wrong or DB unreachable | Check Coolify env vars, DB network |
| Container exits immediately | Migration script failed | Check container logs for error |
| Suspense error in build | Dynamic data without Suspense | Wrap component in `<Suspense>` |
| Health check failing | App not starting on port 3000 | Check PORT env, app logs |
| Auth not working | AUTH_URL mismatch | Ensure AUTH_URL matches public URL |
