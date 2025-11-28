# API Server-Side

Server-side API functions for use in Server Components, Server Actions, and API Routes.

## Overview

This folder contains direct database access through Drizzle ORM repositories. These functions should only be used in server contexts (Server Components, Server Actions, API Routes).

## Usage

Import the unified API object in your server code:

```typescript
// In a Server Component
import { apiServerSide } from '@/lib/api-server-side/api-server-side'

export default async function WeddingsPage() {
  const db = apiServerSide.getDatabase()
  const weddings = await apiServerSide.repositories.getAllWeddings(db)
  
  return <div>{/* render weddings */}</div>
}
```

```typescript
// In a Server Action
'use server'

import { apiServerSide } from '@/lib/api-server-side/api-server-side'

export async function createWedding(data: CreateWeddingData) {
  const db = apiServerSide.getDatabase()
  const wedding = await apiServerSide.repositories.createWedding(db, data)
  revalidatePath('/weddings')
  return wedding
}
```

## Available APIs

- `apiServerSide.repositories` - All database repositories
  - `getAllWeddings(db)` - Get all weddings
  - `createWedding(db, data)` - Create a wedding
  - `getAllGuests(db, weddingId)` - Get all guests for a wedding
  - `createGuest(db, data)` - Create a guest
  - And more... (see `@junea/database/repositories`)
- `apiServerSide.getDatabase()` - Get Drizzle database client for queries

## Direct Database Access

For complex queries not covered by repositories, use the database client:

```typescript
import { apiServerSide } from '@/lib/api-server-side/api-server-side'
import { schema } from '@junea/database'
import { eq } from 'drizzle-orm'

const db = apiServerSide.getDatabase()

const result = await db
  .select()
  .from(schema.weddings)
  .leftJoin(schema.guests, eq(schema.weddings.id, schema.guests.weddingId))
  .where(eq(schema.weddings.id, weddingId))
```

## Server vs Client

- **Server-side** (`api-server-side`): Direct database access, no HTTP overhead, use in Server Components/Actions
- **Client-side** (`api-client-side`): HTTP-based fetch requests, use in Client Components with TanStack Query

## Best Practices

- Always use server-side APIs in Server Components when possible (better performance)
- Use revalidation after mutations: `revalidatePath()` or `revalidateTag()`
- Handle errors appropriately in Server Actions
- Never expose the database client to client components

