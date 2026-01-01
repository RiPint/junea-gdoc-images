"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  findWeddingsByOrganizer,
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

type CreateBudgetItemInput = {
  title: string;
  vendor?: string;
  estimatedAmount?: number;
  status?: BudgetItemStatus;
  notes?: string;
  dueDate?: Date;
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

async function getWeddingId(): Promise<number | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return null;
  }

  return weddings[0].id;
}

async function getOrCreateWeddingId(): Promise<number | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length > 0) {
    return weddings[0].id;
  }

  // Auto-create a wedding for the user
  const { createWedding } = await import("@junea/database");
  const wedding = await createWedding(db, {
    name: `${session.user.name || "My"}'s Wedding`,
    organizerId: session.user.id,
  });

  return wedding.id;
}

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

  revalidatePath("/budget");
  revalidatePath("/en/budget");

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

  revalidatePath("/budget");
  revalidatePath("/en/budget");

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

  revalidatePath("/budget");
  revalidatePath("/en/budget");

  return item;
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

  revalidatePath("/budget");
  revalidatePath("/en/budget");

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

  const payment = await softDeletePayment(db, id);

  revalidatePath("/budget");
  revalidatePath("/en/budget");

  return payment;
}
