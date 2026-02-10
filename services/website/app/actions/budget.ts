"use server";

import {
  getDatabase,
  findBudgetItemById,
  createBudgetItem as dbCreateBudgetItem,
  updateBudgetItem as dbUpdateBudgetItem,
  softDeleteBudgetItem,
  createPayment as dbCreatePayment,
  softDeletePayment,
  softDeletePaymentsByBudgetItem,
  decodeId,
  encodeId,
  type NewBudgetItem,
  type NewPayment,
  type BudgetItemStatus,
} from "@junea/database";
import { getWeddingId, getOrCreateWeddingId } from "@/lib/wedding";

type CreateBudgetItemInput = {
  title: string;
  vendorId?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  notes?: string;
  dueDate?: Date;
};

type CreateBudgetItemWithDepositInput = {
  title: string;
  vendorId?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  depositAmount?: number;
};

type UpdateBudgetItemInput = Partial<CreateBudgetItemInput> & {
  depositAmount?: number;
};

type CreatePaymentInput = {
  budgetItemId: string;
  amount: number;
  paidAt?: Date;
  method?: string;
  reference?: string;
  notes?: string;
};

/**
 * Determine the default status for a new budget item based on amounts:
 * - If no estimatedAmount is set → "pending" (Devis en attente)
 * - If estimatedAmount is set → "to_pay" (A regler)
 */
export function getDefaultStatus(estimatedAmount?: number): BudgetItemStatus {
  const hasAmount = estimatedAmount !== undefined && estimatedAmount > 0;
  return hasAmount ? "to_pay" : "pending";
}

export async function createBudgetItem(input: CreateBudgetItemInput) {
  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const numericVendorId = input.vendorId ? decodeId(input.vendorId) : null;

  const newItem: NewBudgetItem = {
    weddingId,
    title: input.title,
    vendorId: numericVendorId,
    estimatedAmount: input.estimatedAmount,
    status: input.status ?? getDefaultStatus(input.estimatedAmount),
    notes: input.notes,
    dueDate: input.dueDate,
  };

  const item = await dbCreateBudgetItem(db, newItem);

  return { ...item, id: encodeId(item.id) };
}

export async function createBudgetItemWithDeposit(input: CreateBudgetItemWithDepositInput) {
  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const numericVendorId = input.vendorId ? decodeId(input.vendorId) : null;

  const newItem: NewBudgetItem = {
    weddingId,
    title: input.title,
    vendorId: numericVendorId,
    estimatedAmount: input.estimatedAmount,
    depositAmount: input.depositAmount,
    status: input.status ?? getDefaultStatus(input.estimatedAmount),
  };

  const item = await dbCreateBudgetItem(db, newItem);

  return { ...item, id: encodeId(item.id) };
}

export async function updateBudgetItem(id: string, input: UpdateBudgetItemInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid budget item ID");
  }

  const db = getDatabase();

  const existingItem = await findBudgetItemById(db, numericId);

  if (!existingItem || existingItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  const numericVendorId = input.vendorId !== undefined
    ? (input.vendorId ? decodeId(input.vendorId) : null)
    : undefined;

  const item = await dbUpdateBudgetItem(db, numericId, {
    title: input.title,
    vendorId: numericVendorId,
    estimatedAmount: input.estimatedAmount,
    depositAmount: input.depositAmount,
    status: input.status,
    notes: input.notes,
    dueDate: input.dueDate,
  });

  return { ...item, id: encodeId(item.id) };
}

export async function deleteBudgetItem(id: string) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid budget item ID");
  }

  const db = getDatabase();

  const existingItem = await findBudgetItemById(db, numericId);

  if (!existingItem || existingItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  // Soft delete all payments associated with this budget item first
  await softDeletePaymentsByBudgetItem(db, numericId);

  // Then soft delete the budget item itself
  const item = await softDeleteBudgetItem(db, numericId);

  return { ...item, id: encodeId(item.id) };
}

/**
 * Calculate the new status based on payment rules:
 * - If paid >= totalAmount → "paid"
 * - If paid >= depositAmount AND paid < totalAmount → "deposit_paid"
 * - If paid < depositAmount → null (no status change)
 * - If no depositAmount set, any payment > 0 triggers "deposit_paid"
 */
export function calculateNewStatus(
  totalPaid: number,
  totalAmount: number | null,
  depositAmount: number | null
): BudgetItemStatus | null {
  // If paid >= total amount → "paid" (fully paid)
  if (totalAmount && totalAmount > 0 && totalPaid >= totalAmount) {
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

export async function addPayment(input: CreatePaymentInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericBudgetItemId = decodeId(input.budgetItemId);
  if (numericBudgetItemId === null) {
    throw new Error("Invalid budget item ID");
  }

  const db = getDatabase();

  const budgetItem = await findBudgetItemById(db, numericBudgetItemId);

  if (!budgetItem || budgetItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  const newPayment: NewPayment = {
    budgetItemId: numericBudgetItemId,
    amount: input.amount,
    paidAt: input.paidAt ?? new Date(),
    method: input.method,
    reference: input.reference,
    notes: input.notes,
  };

  const payment = await dbCreatePayment(db, newPayment);

  // Calculate new total paid and update status if needed
  const currentPaid = budgetItem.payments.reduce((sum, p) => sum + p.amount, 0);
  const newTotalPaid = currentPaid + input.amount;
  const newStatus = calculateNewStatus(newTotalPaid, budgetItem.estimatedAmount, budgetItem.depositAmount);

  if (newStatus !== null && newStatus !== budgetItem.status) {
    await dbUpdateBudgetItem(db, numericBudgetItemId, { status: newStatus });
  }

  return {
    ...payment,
    id: encodeId(payment.id),
    budgetItemId: encodeId(payment.budgetItemId),
  };
}

export async function deletePayment(id: string, budgetItemId: string) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  const numericBudgetItemId = decodeId(budgetItemId);
  if (numericId === null || numericBudgetItemId === null) {
    throw new Error("Invalid ID");
  }

  const db = getDatabase();

  const budgetItem = await findBudgetItemById(db, numericBudgetItemId);

  if (!budgetItem || budgetItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  // Find the payment being deleted to get its amount
  const paymentToDelete = budgetItem.payments.find((p) => p.id === numericId);
  const deletedAmount = paymentToDelete?.amount ?? 0;

  const payment = await softDeletePayment(db, numericId);

  // Calculate new total paid and update status if needed
  const currentPaid = budgetItem.payments.reduce((sum, p) => sum + p.amount, 0);
  const newTotalPaid = currentPaid - deletedAmount;
  const newStatus = calculateNewStatus(newTotalPaid, budgetItem.estimatedAmount, budgetItem.depositAmount);

  if (newStatus !== null && newStatus !== budgetItem.status) {
    await dbUpdateBudgetItem(db, numericBudgetItemId, { status: newStatus });
  }

  return {
    ...payment,
    id: encodeId(payment.id),
    budgetItemId: encodeId(payment.budgetItemId),
  };
}
