'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { guestQueries } from '../queries/queries-guests'
import { weddingKeys } from './api-client-side-weddings'
import type { Guest, CreateGuestRequest, UpdateGuestRequest, AttendanceStatus } from '../queries/queries-guests'

// Re-export types
export type { Guest, CreateGuestRequest, UpdateGuestRequest, AttendanceStatus }

// Query keys
export const guestKeys = {
  all: ['guests'] as const,
  detail: (id: string) => ['guests', id] as const,
  byWedding: (weddingId: string) => ['weddings', weddingId, 'guests'] as const,
  rsvpHistory: (guestId: string) => ['guests', guestId, 'rsvp-history'] as const,
}

// Guest query hooks
export function useWeddingGuests(weddingId: string, initialData?: Guest[]) {
  return useQuery({
    queryKey: guestKeys.byWedding(weddingId),
    queryFn: () => guestQueries.getByWedding(weddingId),
    initialData,
    enabled: !!weddingId,
  })
}

export function useGuest(id: string, initialData?: Guest) {
  return useQuery({
    queryKey: guestKeys.detail(id),
    queryFn: () => guestQueries.getById(id),
    initialData,
    enabled: !!id,
  })
}

// Guest mutation hooks
export function useCreateGuest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateGuestRequest) => guestQueries.create(data),
    onSuccess: (newGuest: Guest) => {
      if (newGuest.weddingId) {
        queryClient.invalidateQueries({ queryKey: guestKeys.byWedding(newGuest.weddingId.toString()) })
        queryClient.invalidateQueries({ queryKey: weddingKeys.detail(newGuest.weddingId.toString()) })
      }
    },
  })
}

export function useUpdateGuest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGuestRequest }) =>
      guestQueries.update(id, data),
    onSuccess: (updatedGuest: Guest) => {
      queryClient.setQueryData(guestKeys.detail(updatedGuest.id.toString()), updatedGuest)
      if (updatedGuest.weddingId) {
        queryClient.invalidateQueries({ queryKey: guestKeys.byWedding(updatedGuest.weddingId.toString()) })
        queryClient.invalidateQueries({ queryKey: weddingKeys.detail(updatedGuest.weddingId.toString()) })
      }
    },
  })
}

export function useDeleteGuest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, weddingId }: { id: string; weddingId: string }) =>
      guestQueries.delete(id),
    onSuccess: (_: void, variables: { id: string; weddingId: string }) => {
      queryClient.invalidateQueries({ queryKey: guestKeys.byWedding(variables.weddingId) })
      queryClient.invalidateQueries({ queryKey: weddingKeys.detail(variables.weddingId) })
    },
  })
}

export function useUpdateAttendanceStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AttendanceStatus }) =>
      guestQueries.updateAttendanceStatus(id, status),
    onSuccess: (updatedGuest: Guest) => {
      queryClient.setQueryData(guestKeys.detail(updatedGuest.id.toString()), updatedGuest)
      queryClient.invalidateQueries({ queryKey: guestKeys.rsvpHistory(updatedGuest.id.toString()) })
      if (updatedGuest.weddingId) {
        queryClient.invalidateQueries({ queryKey: guestKeys.byWedding(updatedGuest.weddingId.toString()) })
      }
    },
  })
}
