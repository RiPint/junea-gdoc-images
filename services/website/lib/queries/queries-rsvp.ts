import type { RsvpHistory, NewRsvpHistory, Guest } from '@junea/database'

// Re-export database types
export type { RsvpHistory, NewRsvpHistory }

// API-specific types
export type RsvpHistoryWithGuest = RsvpHistory & {
  guest: Pick<Guest, 'id' | 'name' | 'contact'>
}

export type RsvpStats = {
  total: number
  confirmed: number
  declined: number
  pending: number
}

// RSVP fetch functions
export const rsvpQueries = {
  // Get RSVP history for a guest
  getByGuest: async (guestId: string): Promise<RsvpHistory[]> => {
    const response = await fetch(`/api/guests/${guestId}/rsvp-history`)
    if (!response.ok) throw new Error('Failed to fetch RSVP history')
    return response.json()
  },

  // Get all RSVP history for a wedding
  getByWedding: async (weddingId: string): Promise<RsvpHistoryWithGuest[]> => {
    const response = await fetch(`/api/weddings/${weddingId}/rsvp-history`)
    if (!response.ok) throw new Error('Failed to fetch RSVP history')
    return response.json()
  },

  // Get RSVP statistics for a wedding
  getStats: async (weddingId: string): Promise<RsvpStats> => {
    const response = await fetch(`/api/weddings/${weddingId}/rsvp-stats`)
    if (!response.ok) throw new Error('Failed to fetch RSVP stats')
    return response.json()
  },
}

