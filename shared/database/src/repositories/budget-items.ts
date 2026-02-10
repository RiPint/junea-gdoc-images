import { eq, isNull, and, sql } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export function findBudgetItemById(db: Database, id: number) {
  return db.query.budgetItems.findFirst({
    where: (budgetItems, { eq, isNull, and }) =>
      and(eq(budgetItems.id, id), isNull(budgetItems.deletedAt)),
    with: {
      vendor: true,
      payments: {
        where: (payments, { isNull }) => isNull(payments.deletedAt),
        orderBy: (payments, { desc }) => [desc(payments.paidAt)],
      },
    },
  });
}

export function findBudgetItemsByWedding(db: Database, weddingId: number) {
  return db.query.budgetItems.findMany({
    where: (budgetItems, { eq, isNull, and }) =>
      and(eq(budgetItems.weddingId, weddingId), isNull(budgetItems.deletedAt)),
    orderBy: (budgetItems, { asc }) => [asc(budgetItems.title)],
    with: {
      vendor: true,
      payments: {
        where: (payments, { isNull }) => isNull(payments.deletedAt),
        orderBy: (payments, { desc }) => [desc(payments.paidAt)],
      },
    },
  });
}

export async function createBudgetItem(
  db: Database,
  input: typeof schema.budgetItems.$inferInsert
) {
  const [budgetItem] = await db
    .insert(schema.budgetItems)
    .values(input)
    .returning();

  return budgetItem;
}

export async function updateBudgetItem(
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.budgetItems.$inferInsert, "id" | "createdAt">>
) {
  const [budgetItem] = await db
    .update(schema.budgetItems)
    .set(input)
    .where(eq(schema.budgetItems.id, id))
    .returning();

  return budgetItem;
}

export async function softDeleteBudgetItem(db: Database, id: number) {
  const [budgetItem] = await db
    .update(schema.budgetItems)
    .set({ deletedAt: new Date() })
    .where(eq(schema.budgetItems.id, id))
    .returning();

  return budgetItem;
}

export type BudgetSummary = {
  totalEstimated: number;
  totalPaid: number;
  totalRemaining: number;
  itemCount: number;
};

export async function getBudgetSummary(
  db: Database,
  weddingId: number
): Promise<BudgetSummary> {
  const result = await db
    .select({
      totalEstimated: sql<number>`COALESCE(SUM(${schema.budgetItems.estimatedAmount}), 0)`,
      itemCount: sql<number>`COUNT(*)`,
    })
    .from(schema.budgetItems)
    .where(
      and(
        eq(schema.budgetItems.weddingId, weddingId),
        isNull(schema.budgetItems.deletedAt)
      )
    );

  const paymentsResult = await db
    .select({
      totalPaid: sql<number>`COALESCE(SUM(${schema.payments.amount}), 0)`,
    })
    .from(schema.payments)
    .innerJoin(
      schema.budgetItems,
      eq(schema.payments.budgetItemId, schema.budgetItems.id)
    )
    .where(
      and(
        eq(schema.budgetItems.weddingId, weddingId),
        isNull(schema.budgetItems.deletedAt),
        isNull(schema.payments.deletedAt)
      )
    );

  const totalEstimated = Number(result[0]?.totalEstimated ?? 0);
  const totalPaid = Number(paymentsResult[0]?.totalPaid ?? 0);

  return {
    totalEstimated,
    totalPaid,
    totalRemaining: totalEstimated - totalPaid,
    itemCount: Number(result[0]?.itemCount ?? 0),
  };
}
