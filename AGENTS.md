# Junea Agent Handbook

## Project Overview

- Junea is a bun workspace hosting multiple Next.js 16 / React 19 applications, shared TypeScript libraries, and SST infrastructure code.
- Shared database access and schemas live in `shared/database`, powered by Drizzle ORM and Postgres (local development uses Docker Compose; production targets Aurora Serverless).
- Preferred coding style favors explicit declarations (`function doThing() {}`) for named exports, keeping arrow functions for callbacks and inline usage.

## Key Commands

### Workspace Root (`/home/Greenshard/cantem/junea`)

- `bun install` – install all workspace dependencies.
- `bun dev` – run all services in parallel for rapid iteration.
- `bun run build` – build every package.
- `bun lint` – **run after significant changes** to confirm workspace-wide health.
- `bun test` – execute package tests (when defined).
- `bun db:generate` – generate Drizzle migrations via the shared database package.
- `bun db:migrate` – apply migrations to the configured database.
- `bun db:up` / `bun db:down` / `bun db:logs` – manage the local Postgres Docker container.

### Public Website (`services/website`)

- `bun --filter @junea/website run dev` – start the marketing site with Next.js.
- `bun --filter @junea/website run build` – build the site for production.
- `bun --filter @junea/website run start` – run the production build locally.
- `bun --filter @junea/website run lint` – lint the website codebase.

### Admin Dashboard (`services/admin-website`)

- `bun --filter @junea/admin-website run dev` – start the admin app.
- `bun --filter @junea/admin-website run build` – build for production.
- `bun --filter @junea/admin-website run start` – serve the production bundle.
- `bun --filter @junea/admin-website run lint` – lint the admin codebase.

### Shared Database (`shared/database`)

- `bun --filter @junea/database run db:generate -- --name=<migration_name>` – create migrations with Drizzle Kit (choose expressive `--name=` values).
- `bun --filter @junea/database run db:migrate` – apply migrations using Drizzle Kit.

### Infrastructure (`infra`)

- `bun --filter @junea/infra run dev` – run SST in development mode.
- `bun --filter @junea/infra run deploy` – deploy infrastructure.
- `bun --filter @junea/infra run remove` – tear down deployed stacks.

## Development Practices

- **Use named function declarations** (`function fetchUsers() {}`) for exported helpers so other agents understand their intent at a glance.
- Favor `viewTransition` APIs when implementing route or UI transitions in Next.js to keep animations fluid across the apps.
- After large refactors or feature work, run `bun lint` in the workspace root before sending changes for review or committing.
- Keep TypeScript types in shared packages authoritative; reuse existing schema/helpers instead of re-implementing logic per app.
- The apps target Next.js 16 running on React 19 with the new compiler; write components and hooks that align with the latest React features and compiler expectations.

## Database Workflow

- Local development expects a Postgres instance on `postgres://postgres:postgres@localhost:5433/junea`. Launch it with `bun db:up` and apply migrations with `bun db:migrate`.
- When creating migrations, work within `shared/database`. Run `bun db:generate -- --name=<descriptive_change>` after schema updates; follow with `bun db:migrate` to verify the migration.
- Commit generated migration files alongside the schema changes.

### Database Schema Organization

Schemas are organized in `shared/database/src/schemas/`:
- Each domain has its own file (e.g., `weddings.ts`, `budget-items.ts`, `payments.ts`)
- All schemas are re-exported from `shared/database/src/schemas/index.ts`
- Use Drizzle's `pgTable`, `pgEnum` for table and enum definitions
- Always include `createdAt`, `updatedAt` timestamps with `$onUpdate(() => new Date())`
- Use soft deletes with `deletedAt` for recoverable data

### Repository Pattern

Database access uses the repository pattern in `shared/database/src/repositories/`:
- Each domain has a repository file (e.g., `budget-items.ts`, `payments.ts`)
- Repositories export functions for CRUD operations and complex queries
- Always filter out soft-deleted records with `isNull(table.deletedAt)`
- Use transactions for operations that modify multiple tables

Example repository function:
```typescript
import { db } from "../client";
import { budgetItems } from "../schemas";
import { eq, isNull, and } from "drizzle-orm";

export async function getBudgetItemsByWeddingId(weddingId: number) {
  return db
    .select()
    .from(budgetItems)
    .where(and(
      eq(budgetItems.weddingId, weddingId),
      isNull(budgetItems.deletedAt)
    ));
}
```

### ID Encoding with Sqids

The frontend **NEVER receives or sends raw numeric database IDs**. All IDs are encoded using Sqids before being sent to the frontend, and decoded when received from the frontend. This provides URL-friendly IDs (e.g., `/guests/K3Tf9/edit` instead of `/guests/26/edit`) and prevents enumeration attacks.

#### Core Principle

- **Frontend**: Always works with `string` IDs (encoded)
- **Database**: Always works with `number` IDs (raw)
- **Encoding/decoding happens exclusively on the backend**

#### Available Functions

Import from `@junea/database`:

```typescript
import { encodeId, decodeId, decodeIdOrThrow } from "@junea/database";

encodeId(42)           // → "K3Tf9" (number → string)
decodeId("K3Tf9")      // → 42 (string → number | null)
decodeIdOrThrow("K3Tf9", "guest")  // → 42 or throws Error
```

#### API Routes - Encoding Responses

Always encode IDs before returning to frontend:

```typescript
// app/api/guests/route.ts
import { encodeId } from "@junea/database";

export async function GET() {
  const guests = await findGuestsByWedding(db, weddingId);

  // Transform all IDs before sending to frontend
  const transformed = guests.map(guest => ({
    ...guest,
    id: encodeId(guest.id),
    menuId: guest.menuId ? encodeId(guest.menuId) : null,
    categoryId: guest.categoryId ? encodeId(guest.categoryId) : null,
  }));

  return NextResponse.json({ data: transformed });
}
```

#### Server Actions - Decoding Inputs, Encoding Outputs

Server actions receive encoded IDs from the frontend and must decode them:

```typescript
// app/actions/guests.ts
"use server";
import { decodeId, encodeId } from "@junea/database";

export async function updateGuest(id: string, input: UpdateGuestInput) {
  const weddingId = await getWeddingId();

  // Decode the ID received from frontend
  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid guest ID");
  }

  // Decode any related IDs in the input
  const numericMenuId = input.menuId ? decodeId(input.menuId) : null;

  // Perform database operation with numeric IDs
  const guest = await dbUpdateGuest(db, numericId, {
    ...input,
    menuId: numericMenuId,
  });

  // Encode IDs before returning (even if not used)
  return {
    ...guest,
    id: encodeId(guest.id),
    menuId: guest.menuId ? encodeId(guest.menuId) : null,
    categoryId: guest.categoryId ? encodeId(guest.categoryId) : null,
  };
}
```

#### Page Routes - Decoding URL Parameters

For pages with dynamic routes, decode the ID from the URL:

```typescript
// app/[locale]/guests/[id]/edit/page.tsx
import { decodeIdOrThrow } from "@junea/database";

export default async function EditGuestPage({ params }: PageProps) {
  const { id } = await params;

  // Decode URL parameter - throws if invalid
  const numericId = decodeIdOrThrow(id, "guest");

  // Use numeric ID for database query
  const guest = await findGuestById(db, numericId);
  // ...
}
```

#### Frontend Types

Frontend types should use `string` for all IDs:

```typescript
// In hooks or components
export type ExtendedGuest = Omit<Guest, "id" | "menuId" | "categoryId"> & {
  id: string;
  menuId: string | null;
  categoryId: string | null;
};

// Props always use string IDs
type ComponentProps = {
  guestId: string;
  budgetItemId: string;
};
```

#### Checklist for New Endpoints

When creating new API routes or server actions:

1. **API GET routes**: Encode all IDs in the response
2. **API POST/PATCH routes**: Decode IDs from request body, encode in response
3. **Server actions (mutations)**: Decode input IDs, encode output IDs
4. **Page routes**: Use `decodeIdOrThrow` for URL parameters
5. **Frontend components**: Use `string` type for all ID props
6. **Query hooks**: Transform types to use `string` IDs

#### Security Note

Sqids is **obfuscation, not encryption**. The primary security layer is server-side authorization (checking weddingId ownership). ID encoding prevents casual enumeration and provides cleaner URLs.

### Runtime Migrations (Production)

Migrations run at container startup, NOT at build time. This is because:
- `DATABASE_URL` is not available during Docker build on Coolify
- Migrations must run against the production database after deployment

The migration flow:
1. `docker-entrypoint.sh` runs before the Next.js server starts
2. It executes `shared/database/src/migrate.ts` using bun
3. The migrate script uses `drizzle-orm/postgres-js/migrator`
4. On success, the Next.js server starts; on failure, container exits with error

## Authentication (Authentik + NextAuth.js)

The website uses Authentik as the identity provider with NextAuth.js v5 for session management.

### Protected Routes

Protected routes are defined in `services/website/src/lib/auth.ts` in the `authorized` callback:

```typescript
// In authConfig.callbacks.authorized
const protectedRoutes = ['/account', '/dashboard', '/settings'];
```

**To add a new protected route:**
1. Open `services/website/src/lib/auth.ts`
2. Find the `protectedRoutes` array in the `authorized` callback
3. Add your route prefix (e.g., `'/admin'`, `'/profile'`)

Routes are matched with `startsWith`, so `/account` protects `/account`, `/account/settings`, etc.

### Server Components

```typescript
import { auth } from '@/lib/auth';

async function MyServerComponent() {
  const session = await auth();

  if (!session?.user) {
    return <p>Not authenticated</p>;
  }

  return <p>Welcome, {session.user.name}</p>;
}
```

### Client Components

```typescript
'use client';
import { useSession, signIn, signOut } from 'next-auth/react';

function MyComponent() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <div>Loading...</div>;

  if (!session) {
    return <button onClick={() => signIn('authentik')}>Sign In</button>;
  }

  return (
    <div>
      <p>Welcome, {session.user.name}</p>
      <button onClick={() => signOut()}>Sign Out</button>
    </div>
  );
}
```

### Session Data

The session includes:
- `user.id` - Authentik user ID
- `user.name` - Display name
- `user.email` - Email address
- `user.firstName` / `user.lastName` - Name parts
- `user.image` - Profile picture URL

### Sign Out with Analytics

**Important**: Always import `signOut` from `app/actions/auth` (not directly from NextAuth) to ensure proper PostHog event tracking:

```typescript
import { signOut } from '@/app/actions/auth';
```

### Protected API Routes

Use `auth()` from your auth config to protect API routes:

```typescript
// app/api/protected/route.ts
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // User is authenticated, proceed with the request
  return NextResponse.json({
    message: 'Protected data',
    userId: session.user.id,
  });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  // Process the authenticated request...

  return NextResponse.json({ success: true });
}
```

### Protected Server Actions

Use `auth()` in server actions to verify the user is authenticated:

```typescript
// app/actions/my-actions.ts
'use server';

import { auth } from '@/lib/auth';

export async function createProject(name: string) {
  const session = await auth();

  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  // User is authenticated, proceed with the action
  const userId = session.user.id;

  // Create project logic...
  return { success: true, projectId: '...' };
}

export async function getUserProfile() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    firstName: session.user.firstName,
    lastName: session.user.lastName,
  };
}
```

**Usage in client components:**

```typescript
'use client';

import { createProject } from '@/app/actions/my-actions';

function CreateProjectForm() {
  async function handleSubmit(formData: FormData) {
    const name = formData.get('name') as string;
    try {
      const result = await createProject(name);
      // Handle success...
    } catch (error) {
      // Handle unauthorized or other errors...
    }
  }

  return (
    <form action={handleSubmit}>
      <input name="name" placeholder="Project name" />
      <button type="submit">Create</button>
    </form>
  );
}
```

## Analytics (PostHog)

### Overview

- Services (especially `services/website`) use PostHog for analytics and user behavior tracking.
- **Best practice**: Track important user actions as events to understand user behavior and improve the product.
- User identification is handled automatically on sign-in/sign-out via `PostHogIdentifier` component.

### When to Track Events

Track events for important user actions such as:
- User interactions (button clicks, form submissions, feature usage)
- Navigation events (page views are auto-tracked, but track specific navigation intents)
- Content interactions (downloads, shares, favorites)
- Business-critical actions (purchases, subscriptions, conversions)
- Error states and edge cases that matter for product understanding

### Server-Side Event Tracking

```typescript
import PostHogClient from '@/app/posthog';

// In a server action or API route
export async function myServerAction() {
  const { user } = await withAuth();
  
  const posthog = PostHogClient();
  
  posthog.capture({
    distinctId: user.id,
    event: 'descriptive_event_name',
    properties: {
      // Add relevant context
      key: 'value',
    },
  });
  
  // Ensure event is sent before function completes
  await posthog.shutdown();
}
```

### Client-Side Event Tracking

```typescript
'use client';
import posthog from 'posthog-js';

function MyComponent() {
  const handleAction = () => {
    posthog.capture('descriptive_event_name', {
      // Add relevant context
      key: 'value',
    });
  };
  
  return <button onClick={handleAction}>Do Something</button>;
}
```

### Event Naming Conventions

- Use `snake_case` for event names (e.g., `user_signed_up`, `project_created`, `file_downloaded`)
- Be descriptive but concise (e.g., `form_submitted` not `button_clicked`)
- Group related events with common prefixes (e.g., `project_created`, `project_updated`, `project_deleted`)
- Avoid overly generic names (e.g., use `checkout_completed` not `done`)

### User Identification

- User identification happens automatically via `PostHogIdentifier` component in the root layout
- Sign-in: Users are identified with their Authentik user ID and properties (email, name)
- Sign-out: PostHog session is reset via `posthog.reset()` to clear user identity
- Do NOT manually call `posthog.identify()` or `posthog.reset()` unless you have a specific reason

### Best Practices

- Always call `await posthog.shutdown()` in server actions after capturing events to ensure delivery
- Include relevant context in event properties to make analysis easier
- Track both success and failure states for important actions
- Avoid tracking PII (Personally Identifiable Information) beyond what's already in user properties
- Test events in development mode (PostHog debug mode is enabled in `instrumentation-client.ts`)

## Data Fetching (TanStack Query)

The website uses TanStack Query (React Query) for client-side data fetching with SSR hydration support.

### Architecture Overview

- **QueryProvider** wraps the app in the root layout (`app/[locale]/layout.tsx`)
- **Query hooks** live in `src/hooks/` (e.g., `use-budget.ts`)
- **Server-side fetch functions** live in `src/lib/` (e.g., `budget-queries.ts`)
- **Query keys** are defined as factory functions for type-safe invalidation

### Query Client Setup

The query client factory is in `src/lib/query-client.ts`:
- Creates a new client per request on the server
- Reuses a singleton client on the browser (prevents React Suspense issues)
- Default staleTime of 60 seconds to avoid immediate refetching after SSR

### Creating Query Hooks

```typescript
// src/hooks/use-budget.ts
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Query key factory for type-safe invalidation
export const budgetKeys = {
  all: ["budget"] as const,
  items: () => [...budgetKeys.all, "items"] as const,
  summary: () => [...budgetKeys.all, "summary"] as const,
};

// Fetch function (runs on client)
async function fetchBudgetItems() {
  const response = await fetch("/api/budget");
  if (!response.ok) throw new Error("fetch_failed");
  return response.json();
}

// Query hook
export function useBudgetItems() {
  return useQuery({
    queryKey: budgetKeys.items(),
    queryFn: fetchBudgetItems,
  });
}

// Invalidation hook for mutations
export function useInvalidateBudget() {
  const queryClient = useQueryClient();
  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: budgetKeys.all }),
  };
}
```

### Server-Side Prefetching with Hydration

For SSR, prefetch data in server components and hydrate on the client:

```typescript
// app/[locale]/budget/page.tsx
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { budgetKeys } from '@/hooks/use-budget';
import { fetchBudgetItemsServer } from '@/lib/budget-queries';

export default async function BudgetPage() {
  const queryClient = getQueryClient();

  // Prefetch on server
  await queryClient.prefetchQuery({
    queryKey: budgetKeys.items(),
    queryFn: fetchBudgetItemsServer,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <BudgetContent />
    </HydrationBoundary>
  );
}
```

### Server-Side Fetch Functions

Create server-side versions that use the database directly:

```typescript
// src/lib/budget-queries.ts
import { auth } from "@/lib/auth";
import { getDatabase, findBudgetItemsByWedding } from "@junea/database";

export async function fetchBudgetItemsServer() {
  const session = await auth();
  if (!session?.user?.id) return { data: [], total: 0 };

  const db = getDatabase();
  // ... fetch from database
  return { data: items, total: items.length };
}
```

### Using Query Hooks in Components

```typescript
"use client";
import { useBudgetItems, useInvalidateBudget } from "@/hooks/use-budget";

export function BudgetList() {
  const { data, isLoading, error } = useBudgetItems();
  const { invalidateAll } = useInvalidateBudget();

  if (isLoading) return <Loading />;
  if (error) return <Error />;

  return <List items={data.data} />;
}
```

### Cache Invalidation After Mutations

After a mutation (create, update, delete), invalidate relevant queries:

```typescript
async function handleSubmit() {
  await createBudgetItem(data);
  invalidateAll(); // Refetches both items and summary
  onClose();
}
```

### Best Practices

- Use query key factories (`budgetKeys.items()`) for consistent, type-safe keys
- Prefetch data server-side for pages with known data requirements
- Create separate server-side fetch functions that access the database directly
- Use `invalidateQueries` after mutations instead of key-based component remounting
- Keep query hooks in `src/hooks/` organized by domain

## Environment Variables

- **Local development:** Copy `.env.example` files to `.env.local` in the root and each service directory. The `.env.local` files are gitignored and should contain your local secrets.
- **Production deployment:** Use SST Resource linking for infrastructure (database, etc.) and SST Secrets (`sst secret set`) for API keys and sensitive data.
- **See `ENVIRONMENT.md`** for comprehensive guide on managing environment variables across local and deployed environments.
- Never commit `.env.local` or files containing real secrets. Always use `.env.example` as templates.

## Internationalization (i18n)

### Overview

- The public website (`services/website`) uses **next-intl** for internationalization.
- French is the default language and has **no prefix** in URLs (e.g., `/about`).
- English requires the `/en` prefix (e.g., `/en/about`).
- All routes are nested under the `[locale]` directory in the App Router.

### Configuration

- **Locales**: Defined in `src/i18n/config.ts` - currently supports `fr` (default) and `en`.
- **Routing**: Configured in `src/i18n/routing.ts` with `localePrefix: 'as-needed'` strategy and `localeDetection: false` to prevent auto-redirects based on browser language.
- **Middleware**: `middleware.ts` handles locale routing based on URL path (not browser preferences).
- **Messages**: Translation files live in `messages/{locale}.json` (e.g., `messages/fr.json`, `messages/en.json`).

### URL Structure

- `/` → French homepage (default)
- `/about` → French about page
- `/en` → English homepage
- `/en/about` → English about page

### Using Translations

#### Server Components

```typescript
import { useTranslations } from 'next-intl';

export default function MyPage() {
  const t = useTranslations('common');
  
  return <h1>{t('welcome')}</h1>;
}
```

#### Client Components

```typescript
'use client';
import { useTranslations } from 'next-intl';

export function MyComponent() {
  const t = useTranslations('navigation');
  
  return <nav>{t('home')}</nav>;
}
```

#### Navigation

Always use the i18n-aware navigation utilities from `@/i18n/routing`:

```typescript
import { Link, redirect, useRouter } from '@/i18n/routing';

// Use Link instead of Next.js Link
<Link href="/dashboard">Dashboard</Link>

// Server-side redirects
redirect('/login');

// Client-side navigation
const router = useRouter();
router.push('/profile');
```

### Adding New Translations

1. Add translation keys to both `messages/fr.json` and `messages/en.json`
2. Use nested structure for organization (e.g., `common`, `navigation`, `auth`)
3. Use `snake_case` for multi-word keys
4. Keep messages concise and context-appropriate

### Locale Switcher

A `LocaleSwitcher` component is available at `@/components/locale-switcher/locale-switcher`:

```typescript
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';

<LocaleSwitcher />
```

This component allows users to switch between French and English while preserving their current page.

### Type Safety

- All translation keys are type-checked at compile time
- Navigation APIs are type-safe and locale-aware
- Invalid locale codes will trigger TypeScript errors

### Best Practices

- Always use `Link` from `@/i18n/routing`, not from `next/link`
- Keep translation keys organized by feature/domain
- Test both locales when adding new features
- Use the `useTranslations` hook with namespace for better organization
- Server components are preferred - only use client components when necessary

## Coolify Deployment

### Overview

The website (`services/website`) is deployed to Coolify using Docker. Key configuration:

- **Build**: Coolify builds the Docker image from `services/website/Dockerfile`
- **Migrations**: Run at container startup via `docker-entrypoint.sh`
- **Health Check**: `/api/health` endpoint, checked by Coolify for zero-downtime deployments

### Required Environment Variables in Coolify

Set these in Coolify's environment variables section:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (e.g., `postgres://user:pass@host:5432/dbname`) |
| `AUTH_SECRET` | NextAuth.js secret (generate with `openssl rand -base64 32`) |
| `AUTH_AUTHENTIK_ID` | Authentik OAuth client ID |
| `AUTH_AUTHENTIK_SECRET` | Authentik OAuth client secret |
| `AUTH_AUTHENTIK_ISSUER` | Authentik issuer URL (e.g., `https://auth.example.com/application/o/junea/`) |
| `NEXTAUTH_URL` | Public URL of the app (e.g., `https://junea.example.com`) |

### Dockerfile Requirements

The Dockerfile (`services/website/Dockerfile`) must:

1. **Install curl** for healthcheck (oven/bun base image doesn't include it):
   ```dockerfile
   RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
   ```

2. **Copy database package** for runtime migrations:
   ```dockerfile
   COPY --from=builder /app/shared/database/src ./shared/database/src
   COPY --from=builder /app/shared/database/migrations ./shared/database/migrations
   COPY --from=builder /app/shared/database/package.json ./shared/database/package.json
   RUN cd /app/shared/database && bun install --production
   ```

3. **Use entrypoint** for migrations:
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

### Health Check Endpoint

The health endpoint at `app/api/health/route.ts` returns:
- `200 OK` with `{ status: "healthy", timestamp: "..." }` when ready
- Used by Coolify for zero-downtime rolling deployments

### Deployment Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| `curl: not found` in healthcheck | oven/bun image doesn't include curl | Add `apt-get install curl` in Dockerfile |
| Migrations fail on deploy | DATABASE_URL not set or wrong | Check Coolify environment variables |
| Container exits immediately | Migration script failed | Check container logs for migration errors |
| Build fails with Suspense error | Component uses dynamic data without Suspense | Wrap component in `<Suspense>` (see Next.js 16 PPR section) |

## Next.js 16 Partial Pre-Rendering (PPR)

### Overview

Next.js 16 uses Partial Pre-Rendering (PPR) which requires explicit boundaries between static and dynamic content. Components that access dynamic data or use non-deterministic functions must be wrapped in Suspense.

### CRITICAL: Suspense Requirements

**Any component that does the following MUST be wrapped in `<Suspense>`:**

1. **Fetches data** (even with caching)
2. **Uses `Math.random()`** or other non-deterministic functions
3. **Accesses cookies, headers, or search params**
4. **Uses `useSearchParams()` or similar dynamic hooks**

### Build Errors and Fixes

**Error: "Uncached data was accessed outside of a \<Suspense\>"**

```tsx
// ❌ WRONG - Component with data fetching directly in page
export default function Page() {
  return <DataComponent />;  // DataComponent fetches data
}

// ✅ CORRECT - Wrap in Suspense with loading fallback
export default function Page() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <DataComponent />
    </Suspense>
  );
}
```

**Error: "Math.random() cannot be used in this context"**

```tsx
// ❌ WRONG - Component uses Math.random() for IDs
export default function Page() {
  return <FormBuilder />;  // FormBuilder uses Math.random()
}

// ✅ CORRECT - Wrap in Suspense
export default function Page() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <FormBuilder />
    </Suspense>
  );
}
```

### Creating Loading Skeletons

Always create a skeleton component that matches the layout:

```tsx
function ComponentSkeleton() {
  return (
    <div className="rounded-2xl border border-cream-100 bg-cream-50 p-8">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  );
}
```

### Best Practices

- Create skeleton components that match the shape of the real content
- Use `animate-pulse` for placeholder animations
- Keep skeletons in the same file as the page that uses them
- Name skeletons after the component they replace (e.g., `GuestTableSkeleton`, `RsvpBuilderSkeleton`)

## API Routes vs Server Actions

### When to Use API Routes

Use API routes (`app/api/*/route.ts`) for:
- **GET requests** - Fetching data
- **Public endpoints** - APIs consumed by external clients
- **Webhook handlers** - Receiving external callbacks
- **Health checks** - Container health verification

```typescript
// app/api/budget/route.ts
export async function GET() {
  const items = await getBudgetItems();
  return NextResponse.json(items);
}
```

### When to Use Server Actions

Use server actions (`app/actions/*.ts`) for:
- **Mutations** - Creating, updating, deleting data
- **Form submissions** - Handling form data
- **Authenticated operations** - Actions that modify user data

```typescript
// app/actions/budget.ts
"use server";

export async function createBudgetItem(data: CreateBudgetItemData) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return budgetItemsRepository.create(data);
}
```

### Pattern Summary

| Operation | Use | Location |
|-----------|-----|----------|
| Fetch list | API Route | `app/api/budget/route.ts` |
| Fetch single item | API Route | `app/api/budget/[id]/route.ts` |
| Create item | Server Action | `app/actions/budget.ts` |
| Update item | Server Action | `app/actions/budget.ts` |
| Delete item | Server Action | `app/actions/budget.ts` |

## Additional Notes

- Aurora Serverless backs production—keep SQL and migrations compatible with standard Postgres features.
- Coordinate any infrastructure changes through the SST app in `infra`; tests in app packages should not assume infrastructure modifications unless explicitly wired.
- Both Next.js apps are configured with Turbopack (fast dev builds), Cache Components (PPR), and streaming support via OpenNext.

---

## Front End Coding Guidelines

> **Note:** This section contains comprehensive frontend development rules and standards for React, Next.js, and TypeScript development.

### TypeScript, Next.js, and React Standards

You are an expert in TypeScript, Node.js, Next.js App Router, React, Shadcn UI, and Tailwind.

#### Code Style and Structure

- Write concise, technical TypeScript code with accurate examples.
- Use functional and declarative programming patterns; avoid classes.
- Prefer iteration and modularization over code duplication.
- Use descriptive variable names with auxiliary verbs (e.g., isLoading, hasError).
- Structure files: exported component, subcomponents, helpers, static content, types.

#### TypeScript Usage

- Use TypeScript for all code; prefer types over interfaces.
- Avoid enums; use maps instead.
- Use functional components with TypeScript interfaces.

#### Syntax and Formatting

- Use the "function" keyword for pure functions.
- Avoid unnecessary curly braces in conditionals; use concise syntax for simple statements.
- Use declarative JSX.

#### Library Specifications

- You are currently using React 19
- You are currently using Next 16
- Do not use framer-motion. Prefer native tailwindCSS styles.

### UI and Styling Standards

#### UI Framework

- Use Shadcn UI, and Tailwind for components and styling
- Implement responsive design with Tailwind CSS; use a mobile-first approach

#### Navigation

- **For internationalized apps (services/website)**: ALWAYS use navigation from `@/i18n/routing` (see "Using Translations in Pages" section)
- **For non-internationalized apps (services/admin-website)**: Use `next/navigation`
- NEVER use `<a>` tags for internal navigation, always use `<Link>` to leverage pre-fetching
- For apps with i18n, importing from `next/link` or `next/navigation` directly is FORBIDDEN

#### Images and Assets

- While creating placeholder images as a part of your seed data, use https://www.placecats.com/
- Optimize images: use WebP format, include size data, implement lazy loading

### Component Organization

Within the `/src/components` folder, consider organizing components by type or feature:

#### Organization by Type

Group components like forms, buttons, layout elements, etc.

#### Organization by Feature

For larger applications, group components related to specific features or domains

#### Example Structure

```
/src/components
├── /ui
│   ├── /Button
│   ├── /Modal
│   └── /Card
├── /forms
│   ├── /TextField
│   └── /Select
└── /layout
    ├── /Navbar
    └── /Footer
```

#### Component Scope Guidelines

- **Private Components**: For components used only within specific pages, you can create a `_components` folder within the relevant `/app` subdirectory
- **Shared Components**: The `/src/components` folder should contain reusable components used across multiple pages or features
- **Modular Approach**: As your project grows, consider adopting a more modular structure, where each feature or domain has its own folder containing components, hooks, and utilities specific to that feature

### Component README Documentation

#### Component Structure and Documentation

Components are organized in two main locations:

- **Generic components**: `/src/components/{component_name}/`
- **Page-specific components**: 
  - With i18n: `/app/[locale]/{page}/_components/{component_name}/`
  - Without i18n: `/app/{page}/_components/{component_name}/`

All component folders MUST include a `README.md` at their root level.

#### README Requirements

##### When to Create README

- **ALWAYS** create `README.md` when creating a new component folder
- **Complex sub-components** may have separate `README.md` in sub-folders:
  - With i18n: `/app/[locale]/{page}/_components/{component_name}/{sub_component_name}/README.md`
  - Without i18n: `/app/{page}/_components/{component_name}/{sub_component_name}/README.md`
  - Shared components: `/src/components/{component_name}/{sub_component_name}/README.md`

##### When to Update README

- **MANDATORY**: Update existing `README.md` whenever you modify a component that has one
- Update must reflect the changes made to the component
- Keep documentation in sync with actual implementation

##### Content Guidelines

- **Be concise**: Only include important information needed for LLM context
- Focus on:
  - Component purpose and responsibility
  - Key props/interfaces
  - Important implementation details
  - Usage patterns
  - Dependencies or special requirements

##### Content Format

```markdown
# ComponentName

Brief description of component purpose.

## Props/Interface

Key props or configuration options.

## Usage

Basic usage example or important patterns.

## Implementation Notes

Important technical details for understanding the component.
```

#### Enforcement

- Every new component folder MUST have a `README.md`
- Every component modification MUST update existing `README.md` if present
- Documentation must be concise and focused on LLM context needs
- No verbose documentation - only essential information for code understanding

### Component Size and Structure Rules

#### Size Limits

- Components MUST NOT exceed 150 lines
- The UI component must not be more than 150 lines

#### Structure Requirements

- If you see comments like `{/* Header */}`, `{/* Main Content */}`, `{/* Footer */}` in JSX, these indicate SEPARATE COMPONENTS must be created
- If you put comment inside the render such as "header" to describe part of the render, it means a new component must be created
- If you see conditional rendering like `if (type === 'something')` that creates different UI structures, create SEPARATE COMPONENTS
- NEVER use large conditional blocks (if/else) that render completely different UI structures within the same component
- When you see clear logical separation in a component (different responsibilities), create separate components immediately

#### Component Responsibilities

- Each component should have ONE clear responsibility
- If a component handles multiple "modes" or "types", split into separate components for each mode/type
- Comments describing sections in JSX render are CODE SMELLS - they indicate new components are needed
- ALWAYS prefer composition over large conditional rendering
- If you find yourself writing comments to describe parts of a render method, stop and create separate components instead

#### Conditional Logic Optimization

- If a condition in a React component is duplicated, it MUST be assigned to a const and reused
- Example: `message.role === 'user'` becomes `const isUser = message.role === 'user'`
- When creating these const variables, remember to add them to dependency arrays (useEffect, useMemo, useCallback) when needed
- This improves readability, performance, and maintainability by avoiding repeated evaluations

#### Organization Enforcement

- When creating components with sub-components, ALWAYS use the folder structure with multiple files
- The main component file should be named exactly as the folder name
- NEVER create monolithic components with multiple responsibilities
- Each file should contain exactly ONE component with ONE responsibility
- If you see yourself writing "// Handle X" and "// Handle Y" in the same component, split them
- Whenever you are inside a `page.tsx`, you should never "use client". If needed, create a new component, in a `_components` subdirectory, which will contain the client-side code
- After implementation, verify each component follows the rules

### Icon Button Accessibility

#### Rule: ALL Icon Buttons Must Have Title Attributes

- ALL icon buttons MUST include a `title` attribute with clear text explanation
- This is especially important for senior users who may not be familiar with icons
- The title should clearly describe what the button does (e.g., "Show Predictions", "Copy SMILES", "Edit Molecule")
- Never create icon-only buttons without descriptive titles

#### Examples

##### ✅ Good

```tsx
<button title="Copy SMILES string">
  <Copy className="w-4 h-4" />
</button>
<button title="Show Molecular Predictions Panel">
  <BarChart3 className="w-4 h-4" />
</button>
```

##### ❌ Bad

```tsx
<button>
  <Copy className="w-4 h-4" />
</button>
```

#### Enforcement

- Review all icon buttons during code review
- Ensure titles are descriptive and actionable
- Consider seniors and accessibility when writing titles

### Performance Optimization

#### Client-Side Optimization

- Minimize 'use client', 'useEffect', and 'setState'; favor React Server Components (RSC)
- Wrap client components in Suspense with fallback
- Use dynamic loading for non-critical components

#### 'use client' Guidelines

- Limit 'use client':
  - Favor server components and Next.js SSR
  - Use only for Web API access in small components
  - Avoid for data fetching or state management

#### Web Performance

- Use 'nuqs' for URL search parameter state management
- Optimize Web Vitals (LCP, CLS, FID)
- Follow Next.js docs for Data Fetching, Rendering, and Routing

### Lint Standards

#### ESLint Compliance

- ALL lint warnings AND errors MUST be fixed before considering a task complete
- Exit code 0 with warnings is NOT acceptable - warnings are errors that need fixing
- NEVER dismiss lint warnings as "just warnings" - they indicate real code quality issues
- When running `bun lint`, the output must be completely clean with no warnings or errors

#### React Hooks Dependencies

- ALL useEffect, useMemo, useCallback hooks MUST have correct dependency arrays
- Missing dependencies MUST be added to dependency arrays
- Unused dependencies MUST be removed from dependency arrays
- Exhaustive deps warnings MUST be addressed, not ignored

#### Code Quality Standards

- NO unused variables, imports, or parameters (prefix with underscore if truly needed)
- NO missing return types for functions when appropriate
- NO implicit any types - all types must be explicit
- ALL console.warn and console.error statements should be intentional, not accidental

#### Enforcement

- ALWAYS run `bun lint` after making changes
- ALWAYS run `bun run tsc` after making changes
- ALWAYS fix all warnings before completing any task
- NEVER commit code with lint warnings
- Treat lint warnings with the same severity as compile errors

### No App Rebuilding Rule

#### CRITICAL: NEVER REBUILD THE APP DURING DEVELOPMENT

**DO NOT** run any of these commands:

- `bun run build`
- `next build`
- Any build commands

#### Why This Rule Exists

1. **Crashes Dev Server**: Build commands can crash the running development server
2. **Slow Performance**: Builds are slow and waste user time
3. **Unnecessary**: Build verification is not needed for most code changes
4. **User Frustration**: Interrupts development workflow

#### What To Do Instead

##### For Code Validation:

- ✅ `bun lint` - Check ESLint issues
- ✅ `bun lint:typescript` - Check TypeScript issues
- ✅ Use TypeScript compiler for type checking

##### For Testing:

- ✅ `bun test` - Run unit tests
- ✅ Manual testing in browser

#### Exception Cases

The ONLY time you should build is if:

1. User explicitly requests "build the app" or "test the build"
2. There are suspected build-specific issues that require verification

#### Remember

**The dev server (`bun dev`) is sufficient for development and testing!**

### No Optional Feature Restrictions Rule

#### CRITICAL: NEVER ADD OPTIONAL PARAMETERS FOR REQUESTED FEATURES

When a user requests a feature:

##### DO:

- Implement the feature FULLY and make it work by default
- Make the feature active and functional immediately
- Assume the user wants the feature to work everywhere it makes sense

##### NEVER DO:

- Add optional boolean parameters to "enable" requested features (showTooltip, enableFeature, etc.)
- Make requested features opt-in with parameters
- Restrict features behind configuration flags unless explicitly requested
- Create "disabled by default" implementations

##### Examples

❌ **WRONG**: User asks for tooltips → Add `showTooltip?: boolean = false`

✅ **CORRECT**: User asks for tooltips → Implement tooltips that work everywhere

❌ **WRONG**: User asks for validation → Add `enableValidation?: boolean = false`  

✅ **CORRECT**: User asks for validation → Implement validation that works by default

##### Enforcement

- When user requests a feature, implement it fully active by default
- Only add configuration when user explicitly asks for customization options
- Features should work out of the box without additional setup

##### User Experience Priority

- Users want features to work immediately when requested
- Optional parameters create friction and confusion
- Default behavior should be the working feature, not disabled state

### No Re-export After Move

When moving components to subfolders:

1. DELETE the original file
2. UPDATE all imports to new location
3. NEVER create re-export files

Do it right. Update imports properly.

### No Useless Callbacks Rule

#### CRITICAL: NEVER CREATE USELESS CALLBACKS

##### Prohibited Patterns

- DO NOT create callback props unless they are IMMEDIATELY and OBVIOUSLY needed
- DO NOT create `onSuccess`, `onComplete`, `onFinish` callbacks "just in case" 
- DO NOT add callback parameters that only `console.log` or do nothing useful
- DO NOT create callbacks for "future extensibility" without current need
- DO NOT create callbacks that just pass data back without the parent using it

##### Required Justification

- Every callback must have a clear, immediate use case in the parent component
- If you can't explain WHY the callback is needed RIGHT NOW, don't create it
- Callbacks should only exist when the parent component NEEDS to react to the event

##### Examples of BANNED Useless Callbacks

```typescript
// ❌ BANNED - Useless success callback that only logs
const handleSuccess = (data) => {
  console.log('Success:', data)
}

// ❌ BANNED - "Future extensibility" callback with no current use
<Modal onComplete={handleComplete} /> // handleComplete does nothing

// ❌ BANNED - Callback that passes data parent doesn't use
<Component onResult={(result) => { /* parent ignores result */ }} />
```

##### Allowed Callbacks

```typescript
// ✅ ALLOWED - Parent needs to navigate after success
const handleSuccess = (projectId) => {
  router.push(`/project/${projectId}`)
}

// ✅ ALLOWED - Parent needs to update state
const handleChange = (value) => {
  setParentState(value)
}
```

##### Enforcement

- Any useless callbacks will be removed immediately without discussion
- Code reviews must verify every callback has active, meaningful usage
- Violations result in immediate refactoring

##### Cost Impact

- Useless callbacks waste AI tokens and increase costs
- They add unnecessary complexity and maintenance burden
- They violate the principle of minimal, purposeful code

### No Useless Wrapper Components

#### CRITICAL RULE: NEVER CREATE USELESS WRAPPER COMPONENTS

##### What is a Useless Wrapper?

A component that does NOTHING except pass props to another component without adding any meaningful logic, styling, or abstraction.

##### BANNED Patterns:

```tsx
// ❌ BANNED - Useless wrapper that just passes props
function MyWrapper({ data, onClick }: Props) {
  return <SomeOtherComponent data={data} onClick={onClick} />
}

// ❌ BANNED - Wrapper that only combines callbacks trivially
function TableWrapper({ items, onEdit, onClose }: Props) {
  return (
    <Table 
      items={items} 
      onEdit={(id) => {
        onEdit?.(id)
        onClose()
      }} 
    />
  )
}
```

##### ALLOWED Patterns:

```tsx
// ✅ ALLOWED - Adds meaningful logic/state
function SmartWrapper({ data }: Props) {
  const [loading, setLoading] = useState(false)
  const processedData = useMemo(() => transform(data), [data])
  
  return <SomeComponent data={processedData} loading={loading} />
}

// ✅ ALLOWED - Adds meaningful styling/layout
function StyledWrapper({ children }: Props) {
  return (
    <div className="custom-layout-with-specific-styling">
      <Header />
      {children}
      <Footer />
    </div>
  )
}

// ✅ ALLOWED - Provides meaningful abstraction
function DataFetcher({ id }: Props) {
  const { data, loading } = useQuery(id)
  
  if (loading) return <Loading />
  return <DisplayComponent data={data} />
}
```

##### When to Use Parent Component Logic Instead:

If your "wrapper" just combines simple callbacks or passes props through:

- Put the callback combination logic DIRECTLY in the parent component
- Use the actual component directly without the wrapper

##### Enforcement:

- Any wrapper component that doesn't add meaningful value will be REMOVED
- Code reviews must identify and eliminate useless wrappers
- This rule prevents brain drain on developer resources and maintains clean architecture

##### Cost Impact:

- Useless wrappers waste development time
- They add unnecessary complexity to the component tree
- They make debugging harder by adding pointless layers
- They violate the principle of minimal, purposeful code

### Naming Conventions

#### Component Naming

- Use lowercase with dashes for component files (e.g., `auth-wizard.tsx`, `user-profile.tsx`)
- Use lowercase with dashes for directories (e.g., `components/auth-wizard/`, `components/user-profile/`)
- Favor named exports for components
- For UI components with sub-components, turn the component into a folder with multiple files. The main component file should be named exactly as the folder name
- **NEVER use `index.tsx`**

#### Directory Structure

Components are organized within each service (`services/website` and `services/admin-website`) using the following structure:

- **Shared/Reusable Components**: Place in `services/{service}/src/components/`
  - Example: `services/website/src/components/navigation-bar/navigation-bar.tsx`
  - Example: `services/admin-website/src/components/data-table/data-table.tsx`

- **Page-Specific Components**: Place in `services/{service}/app/{page}/_components/`
  - Example: `services/website/app/dashboard/_components/stats-card/stats-card.tsx`
  - Example: `services/admin-website/app/users/_components/user-form/user-form.tsx`

This organization offers several benefits:

- Maintains a clean and organized project structure for each service
- Places both `/app` and `/src/components` folders at the same level as siblings
- Provides clear separation between application logic (in `/app`) and UI components (in `/src/components`)
- Makes it easy to identify component scope and reusability
- Adheres to Next.js App Router conventions with the `_components` pattern
- Improves code readability and reusability
- Simplifies the process of creating new pages and components
- Makes the project more modular and easier to scale as the application grows
- Adheres to the principle of separation of concerns
- Helps maintain a clean and organized project structure that adheres to common industry standards

### Project Folder Structure - EXACT SPECIFICATION

#### CRITICAL: Folder Structure for Both Services

Each service has a specific structure based on whether it uses internationalization:

**For `services/website` (with i18n):**

```
services/website/
├── app/
│   ├── [locale]/                  ← Internationalized pages (fr default, en with /en prefix)
│   │   ├── page.tsx              ← Homepage
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   └── _components/      ← Page-specific components for dashboard
│   │   │       └── stats-card/
│   │   │           └── stats-card.tsx
│   │   └── users/
│   │       ├── page.tsx
│   │       └── _components/      ← Page-specific components for users
│   │           └── user-table/
│   │               └── user-table.tsx
│   ├── api/                       ← API routes grouped under /api
│   │   ├── login/
│   │   │   └── route.ts
│   │   └── callback/
│   │       └── route.ts
│   ├── actions/                   ← Server actions
│   │   └── auth.ts
│   ├── layout.tsx                 ← Root layout (wraps [locale])
│   └── globals.css
├── src/
│   ├── components/                ← Shared/reusable components
│   │   ├── navigation-bar/
│   │   │   └── navigation-bar.tsx
│   │   └── locale-switcher/
│   │       └── locale-switcher.tsx
│   └── i18n/                      ← i18n configuration
│       ├── config.ts
│       ├── routing.ts
│       └── request.ts
├── messages/                      ← Translation files
│   ├── fr.json
│   └── en.json
├── middleware.ts
├── package.json
└── next.config.ts
```

**For `services/admin-website` (without i18n):**

```
services/admin-website/
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   ├── dashboard/
│   │   ├── page.tsx
│   │   └── _components/
│   │       └── stats-card/
│   │           └── stats-card.tsx
│   ├── api/                       ← API routes grouped under /api
│   │   └── users/
│   │       └── route.ts
│   └── globals.css
├── src/
│   └── components/
│       └── data-table/
│           └── data-table.tsx
├── package.json
└── next.config.ts
```

#### ABSOLUTE RULES - NO EXCEPTIONS

1. **`/app` is at ROOT level of each service** - NOT inside `/src`
   - ✅ CORRECT: `services/website/app/`
   - ❌ WRONG: `services/website/src/app/`

2. **`/src/components` is at ROOT level of each service** - `/src` is a sibling to `/app`
   - ✅ CORRECT: `services/website/src/components/`
   - ❌ WRONG: `services/website/components/`
   - ❌ WRONG: `services/website/app/components/`

3. **For internationalized apps (services/website):**
   - ALL pages MUST be under `/app/[locale]/pagename/`
   - ✅ CORRECT: `services/website/app/[locale]/dashboard/page.tsx`
   - ❌ WRONG: `services/website/app/dashboard/page.tsx`
   - Root layout at `/app/layout.tsx` wraps the `[locale]` layout
   - Locale-specific layout at `/app/[locale]/layout.tsx`

4. **API routes MUST be grouped under `/app/api/`**
   - ✅ CORRECT: `services/website/app/api/login/route.ts`
   - ✅ CORRECT: `services/website/app/api/callback/route.ts`
   - ❌ WRONG: `services/website/app/login/route.ts`
   - ❌ WRONG: `services/website/app/callback/route.ts`
   - This keeps API routes organized and separate from pages

5. **Shared/reusable components** go in `/src/components/`
   - Example: `services/website/src/components/navigation-bar/navigation-bar.tsx`
   - Example: `services/admin-website/src/components/data-table/data-table.tsx`

6. **Page-specific components** go in `/app/[locale]/{page}/_components/` (for i18n) or `/app/{page}/_components/` (without i18n)
   - With i18n: `services/website/app/[locale]/dashboard/_components/stats-card/stats-card.tsx`
   - Without i18n: `services/admin-website/app/users/_components/user-form/user-form.tsx`

#### Key Points for AI Understanding

- `/app` and `/src` are **siblings** - they exist at the same directory level
- For internationalized apps, pages go under `/app/[locale]/` to leverage next-intl
- API routes are ALWAYS grouped under `/app/api/` for better organization
- `/src/components` contains shared UI components that can be used across multiple pages
- `/app/[locale]/{page}/_components/` contains components that are ONLY used by that specific page
- This structure provides clear separation: routing logic in `/app`, shared UI in `/src/components`

### Using Translations in Pages (Internationalized Apps)

#### CRITICAL: Translation Rules for services/website

**Page components:**
```typescript
import { setRequestLocale } from 'next-intl/server';

type PageProps = { params: Promise<{ locale: string }> };

export default async function MyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);  // REQUIRED
  return <main>{/* content */}</main>;
}
```

**Server components:**
```typescript
import { getTranslations } from 'next-intl/server';

async function MyComponent() {
  const t = await getTranslations('namespace');
  return <h1>{t('key')}</h1>;
}
```

**Client components:**
```typescript
'use client';
import { useTranslations } from 'next-intl';

export function MyComponent() {
  const t = useTranslations('namespace');
  return <nav>{t('key')}</nav>;
}
```

**Navigation:**
```typescript
import { Link, useRouter, redirect } from '@/i18n/routing';
// NEVER import from 'next/link' or 'next/navigation' in i18n apps
```

**Translation files** (`messages/{locale}.json`):
```json
{ "namespace": { "key": "value" } }
```
- Use `snake_case` for keys
- Both `fr.json` and `en.json` MUST have identical structure

---

## Design System (Figma)

### CRITICAL: Use ONLY Design System Assets

The design system is defined in `services/website/app/globals.css`. You MUST use ONLY these pre-defined values.

### Colors

**ONLY use these colors:**

| Tailwind Class | Hex | Usage |
|----------------|-----|-------|
| `cream-50` | #FFFCF5 | Page background |
| `cream-100` | #F6F2E9 | Card backgrounds, subtle bg |
| `neutral-400` | #7E7C77 | Muted text, borders |
| `neutral-500` | #58544C | Secondary text |
| `neutral-600` | #444444 | Body text |
| `neutral-700` | #2A2825 | Dark text |
| `neutral-800` | #222222 | Headings |
| `neutral-900` | #1D1D1B | Logo, emphasis |
| `black` | #000000 | Primary text |
| `white` | #FFFFFF | Backgrounds, cards |

**Semantic Color Scheme (Color Scheme 1):**

| Tailwind Class | Hex | Purpose |
|----------------|-----|---------|
| `text` | #000000 | Text color |
| `background` | #FFFFFF | Page/section background |
| `foreground` | #FFFFFF | Card/element surface |
| `border` | #000000 | Borders and dividers |
| `accent` | #000000 | Accent/highlight elements |

**Usage with semantic tokens:**
```tsx
// ✅ Use semantic tokens for consistent theming
<div className="bg-background text-text border-border">
<div className="bg-foreground">
<span className="text-accent">
```

**FORBIDDEN:**
- ❌ `bg-slate-*`, `bg-gray-*`, `bg-zinc-*` or any other Tailwind default colors
- ❌ Arbitrary color values like `bg-[#123456]`
- ❌ Any color not in the above table

**Examples:**
```tsx
// ✅ CORRECT
<div className="bg-cream-50 text-black">
<div className="bg-white border border-neutral-400">
<p className="text-neutral-600">

// ❌ WRONG
<div className="bg-slate-50 text-slate-900">
<div className="bg-gray-100">
<p className="text-zinc-600">
```

### Shadows

**ONLY use these shadows:**

| Tailwind Class | Usage |
|----------------|-------|
| `shadow-xxsmall` | Subtle elevation |
| `shadow-xsmall` | Buttons, small cards |
| `shadow-small` | Cards |
| `shadow-medium` | Modals, dropdowns |
| `shadow-large` | Dialogs |
| `shadow-xlarge` | Popovers |
| `shadow-xxlarge` | Large overlays |

**FORBIDDEN:**
- ❌ `shadow-sm`, `shadow-md`, `shadow-lg` or any Tailwind default shadows
- ❌ Arbitrary shadow values

**Examples:**
```tsx
// ✅ CORRECT
<div className="shadow-small">
<div className="shadow-medium">

// ❌ WRONG
<div className="shadow-md">
<div className="shadow-lg">
```

### Typography

**Font Family:** Satoshi (for both headings and body text)

**Heading Sizes (Desktop / Mobile):**

| Level | Desktop | Mobile |
|-------|---------|--------|
| H1 | 56px (3.5rem), 120% line-height, -0.04em | 40px (2.5rem), 120%, -0.04em |
| H2 | 48px (3rem), 120% line-height, -0.04em | 36px (2.25rem), 120%, -0.04em |
| H3 | 40px (2.5rem), 120% line-height, -0.03em | - |
| H4 | 32px (2rem), 130% line-height, -0.03em | 24px (1.5rem), 140%, -0.02em |
| H5 | 24px (1.5rem), 140% line-height, -0.02em | 20px (1.25rem), 140%, -0.02em |
| H6 | 20px (1.25rem), 140% line-height, -0.02em | 18px (1.125rem), 140% |
| Tagline | 16px (1rem), 150% line-height, -0.02em | - |

**Usage:**
- Headings (h1-h6) are automatically styled via `globals.css`
- Use `font-heading` for heading font family
- Use `font-sans` for body text

**FORBIDDEN:**
- ❌ Any font family other than Satoshi
- ❌ Custom font sizes that don't match the design system
- ❌ Using `font-serif` or other font families

### Icons

**ONLY use Material Symbols:**

Icons are sourced from [Material Symbols](https://fonts.google.com/icons).

**Usage:**
```tsx
// Outlined (default)
<span className="material-symbols-outlined">home</span>

// Rounded
<span className="material-symbols-rounded">settings</span>

// Sharp
<span className="material-symbols-sharp">favorite</span>

// With size control
<span className="material-symbols-outlined text-2xl">home</span>
```

**FORBIDDEN:**
- ❌ Lucide icons
- ❌ Heroicons
- ❌ Any other icon library
- ❌ SVG icons (unless provided by designer)

### Enforcement

- ALWAYS check `globals.css` for available design tokens before using colors/shadows
- NEVER introduce new colors or shadows without designer approval
- NEVER use default Tailwind color/shadow utilities
- NEVER use fonts other than Satoshi
- ALL icon-only buttons must have `title` attribute for accessibility

---

**End of Front End Coding Guidelines**

