import { auth } from "@/lib/auth";
import {
  getDatabase,
  findBudgetItemById,
  findBudgetItemsByWedding,
  findWeddingsByOrganizer,
  getBudgetSummary,
  encodeId,
} from "@junea/database";
import type { BudgetItem, BudgetItemsResponse, BudgetSummaryData } from "@/hooks/use-budget";

export async function fetchBudgetItemsServer(): Promise<BudgetItemsResponse> {
  const session = await auth();

  if (!session?.user?.id) {
    return { data: [], total: 0 };
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return { data: [], total: 0 };
  }

  const weddingId = weddings[0].id;
  const items = await findBudgetItemsByWedding(db, weddingId);

  const itemsWithCalculatedAmounts = items.map((item) => {
    const paidAmount = item.payments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );
    const totalAmount = item.estimatedAmount ?? 0;
    const percentage =
      totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;

    return {
      id: encodeId(item.id),
      title: item.title,
      vendorId: item.vendorId ? encodeId(item.vendorId) : null,
      vendor: item.vendor ? {
        id: encodeId(item.vendor.id),
        name: item.vendor.name,
        category: item.vendor.category,
      } : null,
      depositAmount: item.depositAmount,
      currentAmount: paidAmount,
      totalAmount,
      status: item.status,
      percentage,
      payments: item.payments.map((payment) => ({
        id: encodeId(payment.id),
        budgetItemId: encodeId(payment.budgetItemId),
        amount: payment.amount,
        paidAt: payment.paidAt.toISOString(),
        method: payment.method,
        reference: payment.reference,
        notes: payment.notes,
      })),
    };
  });

  return {
    data: itemsWithCalculatedAmounts,
    total: itemsWithCalculatedAmounts.length,
  };
}

export async function fetchBudgetSummaryServer(): Promise<BudgetSummaryData> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      totalEstimated: 0,
      totalPaid: 0,
      totalRemaining: 0,
      itemCount: 0,
    };
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return {
      totalEstimated: 0,
      totalPaid: 0,
      totalRemaining: 0,
      itemCount: 0,
    };
  }

  const weddingId = weddings[0].id;
  return getBudgetSummary(db, weddingId);
}

export async function fetchBudgetItemByIdServer(id: number): Promise<BudgetItem | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const db = getDatabase();
  const item = await findBudgetItemById(db, id);

  if (!item) {
    return null;
  }

  const paidAmount = item.payments.reduce(
    (sum, payment) => sum + payment.amount,
    0
  );
  const totalAmount = item.estimatedAmount ?? 0;
  const percentage =
    totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;

  return {
    id: encodeId(item.id),
    title: item.title,
    vendorId: item.vendorId ? encodeId(item.vendorId) : null,
    vendor: item.vendor ? {
      id: encodeId(item.vendor.id),
      name: item.vendor.name,
      category: item.vendor.category,
    } : null,
    depositAmount: item.depositAmount,
    currentAmount: paidAmount,
    totalAmount,
    status: item.status,
    percentage,
    payments: item.payments.map((payment) => ({
      id: encodeId(payment.id),
      budgetItemId: encodeId(payment.budgetItemId),
      amount: payment.amount,
      paidAt: payment.paidAt.toISOString(),
      method: payment.method,
      reference: payment.reference,
      notes: payment.notes,
    })),
  };
}
