'use client'

import { useQuery } from '@tanstack/react-query'
import { rsvpQueries } from '../queries/queries-rsvp'
import type { RsvpHistory, RsvpHistoryWithGuest, RsvpStats } from '../queries/queries-rsvp'

// Re-export types
export type { RsvpHistory, RsvpHistoryWithGuest, RsvpStats }

// Query keys
export const rsvpKeys = {
  byGuest: (guestId: string) => ['guests', guestId, 'rsvp-history'] as const,
  byWedding: (weddingId: string) => ['weddings', weddingId, 'rsvp-history'] as const,
  stats: (weddingId: string) => ['weddings', weddingId, 'rsvp-stats'] as const,
}

// RSVP query hooks
export function useGuestRsvpHistory(guestId: string, initialData?: RsvpHistory[]) {
  return useQuery({
    queryKey: rsvpKeys.byGuest(guestId),
    queryFn: () => rsvpQueries.getByGuest(guestId),
    initialData,
    enabled: !!guestId,
  })
}

export function useWeddingRsvpHistory(weddingId: string, initialData?: RsvpHistoryWithGuest[]) {
  return useQuery({
    queryKey: rsvpKeys.byWedding(weddingId),
    queryFn: () => rsvpQueries.getByWedding(weddingId),
    initialData,
    enabled: !!weddingId,
  })
}

export function useWeddingRsvpStats(weddingId: string) {
  return useQuery({
    queryKey: rsvpKeys.stats(weddingId),
    queryFn: () => rsvpQueries.getStats(weddingId),
    enabled: !!weddingId,
  })
}
