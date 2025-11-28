import type { Guest, NewGuest, AttendanceStatus } from '@junea/database'

// Re-export database types
export type { Guest, NewGuest, AttendanceStatus }

// API-specific request types
export type CreateGuestRequest = Omit<NewGuest, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
export type UpdateGuestRequest = Partial<Omit<CreateGuestRequest, 'weddingId'>>

// Guest fetch functions
export const guestQueries = {
  // Get all guests for a wedding
  getByWedding: async (weddingId: string): Promise<Guest[]> => {
    const response = await fetch(`/api/weddings/${weddingId}/guests`)
    if (!response.ok) throw new Error('Failed to fetch guests')
    return response.json()
  },

  // Get single guest by ID
  getById: async (id: string): Promise<Guest> => {
    const response = await fetch(`/api/guests/${id}`)
    if (!response.ok) throw new Error('Failed to fetch guest')
    return response.json()
  },

  // Create new guest
  create: async (data: CreateGuestRequest): Promise<Guest> => {
    const response = await fetch('/api/guests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to create guest')
    return response.json()
  },

  // Update guest
  update: async (id: string, data: UpdateGuestRequest): Promise<Guest> => {
    const response = await fetch(`/api/guests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update guest')
    return response.json()
  },

  // Delete guest
  delete: async (id: string): Promise<void> => {
    const response = await fetch(`/api/guests/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to delete guest')
  },

  // Update attendance status
  updateAttendanceStatus: async (
    id: string,
    status: AttendanceStatus
  ): Promise<Guest> => {
    const response = await fetch(`/api/guests/${id}/attendance`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attendanceStatus: status }),
    })
    if (!response.ok) throw new Error('Failed to update attendance status')
    return response.json()
  },
}

