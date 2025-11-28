'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { menuQueries } from '../queries/queries-menus'
import { weddingKeys } from './api-client-side-weddings'
import type { Menu, CreateMenuRequest, UpdateMenuRequest } from '../queries/queries-menus'

// Re-export types
export type { Menu, CreateMenuRequest, UpdateMenuRequest }

// Query keys
export const menuKeys = {
  all: ['menus'] as const,
  detail: (id: string) => ['menus', id] as const,
  byWedding: (weddingId: string) => ['weddings', weddingId, 'menus'] as const,
}

// Menu query hooks
export function useWeddingMenus(weddingId: string, initialData?: Menu[]) {
  return useQuery({
    queryKey: menuKeys.byWedding(weddingId),
    queryFn: () => menuQueries.getByWedding(weddingId),
    initialData,
    enabled: !!weddingId,
  })
}

export function useMenu(id: string, initialData?: Menu) {
  return useQuery({
    queryKey: menuKeys.detail(id),
    queryFn: () => menuQueries.getById(id),
    initialData,
    enabled: !!id,
  })
}

// Menu mutation hooks
export function useCreateMenu() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateMenuRequest) => menuQueries.create(data),
    onSuccess: (newMenu: Menu) => {
      if (newMenu.weddingId) {
        queryClient.invalidateQueries({ queryKey: menuKeys.byWedding(newMenu.weddingId.toString()) })
        queryClient.invalidateQueries({ queryKey: weddingKeys.detail(newMenu.weddingId.toString()) })
      }
    },
  })
}

export function useUpdateMenu() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMenuRequest }) =>
      menuQueries.update(id, data),
    onSuccess: (updatedMenu: Menu) => {
      queryClient.setQueryData(menuKeys.detail(updatedMenu.id.toString()), updatedMenu)
      if (updatedMenu.weddingId) {
        queryClient.invalidateQueries({ queryKey: menuKeys.byWedding(updatedMenu.weddingId.toString()) })
      }
    },
  })
}

export function useDeleteMenu() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, weddingId }: { id: string; weddingId: string }) =>
      menuQueries.delete(id),
    onSuccess: (_: void, variables: { id: string; weddingId: string }) => {
      queryClient.invalidateQueries({ queryKey: menuKeys.byWedding(variables.weddingId) })
      queryClient.invalidateQueries({ queryKey: weddingKeys.detail(variables.weddingId) })
    },
  })
}
