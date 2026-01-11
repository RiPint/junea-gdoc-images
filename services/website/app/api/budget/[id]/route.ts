import { NextResponse } from "next/server";
import { decodeId } from "@junea/database";
import { fetchBudgetItemByIdServer } from "@/lib/budget-queries";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const budgetItemId = decodeId(id);

  if (budgetItemId === null) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const item = await fetchBudgetItemByIdServer(budgetItemId);

  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(item);
}
