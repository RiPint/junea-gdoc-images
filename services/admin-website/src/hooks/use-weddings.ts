import { useQuery } from "@tanstack/react-query";

type WeddingListItem = {
  id: string;
  name: string;
  organizer_id: string | null;
  wedding_date: string | null;
  location: string | null;
  created_at: string;
  guest_count: number;
  budget_total: number;
  contribution_total: number;
};

type WeddingDetail = {
  id: number;
  name: string;
  organizer_id: string | null;
  wedding_date: string | null;
  location: string | null;
  created_at: string;
  guests: {
    total: number;
    byStatus: Record<string, number>;
  };
  budget: {
    estimated: number;
    paid: number;
    remaining: number;
    itemsCount: number;
  };
  pot: {
    id: number;
    title: string;
    goal: number;
    total_contributed: number;
    contributions_count: number;
  } | null;
  recentGuests: Array<{
    id: number;
    name: string;
    attendance_status: string;
    created_at: string;
  }>;
  recentBudgetItems: Array<{
    id: number;
    title: string;
    estimated_amount: number | null;
    status: string;
    created_at: string;
  }>;
  recentActivity: Array<{
    id: number;
    event_type: string;
    guest_name: string;
    created_at: string;
  }>;
};

export const weddingKeys = {
  all: ["weddings"] as const,
  list: () => [...weddingKeys.all, "list"] as const,
  detail: (id: string) => [...weddingKeys.all, "detail", id] as const,
};

async function fetchWeddingsList(): Promise<WeddingListItem[]> {
  const response = await fetch("/api/admin/weddings");
  if (!response.ok) throw new Error("Failed to fetch weddings");
  return response.json();
}

async function fetchWeddingDetail(id: string): Promise<WeddingDetail> {
  const response = await fetch(`/api/admin/weddings/${id}`);
  if (!response.ok) throw new Error("Failed to fetch wedding detail");
  return response.json();
}

export function useWeddingsList() {
  return useQuery({
    queryKey: weddingKeys.list(),
    queryFn: fetchWeddingsList,
  });
}

export function useWeddingDetail(id: string) {
  return useQuery({
    queryKey: weddingKeys.detail(id),
    queryFn: () => fetchWeddingDetail(id),
    enabled: !!id,
  });
}
