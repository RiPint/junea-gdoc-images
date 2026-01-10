import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export function findPaymentById(db: Database, id: number) {
  return db.query.payments.findFirst({
    where: (payments, { eq, isNull, and }) =>
      and(eq(payments.id, id), isNull(payments.deletedAt)),
    with: {
      budgetItem: true,
    },
  });
}

export function findPaymentsByBudgetItem(db: Database, budgetItemId: number) {
  return db.query.payments.findMany({
    where: (payments, { eq, isNull, and }) =>
      and(eq(payments.budgetItemId, budgetItemId), isNull(payments.deletedAt)),
    orderBy: (payments, { desc }) => [desc(payments.paidAt)],
  });
}

export async function createPayment(
  db: Database,
  input: typeof schema.payments.$inferInsert
) {
  const [payment] = await db
    .insert(schema.payments)
    .values(input)
    .returning();

  return payment;
}

export async function updatePayment(
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.payments.$inferInsert, "id" | "createdAt">>
) {
  const [payment] = await db
    .update(schema.payments)
    .set(input)
    .where(eq(schema.payments.id, id))
    .returning();

  return payment;
}

export async function softDeletePayment(db: Database, id: number) {
  const [payment] = await db
    .update(schema.payments)
    .set({ deletedAt: new Date() })
    .where(eq(schema.payments.id, id))
    .returning();

  return payment;
}

export async function softDeletePaymentsByBudgetItem(db: Database, budgetItemId: number) {
  const payments = await db
    .update(schema.payments)
    .set({ deletedAt: new Date() })
    .where(eq(schema.payments.budgetItemId, budgetItemId))
    .returning();

  return payments;
}
