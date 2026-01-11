---
name: junea-auth
description: "Use when implementing authentication, protected routes, sessions, or login/logout flows. Triggers on: auth, login, logout, session, protected route, NextAuth, Authentik, signIn, signOut, middleware."
---

# Junea Authentication Patterns

Uses Authentik as identity provider with NextAuth.js v5 (credentials provider).

## Protected Routes

Defined in `services/website/src/lib/auth.ts` and `services/website/middleware.ts`:

```typescript
const protectedRoutes = [
  '/account',
  '/dashboard',
  '/settings',
  '/budget',
  '/guests',
  '/rsvp',
  '/vendors',
  '/registry',
  '/seating-plan',
];
```

To add a protected route: Add prefix to `protectedRoutes` array in both files. Routes match with `startsWith`.

## Auth Actions

Two action files in `app/actions/`:

| File | Actions | Purpose |
|------|---------|---------|
| `authentik.ts` | `login`, `register`, `forgotPassword`, `resetPassword` | Form-based auth flows |
| `auth.ts` | `signOut` | Sign out with PostHog tracking |

Import alias: `@actions/*` → `./app/actions/*`

## Login Form Pattern

```typescript
'use client';
import { useActionState } from 'react';
import { login, type AuthActionResult } from '@actions/authentik';

function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    login,
    null
  );

  return (
    <form action={formAction}>
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Loading...' : 'Sign In'}
      </button>
      {state?.error && <p>{state.error}</p>}
    </form>
  );
}
```

## Registration Pattern

```typescript
'use client';
import { useActionState } from 'react';
import { register, type AuthActionResult } from '@actions/authentik';

function RegisterForm() {
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    register,
    null
  );

  return (
    <form action={formAction}>
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <input name="confirmPassword" type="password" required />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Creating account...' : 'Sign Up'}
      </button>
      {state?.error && <p>{state.error}</p>}
    </form>
  );
}
```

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

## Session Data

Available on `session.user`:
- `id` - Authentik user ID (string)
- `name` - Display name
- `email` - Email address
- `firstName` / `lastName` - Name parts (optional)
- `image` - Profile picture URL (optional)

## Sign Out (with Analytics)

**Important**: Import `signOut` from `@actions/auth` (not NextAuth) for PostHog tracking:

```typescript
'use client';
import { signOut } from '@actions/auth';

function SignOutButton() {
  return (
    <button onClick={() => signOut()}>
      Sign Out
    </button>
  );
}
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
  return { success: true };
}
```

## Auth Config Location

- Main config: `services/website/src/lib/auth.ts`
- Middleware: `services/website/middleware.ts`
- Authentik client: `services/website/src/lib/authentik-client.ts`
- Auth actions: `services/website/app/actions/auth.ts`, `authentik.ts`
