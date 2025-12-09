# Authentik Local Development Setup

This guide walks through setting up Authentik for local development with the Junea website.

---

## Prerequisites

- Docker and Docker Compose installed
- Junea monorepo cloned
- `bun install` completed

---

## Step 1: Start Docker Services

```bash
docker compose up -d
```

This starts:
- **PostgreSQL** (port 5433) - Database for Junea + Authentik
- **Redis** - Session cache for Authentik
- **Authentik Server** (port 9000) - Authentication UI & API
- **Authentik Worker** - Background task processing

Wait for all services to be healthy:
```bash
docker compose ps
```

---

## Step 2: Access Authentik Admin

1. Open http://localhost:9000/if/flow/initial-setup/
2. Login with bootstrap credentials:
   - **Email**: `admin@junea.local`
   - **Password**: `AdminPassword123!`

---

## Step 3: Create OAuth2 Provider

1. Go to **Applications** → **Providers** → **Create**
2. Select **OAuth2/OpenID Provider**
3. Configure:

| Field | Value |
|-------|-------|
| Name | `Junea Website Provider` |
| Authorization flow | `default-provider-authorization-explicit-consent` (explicit) |
| Client type | `Confidential` |
| Redirect URIs | See below |

### Redirect URIs

Add these redirect URIs (one per line):
```
http://localhost:3000/api/auth/callback/authentik
http://localhost:3010/api/auth/callback/authentik
```

### Advanced Settings

| Field | Value |
|-------|-------|
| Scopes | `openid`, `profile`, `email` (default) |
| Subject mode | `Based on the User's hashed ID` |
| Token validity | Keep defaults |

4. Click **Create**

---

## Step 4: Create Application

1. Go to **Applications** → **Applications** → **Create**
2. Configure:

| Field | Value |
|-------|-------|
| Name | `Junea Website` |
| Slug | `junea` |
| Provider | Select `Junea Website Provider` |
| Launch URL | `http://localhost:3010` |
| Policy engine mode | `any` |

3. Click **Create**

---

## Step 5: Get Credentials

1. Go to **Applications** → **Providers**
2. Click on `Junea Website Provider`
3. Copy these values:
   - **Client ID** (looks like: `aTk4gr0TbblWlzoheCMUyqFp...`)
   - **Client Secret** (click to reveal, looks like: `IURhHQsu4SF5puSR...`)

---

## Step 6: Configure Environment Variables

Edit `services/website/.env.local`:

```env
# Database Configuration
DATABASE_URL=postgres://postgres:postgres@localhost:5433/junea

# Next.js Public Variables
NEXT_PUBLIC_APP_URL=http://localhost:3010

# PostHog Analytics
NEXT_PUBLIC_POSTHOG_KEY=<your-posthog-key>
NEXT_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com

# Authentik Authentication
AUTH_AUTHENTIK_ISSUER=http://localhost:9000/application/o/junea/
AUTH_AUTHENTIK_CLIENT_ID=<paste Client ID here>
AUTH_AUTHENTIK_CLIENT_SECRET=<paste Client Secret here>
AUTH_SECRET=<generate with: openssl rand -base64 32>
```

### Generate AUTH_SECRET

```bash
openssl rand -base64 32
```

---

## Step 7: Start the Website

```bash
bun --filter @junea/website run dev
```

Visit http://localhost:3010 and click "Sign In" to test authentication.

---

## Troubleshooting

### "InvalidEndpoints" Error

```
Provider "authentik" is missing both `issuer` and `authorization` endpoint config
```

**Cause**: `AUTH_AUTHENTIK_ISSUER` is empty or not set.

**Fix**: Ensure `.env.local` has the issuer URL:
```env
AUTH_AUTHENTIK_ISSUER=http://localhost:9000/application/o/junea/
```

### "redirect_uri_mismatch" Error

**Cause**: The callback URL doesn't match what's configured in Authentik.

**Fix**: In Authentik, go to **Providers** → Edit your provider → Add the redirect URI:
```
http://localhost:3010/api/auth/callback/authentik
```

### Authentik Won't Start (Database Error)

```
FATAL: database "authentik" does not exist
```

**Fix**: Create the database manually:
```bash
docker compose exec postgres psql -U postgres -c "CREATE DATABASE authentik;"
docker compose restart authentik-server authentik-worker
```

### "Connection Refused" to localhost:9000

**Fix**: Check if Authentik is running:
```bash
docker compose ps
docker compose logs authentik-server --tail 20
```

---

## Configuration Summary

### Authentik Settings

| Setting | Value |
|---------|-------|
| Admin URL | http://localhost:9000 |
| Admin Email | `admin@junea.local` |
| Admin Password | `AdminPassword123!` |
| Application Slug | `junea` |
| Issuer URL | `http://localhost:9000/application/o/junea/` |
| Authorization Flow | Explicit (Authorization Code) |
| Policy Engine Mode | Any |

### Environment Variables for `services/website/.env.local`

| Variable | Description | Example |
|----------|-------------|---------|
| `AUTH_AUTHENTIK_ISSUER` | Authentik OIDC issuer URL | `http://localhost:9000/application/o/junea/` |
| `AUTH_AUTHENTIK_CLIENT_ID` | OAuth2 Client ID from Authentik | `aTk4gr0Tbbl...` |
| `AUTH_AUTHENTIK_CLIENT_SECRET` | OAuth2 Client Secret from Authentik | `IURhHQsu4SF5...` |
| `AUTH_SECRET` | NextAuth.js encryption secret | Generate with `openssl rand -base64 32` |

---

## Optional: Create Test User

1. Go to **Directory** → **Users** → **Create**
2. Fill in:
   - Username: `testuser`
   - Email: `test@example.com`
   - Name: `Test User`
3. Click **Create**
4. Click on the user → **Set Password** → Set a password

Now you can login with this user instead of the admin account.

---

## Admin Website Setup (Optional)

If you also need auth for `services/admin-website`, create a second provider and application:

1. Create provider with slug `junea-admin`
2. Add redirect URI: `http://localhost:3011/api/auth/callback/authentik`
3. Create `.env.local` in `services/admin-website/`:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5433/junea
NEXT_PUBLIC_ADMIN_URL=http://localhost:3011

AUTH_AUTHENTIK_ISSUER=http://localhost:9000/application/o/junea-admin/
AUTH_AUTHENTIK_CLIENT_ID=<admin app client id>
AUTH_AUTHENTIK_CLIENT_SECRET=<admin app client secret>
AUTH_SECRET=<same or different from website>
```
