# API Client-Side

This folder contains TanStack Query hooks for data fetching and mutations in client components.

## Structure

- `api-client-side-weddings.ts` - Wedding hooks (useWeddings, useCreateWedding, etc.)
- `api-client-side-guests.ts` - Guest hooks (useWeddingGuests, useCreateGuest, etc.)
- `api-client-side-pots.ts` - Pot hooks (useWeddingPots, useAddContribution, etc.)
- `api-client-side-rsvp.ts` - RSVP hooks (useGuestRsvpHistory, useWeddingRsvpStats, etc.)
- `api-client-side-menus.ts` - Menu hooks (useWeddingMenus, useCreateMenu, etc.)
- `api-client-side-categories.ts` - Category hooks (useWeddingCategories, useCreateCategory, etc.)
- `api-client-side.ts` - Re-exports all hooks

## Usage

```typescript
'use client'

import { useWeddings, useCreateWedding } from '@/lib/api-client-side/api-client-side'

export function WeddingsList() {
  const { data: weddings, isLoading } = useWeddings()
  const createWedding = useCreateWedding()

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      {weddings?.map((wedding) => (
        <div key={wedding.id}>{wedding.name}</div>
      ))}
      <button onClick={() => createWedding.mutate({ name: 'New Wedding' })}>
        Create
      </button>
    </div>
  )
}
```

## Available Hooks

### Weddings
- `useWeddings(initialData?)` - Fetch all weddings
- `useWedding(id, initialData?)` - Fetch single wedding
- `useCreateWedding()` - Create wedding mutation
- `useUpdateWedding()` - Update wedding mutation
- `useDeleteWedding()` - Delete wedding mutation

### Guests
- `useWeddingGuests(weddingId, initialData?)` - Fetch guests for a wedding
- `useGuest(id, initialData?)` - Fetch single guest
- `useCreateGuest()` - Create guest mutation
- `useUpdateGuest()` - Update guest mutation
- `useDeleteGuest()` - Delete guest mutation
- `useUpdateAttendanceStatus()` - Update guest attendance

### Pots
- `useWeddingPots(weddingId, initialData?)` - Fetch pots for a wedding
- `usePot(id, initialData?)` - Fetch single pot
- `usePotContributions(potId, initialData?)` - Fetch pot contributions
- `useCreatePot()` - Create pot mutation
- `useUpdatePot()` - Update pot mutation
- `useDeletePot()` - Delete pot mutation
- `useAddContribution()` - Add contribution mutation

### RSVP
- `useGuestRsvpHistory(guestId, initialData?)` - Fetch RSVP history for guest
- `useWeddingRsvpHistory(weddingId, initialData?)` - Fetch RSVP history for wedding
- `useWeddingRsvpStats(weddingId)` - Fetch RSVP statistics

### Menus
- `useWeddingMenus(weddingId, initialData?)` - Fetch menus for a wedding
- `useMenu(id, initialData?)` - Fetch single menu
- `useCreateMenu()` - Create menu mutation
- `useUpdateMenu()` - Update menu mutation
- `useDeleteMenu()` - Delete menu mutation

### Categories
- `useWeddingCategories(weddingId, initialData?)` - Fetch categories for a wedding
- `useCategory(id, initialData?)` - Fetch single category
- `useCreateCategory()` - Create category mutation
- `useUpdateCategory()` - Update category mutation
- `useDeleteCategory()` - Delete category mutation

## Query Keys

Each module exports query keys for manual cache management:

```typescript
import { weddingKeys, guestKeys } from '@/lib/api-client-side/api-client-side'

// Examples
weddingKeys.all              // ['weddings']
weddingKeys.detail('123')    // ['weddings', '123']
guestKeys.byWedding('123')   // ['weddings', '123', 'guests']
```
