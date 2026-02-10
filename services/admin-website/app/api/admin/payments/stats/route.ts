import { NextResponse } from "next/server";
import { getDatabase, sql } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const [completed] = await db.execute<{ total: number; count: number }>(
    sql`SELECT coalesce(sum(amount), 0)::float as total, count(*)::int as count FROM pot_contributions WHERE payment_status = 'completed'`
  );
  const [pending] = await db.execute<{ total: number; count: number }>(
    sql`SELECT coalesce(sum(amount), 0)::float as total, count(*)::int as count FROM pot_contributions WHERE payment_status = 'pending'`
  );
  const [pots] = await db.execute<{ count: number }>(
    sql`SELECT count(DISTINCT pot_id)::int as count FROM pot_contributions`
  );

  return NextResponse.json({
    totalCompleted: completed.total,
    totalPending: pending.total,
    countCompleted: completed.count,
    countPending: pending.count,
    potCount: pots.count,
  });
}
