'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { potQueries } from '../queries/queries-pots'
import { weddingKeys } from './api-client-side-weddings'
import type { Pot, CreatePotRequest, UpdatePotRequest, PotContribution, CreateContributionRequest } from '../queries/queries-pots'

// Re-export types
export type { Pot, CreatePotRequest, UpdatePotRequest, PotContribution, CreateContributionRequest }

// Query keys
export const potKeys = {
  all: ['pots'] as const,
  detail: (id: string) => ['pots', id] as const,
  byWedding: (weddingId: string) => ['weddings', weddingId, 'pots'] as const,
  contributions: (potId: string) => ['pots', potId, 'contributions'] as const,
}

// Pot query hooks
export function useWeddingPots(weddingId: string, initialData?: Pot[]) {
  return useQuery({
    queryKey: potKeys.byWedding(weddingId),
    queryFn: () => potQueries.getByWedding(weddingId),
    initialData,
    enabled: !!weddingId,
  })
}

export function usePot(id: string, initialData?: Pot) {
  return useQuery({
    queryKey: potKeys.detail(id),
    queryFn: () => potQueries.getById(id),
    initialData,
    enabled: !!id,
  })
}

export function usePotContributions(potId: string, initialData?: PotContribution[]) {
  return useQuery({
    queryKey: potKeys.contributions(potId),
    queryFn: () => potQueries.getContributions(potId),
    initialData,
    enabled: !!potId,
  })
}

// Pot mutation hooks
export function useCreatePot() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreatePotRequest) => potQueries.create(data),
    onSuccess: (newPot: Pot) => {
      queryClient.invalidateQueries({ queryKey: potKeys.byWedding(newPot.weddingId.toString()) })
      queryClient.invalidateQueries({ queryKey: weddingKeys.detail(newPot.weddingId.toString()) })
    },
  })
}

export function useUpdatePot() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePotRequest }) =>
      potQueries.update(id, data),
    onSuccess: (updatedPot: Pot) => {
      queryClient.setQueryData(potKeys.detail(updatedPot.id.toString()), updatedPot)
      queryClient.invalidateQueries({ queryKey: potKeys.byWedding(updatedPot.weddingId.toString()) })
    },
  })
}

export function useDeletePot() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, weddingId }: { id: string; weddingId: string }) =>
      potQueries.delete(id),
    onSuccess: (_: void, variables: { id: string; weddingId: string }) => {
      queryClient.invalidateQueries({ queryKey: potKeys.byWedding(variables.weddingId) })
      queryClient.invalidateQueries({ queryKey: weddingKeys.detail(variables.weddingId) })
    },
  })
}

export function useAddContribution() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateContributionRequest) => potQueries.addContribution(data),
    onSuccess: (contribution: PotContribution) => {
      queryClient.invalidateQueries({ queryKey: potKeys.detail(contribution.potId.toString()) })
      queryClient.invalidateQueries({ queryKey: potKeys.contributions(contribution.potId.toString()) })
    },
  })
}
