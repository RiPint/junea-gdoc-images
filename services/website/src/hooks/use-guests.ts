import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Guest } from "@junea/database";

// Child guest type for display
export type ChildGuest = {
  id: string;
  name: string;
  menuName: string | null;
  age: number | null;
};

// Types - Override id/menuId/categoryId to string since API returns encoded IDs
export type ExtendedGuest = Omit<Guest, "id" | "menuId" | "categoryId"> & {
  id: string;
  menuId: string | null;
  categoryId: string | null;
  selected?: boolean;
  menu?: { id: string; name: string };
  category?: { name: string };
  customAnswers?: Record<string, string>;
  rsvpSubmissions?: RsvpSubmission[];
  children?: ChildGuest[];
};

export type CustomQuestion = {
  id: string;
  label: string;
};

export type RsvpSubmission = {
  id: string;
  eventType: string;
  createdAt: string;
  answers: Record<string, string>;
};

export type GuestSortKey = "name" | "attendanceStatus" | "menu" | "address" | "category" | "table";
export type GuestSortConfig = { key: GuestSortKey; direction: "asc" | "desc" } | null;
export type GuestFilterConfig = { status: string[]; menu: string[] };

export type GuestFilters = {
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  status?: string[];
  menu?: string[];
};

export type DuplicateGroup = {
  guestIds: [string, string];
  reason: "same_email" | "similar_name";
};

export type GuestsResponse = {
  data: ExtendedGuest[];
  total: number;
  stats: GuestStats;
  customQuestions: CustomQuestion[];
  duplicateGroups?: DuplicateGroup[];
};

export type GuestStats = {
  totalPersons: number;
  totalGuests: number;
  adults: number;
  children: number;
  childrenAgeThreshold: number;
  confirmed: number;
  confirmedAdults: number;
  confirmedChildren: number;
  pending: number;
  declined: number;
};

// Valid sort keys for validation
const VALID_SORT_KEYS: GuestSortKey[] = ["name", "attendanceStatus", "menu", "address", "category", "table"];

// URL parsing helpers
export function parseGuestSortFromParams(searchParams: URLSearchParams): GuestSortConfig {
  const sort = searchParams.get("sort");
  const order = searchParams.get("order");

  if (sort && VALID_SORT_KEYS.includes(sort as GuestSortKey)) {
    return {
      key: sort as GuestSortKey,
      direction: order === "desc" ? "desc" : "asc",
    };
  }
  return null;
}

export function parseGuestFiltersFromParams(searchParams: URLSearchParams): GuestFilterConfig {
  const status = searchParams.get("status");
  const menu = searchParams.get("menu");

  return {
    status: status ? status.split(",").filter(Boolean) : [],
    menu: menu ? menu.split(",").filter(Boolean) : [],
  };
}

// Query keys
export const guestKeys = {
  all: ["guests"] as const,
  list: (filters?: GuestFilters) => [...guestKeys.all, "list", filters] as const,
  stats: () => [...guestKeys.all, "stats"] as const,
  guest: (id: string) => [...guestKeys.all, "guest", id] as const,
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

// Fetch a single guest
async function fetchGuest(id: string): Promise<ExtendedGuest> {
  const response = await fetch(`/api/guests/${id}`);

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

export function useGuest(id: string) {
  return useQuery({
    queryKey: guestKeys.guest(id),
    queryFn: () => fetchGuest(id),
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

// Helper to extract filters from query key
function getFiltersFromQueryKey(queryKey: readonly unknown[]): GuestFilters | undefined {
  if (queryKey.length >= 3 && typeof queryKey[2] === "object") {
    return queryKey[2] as GuestFilters;
  }
  return undefined;
}

// Sort comparison function
function compareGuests(a: ExtendedGuest, b: ExtendedGuest, sortConfig: NonNullable<GuestSortConfig>): number {
  const { key, direction } = sortConfig;

  let aValue: unknown = (a as Record<string, unknown>)[key];
  let bValue: unknown = (b as Record<string, unknown>)[key];

  if (key === "menu") {
    aValue = a.menu?.name;
    bValue = b.menu?.name;
  }

  if (key === "category") {
    aValue = a.category?.name;
    bValue = b.category?.name;
  }

  if (aValue == null && bValue == null) return 0;
  if (aValue == null) return direction === "asc" ? -1 : 1;
  if (bValue == null) return direction === "asc" ? 1 : -1;

  let comparison = 0;
  if (typeof aValue === "string" && typeof bValue === "string") {
    comparison = aValue.localeCompare(bValue);
  } else {
    const aNum = aValue as number | Date;
    const bNum = bValue as number | Date;
    if (aNum < bNum) comparison = -1;
    else if (aNum > bNum) comparison = 1;
  }

  return direction === "asc" ? comparison : -comparison;
}

// Exported sorting function for component use
export function sortGuests(guests: ExtendedGuest[], sortConfig: GuestSortConfig): ExtendedGuest[] {
  if (!sortConfig) return guests;
  return [...guests].sort((a, b) => compareGuests(a, b, sortConfig));
}

// Internal sorting helper that works with GuestFilters (for optimistic updates)
function sortGuestsWithFilters(guests: ExtendedGuest[], filters?: GuestFilters): ExtendedGuest[] {
  if (!filters?.sort) return guests;
  const sortConfig: GuestSortConfig = {
    key: filters.sort as GuestSortKey,
    direction: filters.order || "asc",
  };
  return sortGuests(guests, sortConfig);
}

export function useOptimisticGuestUpdate() {
  const queryClient = useQueryClient();

  return {
    updateGuest: (guestId: string, updates: Partial<ExtendedGuest>) => {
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

    removeGuest: (guestId: string) => {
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
              totalGuests: old.stats.totalGuests - 1,
            },
          };
        }
      );

      // Also update the stats query
      queryClient.setQueryData<GuestStats>(guestKeys.stats(), (old) => {
        if (!old) return old;
        return {
          ...old,
          totalGuests: old.totalGuests - 1,
          totalPersons: old.totalPersons - 1,
          adults: old.adults - 1,
          pending: old.pending - 1,
        };
      });
    },

    addGuest: (guestData: { name: string; telephone?: string | null; address?: string | null; table?: string | null; menuId?: string | null }) => {
      // Create a temporary guest object for optimistic update
      const tempGuest: ExtendedGuest = {
        id: `temp-${Date.now()}`,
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
        parentGuestId: null,
        isChild: false,
        age: null,
        duplicateOfGuestIds: null,
      };

      // Add to list queries and apply proper sort
      queryClient.getQueriesData<GuestsResponse>({ predicate: (query) => isGuestListQuery(query.queryKey) })
        .forEach(([queryKey]) => {
          const filters = getFiltersFromQueryKey(queryKey);
          queryClient.setQueryData<GuestsResponse>(queryKey, (old) => {
            if (!old) return old;
            const newData = sortGuestsWithFilters([...old.data, tempGuest], filters);
            return {
              ...old,
              data: newData,
              total: old.total + 1,
              stats: {
                ...old.stats,
                totalGuests: old.stats.totalGuests + 1,
                totalPersons: old.stats.totalPersons + 1,
                adults: old.stats.adults + 1,
                pending: old.stats.pending + 1,
              },
            };
          });
        });

      // Also update the stats query
      queryClient.setQueryData<GuestStats>(guestKeys.stats(), (old) => {
        if (!old) return old;
        return {
          ...old,
          totalGuests: old.totalGuests + 1,
          totalPersons: old.totalPersons + 1,
          adults: old.adults + 1,
          pending: old.pending + 1,
        };
      });
    },
  };
}
