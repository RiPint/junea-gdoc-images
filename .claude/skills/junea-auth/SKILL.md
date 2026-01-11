---
name: junea-auth
description: "Use when implementing authentication, protected routes, sessions, or login/logout flows. Triggers on: auth, login, logout, session, protected route, NextAuth, Authentik, signIn, signOut, middleware."
---

# Junea Authentication Patterns

Uses Authentik as identity provider with NextAuth.js v5.

## Protected Routes

Defined in `services/website/src/lib/auth.ts`:

```typescript
// In authConfig.callbacks.authorized
const protectedRoutes = ['/account', '/dashboard', '/settings'];
```

To add a protected route: Add prefix to `protectedRoutes` array. Routes match with `startsWith`.

## Server Components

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

## Client Components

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

## Session Data

Available on `session.user`:
- `id` - Authentik user ID
- `name` - Display name
- `email` - Email address
- `firstName` / `lastName` - Name parts
- `image` - Profile picture URL

## Sign Out with Analytics

**Important**: Import `signOut` from `app/actions/auth` (not NextAuth) for PostHog tracking:

```typescript
import { signOut } from '@/app/actions/auth';
```

## Protected API Routes

```typescript
// app/api/protected/route.ts
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    message: 'Protected data',
    userId: session.user.id,
  });
}
```

## Protected Server Actions

```typescript
// app/actions/my-actions.ts
'use server';
import { auth } from '@/lib/auth';

export async function createProject(name: string) {
  const session = await auth();

  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const userId = session.user.id;
  // Create project logic...
  return { success: true, projectId: '...' };
}
```

## Auth Config Location

- Main config: `services/website/src/lib/auth.ts`
- Middleware: `services/website/middleware.ts`
