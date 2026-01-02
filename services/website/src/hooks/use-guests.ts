import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Guest } from "@junea/database";

// Types
export type ExtendedGuest = Guest & {
  selected?: boolean;
  menu?: { id: number; name: string };
  category?: { name: string };
};

export type GuestFilters = {
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  status?: string[];
  menu?: string[];
};

export type GuestsResponse = {
  data: ExtendedGuest[];
  total: number;
  stats: GuestStats;
};

export type GuestStats = {
  total: number;
  responded: number;
  pending: number;
  declined: number;
};

// Query keys
export const guestKeys = {
  all: ["guests"] as const,
  list: (filters?: GuestFilters) => [...guestKeys.all, "list", filters] as const,
  stats: () => [...guestKeys.all, "stats"] as const,
  guest: (id: number) => [...guestKeys.all, "guest", id] as const,
};

// Fetch functions
async function fetchGuests(filters?: GuestFilters): Promise<GuestsResponse> {
  const params = new URLSearchParams();

  if (filters?.sort) {
    params.append("sort", filters.sort);
  }
  if (filters?.order) {
    params.append("order", filters.order);
  }
  if (filters?.q) {
    params.append("q", filters.q);
  }
  if (filters?.status && filters.status.length > 0) {
    params.append("status", filters.status.join(","));
  }
  if (filters?.menu && filters.menu.length > 0) {
    params.append("menu", filters.menu.join(","));
  }

  const response = await fetch(`/api/guests?${params.toString()}`);

  if (!response.ok) {
    throw new Error("fetch_failed");
  }

  return response.json();
}

// Hooks
export function useGuestsList(filters?: GuestFilters) {
  return useQuery({
    queryKey: guestKeys.list(filters),
    queryFn: () => fetchGuests(filters),
  });
}

export function useGuestStats() {
  return useQuery({
    queryKey: guestKeys.stats(),
    queryFn: async () => {
      const response = await fetch("/api/guests");
      if (!response.ok) {
        throw new Error("fetch_failed");
      }
      const data: GuestsResponse = await response.json();
      return data.stats;
    },
  });
}

export function useInvalidateGuests() {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: guestKeys.all }),
    invalidateList: () => queryClient.invalidateQueries({ queryKey: [...guestKeys.all, "list"] }),
    invalidateStats: () => queryClient.invalidateQueries({ queryKey: guestKeys.stats() }),
  };
}

// Helper to check if a query is a guest list query
function isGuestListQuery(queryKey: readonly unknown[]): boolean {
  return queryKey.length >= 2 && queryKey[0] === "guests" && queryKey[1] === "list";
}

export function useOptimisticGuestUpdate() {
  const queryClient = useQueryClient();

  return {
    updateGuest: (guestId: number, updates: Partial<ExtendedGuest>) => {
      // Update all list queries that might contain this guest
      queryClient.setQueriesData<GuestsResponse>(
        { predicate: (query) => isGuestListQuery(query.queryKey) },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((guest) =>
              guest.id === guestId ? { ...guest, ...updates } : guest
            ),
          };
        }
      );
    },

    removeGuest: (guestId: number) => {
      // Remove from all list queries
      queryClient.setQueriesData<GuestsResponse>(
        { predicate: (query) => isGuestListQuery(query.queryKey) },
        (old) => {
          if (!old) return old;
          const newData = old.data.filter((guest) => guest.id !== guestId);
          return {
            ...old,
            data: newData,
            total: newData.length,
            stats: {
              ...old.stats,
              total: old.stats.total - 1,
            },
          };
        }
      );
    },

    addGuest: (guestData: { name: string; telephone?: string | null; address?: string | null; table?: string | null; menuId?: number | null }) => {
      // Create a temporary guest object for optimistic update
      const tempGuest: ExtendedGuest = {
        id: -Date.now(),
        name: guestData.name,
        telephone: guestData.telephone ?? null,
        address: guestData.address ?? null,
        table: guestData.table ?? null,
        menuId: guestData.menuId ?? null,
        weddingId: 0,
        attendanceStatus: "created",
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        categoryId: null,
        contact: null,
        plusOneName: null,
      };

      // Add to list queries (will appear at the end)
      queryClient.setQueriesData<GuestsResponse>(
        { predicate: (query) => isGuestListQuery(query.queryKey) },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: [...old.data, tempGuest],
            total: old.total + 1,
            stats: {
              ...old.stats,
              total: old.stats.total + 1,
              pending: old.stats.pending + 1,
            },
          };
        }
      );

      // Also update the stats query
      queryClient.setQueryData<GuestStats>(guestKeys.stats(), (old) => {
        if (!old) return old;
        return {
          ...old,
          total: old.total + 1,
          pending: old.pending + 1,
        };
      });
    },
  };
}
