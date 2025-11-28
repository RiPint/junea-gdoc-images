# Queries

This folder contains the fetch functions (queries) for calling API endpoints.

## Structure

- `queries-weddings.ts` - Wedding API fetch functions
- `queries-guests.ts` - Guest API fetch functions
- `queries-pots.ts` - Pot and contribution API fetch functions
- `queries-rsvp.ts` - RSVP history and stats API fetch functions
- `queries-menus.ts` - Menu API fetch functions
- `queries-categories.ts` - Category API fetch functions
- `queries.ts` - Re-exports all queries and types

## Usage

Import directly from individual files or use the unified `queries` object:

```typescript
import { queries } from '@/lib/queries/queries'

// Fetch all weddings
const weddings = await queries.wedding.getAll()

// Fetch a specific guest
const guest = await queries.guest.getById('123')

// Create a new pot
const pot = await queries.pot.create({ weddingId: 1, title: 'Honeymoon Fund', ... })
```

## Types

All types are inferred from the database schemas and re-exported from each queries file:

```typescript
import type { Wedding, CreateWeddingRequest } from '@/lib/queries/queries'
```

## Note

These are raw fetch functions. For React components, use the TanStack Query hooks from `lib/api-client-side/` instead.

