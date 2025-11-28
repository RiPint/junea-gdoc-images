import type { Pot, NewPot } from '@junea/database'

// Re-export database types
export type { Pot, NewPot }

// API-specific request types
export type CreatePotRequest = Omit<NewPot, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
export type UpdatePotRequest = Partial<Omit<CreatePotRequest, 'weddingId'>>

// Note: Contribution types will be added when contributions schema is created
export type PotContribution = {
  id: string
  potId: string
  guestId: string | null
  amount: number
  message: string | null
  createdAt: Date
}

export type CreateContributionRequest = {
  potId: string
  guestId?: string
  amount: number
  message?: string
}

// Pot fetch functions
export const potQueries = {
  // Get all pots for a wedding
  getByWedding: async (weddingId: string): Promise<Pot[]> => {
    const response = await fetch(`/api/weddings/${weddingId}/pots`)
    if (!response.ok) throw new Error('Failed to fetch pots')
    return response.json()
  },

  // Get single pot by ID
  getById: async (id: string): Promise<Pot> => {
    const response = await fetch(`/api/pots/${id}`)
    if (!response.ok) throw new Error('Failed to fetch pot')
    return response.json()
  },

  // Create new pot
  create: async (data: CreatePotRequest): Promise<Pot> => {
    const response = await fetch('/api/pots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to create pot')
    return response.json()
  },

  // Update pot
  update: async (id: string, data: UpdatePotRequest): Promise<Pot> => {
    const response = await fetch(`/api/pots/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update pot')
    return response.json()
  },

  // Delete pot
  delete: async (id: string): Promise<void> => {
    const response = await fetch(`/api/pots/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to delete pot')
  },

  // Get contributions for a pot
  getContributions: async (potId: string): Promise<PotContribution[]> => {
    const response = await fetch(`/api/pots/${potId}/contributions`)
    if (!response.ok) throw new Error('Failed to fetch contributions')
    return response.json()
  },

  // Add contribution to a pot
  addContribution: async (data: CreateContributionRequest): Promise<PotContribution> => {
    const response = await fetch('/api/contributions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to add contribution')
    return response.json()
  },
}

