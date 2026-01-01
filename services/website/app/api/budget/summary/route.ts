import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  getBudgetSummary,
  findWeddingsByOrganizer,
} from "@junea/database";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return NextResponse.json({
      totalEstimated: 0,
      totalPaid: 0,
      totalRemaining: 0,
      itemCount: 0,
    });
  }

  const weddingId = weddings[0].id;

  const summary = await getBudgetSummary(db, weddingId);

  return NextResponse.json(summary);
}
