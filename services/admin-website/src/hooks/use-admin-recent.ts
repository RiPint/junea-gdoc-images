import { useQuery } from "@tanstack/react-query";
import { adminKeys } from "./use-admin-stats";

type RecentData = {
  weddings: Array<{
    id: number;
    name: string;
    created_at: string;
    organizer_id: string | null;
  }>;
  contributions: Array<{
    id: number;
    contributor_name: string;
    amount: number;
    payment_status: string;
    created_at: string;
    wedding_name: string | null;
  }>;
  rsvps: Array<{
    id: number;
    event_type: string;
    created_at: string;
    guest_name: string;
    wedding_name: string | null;
  }>;
};

async function fetchRecent(): Promise<RecentData> {
  const response = await fetch("/api/admin/recent");
  if (!response.ok) throw new Error("Failed to fetch recent");
  return response.json();
}

export function useAdminRecent() {
  return useQuery({
    queryKey: adminKeys.recent(),
    queryFn: fetchRecent,
  });
}
