# Lib

This folder contains shared utilities, API clients, and query hooks for the website application.

## Structure

### `/api-client-side`

Client-side API functions using `fetch` for HTTP requests. Use these in Client Components with TanStack Query.

**When to use:**
- In Client Components (`'use client'`)
- When you need real-time updates and caching with TanStack Query
- For user-initiated actions in the browser

### `/api-server-side`

Server-side API functions with direct database access. Use these in Server Components and Server Actions.

**When to use:**
- In Server Components (default in Next.js App Router)
- In Server Actions (`'use server'`)
- In API Routes
- When you need the fastest data access without HTTP overhead

### `/queries`

TanStack Query hooks for data fetching and mutations. These wrap the client-side API functions.

**When to use:**
- In Client Components for data fetching
- When you need caching, background refetching, and optimistic updates
- For complex client-side state management

## Usage Examples

### Server Component (Server-Side API)

```typescript
// app/[locale]/weddings/page.tsx
import { apiServerSide } from '@/lib/api-server-side/api-server-side'

export default async function WeddingsPage() {
  const db = apiServerSide.getDatabase()
  const weddings = await apiServerSide.repositories.getAllWeddings(db)
  
  return (
    <div>
      {weddings.map((wedding) => (
        <div key={wedding.id}>{wedding.name}</div>
      ))}
    </div>
  )
}
```

### Client Component (Client-Side API + TanStack Query)

```typescript
// app/[locale]/weddings/_components/wedding-list/wedding-list.tsx
'use client'

import { useWeddings } from '@/lib/queries/use-weddings'

export function WeddingList() {
  const { data: weddings, isLoading } = useWeddings()
  
  if (isLoading) return <div>Loading...</div>
  
  return (
    <div>
      {weddings?.map((wedding) => (
        <div key={wedding.id}>{wedding.name}</div>
      ))}
    </div>
  )
}
```

### Server Action

```typescript
// app/actions/weddings.ts
'use server'

import { apiServerSide } from '@/lib/api-server-side/api-server-side'
import { revalidatePath } from 'next/cache'

export async function createWedding(data: CreateWeddingData) {
  const db = apiServerSide.getDatabase()
  const wedding = await apiServerSide.repositories.createWedding(db, data)
  revalidatePath('/weddings')
  return wedding
}
```

## Decision Tree: Which API to Use?

1. **Are you in a Server Component?**
   - YES → Use `api-server-side` (direct database access, fastest)
   - NO → Go to step 2

2. **Are you in a Client Component?**
   - YES → Use `api-client-side` with TanStack Query hooks from `/queries`
   - NO → Go to step 3

3. **Are you in a Server Action or API Route?**
   - YES → Use `api-server-side` (direct database access)

## Architecture Benefits

- **Performance**: Server Components use direct database access, no HTTP overhead
- **Type Safety**: Full TypeScript support across all APIs
- **Caching**: TanStack Query provides intelligent caching for client-side data
- **Separation of Concerns**: Clear distinction between server and client data access
- **Reusability**: Shared types and consistent API patterns

