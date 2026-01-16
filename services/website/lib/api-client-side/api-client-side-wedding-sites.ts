'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { weddingSiteQueries } from '../queries/queries-wedding-sites'
import type {
  WeddingSite,
  CreateWeddingSiteRequest,
  UpdateWeddingSiteRequest,
  WeddingSiteTheme,
} from '../queries/queries-wedding-sites'

// Re-export types
export type { WeddingSite, CreateWeddingSiteRequest, UpdateWeddingSiteRequest, WeddingSiteTheme }

// Query keys
export const weddingSiteKeys = {
  all: ['wedding-site'] as const,
  current: () => [...weddingSiteKeys.all, 'current'] as const,
  bySlug: (slug: string) => [...weddingSiteKeys.all, 'slug', slug] as const,
}

// Wedding site query hooks
export function useWeddingSite() {
  return useQuery({
    queryKey: weddingSiteKeys.current(),
    queryFn: () => weddingSiteQueries.get(),
  })
}

export function useWeddingSiteBySlug(slug: string) {
  return useQuery({
    queryKey: weddingSiteKeys.bySlug(slug),
    queryFn: () => weddingSiteQueries.getBySlug(slug),
    enabled: !!slug,
  })
}

// Wedding site mutation hooks
export function useCreateWeddingSite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateWeddingSiteRequest) => weddingSiteQueries.create(data),
    onSuccess: (newSite: WeddingSite) => {
      queryClient.setQueryData(weddingSiteKeys.current(), newSite)
    },
  })
}

export function useUpdateWeddingSite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdateWeddingSiteRequest) => weddingSiteQueries.update(data),
    onSuccess: (updatedSite: WeddingSite) => {
      queryClient.setQueryData(weddingSiteKeys.current(), updatedSite)
    },
  })
}

// Invalidation hook
export function useInvalidateWeddingSite() {
  const queryClient = useQueryClient()
  return {
    invalidate: () => queryClient.invalidateQueries({ queryKey: weddingSiteKeys.all }),
  }
}
