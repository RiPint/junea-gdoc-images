'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { weddingQueries } from '../queries/queries-weddings'
import type { Wedding, CreateWeddingRequest, UpdateWeddingRequest } from '../queries/queries-weddings'

// Re-export types
export type { Wedding, CreateWeddingRequest, UpdateWeddingRequest }

// Query keys
export const weddingKeys = {
  all: ['weddings'] as const,
  detail: (id: string) => ['weddings', id] as const,
}

// Wedding query hooks
export function useWeddings(initialData?: Wedding[]) {
  return useQuery({
    queryKey: weddingKeys.all,
    queryFn: weddingQueries.getAll,
    initialData,
  })
}

export function useWedding(id: string, initialData?: Wedding) {
  return useQuery({
    queryKey: weddingKeys.detail(id),
    queryFn: () => weddingQueries.getById(id),
    initialData,
    enabled: !!id,
  })
}

// Wedding mutation hooks
export function useCreateWedding() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateWeddingRequest) => weddingQueries.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: weddingKeys.all })
    },
  })
}

export function useUpdateWedding() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateWeddingRequest }) =>
      weddingQueries.update(id, data),
    onSuccess: (updatedWedding: Wedding) => {
      queryClient.setQueryData(weddingKeys.detail(updatedWedding.id.toString()), updatedWedding)
      queryClient.invalidateQueries({ queryKey: weddingKeys.all })
    },
  })
}

export function useDeleteWedding() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => weddingQueries.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: weddingKeys.all, exact: true })
    },
  })
}
