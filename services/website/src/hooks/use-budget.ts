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
  item: (id: number) => [...budgetKeys.all, "item", id] as const,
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

async function fetchBudgetItem(id: number): Promise<BudgetItem> {
  const response = await fetch(`/api/budget/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch budget item");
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

export function useBudgetItem(id: number) {
  return useQuery({
    queryKey: budgetKeys.item(id),
    queryFn: () => fetchBudgetItem(id),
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

export function useOptimisticBudgetUpdate() {
  const queryClient = useQueryClient();

  return {
    updateItemStatus: (itemId: number, newStatus: BudgetItemStatus) => {
      // Update the items list cache
      queryClient.setQueryData<BudgetItemsResponse>(budgetKeys.items(), (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((item) =>
            item.id === itemId ? { ...item, status: newStatus } : item
          ),
        };
      });

      // Update the single item cache
      queryClient.setQueryData<BudgetItem>(budgetKeys.item(itemId), (old) => {
        if (!old) return old;
        return { ...old, status: newStatus };
      });
    },
  };
}
