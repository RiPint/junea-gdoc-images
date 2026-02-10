import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { BudgetItemStatus } from "@junea/database";

// Types
export type Payment = {
  id: string;
  budgetItemId: string;
  amount: number;
  paidAt: string;
  method: string | null;
  reference: string | null;
  notes: string | null;
};

export type BudgetItem = {
  id: string;
  title: string;
  vendorId?: string | null;
  vendor?: { id: string; name: string; category: string } | null;
  depositAmount?: number | null;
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
  item: (id: string) => [...budgetKeys.all, "item", id] as const,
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

async function fetchBudgetItem(id: string): Promise<BudgetItem> {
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

export function useBudgetItem(id: string) {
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

type NewBudgetItemData = {
  title: string;
  vendorId?: string | null;
  vendor?: { id: string; name: string; category: string } | null;
  totalAmount: number;
  depositAmount?: number | null;
  status: BudgetItemStatus;
};

export type BudgetSortKey = "title" | "vendor" | "status" | "amount" | "progress";
export type BudgetSortConfig = { key: BudgetSortKey; direction: "asc" | "desc" } | null;

const VALID_SORT_KEYS: BudgetSortKey[] = ["title", "vendor", "status", "amount", "progress"];

export function parseBudgetSortFromParams(searchParams: URLSearchParams): BudgetSortConfig {
  const sort = searchParams.get("sort");
  const order = searchParams.get("order");

  if (sort && VALID_SORT_KEYS.includes(sort as BudgetSortKey)) {
    return {
      key: sort as BudgetSortKey,
      direction: order === "desc" ? "desc" : "asc",
    };
  }
  return null;
}

// Status priority for sorting (lower = higher priority when ascending)
const STATUS_PRIORITY: Record<BudgetItemStatus, number> = {
  pending: 0,
  to_pay: 1,
  deposit_paid: 2,
  paid: 3,
};

function compareBudgetItems(a: BudgetItem, b: BudgetItem, sortConfig: NonNullable<BudgetSortConfig>): number {
  const { key, direction } = sortConfig;
  let comparison = 0;

  switch (key) {
    case "title":
      comparison = a.title.localeCompare(b.title);
      break;
    case "vendor":
      comparison = (a.vendor?.name ?? "").localeCompare(b.vendor?.name ?? "");
      break;
    case "status":
      comparison = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      break;
    case "amount":
      comparison = a.currentAmount - b.currentAmount;
      break;
    case "progress":
      comparison = a.percentage - b.percentage;
      break;
  }

  return direction === "asc" ? comparison : -comparison;
}

export function sortBudgetItems(items: BudgetItem[], sortConfig: BudgetSortConfig): BudgetItem[] {
  if (!sortConfig) return items;
  return [...items].sort((a, b) => compareBudgetItems(a, b, sortConfig));
}


export function useOptimisticBudgetUpdate() {
  const queryClient = useQueryClient();

  /**
   * Calculate the new status based on payment rules:
   * - If paid < depositAmount → null (no status change, just progress bar update)
   * - If paid >= depositAmount AND paid < totalAmount → "deposit_paid"
   * - If paid >= totalAmount → "paid"
   * - If no depositAmount set, any payment > 0 triggers "deposit_paid"
   */
  function calculateNewStatus(
    totalPaid: number,
    totalAmount: number,
    depositAmount: number | null | undefined
  ): BudgetItemStatus | null {
    // If paid >= total amount → "paid" (fully paid)
    if (totalAmount > 0 && totalPaid >= totalAmount) {
      return "paid";
    }

    // If no deposit amount is set, use old behavior: any payment triggers "deposit_paid"
    if (depositAmount === null || depositAmount === undefined || depositAmount <= 0) {
      if (totalPaid > 0) {
        return "deposit_paid";
      }
      return null; // No change if no payments
    }

    // If paid >= deposit amount → "deposit_paid"
    if (totalPaid >= depositAmount) {
      return "deposit_paid";
    }

    // If paid < deposit amount → no status change (just progress bar update)
    return null;
  }

  function recalculateItem(item: BudgetItem, updateStatus = false): BudgetItem {
    const currentAmount = item.payments.reduce((sum, p) => sum + p.amount, 0);
    const percentage = item.totalAmount > 0
      ? Math.round((currentAmount / item.totalAmount) * 100)
      : 0;

    let newStatus = item.status;
    if (updateStatus) {
      const calculatedStatus = calculateNewStatus(currentAmount, item.totalAmount, item.depositAmount);
      if (calculatedStatus !== null) {
        newStatus = calculatedStatus;
      }
    }

    return { ...item, currentAmount, percentage, status: newStatus };
  }

  function recalculateSummary(items: BudgetItem[]): Partial<BudgetSummaryData> {
    const totalPaid = items.reduce((sum, item) => sum + item.currentAmount, 0);
    const totalEstimated = items.reduce((sum, item) => sum + item.totalAmount, 0);
    return {
      totalPaid,
      totalEstimated,
      totalRemaining: totalEstimated - totalPaid,
    };
  }

  return {
    // Note: sortConfig parameter kept for API compatibility but no longer used
    // The component handles sorting via sortBudgetItems() after filtering
    addItem: (itemData: NewBudgetItemData, _sortConfig?: BudgetSortConfig) => {
      const tempId = `temp-${Date.now()}`;
      const newItem: BudgetItem = {
        id: tempId,
        title: itemData.title,
        vendorId: itemData.vendorId,
        vendor: itemData.vendor,
        depositAmount: itemData.depositAmount,
        totalAmount: itemData.totalAmount,
        currentAmount: 0,
        status: itemData.status,
        percentage: 0,
        payments: [],
      };

      // Update items list cache - append at end, component will sort for display
      queryClient.setQueryData<BudgetItemsResponse>(budgetKeys.items(), (old) => {
        if (!old) return { data: [newItem], total: 1 };

        return {
          ...old,
          data: [...old.data, newItem],
          total: old.total + 1,
        };
      });

      // Update summary cache
      queryClient.setQueryData<BudgetSummaryData>(budgetKeys.summary(), (old) => {
        if (!old) return old;
        return {
          ...old,
          totalEstimated: old.totalEstimated + itemData.totalAmount,
          totalRemaining: old.totalRemaining + itemData.totalAmount,
          itemCount: old.itemCount + 1,
        };
      });
    },

    updateItemStatus: (itemId: string, newStatus: BudgetItemStatus) => {
      queryClient.setQueryData<BudgetItemsResponse>(budgetKeys.items(), (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((item) =>
            item.id === itemId ? { ...item, status: newStatus } : item
          ),
        };
      });

      queryClient.setQueryData<BudgetItem>(budgetKeys.item(itemId), (old) => {
        if (!old) return old;
        return { ...old, status: newStatus };
      });
    },

    addPayment: (itemId: string, payment: Omit<Payment, "id">) => {
      const tempId = `temp-${Date.now()}`; // Temporary ID
      const newPayment: Payment = { ...payment, id: tempId };

      // Update single item cache
      queryClient.setQueryData<BudgetItem>(budgetKeys.item(itemId), (old) => {
        if (!old) return old;
        const updated = { ...old, payments: [...old.payments, newPayment] };
        return recalculateItem(updated, true);
      });

      // Update items list cache
      queryClient.setQueryData<BudgetItemsResponse>(budgetKeys.items(), (old) => {
        if (!old) return old;
        const updatedData = old.data.map((item) => {
          if (item.id !== itemId) return item;
          const updated = { ...item, payments: [...item.payments, newPayment] };
          return recalculateItem(updated, true);
        });
        return { ...old, data: updatedData };
      });

      // Update summary cache
      queryClient.setQueryData<BudgetSummaryData>(budgetKeys.summary(), (old) => {
        if (!old) return old;
        return { ...old, totalPaid: old.totalPaid + payment.amount, totalRemaining: old.totalRemaining - payment.amount };
      });
    },

    removePayment: (itemId: string, paymentId: string) => {
      let removedAmount = 0;

      // Update single item cache
      queryClient.setQueryData<BudgetItem>(budgetKeys.item(itemId), (old) => {
        if (!old) return old;
        const payment = old.payments.find((p) => p.id === paymentId);
        if (payment) removedAmount = payment.amount;
        const updated = { ...old, payments: old.payments.filter((p) => p.id !== paymentId) };
        return recalculateItem(updated, true);
      });

      // Update items list cache
      queryClient.setQueryData<BudgetItemsResponse>(budgetKeys.items(), (old) => {
        if (!old) return old;
        const updatedData = old.data.map((item) => {
          if (item.id !== itemId) return item;
          const payment = item.payments.find((p) => p.id === paymentId);
          if (payment && removedAmount === 0) removedAmount = payment.amount;
          const updated = { ...item, payments: item.payments.filter((p) => p.id !== paymentId) };
          return recalculateItem(updated, true);
        });
        return { ...old, data: updatedData };
      });

      // Update summary cache
      queryClient.setQueryData<BudgetSummaryData>(budgetKeys.summary(), (old) => {
        if (!old) return old;
        return { ...old, totalPaid: old.totalPaid - removedAmount, totalRemaining: old.totalRemaining + removedAmount };
      });
    },

    deleteItem: (itemId: string) => {
      let deletedItem: BudgetItem | null = null;

      // Update items list cache - remove the item
      queryClient.setQueryData<BudgetItemsResponse>(budgetKeys.items(), (old) => {
        if (!old) return old;
        deletedItem = old.data.find((item) => item.id === itemId) ?? null;
        return {
          ...old,
          data: old.data.filter((item) => item.id !== itemId),
          total: old.total - 1,
        };
      });

      // Remove single item cache
      queryClient.removeQueries({ queryKey: budgetKeys.item(itemId) });

      // Update summary cache
      if (deletedItem) {
        queryClient.setQueryData<BudgetSummaryData>(budgetKeys.summary(), (old) => {
          if (!old || !deletedItem) return old;
          return {
            ...old,
            totalEstimated: old.totalEstimated - deletedItem.totalAmount,
            totalPaid: old.totalPaid - deletedItem.currentAmount,
            totalRemaining: old.totalRemaining - (deletedItem.totalAmount - deletedItem.currentAmount),
            itemCount: old.itemCount - 1,
          };
        });
      }
    },
  };
}
