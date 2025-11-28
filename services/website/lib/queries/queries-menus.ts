import type { Menu, NewMenu } from '@junea/database'

// Re-export database types
export type { Menu, NewMenu }

// API-specific request types
export type CreateMenuRequest = Omit<NewMenu, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
export type UpdateMenuRequest = Partial<Omit<CreateMenuRequest, 'weddingId'>>

// Menu fetch functions
export const menuQueries = {
  // Get all menus for a wedding
  getByWedding: async (weddingId: string): Promise<Menu[]> => {
    const response = await fetch(`/api/weddings/${weddingId}/menus`)
    if (!response.ok) throw new Error('Failed to fetch menus')
    return response.json()
  },

  // Get single menu by ID
  getById: async (id: string): Promise<Menu> => {
    const response = await fetch(`/api/menus/${id}`)
    if (!response.ok) throw new Error('Failed to fetch menu')
    return response.json()
  },

  // Create new menu
  create: async (data: CreateMenuRequest): Promise<Menu> => {
    const response = await fetch('/api/menus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to create menu')
    return response.json()
  },

  // Update menu
  update: async (id: string, data: UpdateMenuRequest): Promise<Menu> => {
    const response = await fetch(`/api/menus/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update menu')
    return response.json()
  },

  // Delete menu
  delete: async (id: string): Promise<void> => {
    const response = await fetch(`/api/menus/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to delete menu')
  },
}

