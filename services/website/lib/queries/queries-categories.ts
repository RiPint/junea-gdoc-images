import type { Category, NewCategory } from '@junea/database'

// Re-export database types
export type { Category, NewCategory }

// API-specific request types
export type CreateCategoryRequest = Omit<NewCategory, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
export type UpdateCategoryRequest = Partial<Omit<CreateCategoryRequest, 'weddingId'>>

// Category fetch functions
export const categoryQueries = {
  // Get all categories for a wedding
  getByWedding: async (weddingId: string): Promise<Category[]> => {
    const response = await fetch(`/api/weddings/${weddingId}/categories`)
    if (!response.ok) throw new Error('Failed to fetch categories')
    return response.json()
  },

  // Get single category by ID
  getById: async (id: string): Promise<Category> => {
    const response = await fetch(`/api/categories/${id}`)
    if (!response.ok) throw new Error('Failed to fetch category')
    return response.json()
  },

  // Create new category
  create: async (data: CreateCategoryRequest): Promise<Category> => {
    const response = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to create category')
    return response.json()
  },

  // Update category
  update: async (id: string, data: UpdateCategoryRequest): Promise<Category> => {
    const response = await fetch(`/api/categories/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update category')
    return response.json()
  },

  // Delete category
  delete: async (id: string): Promise<void> => {
    const response = await fetch(`/api/categories/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to delete category')
  },
}

