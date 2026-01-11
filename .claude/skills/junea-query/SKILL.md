---
name: junea-query
description: "Use when implementing data fetching, TanStack Query hooks, SSR hydration, or cache invalidation. Triggers on: tanstack, react-query, useQuery, prefetch, hydration, invalidate, query key, data fetching."
---

# Junea Data Fetching (TanStack Query)

## Architecture Overview

- **QueryProvider** wraps app in root layout (`app/[locale]/layout.tsx`)
- **Query hooks** in `src/hooks/` (e.g., `use-budget.ts`)
- **Server-side fetch functions** in `src/lib/` (e.g., `budget-queries.ts`)
- **Query keys** as factory functions for type-safe invalidation

## Query Client Setup

In `src/lib/query-client.ts`:
- New client per request on server
- Singleton on browser (prevents Suspense issues)
- Default staleTime: 60 seconds

## Creating Query Hooks

```typescript
// src/hooks/use-budget.ts
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Query key factory for type-safe invalidation
export const budgetKeys = {
  all: ["budget"] as const,
  items: () => [...budgetKeys.all, "items"] as const,
  summary: () => [...budgetKeys.all, "summary"] as const,
};

async function fetchBudgetItems() {
  const response = await fetch("/api/budget");
  if (!response.ok) throw new Error("fetch_failed");
  return response.json();
}

export function useBudgetItems() {
  return useQuery({
    queryKey: budgetKeys.items(),
    queryFn: fetchBudgetItems,
  });
}

export function useInvalidateBudget() {
  const queryClient = useQueryClient();
  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: budgetKeys.all }),
  };
}
```

## Server-Side Prefetching (SSR)

```typescript
// app/[locale]/budget/page.tsx
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { budgetKeys } from '@/hooks/use-budget';
import { fetchBudgetItemsServer } from '@/lib/budget-queries';

export default async function BudgetPage() {
  const queryClient = getQueryClient();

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

## Server-Side Fetch Functions

```typescript
// src/lib/budget-queries.ts
import { auth } from "@/lib/auth";
import { getDatabase, findBudgetItemsByWedding } from "@junea/database";

export async function fetchBudgetItemsServer() {
  const session = await auth();
  if (!session?.user?.id) return { data: [], total: 0 };

  const db = getDatabase();
  // Fetch from database directly
  return { data: items, total: items.length };
}
```

## Using Hooks in Components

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

## Cache Invalidation After Mutations

```typescript
async function handleSubmit() {
  await createBudgetItem(data);
  invalidateAll(); // Refetches items and summary
  onClose();
}
```

## API Routes vs Server Actions

| Operation | Use | Location |
|-----------|-----|----------|
| Fetch list | API Route | `app/api/budget/route.ts` |
| Fetch single | API Route | `app/api/budget/[id]/route.ts` |
| Create | Server Action | `app/actions/budget.ts` |
| Update | Server Action | `app/actions/budget.ts` |
| Delete | Server Action | `app/actions/budget.ts` |

## Best Practices

- Use query key factories (`budgetKeys.items()`)
- Prefetch server-side for known data requirements
- Create separate server-side fetch functions
- Use `invalidateQueries` after mutations
- Keep query hooks in `src/hooks/` by domain
