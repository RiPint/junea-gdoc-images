import { useQuery } from "@tanstack/react-query";

type AdminStats = {
  weddings: number;
  guests: number;
  rsvpAccepted: number;
  contributionsTotal: number;
  contributionsCount: number;
};

async function fetchStats(): Promise<AdminStats> {
  const response = await fetch("/api/admin/stats");
  if (!response.ok) throw new Error("Failed to fetch stats");
  return response.json();
}

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  activity: () => [...adminKeys.all, "activity"] as const,
  recent: () => [...adminKeys.all, "recent"] as const,
};

export function useAdminStats() {
  return useQuery({
    queryKey: adminKeys.stats(),
    queryFn: fetchStats,
  });
}
