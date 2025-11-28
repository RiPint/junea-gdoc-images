'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoryQueries } from '../queries/queries-categories'
import { weddingKeys } from './api-client-side-weddings'
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../queries/queries-categories'

// Re-export types
export type { Category, CreateCategoryRequest, UpdateCategoryRequest }

// Query keys
export const categoryKeys = {
  all: ['categories'] as const,
  detail: (id: string) => ['categories', id] as const,
  byWedding: (weddingId: string) => ['weddings', weddingId, 'categories'] as const,
}

// Category query hooks
export function useWeddingCategories(weddingId: string, initialData?: Category[]) {
  return useQuery({
    queryKey: categoryKeys.byWedding(weddingId),
    queryFn: () => categoryQueries.getByWedding(weddingId),
    initialData,
    enabled: !!weddingId,
  })
}

export function useCategory(id: string, initialData?: Category) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => categoryQueries.getById(id),
    initialData,
    enabled: !!id,
  })
}

// Category mutation hooks
export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => categoryQueries.create(data),
    onSuccess: (newCategory: Category) => {
      if (newCategory.weddingId) {
        queryClient.invalidateQueries({ queryKey: categoryKeys.byWedding(newCategory.weddingId.toString()) })
        queryClient.invalidateQueries({ queryKey: weddingKeys.detail(newCategory.weddingId.toString()) })
      }
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryRequest }) =>
      categoryQueries.update(id, data),
    onSuccess: (updatedCategory: Category) => {
      queryClient.setQueryData(categoryKeys.detail(updatedCategory.id.toString()), updatedCategory)
      if (updatedCategory.weddingId) {
        queryClient.invalidateQueries({ queryKey: categoryKeys.byWedding(updatedCategory.weddingId.toString()) })
      }
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, weddingId }: { id: string; weddingId: string }) =>
      categoryQueries.delete(id),
    onSuccess: (_: void, variables: { id: string; weddingId: string }) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.byWedding(variables.weddingId) })
      queryClient.invalidateQueries({ queryKey: weddingKeys.detail(variables.weddingId) })
    },
  })
}
