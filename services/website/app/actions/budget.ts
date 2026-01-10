"use server";

import {
  getDatabase,
  findBudgetItemById,
  createBudgetItem as dbCreateBudgetItem,
  updateBudgetItem as dbUpdateBudgetItem,
  softDeleteBudgetItem,
  createPayment as dbCreatePayment,
  softDeletePayment,
  type NewBudgetItem,
  type NewPayment,
  type BudgetItemStatus,
} from "@junea/database";
import { getWeddingId, getOrCreateWeddingId } from "@/lib/wedding";

type CreateBudgetItemInput = {
  title: string;
  vendor?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  notes?: string;
  dueDate?: Date;
};

type CreateBudgetItemWithDepositInput = {
  title: string;
  vendor?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  depositAmount?: number;
};

type UpdateBudgetItemInput = Partial<CreateBudgetItemInput>;

type CreatePaymentInput = {
  budgetItemId: number;
  amount: number;
  paidAt?: Date;
  method?: string;
  reference?: string;
  notes?: string;
};

export async function createBudgetItem(input: CreateBudgetItemInput) {
  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const newItem: NewBudgetItem = {
    weddingId,
    title: input.title,
    vendor: input.vendor,
    estimatedAmount: input.estimatedAmount,
    status: input.status ?? "pending",
    notes: input.notes,
    dueDate: input.dueDate,
  };

  const item = await dbCreateBudgetItem(db, newItem);

  return item;
}

export async function createBudgetItemWithDeposit(input: CreateBudgetItemWithDepositInput) {
  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const newItem: NewBudgetItem = {
    weddingId,
    title: input.title,
    vendor: input.vendor,
    estimatedAmount: input.estimatedAmount,
    status: input.status ?? "pending",
  };

  const item = await dbCreateBudgetItem(db, newItem);

  // If a deposit amount is provided, create a payment record
  if (input.depositAmount && input.depositAmount > 0) {
    const newPayment: NewPayment = {
      budgetItemId: item.id,
      amount: input.depositAmount,
      paidAt: new Date(),
    };

    await dbCreatePayment(db, newPayment);
  }

  return item;
}

export async function updateBudgetItem(id: number, input: UpdateBudgetItemInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const existingItem = await findBudgetItemById(db, id);

  if (!existingItem || existingItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  const item = await dbUpdateBudgetItem(db, id, {
    title: input.title,
    vendor: input.vendor,
    estimatedAmount: input.estimatedAmount,
    status: input.status,
    notes: input.notes,
    dueDate: input.dueDate,
  });

  return item;
}

export async function deleteBudgetItem(id: number) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const existingItem = await findBudgetItemById(db, id);

  if (!existingItem || existingItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  const item = await softDeleteBudgetItem(db, id);

  return item;
}

function calculateNewStatus(
  totalPaid: number,
  estimatedAmount: number | null
): BudgetItemStatus {
  if (!estimatedAmount || estimatedAmount <= 0) {
    return totalPaid > 0 ? "deposit_paid" : "to_pay";
  }

  const percentage = (totalPaid / estimatedAmount) * 100;

  if (percentage >= 100) {
    return "paid";
  } else if (totalPaid > 0) {
    return "deposit_paid";
  } else {
    return "to_pay";
  }
}

export async function addPayment(input: CreatePaymentInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const budgetItem = await findBudgetItemById(db, input.budgetItemId);

  if (!budgetItem || budgetItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  const newPayment: NewPayment = {
    budgetItemId: input.budgetItemId,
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
  const newStatus = calculateNewStatus(newTotalPaid, budgetItem.estimatedAmount);

  if (newStatus !== budgetItem.status) {
    await dbUpdateBudgetItem(db, input.budgetItemId, { status: newStatus });
  }

  return payment;
}

export async function deletePayment(id: number, budgetItemId: number) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const budgetItem = await findBudgetItemById(db, budgetItemId);

  if (!budgetItem || budgetItem.weddingId !== weddingId) {
    throw new Error("Budget item not found");
  }

  // Find the payment being deleted to get its amount
  const paymentToDelete = budgetItem.payments.find((p) => p.id === id);
  const deletedAmount = paymentToDelete?.amount ?? 0;

  const payment = await softDeletePayment(db, id);

  // Calculate new total paid and update status if needed
  const currentPaid = budgetItem.payments.reduce((sum, p) => sum + p.amount, 0);
  const newTotalPaid = currentPaid - deletedAmount;
  const newStatus = calculateNewStatus(newTotalPaid, budgetItem.estimatedAmount);

  if (newStatus !== budgetItem.status) {
    await dbUpdateBudgetItem(db, budgetItemId, { status: newStatus });
  }

  return payment;
}
