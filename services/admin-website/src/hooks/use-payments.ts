import { useQuery } from "@tanstack/react-query";

type PaymentContribution = {
  id: string;
  contributorName: string;
  contributorEmail: string;
  amount: number;
  paymentStatus: string;
  whaTransactionId: string | null;
  createdAt: string;
  paidAt: string | null;
  weddingName: string;
  weddingId: string;
};

type PaymentsStats = {
  totalCompleted: number;
  totalPending: number;
  countCompleted: number;
  countPending: number;
  potCount: number;
};

export const paymentKeys = {
  all: ["payments"] as const,
  list: (status?: string) => [...paymentKeys.all, "list", status] as const,
  stats: () => [...paymentKeys.all, "stats"] as const,
};

async function fetchPaymentsList(status?: string): Promise<PaymentContribution[]> {
  const params = status ? `?status=${status}` : "";
  const response = await fetch(`/api/admin/payments${params}`);
  if (!response.ok) throw new Error("Failed to fetch payments");
  return response.json();
}

async function fetchPaymentsStats(): Promise<PaymentsStats> {
  const response = await fetch("/api/admin/payments/stats");
  if (!response.ok) throw new Error("Failed to fetch payment stats");
  return response.json();
}

export function usePaymentsList(status?: string) {
  return useQuery({
    queryKey: paymentKeys.list(status),
    queryFn: () => fetchPaymentsList(status),
  });
}

export function usePaymentsStats() {
  return useQuery({
    queryKey: paymentKeys.stats(),
    queryFn: fetchPaymentsStats,
  });
}
