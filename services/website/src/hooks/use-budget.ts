import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { BudgetItemStatus } from "@junea/database";

// Types
export type Payment = {
  id: number;
  budgetItemId: number;
  amount: number;
  paidAt: string;
  method: string | null;
  reference: string | null;
  notes: string | null;
};

export type BudgetItem = {
  id: number;
  title: string;
  vendor?: string | null;
  currentAmount: number;
  totalAmount: number;
  status: BudgetItemStatus;
  percentage: number;
  payments: Payment[];
};

export type BudgetItemsResponse = {
  data: BudgetItem[];
  total: number;
};

export type BudgetSummaryData = {
  totalEstimated: number;
  totalPaid: number;
  totalRemaining: number;
  itemCount: number;
};

// Query keys
export const budgetKeys = {
  all: ["budget"] as const,
  items: () => [...budgetKeys.all, "items"] as const,
  summary: () => [...budgetKeys.all, "summary"] as const,
};

// Fetch functions
async function fetchBudgetItems(): Promise<BudgetItemsResponse> {
  const response = await fetch("/api/budget");

  if (!response.ok) {
    throw new Error("fetch_failed");
  }

  return response.json();
}

async function fetchBudgetSummary(): Promise<BudgetSummaryData> {
  const response = await fetch("/api/budget/summary");

  if (!response.ok) {
    throw new Error("Failed to fetch budget summary");
  }

  return response.json();
}

// Hooks
export function useBudgetItems() {
  return useQuery({
    queryKey: budgetKeys.items(),
    queryFn: fetchBudgetItems,
  });
}

export function useBudgetSummary() {
  return useQuery({
    queryKey: budgetKeys.summary(),
    queryFn: fetchBudgetSummary,
  });
}

export function useInvalidateBudget() {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: budgetKeys.all }),
    invalidateItems: () => queryClient.invalidateQueries({ queryKey: budgetKeys.items() }),
    invalidateSummary: () => queryClient.invalidateQueries({ queryKey: budgetKeys.summary() }),
  };
}
