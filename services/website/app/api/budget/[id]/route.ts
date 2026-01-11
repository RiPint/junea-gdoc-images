import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  decodeId,
  findBudgetItemById,
  findWeddingsByOrganizer,
  transformBudgetItemForResponse,
} from "@junea/database";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const budgetItemId = decodeId(id);

  if (budgetItemId === null) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = getDatabase();

  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const weddingId = weddings[0].id;

  const item = await findBudgetItemById(db, budgetItemId);

  if (!item || item.weddingId !== weddingId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(transformBudgetItemForResponse(item));
}
