---
name: junea-deploy
description: "Use when deploying to Coolify, configuring Docker, or troubleshooting production issues. Triggers on: coolify, docker, deployment, production, health check, PPR, Suspense, build error, container."
---

# Junea Deployment (Coolify + Docker)

## Overview

- Website deployed to Coolify via Docker
- Build: Coolify builds from `services/website/Dockerfile`
- Migrations: Run at container startup via `docker-entrypoint.sh`
- Health Check: `/api/health` for zero-downtime deployments

## Required Environment Variables (Coolify)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | NextAuth secret (`openssl rand -base64 32`) |
| `AUTH_AUTHENTIK_ID` | Authentik OAuth client ID |
| `AUTH_AUTHENTIK_SECRET` | Authentik OAuth client secret |
| `AUTH_AUTHENTIK_ISSUER` | Authentik issuer URL |
| `NEXTAUTH_URL` | Public app URL |

## Dockerfile Requirements

1. **Install curl** (for healthcheck):
```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
```

2. **Copy database package** (for migrations):
```dockerfile
COPY --from=builder /app/shared/database/src ./shared/database/src
COPY --from=builder /app/shared/database/migrations ./shared/database/migrations
COPY --from=builder /app/shared/database/package.json ./shared/database/package.json
RUN cd /app/shared/database && bun install --production
```

3. **Use entrypoint**:
```dockerfile
COPY services/website/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh
ENTRYPOINT ["/app/docker-entrypoint.sh"]
```

4. **Include healthcheck**:
```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1
```

## Health Check Endpoint

`app/api/health/route.ts` returns:
- `200 OK` with `{ status: "healthy", timestamp: "..." }`
- Used for zero-downtime rolling deployments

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
// WRONG
export default function Page() {
  return <FormBuilder />;  // Uses Math.random()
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

## Deployment Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| `curl: not found` | oven/bun missing curl | Add `apt-get install curl` |
| Migrations fail | DATABASE_URL wrong | Check Coolify env vars |
| Container exits | Migration failed | Check container logs |
| Suspense error | Dynamic data without Suspense | Wrap in `<Suspense>` |
