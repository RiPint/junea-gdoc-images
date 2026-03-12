import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { WeddingSite, WeddingSiteStructure } from '@junea/database';

export type WeddingSiteTheme = 'elegant' | 'dolce_vita' | 'romantique' | 'boheme';

export type UpdateWeddingSiteRequest = {
  slug?: string;
  isPublished?: boolean;
  password?: string | null;
  theme?: WeddingSiteTheme | '' | null;
  titleFont?: string | null;
  textFont?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  accentColor?: string | null;
  coverImage?: string;
  siteStructure?: WeddingSiteStructure;
};

// Query keys
export const weddingSiteKeys = {
  all: ['wedding-site'] as const,
  current: () => [...weddingSiteKeys.all, 'current'] as const,
  bySlug: (slug: string) => [...weddingSiteKeys.all, 'slug', slug] as const,
};

// Fetch functions
async function fetchWeddingSite(): Promise<WeddingSite | null> {
  const response = await fetch('/api/wedding-site');
  if (!response.ok) throw new Error('Failed to fetch wedding site');
  const result = await response.json();
  return result.data;
}

async function fetchWeddingSiteBySlug(slug: string): Promise<WeddingSite | null> {
  const response = await fetch(`/api/wedding-site/${encodeURIComponent(slug)}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch wedding site');
  }
  const result = await response.json();
  return result.data;
}

async function updateWeddingSite(data: UpdateWeddingSiteRequest): Promise<WeddingSite> {
  const response = await fetch('/api/wedding-site', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update wedding site');
  }
  const result = await response.json();
  return result.data;
}

// Hooks
export function useWeddingSite() {
  return useQuery({
    queryKey: weddingSiteKeys.current(),
    queryFn: fetchWeddingSite,
  });
}

export function useWeddingSiteBySlug(slug: string) {
  return useQuery({
    queryKey: weddingSiteKeys.bySlug(slug),
    queryFn: () => fetchWeddingSiteBySlug(slug),
    enabled: !!slug,
  });
}

export function useUpdateWeddingSite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateWeddingSite,
    onSuccess: (updatedSite: WeddingSite) => {
      queryClient.setQueryData(weddingSiteKeys.current(), updatedSite);
    },
  });
}

export function useInvalidateWeddingSite() {
  const queryClient = useQueryClient();
  return {
    invalidate: () => queryClient.invalidateQueries({ queryKey: weddingSiteKeys.all }),
  };
}
