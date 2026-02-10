# Junea Sovereign Infrastructure (OVH + Coolify)

> Architecture document for deploying Junea on French sovereign infrastructure.

## Overview

This document describes the fully sovereign ("cloud souverain") infrastructure for Junea, hosted entirely on OVH France. This setup ensures:

- **Data residency**: All data stored in France
- **Legal sovereignty**: No exposure to US CLOUD Act (no US-owned providers)
- **Full control**: Self-hosted services on French infrastructure

---

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           OVH INFRASTRUCTURE (France)                        │
│                            Gravelines / Roubaix                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │                    COOLIFY (VPS #1 - 8GB RAM)                          │  │
│  │                        Ubuntu 22.04 LTS                                │  │
│  │  ┌──────────────────────────────────────────────────────────────────┐  │  │
│  │  │                        APPLICATIONS                              │  │  │
│  │  │                                                                  │  │  │
│  │  │   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │  │  │
│  │  │   │   Website   │  │    Admin    │  │  Authentik  │             │  │  │
│  │  │   │ (Next.js)   │  │  (Next.js)  │  │  (~512MB)   │             │  │  │
│  │  │   │ Port: 3000  │  │  Port: 3001 │  │  Port: 9000 │             │  │  │
│  │  │   └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │  │  │
│  │  │          │                │                │                    │  │  │
│  │  │   ┌──────┴────────────────┴────────────────┴──────┐             │  │  │
│  │  │   │              Traefik Proxy                    │             │  │  │
│  │  │   │         SSL termination, routing              │             │  │  │
│  │  │   └───────────────────────────────────────────────┘             │  │  │
│  │  │                                                                  │  │  │
│  │  └──────────────────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │                    POSTHOG (VPS #2 - 16GB RAM)                         │  │
│  │                        Ubuntu 22.04 LTS                                │  │
│  │  ┌──────────────────────────────────────────────────────────────────┐  │  │
│  │  │                                                                  │  │  │
│  │  │   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │  │  │
│  │  │   │   PostHog   │  │ ClickHouse  │  │    Redis    │             │  │  │
│  │  │   │    Web      │  │  (events)   │  │   (cache)   │             │  │  │
│  │  │   └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │  │  │
│  │  │          │                │                │                    │  │  │
│  │  │   ┌──────┴────────────────┴────────────────┴──────┐             │  │  │
│  │  │   │              Kafka / Zookeeper                │             │  │  │
│  │  │   │            (event streaming)                  │             │  │  │
│  │  │   └───────────────────────────────────────────────┘             │  │  │
│  │  │                                                                  │  │  │
│  │  └──────────────────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │                    OVH MANAGED POSTGRESQL                              │  │
│  │                     (Business plan - GRA)                              │  │
│  │  ┌──────────────────────────────────────────────────────────────────┐  │  │
│  │  │                                                                  │  │  │
│  │  │   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │  │  │
│  │  │   │  junea_db   │  │authentik_db │  │ posthog_db  │             │  │  │
│  │  │   │  (app data) │  │ (auth data) │  │ (analytics) │             │  │  │
│  │  │   └─────────────┘  └─────────────┘  └─────────────┘             │  │  │
│  │  │                                                                  │  │  │
│  │  │   • Automated backups (France)                                   │  │  │
│  │  │   • Point-in-time recovery                                       │  │  │
│  │  │   • High availability option                                     │  │  │
│  │  │                                                                  │  │  │
│  │  └──────────────────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘

                                    │
                                    │ HTTPS
                                    ▼
                    ┌───────────────────────────────┐
                    │         USERS / CLIENTS       │
                    │   junea.fr / admin.junea.fr   │
                    └───────────────────────────────┘
```

---

## Components

### 1. Coolify (Application Platform)

**Purpose**: Deploy and manage Next.js applications and Authentik with automated CI/CD, SSL, and preview deployments.

| Specification | Value |
|--------------|-------|
| VPS | OVH VPS Comfort |
| vCPU | 4 cores |
| RAM | 8GB |
| Storage | 80GB NVMe |
| OS | Ubuntu 22.04 LTS |

**Deployed Applications**:
- `@junea/website` - Public marketing site (junea.fr)
- `@junea/admin-website` - Admin dashboard (admin.junea.fr)
- `Authentik` - Authentication service (auth.junea.fr)

**Deployment Configuration**:

| App | Dockerfile | Port | Domain | Healthcheck |
|-----|-----------|------|--------|-------------|
| Website | `services/website/Dockerfile` | 3000 | `junea.fr` | `/api/health` |
| Admin | `services/admin-website/Dockerfile` | 3000 | `admin.junea.fr` | `/api/health` |

Both use multi-stage builds with `oven/bun:1` base image and Next.js standalone output. The website runs database migrations on startup via `docker-entrypoint.sh`; the admin does not (migrations are handled by the website container).

**Website environment variables**:
```env
DATABASE_URL=postgresql://user:pass@ovh-postgres-host:5432/junea_db
AUTH_AUTHENTIK_ISSUER=https://auth.junea.fr/application/o/junea/
AUTH_AUTHENTIK_CLIENT_ID=xxx
AUTH_AUTHENTIK_CLIENT_SECRET=xxx
AUTH_AUTHENTIK_API_TOKEN=xxx
AUTH_SECRET=xxx
AUTH_TRUST_HOST=true
AUTH_URL=https://junea.fr
WHA_API_URL=https://emoney-services.w-ha.com
WHA_API_ACCESS_KEY=xxx
WHA_API_SECRET_KEY=xxx
```

**Admin environment variables**:
```env
DATABASE_URL=postgresql://user:pass@ovh-postgres-host:5432/junea_db
AUTH_AUTHENTIK_ISSUER=https://auth.junea.fr/application/o/junea-admin/
AUTH_AUTHENTIK_CLIENT_ID=xxx
AUTH_AUTHENTIK_CLIENT_SECRET=xxx
AUTH_SECRET=xxx
AUTH_TRUST_HOST=true
AUTH_URL=https://admin.junea.fr
```

---

### 2. Authentik (Authentication)

**Purpose**: Replace WorkOS with a sovereign, self-hosted authentication solution.

| Specification | Value |
|--------------|-------|
| Runtime | Python/Django |
| RAM | ~512MB |
| Origin | Open Source 🌍 |

**Why Authentik**:
- **Modern UI** - Clean, user-friendly interface
- **Flexible flows** - Visual flow builder for auth logic
- **Easy Coolify deployment** - One-click template available
- **Good documentation** - Developer-friendly docs
- **Active development** - Regular updates and features

**Features**:
- OIDC / OAuth2 / SAML SSO
- User management & self-service
- MFA (TOTP, WebAuthn/Passkeys)
- LDAP/SCIM directory sync
- Social login providers
- Application proxy
- Custom branding

**Configuration**:
```env
# Authentik environment
AUTHENTIK_SECRET_KEY=generate-a-long-random-string
AUTHENTIK_POSTGRESQL__HOST=ovh-postgres-host
AUTHENTIK_POSTGRESQL__PORT=5432
AUTHENTIK_POSTGRESQL__NAME=authentik_db
AUTHENTIK_POSTGRESQL__USER=authentik_user
AUTHENTIK_POSTGRESQL__PASSWORD=secure_password
AUTHENTIK_REDIS__HOST=redis

# Email (Brevo - French provider)
AUTHENTIK_EMAIL__HOST=smtp-relay.brevo.com
AUTHENTIK_EMAIL__PORT=587
AUTHENTIK_EMAIL__USERNAME=your-brevo-login
AUTHENTIK_EMAIL__PASSWORD=your-brevo-api-key
AUTHENTIK_EMAIL__FROM=auth@junea.fr
```

**Domain**: `auth.junea.fr`

**Deployment**: Use Coolify's built-in Authentik template for easy deployment

---

### 3. PostHog (Analytics)

**Purpose**: Self-hosted product analytics, replacing PostHog Cloud.

| Specification | Value |
|--------------|-------|
| VPS | OVH VPS Elite |
| vCPU | 4 cores |
| RAM | 16GB (ClickHouse is hungry) |
| Storage | 200GB NVMe |
| OS | Ubuntu 22.04 LTS |

**Components** (all containerized):
- PostHog web application
- ClickHouse (event storage)
- Redis (caching)
- Kafka + Zookeeper (event streaming)
- PostgreSQL (metadata) - uses OVH managed

**Configuration**:
```env
# PostHog environment
SECRET_KEY=generate-a-long-random-string
SITE_URL=https://analytics.junea.fr
DATABASE_URL=postgresql://user:pass@ovh-postgres-host:5432/posthog_db
CLICKHOUSE_HOST=localhost
CLICKHOUSE_DATABASE=posthog
REDIS_URL=redis://localhost:6379
```

**Domain**: `analytics.junea.fr`

---

### 4. OVH Managed PostgreSQL

**Purpose**: Central database for all services.

| Specification | Value |
|--------------|-------|
| Plan | **Business** (for cross-region backups) |
| Engine | PostgreSQL 16 |
| Region | Gravelines (GRA) |
| Storage | 80GB (scalable) |
| Backups | Automated, daily, with cross-region replication |

**Databases**:

| Database | Purpose | Used by |
|----------|---------|---------|
| `junea_db` | Application data | Next.js apps |
| `authentik_db` | Auth & user data | Authentik |
| `posthog_db` | Analytics metadata | PostHog |

**Setup SQL**:
```sql
-- Create databases
CREATE DATABASE junea_db;
CREATE DATABASE authentik_db;
CREATE DATABASE posthog_db;

-- Create users with limited privileges
CREATE USER junea_user WITH PASSWORD 'secure_password_1';
CREATE USER authentik_user WITH PASSWORD 'secure_password_2';
CREATE USER posthog_user WITH PASSWORD 'secure_password_3';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE junea_db TO junea_user;
GRANT ALL PRIVILEGES ON DATABASE authentik_db TO authentik_user;
GRANT ALL PRIVILEGES ON DATABASE posthog_db TO posthog_user;
```

---

## DNS Configuration

| Subdomain | Points to | Purpose |
|-----------|-----------|---------|
| `junea.fr` | Coolify VPS IP | Public website |
| `www.junea.fr` | Coolify VPS IP | Public website (redirect) |
| `admin.junea.fr` | Coolify VPS IP | Admin dashboard |
| `auth.junea.fr` | Coolify VPS IP | Authentication (Authentik) |
| `analytics.junea.fr` | PostHog VPS IP | Product analytics |

All domains use OVH DNS (or Cloudflare) with:
- A records pointing to VPS IPs
- SSL handled by Coolify/Traefik (Let's Encrypt)

---

## Email Provider (Sovereign)

### Brevo (ex-Sendinblue) 🇫🇷

**Purpose**: Transactional emails for authentication flows.

| Use case | Sender |
|----------|--------|
| Password reset | `auth@junea.fr` |
| Email verification | `auth@junea.fr` |
| Magic links | `auth@junea.fr` |
| Notifications | `notifications@junea.fr` |

**Configuration**:
- SMTP: `smtp-relay.brevo.com:587`
- Authentication: API key
- Data location: France/EU

**Alternative**: Self-host Postal or Mailu on OVH for full email sovereignty.

---

## Backup & Disaster Recovery Strategy

> **Context**: The 2021 OVH Strasbourg fire destroyed an entire datacenter. Backups stored in the same location were lost. This strategy ensures data survives even catastrophic datacenter failure.

### The 3-2-1 Backup Rule

- **3** copies of data
- **2** different storage types/locations
- **1** off-site (different provider or region)

### Backup Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         BACKUP STRATEGY                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   PRIMARY (Gravelines - GRA)                                                │
│   ┌─────────────────────────┐                                              │
│   │   OVH Managed PG        │                                              │
│   │   (live database)       │                                              │
│   └───────────┬─────────────┘                                              │
│               │                                                             │
│               ├──────────────────────────────────────────────────────────┐  │
│               │                                                          │  │
│               ▼                                                          ▼  │
│   ┌─────────────────────────┐              ┌─────────────────────────┐     │
│   │   OVH Automated Backup  │              │  OVH Object Storage     │     │
│   │   (same region - GRA)   │              │  (different region RBX) │     │
│   │   Daily, 7 days         │              │  Every 6 hours          │     │
│   └─────────────────────────┘              └─────────────────────────┘     │
│                                                          │                  │
│                                                          ▼                  │
│                                            ┌─────────────────────────┐     │
│                                            │   Scaleway Storage      │     │
│                                            │   (different provider)  │     │
│                                            │   Weekly, 90 days       │     │
│                                            └─────────────────────────┘     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Backup Schedule

| Layer | Destination | Frequency | Retention | Survives |
|-------|-------------|-----------|-----------|----------|
| **OVH Automated** | Same region (GRA) | Daily | 7-30 days | Minor failures |
| **Cross-region** | OVH Object Storage (RBX) | Every 6 hours | 30 days | Datacenter fire |
| **Off-provider** | Scaleway Object Storage | Weekly | 90 days | OVH bankruptcy/total failure |

### Implementation

#### 1. Enable OVH Cross-Region Backups

When ordering OVH Managed PostgreSQL:
- Choose **Business** plan (not Essential)
- Enable backup replication to Roubaix (RBX) region

#### 2. Automated Cross-Region Backup Script

Create `/opt/backup/pg-backup.sh` on Coolify VPS:

```bash
#!/bin/bash
set -euo pipefail

# Configuration
DB_HOST="your-ovh-postgres-host"
DB_USER="junea_user"
DB_NAME="junea_db"
BACKUP_BUCKET="s3://junea-backups-rbx"
DATE=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="/tmp/junea-${DATE}.sql.gz"

# Export password (use env var or secrets manager in production)
export PGPASSWORD="${DB_PASSWORD}"

# Dump and compress
pg_dump -h "${DB_HOST}" -U "${DB_USER}" "${DB_NAME}" | gzip > "${BACKUP_FILE}"

# Upload to OVH Object Storage (S3-compatible)
aws s3 cp "${BACKUP_FILE}" "${BACKUP_BUCKET}/daily/junea-${DATE}.sql.gz" \
  --endpoint-url https://s3.rbx.io.cloud.ovh.net

# Cleanup local file
rm "${BACKUP_FILE}"

# Cleanup old backups (keep 30 days)
aws s3 ls "${BACKUP_BUCKET}/daily/" \
  --endpoint-url https://s3.rbx.io.cloud.ovh.net \
  | while read -r line; do
    file_date=$(echo "$line" | awk '{print $1}')
    if [[ $(date -d "$file_date" +%s) -lt $(date -d "30 days ago" +%s) ]]; then
      file_name=$(echo "$line" | awk '{print $4}')
      aws s3 rm "${BACKUP_BUCKET}/daily/${file_name}" \
        --endpoint-url https://s3.rbx.io.cloud.ovh.net
    fi
  done

echo "Backup completed: junea-${DATE}.sql.gz"
```

#### 3. Cron Schedule

```bash
# /etc/cron.d/junea-backup

# Cross-region backup every 6 hours
0 */6 * * * root /opt/backup/pg-backup.sh >> /var/log/backup.log 2>&1

# Weekly backup to Scaleway (Sundays at 2am)
0 2 * * 0 root /opt/backup/pg-backup-scaleway.sh >> /var/log/backup.log 2>&1
```

#### 4. Scaleway Weekly Backup Script

```bash
#!/bin/bash
set -euo pipefail

# Same as above but different destination
BACKUP_BUCKET="s3://junea-backups-scw"

# ... (same dump logic) ...

# Upload to Scaleway Object Storage
aws s3 cp "${BACKUP_FILE}" "${BACKUP_BUCKET}/weekly/junea-${DATE}.sql.gz" \
  --endpoint-url https://s3.fr-par.scw.cloud
```

### What Gets Backed Up

| Data | Method | Notes |
|------|--------|-------|
| **PostgreSQL (junea_db)** | pg_dump | All application data |
| **PostgreSQL (authentik_db)** | pg_dump | User accounts, auth config |
| **PostgreSQL (posthog_db)** | pg_dump | Analytics metadata |
| **ClickHouse (PostHog events)** | ClickHouse backup | Large volume, consider sampling |
| **Authentik config** | Included in DB | All config stored in PostgreSQL |
| **VPS configuration** | OVH Snapshot | Weekly, for quick recovery |

### Recovery Procedures

#### Scenario 1: Single Database Corruption

```bash
# Restore from latest OVH automated backup
# Use OVH control panel: Databases → Backups → Restore
```

#### Scenario 2: Datacenter Fire (GRA down)

```bash
# 1. Provision new PostgreSQL in RBX
# 2. Download latest backup from OVH Object Storage (RBX)
aws s3 cp s3://junea-backups-rbx/daily/latest.sql.gz . \
  --endpoint-url https://s3.rbx.io.cloud.ovh.net

# 3. Restore
gunzip -c latest.sql.gz | psql -h new-postgres-host -U junea_user junea_db

# 4. Update DNS and app configuration
```

#### Scenario 3: Total OVH Failure

```bash
# 1. Provision PostgreSQL on Scaleway or other provider
# 2. Download from Scaleway Object Storage
aws s3 cp s3://junea-backups-scw/weekly/latest.sql.gz . \
  --endpoint-url https://s3.fr-par.scw.cloud

# 3. Restore and reconfigure applications
```

### Backup Monitoring

Set up alerts for:

| Check | Alert if |
|-------|----------|
| Backup age | Last backup > 12 hours old |
| Backup size | Size dropped > 50% (possible failure) |
| Cross-region sync | RBX backup > 24 hours old |
| Off-provider sync | Scaleway backup > 8 days old |

### Cost Estimate for Backups

| Service | Storage | Monthly Cost |
|---------|---------|--------------|
| OVH Object Storage (RBX) | 50GB | ~2€ |
| Scaleway Object Storage | 50GB | ~2€ |
| **Total** | | **~4€/month** |

---

## Security Considerations

### Network Security

```
┌─────────────────────────────────────────────────────────────────┐
│                      OVH Private Network                        │
│                        (vRack optional)                         │
│  ┌─────────────┐                        ┌─────────────┐        │
│  │   Coolify   │                        │   PostHog   │        │
│  │   VPS #1    │                        │   VPS #2    │        │
│  │ + Authentik │                        │             │        │
│  └──────┬──────┘                        └──────┬──────┘        │
│         │                                      │                │
│         └──────────────────┬───────────────────┘                │
│                            │                                    │
│                            ▼                                    │
│               ┌─────────────────────┐                          │
│               │   OVH Managed PG    │                          │
│               │  (private endpoint) │                          │
│               └─────────────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
```

**Recommendations**:
- Use OVH vRack for private networking between VPS
- PostgreSQL should only accept connections from VPS private IPs
- Firewall rules: only 80/443 open to public
- SSH: key-only authentication, non-standard port

### MFA Strategy

| Method | Supported | Recommended |
|--------|-----------|-------------|
| TOTP (Authenticator apps) | ✅ | ✅ Primary |
| WebAuthn (Passkeys, hardware keys) | ✅ | ✅ For admins |
| SMS | ⚠️ Requires provider | ❌ Avoid |

**Rationale**: TOTP and WebAuthn are:
- More secure than SMS (no SIM-swapping risk)
- Fully sovereign (no external provider)
- Industry best practice

---

## Cost Estimate (Monthly)

| Component | OVH Product | Estimated Cost |
|-----------|-------------|----------------|
| Coolify + Authentik VPS | VPS Comfort (4c/8GB) | ~25€ |
| PostHog VPS | VPS Elite (4c/16GB) | ~50€ |
| Managed PostgreSQL | Business (80GB) | ~40€ |
| Object Storage (backups) | 100GB total | ~4€ |
| Brevo | Free tier (300 emails/day) | 0€ |
| Domain | OVH or external | ~10€/year |
| **Total** | | **~120€/month** |

*Prices approximate, check OVH for current rates.*

**Comparison**:
- AWS equivalent would cost 3-5x more
- Current 2-VPS Authentik setup: ~120€/month (with good backups)

---

## Migration Plan

### Phase 1: Infrastructure Setup

- [ ] Order OVH VPS instances (Comfort + Elite)
- [ ] Order OVH Managed PostgreSQL (Business plan, GRA region)
- [ ] Set up OVH Object Storage in RBX region
- [ ] Set up Scaleway Object Storage account
- [ ] Install Coolify on VPS #1
- [ ] Configure DNS records
- [ ] Set up SSL certificates

### Phase 2: Database Migration

- [ ] Create databases on OVH PostgreSQL
- [ ] Export data from current database
- [ ] Import data to OVH PostgreSQL
- [ ] Update Drizzle connection strings
- [ ] Test database connectivity
- [ ] Set up backup scripts and cron jobs
- [ ] Verify backup restore procedure

### Phase 3: Authentication Migration

- [ ] Deploy Authentik via Coolify (use one-click template)
- [ ] Configure Authentik (branding, login flows)
- [ ] Set up OIDC application for Junea
- [ ] Migrate user accounts from WorkOS
- [ ] Update Next.js apps to use Authentik
- [ ] Test authentication flows

### Phase 4: Analytics Migration

- [ ] Deploy PostHog on VPS #2
- [ ] Configure PostHog project
- [ ] Update Next.js apps with new PostHog host
- [ ] Verify event tracking

### Phase 5: Application Deployment

- [ ] Configure Next.js apps in Coolify
- [ ] Set environment variables
- [ ] Deploy `@junea/website`
- [x] Deploy `@junea/admin-website`
- [ ] Test full application flow

### Phase 6: DNS Cutover & Go Live

- [ ] Update DNS to point to OVH
- [ ] Monitor for issues
- [ ] Verify backups are running
- [ ] Decommission old infrastructure

---

## Code Changes Required

### 1. Replace WorkOS with Authentik

**Current** (`@workos-inc/authkit-nextjs`):
```typescript
import { withAuth } from '@workos-inc/authkit-nextjs';

const { user } = await withAuth({ ensureSignedIn: true });
```

**New** (NextAuth.js + Authentik OIDC):
```typescript
import { auth } from '@/lib/auth';

const session = await auth();
const user = session?.user;
```

**Auth configuration** (`src/lib/auth.ts`):
```typescript
import NextAuth from 'next-auth';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    {
      id: 'authentik',
      name: 'Authentik',
      type: 'oidc',
      issuer: process.env.AUTH_AUTHENTIK_ISSUER,
      clientId: process.env.AUTH_AUTHENTIK_CLIENT_ID,
      clientSecret: process.env.AUTH_AUTHENTIK_CLIENT_SECRET,
    },
  ],
});
```

### 2. Update PostHog Configuration

**Current** (PostHog Cloud):
```typescript
posthog.init('phc_xxx', {
  api_host: 'https://eu.posthog.com',
});
```

**New** (Self-hosted):
```typescript
posthog.init('phc_xxx', {
  api_host: 'https://analytics.junea.fr',
});
```

### 3. Update Database Connection

**Current** (Aurora via SST):
```typescript
const db = drizzle(Resource.Database.url);
```

**New** (OVH PostgreSQL):
```typescript
const db = drizzle(process.env.DATABASE_URL);
```

### 4. Remove SST Infrastructure

The `infra/` folder can be:
- Archived for reference
- Removed entirely
- Repurposed for other tooling

---

## Monitoring & Alerting

### Self-Hosted Options (Sovereign)

- **Uptime Kuma** - Simple uptime monitoring (deploy on Coolify)
- **Grafana + Prometheus** - Full metrics stack
- **Loki** - Log aggregation

### Suggested Alerts

| Alert | Condition | Severity |
|-------|-----------|----------|
| Site down | HTTP 5xx for 2 min | Critical |
| High CPU | >90% for 5 min | Warning |
| Disk full | >85% used | Warning |
| SSL expiring | <7 days | Warning |
| Database connections | >80% max | Warning |
| Backup failed | No backup in 12 hours | Critical |
| Cross-region backup stale | >24 hours old | Warning |

---

## Support & Maintenance

### OVH Support

- Essential: Email support
- Business: Phone support, faster response

### Regular Maintenance

| Task | Frequency |
|------|-----------|
| OS security updates | Weekly |
| Docker image updates | Monthly |
| PostgreSQL minor updates | Monthly (OVH managed) |
| SSL certificate renewal | Automatic (Let's Encrypt) |
| Backup verification | Monthly |
| Restore drill | Quarterly |

---

## Sovereignty Checklist

| Requirement | Status |
|-------------|--------|
| Data hosted in France | ✅ OVH France datacenters (GRA/RBX) |
| No US company data access | ✅ No AWS/Azure/GCP |
| No CLOUD Act exposure | ✅ French + Swiss providers only |
| Backups in France | ✅ OVH GRA + RBX + Scaleway Paris |
| Email provider EU/FR | ✅ Brevo (French) |
| Authentication sovereign | ✅ Self-hosted Authentik |
| Analytics sovereign | ✅ Self-hosted PostHog |
| Disaster recovery | ✅ Multi-region, multi-provider backups |

---

## Next Steps

1. Review this architecture with the client
2. Confirm OVH product selection and budget
3. Set up OVH and Scaleway accounts
4. Begin Phase 1: Infrastructure Setup
