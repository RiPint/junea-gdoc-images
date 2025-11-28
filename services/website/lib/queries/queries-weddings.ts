import type { Wedding, NewWedding } from '@junea/database'

// Re-export database types
export type { Wedding, NewWedding }

// API-specific request types
export type CreateWeddingRequest = Omit<NewWedding, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
export type UpdateWeddingRequest = Partial<CreateWeddingRequest>

// Wedding fetch functions
export const weddingQueries = {
  // Get all weddings
  getAll: async (): Promise<Wedding[]> => {
    const response = await fetch('/api/weddings')
    if (!response.ok) throw new Error('Failed to fetch weddings')
    return response.json()
  },

  // Get single wedding by ID
  getById: async (id: string): Promise<Wedding> => {
    const response = await fetch(`/api/weddings/${id}`)
    if (!response.ok) throw new Error('Failed to fetch wedding')
    return response.json()
  },

  // Create new wedding
  create: async (data: CreateWeddingRequest): Promise<Wedding> => {
    const response = await fetch('/api/weddings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to create wedding')
    return response.json()
  },

  // Update wedding
  update: async (id: string, data: UpdateWeddingRequest): Promise<Wedding> => {
    const response = await fetch(`/api/weddings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update wedding')
    return response.json()
  },

  // Delete wedding
  delete: async (id: string): Promise<void> => {
    const response = await fetch(`/api/weddings/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to delete wedding')
  },
}

