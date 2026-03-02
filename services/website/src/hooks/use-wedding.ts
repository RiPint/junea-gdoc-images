import { useQuery, useQueryClient } from "@tanstack/react-query";

// Types
export type Wedding = {
  id: string;
  name: string;
  organizerId: string | null;
  weddingDate: string | null;
  location: string | null;
  setupCompleted: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type WeddingResponse = {
  data: Wedding | null;
};

// Query keys
export const weddingKeys = {
  all: ["wedding"] as const,
  details: () => [...weddingKeys.all, "details"] as const,
};

// Fetch functions
async function fetchWedding(): Promise<Wedding | null> {
  const response = await fetch("/api/wedding");

  if (!response.ok) {
    throw new Error("Failed to fetch wedding");
  }

  const result: WeddingResponse = await response.json();
  return result.data;
}

// Hooks
export function useWedding() {
  return useQuery({
    queryKey: weddingKeys.details(),
    queryFn: fetchWedding,
  });
}

export function useInvalidateWedding() {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () =>
      queryClient.invalidateQueries({ queryKey: weddingKeys.all }),
  };
}
