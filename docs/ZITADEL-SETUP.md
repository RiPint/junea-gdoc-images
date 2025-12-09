# Zitadel Authentication Setup

This guide explains how to set up Zitadel as the authentication provider for the Junea application, replacing WorkOS with a self-hosted, sovereign authentication solution.

## Overview

Zitadel is a Swiss-based identity management platform that can be self-hosted. We use it with:
- **Login v2** - Modern Next.js-based login UI
- **Caddy** - Reverse proxy to route requests
- **PostgreSQL** - Shared database for both Junea and Zitadel

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   Browser       │────▶│   Caddy :8085   │
└─────────────────┘     └────────┬────────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                         ▼
           ┌───────────────┐         ┌───────────────┐
           │ Zitadel :8080 │◀───────▶│ zitadel-login │
           │   (API/Auth)  │ network │    :3000      │
           └───────┬───────┘  mode   └───────────────┘
                   │
                   ▼
           ┌───────────────┐
           │  PostgreSQL   │
           │    :5432      │
           └───────────────┘
```

## Local Development Setup

### 1. Docker Compose Configuration

The `docker-compose.yml` includes:

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: junea
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5433:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./scripts/init-zitadel-db.sql:/docker-entrypoint-initdb.d/init-zitadel-db.sql

  zitadel:
    image: ghcr.io/zitadel/zitadel:latest
    command: start-from-init --masterkey "MasterkeyNeedsToHave32Characters" --tlsMode disabled
    environment:
      # Database
      ZITADEL_DATABASE_POSTGRES_HOST: postgres
      ZITADEL_DATABASE_POSTGRES_PORT: 5432
      ZITADEL_DATABASE_POSTGRES_DATABASE: zitadel
      ZITADEL_DATABASE_POSTGRES_ADMIN_USERNAME: postgres
      ZITADEL_DATABASE_POSTGRES_ADMIN_PASSWORD: postgres
      # External access
      ZITADEL_EXTERNALDOMAIN: localhost
      ZITADEL_EXTERNALPORT: 8085
      ZITADEL_EXTERNALSECURE: "false"
      # Login v2
      ZITADEL_DEFAULTINSTANCE_LOGINVERSION: 2
      ZITADEL_FIRSTINSTANCE_LOGINCLIENTPATPATH: /zitadel-data/login-client.pat
      ZITADEL_OIDC_DEFAULTLOGINURLV2: http://localhost:8085/ui/v2/login/login?authRequest=
      # Initial admin user
      ZITADEL_FIRSTINSTANCE_ORG_NAME: Junea
      ZITADEL_FIRSTINSTANCE_ORG_HUMAN_USERNAME: admin
      ZITADEL_FIRSTINSTANCE_ORG_HUMAN_PASSWORD: "RootPassword1!"
    volumes:
      - zitadel-data:/zitadel-data

  zitadel-login:
    image: ghcr.io/zitadel/zitadel-login:latest
    environment:
      ZITADEL_API_URL: http://localhost:8080
      NEXT_PUBLIC_BASE_PATH: /ui/v2/login
      ZITADEL_SERVICE_USER_TOKEN_FILE: /zitadel-data/login-client.pat
    volumes:
      - zitadel-data:/zitadel-data:ro
    network_mode: service:zitadel

  caddy:
    image: caddy:2-alpine
    ports:
      - "8085:8085"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
```

### 2. Caddy Configuration

Create `Caddyfile` in the project root:

```caddyfile
:8085 {
    # Route login v2 requests to zitadel-login (port 3000 on zitadel's network)
    handle /ui/v2/login/* {
        reverse_proxy zitadel:3000 {
            header_up Host localhost:8085
        }
    }

    # Route everything else to zitadel API
    handle {
        reverse_proxy zitadel:8080 {
            header_up Host localhost:8085
        }
    }
}
```

### 3. Initialize Zitadel Database

Create `scripts/init-zitadel-db.sql`:

```sql
CREATE DATABASE zitadel;
```

### 4. Start the Services

```bash
# Start all services
docker compose up -d

# Wait for Zitadel to initialize (about 30 seconds)
sleep 30

# Verify it's running
curl http://localhost:8085/debug/ready
# Should return: "ok"
```

### 5. Access Zitadel Console

1. Open http://localhost:8085/ui/console
2. Login with:
   - **Username:** `admin@junea.localhost`
   - **Password:** `RootPassword1!`

## Creating an OIDC Application

### 1. Create a Project

1. Go to **Projects** → **Create Project**
2. Name: `Junea`
3. Click **Create**

### 2. Create a Web Application

1. Inside the project, go to **Applications** → **New**
2. Select **Web**
3. Name: `Junea Website`
4. Authentication Method: **Code** (not PKCE - we need a client secret)
5. Redirect URIs: `http://localhost:3010/api/auth/callback/zitadel`
6. Post Logout URIs: `http://localhost:3010`
7. Click **Create**

### 3. Copy Credentials

After creation, a dialog will show:
- **Client ID** - Copy this
- **Client Secret** - Copy this immediately (won't be shown again)

If you missed the secret, go to the application settings and click **Generate new secret**.

### 4. Configure Token Settings

By default, Zitadel doesn't include user profile claims (name, email, etc.) in the ID token. To include them:

1. Open your application in the Zitadel console
2. Go to the **Token Settings** tab
3. Enable **"User Info inside ID Token"** (or "Add user info to ID token")
4. Optionally enable **"User roles inside ID Token"** if you need role-based access control
5. Click **Save**

This allows you to access user profile data directly from the ID token without making an additional request to the userinfo endpoint.

> **Note:** Our NextAuth.js configuration fetches from the userinfo endpoint as a fallback, so this step is optional but recommended for better performance.

## NextAuth.js Configuration

### 1. Install Dependencies

```bash
bun add next-auth@beta
```

### 2. Create Auth Configuration

Create `services/website/src/lib/auth.ts`:

```typescript
import NextAuth from 'next-auth';

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.AUTH_SECRET,
  providers: [
    {
      id: 'zitadel',
      name: 'Zitadel',
      type: 'oidc',
      issuer: process.env.AUTH_ZITADEL_ISSUER,
      clientId: process.env.AUTH_ZITADEL_CLIENT_ID,
      clientSecret: process.env.AUTH_ZITADEL_CLIENT_SECRET,
      authorization: {
        params: {
          scope: 'openid profile email',
        },
      },
      // Zitadel doesn't include profile claims in ID token by default,
      // so we fetch from the userinfo endpoint
      async profile(profile, tokens) {
        const response = await fetch(
          `${process.env.AUTH_ZITADEL_ISSUER}/oidc/v1/userinfo`,
          {
            headers: {
              Authorization: `Bearer ${tokens.access_token}`,
            },
          }
        );
        const userinfo = await response.json();
        const merged = { ...profile, ...userinfo };
        return {
          id: merged.sub,
          name: merged.name,
          email: merged.email,
          image: merged.picture,
          firstName: merged.given_name,
          lastName: merged.family_name,
        };
      },
    },
  ],
  callbacks: {
    jwt({ token, user, profile }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
      }
      if (profile) {
        token.firstName = profile.given_name as string | undefined;
        token.lastName = profile.family_name as string | undefined;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.firstName = token.firstName as string | undefined;
        session.user.lastName = token.lastName as string | undefined;
        if (token.name) session.user.name = token.name as string;
        if (token.email) session.user.email = token.email as string;
        if (token.picture) session.user.image = token.picture as string;
      }
      return session;
    },
  },
});

// Type augmentation
declare module 'next-auth' {
  interface User {
    firstName?: string;
    lastName?: string;
  }

  interface Session {
    user: User & {
      id: string;
      firstName?: string;
      lastName?: string;
    };
  }
}
```

### 3. Create API Route Handler

Create `services/website/app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from '@/lib/auth';

export const { GET, POST } = handlers;
```

### 4. Add SessionProvider to Layout

Update `services/website/app/[locale]/layout.tsx`:

```typescript
import { SessionProvider } from 'next-auth/react';

// In the component:
<body>
  <SessionProvider>
    {/* ... rest of your providers and children */}
  </SessionProvider>
</body>
```

### 5. Using Auth in Components

**Client Components:**
```typescript
'use client';
import { useSession, signIn, signOut } from 'next-auth/react';

function MyComponent() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <div>Loading...</div>;

  if (!session) {
    return <button onClick={() => signIn('zitadel')}>Sign In</button>;
  }

  return (
    <div>
      <p>Welcome, {session.user.name}</p>
      <button onClick={() => signOut()}>Sign Out</button>
    </div>
  );
}
```

**Server Components:**
```typescript
import { auth } from '@/lib/auth';

async function MyServerComponent() {
  const session = await auth();

  if (!session) {
    return <p>Not authenticated</p>;
  }

  return <p>Welcome, {session.user.name}</p>;
}
```

## Environment Variables

Create `services/website/.env.local`:

```bash
# Zitadel Authentication
AUTH_ZITADEL_ISSUER=http://localhost:8085
AUTH_ZITADEL_CLIENT_ID=<your-client-id>
AUTH_ZITADEL_CLIENT_SECRET=<your-client-secret>

# NextAuth.js secret (generate with: openssl rand -base64 32)
AUTH_SECRET=<generate-a-random-secret>
```

Generate AUTH_SECRET:
```bash
openssl rand -base64 32
```

## Troubleshooting

### "Not Found" error on login

This usually means the login v2 container can't communicate with Zitadel properly. Check:

1. All containers are running: `docker compose ps`
2. Zitadel API is ready: `curl http://localhost:8085/debug/ready`
3. Check logs: `docker compose logs zitadel-login`

### "Instance not found" error

The Host header isn't matching Zitadel's expected domain. Ensure:
- Caddy is setting `header_up Host localhost:8085`
- `ZITADEL_EXTERNALDOMAIN` is set to `localhost`
- `ZITADEL_EXTERNALPORT` is set to `8085`

### Clean restart

If things get stuck, do a clean restart:

```bash
docker compose down --remove-orphans -v
docker compose up -d
```

Wait 30-40 seconds for Zitadel to fully initialize.

## Production Considerations

For production deployment:

1. **Use TLS** - Remove `--tlsMode disabled` and configure proper certificates
2. **Change masterkey** - Use a secure 32-character masterkey
3. **Change admin password** - Update `ZITADEL_FIRSTINSTANCE_ORG_HUMAN_PASSWORD`
4. **Use proper database** - Point to your production PostgreSQL (e.g., OVH Managed PostgreSQL)
5. **Configure proper domains** - Update `ZITADEL_EXTERNALDOMAIN` to your production domain
6. **Secure secrets** - Use proper secret management (SST Secrets, environment variables, etc.)

## Related Files

- `docker-compose.yml` - Docker services configuration
- `Caddyfile` - Reverse proxy configuration
- `scripts/init-zitadel-db.sql` - Database initialization
- `services/website/src/lib/auth.ts` - NextAuth.js configuration
- `services/website/app/api/auth/[...nextauth]/route.ts` - Auth API routes
- `services/website/.env.example` - Environment variables template
