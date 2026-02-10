import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { VendorCategory } from "@junea/database";

export type Vendor = {
  id: string;
  name: string;
  category: VendorCategory;
  contact?: string | null;
  email?: string | null;
  phone?: string | null;
  notes?: string | null;
  budgetItemsCount: number;
  totalBudget: number;
};

export type VendorsResponse = {
  data: Vendor[];
  total: number;
};

export const vendorKeys = {
  all: ["vendors"] as const,
  list: () => [...vendorKeys.all, "list"] as const,
};

async function fetchVendors(): Promise<VendorsResponse> {
  const response = await fetch("/api/vendors");

  if (!response.ok) {
    throw new Error("fetch_failed");
  }

  return response.json();
}

export function useVendors() {
  return useQuery({
    queryKey: vendorKeys.list(),
    queryFn: fetchVendors,
  });
}

export function useInvalidateVendors() {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: vendorKeys.all }),
  };
}
