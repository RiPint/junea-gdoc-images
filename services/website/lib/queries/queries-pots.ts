import type { Pot, NewPot } from '@junea/database'

// Re-export database types
export type { Pot, NewPot }

// API-specific request types
export type CreatePotRequest = Omit<NewPot, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
export type UpdatePotRequest = Partial<Omit<CreatePotRequest, 'weddingId'>>

// Contribution types
export type PotContribution = {
  id: string
  potId: string
  potItemId: string | null
  contributorName: string
  contributorEmail: string
  amount: number
  message: string | null
  paymentStatus: string
  paidAt: string | null
  createdAt: string
}

export type CreateContributionRequest = {
  potId: string
  potItemId?: string
  contributorName: string
  contributorEmail: string
  amount: number
  message?: string
}

// Gift item types
export type PotItem = {
  id: string
  potId: string
  title: string
  description: string | null
  targetAmount: number
  imageUrl: string | null
  sortOrder: number
}

// Pot fetch functions
export const potQueries = {
  getByWedding: async (weddingId: string): Promise<Pot[]> => {
    const response = await fetch(`/api/weddings/${weddingId}/pots`)
    if (!response.ok) throw new Error('Failed to fetch pots')
    return response.json()
  },

  getById: async (id: string): Promise<Pot> => {
    const response = await fetch(`/api/pots/${id}`)
    if (!response.ok) throw new Error('Failed to fetch pot')
    return response.json()
  },

  create: async (data: CreatePotRequest): Promise<Pot> => {
    const response = await fetch('/api/pots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to create pot')
    return response.json()
  },

  update: async (id: string, data: UpdatePotRequest): Promise<Pot> => {
    const response = await fetch(`/api/pots/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update pot')
    return response.json()
  },

  delete: async (id: string): Promise<void> => {
    const response = await fetch(`/api/pots/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to delete pot')
  },

  getContributions: async (potId: string): Promise<PotContribution[]> => {
    const response = await fetch(`/api/pots/${potId}/contributions`)
    if (!response.ok) throw new Error('Failed to fetch contributions')
    return response.json()
  },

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
