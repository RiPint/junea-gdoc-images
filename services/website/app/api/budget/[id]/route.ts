import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  findBudgetItemById,
  findWeddingsByOrganizer,
} from "@junea/database";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const budgetItemId = parseInt(id, 10);

  if (isNaN(budgetItemId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = getDatabase();

  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const item = await findBudgetItemById(db, budgetItemId);

  if (!item || item.weddingId !== weddings[0].id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const paidAmount = item.payments.reduce(
    (sum, payment) => sum + payment.amount,
    0
  );
  const totalAmount = item.estimatedAmount ?? 0;
  const percentage =
    totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;

  return NextResponse.json({
    ...item,
    currentAmount: paidAmount,
    totalAmount,
    percentage,
  });
}
