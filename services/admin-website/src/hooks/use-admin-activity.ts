import { useQuery } from "@tanstack/react-query";
import { adminKeys } from "./use-admin-stats";

type ActivityData = {
  weddings: Array<{ date: string; count: number }>;
  rsvps: Array<{ date: string; count: number }>;
};

async function fetchActivity(): Promise<ActivityData> {
  const response = await fetch("/api/admin/activity");
  if (!response.ok) throw new Error("Failed to fetch activity");
  return response.json();
}

export function useAdminActivity() {
  return useQuery({
    queryKey: adminKeys.activity(),
    queryFn: fetchActivity,
  });
}
