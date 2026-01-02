import { NextResponse } from "next/server";
import { fetchBudgetItemByIdServer } from "@/lib/budget-queries";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const budgetItemId = parseInt(id, 10);

  if (isNaN(budgetItemId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const item = await fetchBudgetItemByIdServer(budgetItemId);

  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(item);
}
