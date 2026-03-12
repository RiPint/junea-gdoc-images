import type { WeddingSite, NewWeddingSite, WeddingSiteStructure, WeddingSiteTheme } from '@junea/database'

// Re-export database types
export type { WeddingSite, NewWeddingSite, WeddingSiteStructure, WeddingSiteTheme }

// API-specific request types
export type CreateWeddingSiteRequest = {
  slug: string;
  isPublished?: boolean;
  theme?: WeddingSiteTheme;
  coverImage?: string;
  siteStructure: WeddingSiteStructure;
}

export type UpdateWeddingSiteRequest = Partial<CreateWeddingSiteRequest>

// Wedding site fetch functions
export const weddingSiteQueries = {
  // Get wedding site for current wedding
  get: async (): Promise<WeddingSite | null> => {
    const response = await fetch('/api/wedding-site')
    if (!response.ok) throw new Error('Failed to fetch wedding site')
    const result = await response.json()
    return result.data
  },

  // Get wedding site by slug (public)
  getBySlug: async (slug: string): Promise<WeddingSite | null> => {
    const response = await fetch(`/api/wedding-site/${encodeURIComponent(slug)}`)
    if (response.status === 404) return null
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to fetch wedding site')
    }
    const result = await response.json()
    return result.data
  },

  // Create new wedding site
  create: async (data: CreateWeddingSiteRequest): Promise<WeddingSite> => {
    const response = await fetch('/api/wedding-site', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to create wedding site')
    }
    const result = await response.json()
    return result.data
  },

  // Update wedding site
  update: async (data: UpdateWeddingSiteRequest): Promise<WeddingSite> => {
    const response = await fetch('/api/wedding-site', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to update wedding site')
    }
    const result = await response.json()
    return result.data
  },
}
