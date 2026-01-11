import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  findBudgetItemsByWedding,
  findWeddingsByOrganizer,
  transformBudgetItemForResponse,
} from "@junea/database";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return NextResponse.json({ data: [], total: 0 });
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
      ...item,
      currentAmount: paidAmount,
      totalAmount,
      percentage,
    };
  });

  return NextResponse.json({
    data: itemsWithCalculatedAmounts.map(transformBudgetItemForResponse),
    total: itemsWithCalculatedAmounts.length,
  });
}
