import { eq, and, sql } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export function findContributionsByPot(db: Database, potId: number) {
  return db.query.potContributions.findMany({
    where: (contributions, { eq }) => eq(contributions.potId, potId),
    orderBy: (contributions, { desc }) => [desc(contributions.createdAt)],
  });
}

export async function createContribution(
  db: Database,
  input: typeof schema.potContributions.$inferInsert
) {
  const [contribution] = await db
    .insert(schema.potContributions)
    .values(input)
    .returning();
  return contribution;
}

export async function updateContributionStatus(
  db: Database,
  id: number,
  status: string,
  paidAt?: Date
) {
  const updateData: Record<string, unknown> = { paymentStatus: status };
  if (paidAt) updateData.paidAt = paidAt;

  const [contribution] = await db
    .update(schema.potContributions)
    .set(updateData)
    .where(eq(schema.potContributions.id, id))
    .returning();
  return contribution;
}

export async function updateContributionTransactionId(
  db: Database,
  id: number,
  whaTransactionId: string
) {
  const [contribution] = await db
    .update(schema.potContributions)
    .set({ whaTransactionId })
    .where(eq(schema.potContributions.id, id))
    .returning();
  return contribution;
}

export async function getContributionStats(db: Database, potId: number) {
  const result = await db
    .select({
      totalAmount: sql<number>`coalesce(sum(${schema.potContributions.amount}), 0)`,
      count: sql<number>`count(*)::int`,
    })
    .from(schema.potContributions)
    .where(
      and(
        eq(schema.potContributions.potId, potId),
        eq(schema.potContributions.paymentStatus, "completed")
      )
    );
  return result[0] ?? { totalAmount: 0, count: 0 };
}
