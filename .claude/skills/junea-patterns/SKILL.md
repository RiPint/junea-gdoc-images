---
name: junea-patterns
description: "Use when implementing features, components, data fetching, forms, or UI patterns. Triggers on: component, tanstack, query, form, useActionState, server action, popover, modal, table, list, sort, filter, ViewTransition, styling, design."
---

# Junea Frontend & Data Patterns

## Tech Stack

- React 19, Next.js 16, TypeScript
- TanStack Query for data fetching
- Shadcn UI + Tailwind CSS
- Material Symbols (icons)
- No framer-motion (use native CSS/Tailwind)

---

# Component Conventions

## Folder Structure

```
services/website/
├── app/
│   ├── [locale]/
│   │   ├── page.tsx
│   │   └── (app)/
│   │       └── guests/
│   │           ├── page.tsx
│   │           ├── _components/
│   │           │   └── guest-table/
│   │           │       └── guest-table.tsx
│   │           ├── new/
│   │           │   ├── page.tsx
│   │           │   └── _components/
│   │           └── [id]/edit/
│   │               ├── page.tsx
│   │               └── _components/
│   ├── api/
│   │   └── guests/
│   │       └── route.ts
│   └── actions/
│       └── guests.ts
└── src/
    ├── components/
    │   └── navigation-bar/
    └── hooks/
        └── use-guests.ts
```

## Rules

- Shared components: `src/components/`
- Page-specific: `app/[locale]/{page}/_components/`
- Hooks: `src/hooks/`
- **NEVER use `index.tsx`**
- Use lowercase-with-dashes for files/folders
- Max 150 lines per component
- One responsibility per component

## Code Style

- `function` keyword for named exports
- Arrow functions for callbacks
- Types over interfaces; avoid enums (use maps)
- Descriptive names (`isLoading`, `hasError`)

---

# Design System

## Colors (ONLY these)

| Class | Usage |
|-------|-------|
| `cream-50` | Page background |
| `cream-100` | Card backgrounds |
| `neutral-400` | Muted text, borders |
| `neutral-500` | Secondary text |
| `neutral-600` | Body text |
| `neutral-700` | Dark text |
| `neutral-800` | Headings |
| `neutral-900` | Logo, emphasis |

**FORBIDDEN:** `bg-slate-*`, `bg-gray-*`, `bg-zinc-*`, arbitrary `bg-[#xxx]`

## Shadows (ONLY these)

`shadow-xxsmall` → `shadow-xsmall` → `shadow-small` → `shadow-medium` → `shadow-large` → `shadow-xlarge` → `shadow-xxlarge`

**FORBIDDEN:** `shadow-sm`, `shadow-md`, `shadow-lg`

## Icons (Material Symbols ONLY)

```tsx
<span className="material-symbols-outlined">home</span>
```

ALL icon buttons MUST have `title`:
```tsx
<button title="Delete guest">
  <span className="material-symbols-outlined">delete</span>
</button>
```

---

# Navigation & ViewTransition

## i18n Routing

**In services/website** - ALWAYS use:
```typescript
import { Link, useRouter, redirect } from '@/i18n/routing';
```

**Exception** - `useSearchParams` comes from next/navigation:
```typescript
import { useRouter } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
```

## ViewTransition

Wrap pages in `<ViewTransition>` for smooth transitions:

```typescript
import { ViewTransition } from "react";

export default async function MyPage() {
  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-6">
        <div style={{ viewTransitionName: "page-header" }}>
          <PageHeader />
        </div>
        {/* Content */}
      </div>
    </ViewTransition>
  );
}
```

Use `viewTransitionName` for elements that should morph between pages.

---

# Data Fetching (TanStack Query)

## Hook File Structure

Each domain has a hook file in `src/hooks/` with:

```typescript
// src/hooks/use-guests.ts

// 1. Types
export type ExtendedGuest = { id: string; name: string; /* ... */ };
export type GuestSortConfig = { key: GuestSortKey; direction: "asc" | "desc" } | null;

// 2. Query keys factory
export const guestKeys = {
  all: ["guests"] as const,
  list: (filters?: GuestFilters) => [...guestKeys.all, "list", filters] as const,
  guest: (id: string) => [...guestKeys.all, "guest", id] as const,
};

// 3. Fetch functions
async function fetchGuests(filters?: GuestFilters): Promise<GuestsResponse> {
  const response = await fetch(`/api/guests?${buildParams(filters)}`);
  if (!response.ok) throw new Error("fetch_failed");
  return response.json();
}

// 4. Query hooks
export function useGuestsList(filters?: GuestFilters) {
  return useQuery({
    queryKey: guestKeys.list(filters),
    queryFn: () => fetchGuests(filters),
  });
}

// 5. Invalidation hook
export function useInvalidateGuests() {
  const queryClient = useQueryClient();
  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: guestKeys.all }),
  };
}

// 6. Optimistic update hook (see Popover Pages section)

// 7. Helpers
export function parseGuestSortFromParams(searchParams: URLSearchParams): GuestSortConfig { /* ... */ }
export function sortGuests(guests: ExtendedGuest[], config: GuestSortConfig): ExtendedGuest[] { /* ... */ }
```

## SSR Prefetching

```typescript
// page.tsx (server component)
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';

export default async function GuestsPage() {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: guestKeys.list(),
    queryFn: fetchGuestsServer,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GuestTable />
    </HydrationBoundary>
  );
}
```

---

# Popover Pages Pattern

Forms (create/edit) are **separate page routes** that render as modals over parent content.

## File Structure

```
guests/
├── page.tsx              # List
├── new/
│   ├── page.tsx         # List + Create modal
│   └── _components/
│       └── new-guest-popover.tsx
└── [id]/edit/
    ├── page.tsx         # List + Edit modal
    └── _components/
        └── edit-guest-popover.tsx
```

## Modal Page

Renders BOTH parent content and modal:

```typescript
// guests/[id]/edit/page.tsx
import { ViewTransition } from "react";

export default async function EditGuestPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      {/* Parent content visible behind */}
      <div className="flex flex-col gap-6 p-6">
        <PageHeader />
        <Suspense fallback={<TableSkeleton />}>
          <GuestTable />
        </Suspense>
      </div>

      {/* Modal overlay */}
      <Suspense fallback={null}>
        <EditGuestPopover guestId={id} />
      </Suspense>
    </ViewTransition>
  );
}
```

## Popover Component with Fire-and-Forget

```typescript
// _components/edit-guest-popover.tsx
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { updateGuest } from "@actions/guests";
import { useInvalidateGuests, useOptimisticGuestUpdate } from "@/hooks/use-guests";

export function EditGuestPopover({ guestId }: { guestId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { invalidateAll } = useInvalidateGuests();
  const { updateGuest: optimisticUpdate } = useOptimisticGuestUpdate();

  // Preserve search params when navigating back
  const listHref = useMemo(() => {
    const params = searchParams.toString();
    return params ? `/guests?${params}` : "/guests";
  }, [searchParams]);

  function handleClose() {
    router.push(listHref);
  }

  async function handleSubmit(data: GuestFormData) {
    setIsSubmitting(true);

    // 1. Optimistic update - instant UI
    optimisticUpdate(guestId, { name: data.name });

    // 2. Navigate immediately
    handleClose();

    // 3. Fire and forget - server action in background
    updateGuest(guestId, data)
      .then(() => invalidateAll())
      .catch(() => invalidateAll()); // Rollback on error
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={handleClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xlarge">
        <GuestForm
          onSubmit={handleSubmit}
          onCancel={handleClose}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
```

## Optimistic Update Hook

```typescript
export function useOptimisticGuestUpdate() {
  const queryClient = useQueryClient();

  return {
    updateGuest: (id: string, updates: Partial<ExtendedGuest>) => {
      queryClient.setQueriesData<GuestsResponse>(
        { predicate: (q) => q.queryKey[0] === "guests" && q.queryKey[1] === "list" },
        (old) => old ? {
          ...old,
          data: old.data.map((g) => g.id === id ? { ...g, ...updates } : g),
        } : old
      );
    },

    addGuest: (data: NewGuestData) => {
      const temp: ExtendedGuest = { id: `temp-${Date.now()}`, ...data };
      queryClient.setQueriesData<GuestsResponse>(
        { predicate: (q) => q.queryKey[0] === "guests" },
        (old) => old ? { ...old, data: [...old.data, temp], total: old.total + 1 } : old
      );
    },

    removeGuest: (id: string) => {
      queryClient.setQueriesData<GuestsResponse>(
        { predicate: (q) => q.queryKey[0] === "guests" },
        (old) => old ? {
          ...old,
          data: old.data.filter((g) => g.id !== id),
          total: old.total - 1,
        } : old
      );
    },
  };
}
```

---

# Forms & Server Actions

## Form with useActionState

```typescript
"use client";

import { useActionState } from "react";
import { login, type AuthActionResult } from "@actions/authentik";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    login,
    null
  );

  return (
    <form action={formAction}>
      <input name="email" type="email" required />
      <input name="password" type="password" required />

      {state?.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button type="submit" disabled={isPending}>
        {isPending ? "Loading..." : "Sign In"}
      </button>
    </form>
  );
}
```

## Server Action Structure

```typescript
// app/actions/guests.ts
"use server";

import { auth } from "@/lib/auth";
import { getDatabase, encodeId, decodeIdOrThrow } from "@junea/database";
import { createGuest as dbCreateGuest } from "@junea/database";

export type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function createGuest(data: {
  name: string;
  telephone?: string;
}): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const db = getDatabase();
    const guest = await dbCreateGuest(db, {
      ...data,
      weddingId: session.user.weddingId,
    });

    return {
      success: true,
      data: { id: encodeId(guest.id) },
    };
  } catch (error) {
    console.error("Failed to create guest:", error);
    return { success: false, error: "Failed to create guest" };
  }
}

export async function updateGuest(
  id: string,
  data: { name: string }
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Unauthorized" };
  }

  const numericId = decodeIdOrThrow(id, "guest");
  const db = getDatabase();

  await dbUpdateGuest(db, numericId, data);
  return { success: true };
}
```

---

# Tables & Lists

## URL-Based Sorting/Filtering

Sort and filter state lives in URL params for shareability and back button support.

```typescript
// guest-table.tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { useGuestsList, parseGuestSortFromParams, sortGuests } from "@/hooks/use-guests";

export function GuestTable() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sortConfig = parseGuestSortFromParams(searchParams);

  const { data, isLoading } = useGuestsList();
  const sortedGuests = sortGuests(data?.data ?? [], sortConfig);

  function handleSort(key: GuestSortKey) {
    const params = new URLSearchParams(searchParams);

    if (sortConfig?.key === key) {
      // Toggle direction or clear
      if (sortConfig.direction === "asc") {
        params.set("order", "desc");
      } else {
        params.delete("sort");
        params.delete("order");
      }
    } else {
      params.set("sort", key);
      params.set("order", "asc");
    }

    router.push(`/guests?${params.toString()}`);
  }

  return (
    <table>
      <thead>
        <tr>
          <th onClick={() => handleSort("name")}>
            Name {sortConfig?.key === "name" && (sortConfig.direction === "asc" ? "↑" : "↓")}
          </th>
          {/* ... */}
        </tr>
      </thead>
      <tbody>
        {sortedGuests.map((guest) => (
          <tr key={guest.id}>{/* ... */}</tr>
        ))}
      </tbody>
    </table>
  );
}
```

## Edit Link Preserving Params

```typescript
<Link href={`/guests/${guest.id}/edit?${searchParams.toString()}`}>
  Edit
</Link>
```

---

# API Routes

## GET with Auth and ID Encoding

```typescript
// app/api/guests/route.ts
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { getDatabase, encodeId, findGuestsByWedding } from "@junea/database";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const guests = await findGuestsByWedding(db, session.user.weddingId);

  // Encode all IDs before sending to frontend
  const data = guests.map((g) => ({
    ...g,
    id: encodeId(g.id),
    menuId: g.menuId ? encodeId(g.menuId) : null,
  }));

  return NextResponse.json({ data, total: data.length });
}
```

---

# Quality Standards

- Run `bun lint` after changes
- Fix ALL warnings and errors
- Minimize `'use client'` - favor Server Components
- **NEVER rebuild during dev** - use lint/test
