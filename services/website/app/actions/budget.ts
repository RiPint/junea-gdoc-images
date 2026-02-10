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
import { getDefaultStatus, calculateNewStatus } from "@/lib/budget-status";
import {
  createBudgetItemSchema,
  createBudgetItemWithDepositSchema,
  updateBudgetItemSchema,
  createPaymentSchema,
} from "@/lib/validation";

export async function createBudgetItem(input: {
  title: string;
  vendorId?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  notes?: string;
  dueDate?: Date;
}) {
  const parsed = createBudgetItemSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const numericVendorId = data.vendorId ? decodeId(data.vendorId) : null;

  const newItem: NewBudgetItem = {
    weddingId,
    title: data.title,
    vendorId: numericVendorId,
    estimatedAmount: data.estimatedAmount,
    status: data.status ?? getDefaultStatus(data.estimatedAmount),
    notes: data.notes,
    dueDate: data.dueDate,
  };

  const item = await dbCreateBudgetItem(db, newItem);

  return { ...item, id: encodeId(item.id) };
}

export async function createBudgetItemWithDeposit(input: {
  title: string;
  vendorId?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  depositAmount?: number;
}) {
  const parsed = createBudgetItemWithDepositSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const numericVendorId = data.vendorId ? decodeId(data.vendorId) : null;

  const newItem: NewBudgetItem = {
    weddingId,
    title: data.title,
    vendorId: numericVendorId,
    estimatedAmount: data.estimatedAmount,
    depositAmount: data.depositAmount,
    status: data.status ?? getDefaultStatus(data.estimatedAmount),
  };

  const item = await dbCreateBudgetItem(db, newItem);

  return { ...item, id: encodeId(item.id) };
}

export async function updateBudgetItem(id: string, input: {
  title?: string;
  vendorId?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  notes?: string;
  dueDate?: Date;
  depositAmount?: number;
}) {
  const parsed = updateBudgetItemSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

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

  const numericVendorId = data.vendorId !== undefined
    ? (data.vendorId ? decodeId(data.vendorId) : null)
    : undefined;

  const item = await dbUpdateBudgetItem(db, numericId, {
    title: data.title,
    vendorId: numericVendorId,
    estimatedAmount: data.estimatedAmount,
    depositAmount: data.depositAmount,
    status: data.status,
    notes: data.notes,
    dueDate: data.dueDate,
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

export async function addPayment(input: {
  budgetItemId: string;
  amount: number;
  paidAt?: Date;
  method?: string;
  reference?: string;
  notes?: string;
}) {
  const parsed = createPaymentSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericBudgetItemId = decodeId(data.budgetItemId);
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
    amount: data.amount,
    paidAt: data.paidAt ?? new Date(),
    method: data.method,
    reference: data.reference,
    notes: data.notes,
  };

  const payment = await dbCreatePayment(db, newPayment);

  // Calculate new total paid and update status if needed
  const currentPaid = budgetItem.payments.reduce((sum, p) => sum + p.amount, 0);
  const newTotalPaid = currentPaid + data.amount;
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
