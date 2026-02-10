import { NextResponse } from "next/server";
import { getDatabase, sql } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const [weddingCount] = await db.execute<{ count: number }>(
    sql`SELECT count(*)::int as count FROM weddings WHERE deleted_at IS NULL`
  );
  const [guestCount] = await db.execute<{ count: number }>(
    sql`SELECT count(*)::int as count FROM guests WHERE deleted_at IS NULL`
  );
  const [rsvpAccepted] = await db.execute<{ count: number }>(
    sql`SELECT count(*)::int as count FROM guests WHERE deleted_at IS NULL AND attendance_status = 'rsvp_accepted'`
  );
  const [contributionStats] = await db.execute<{ total: number; count: number }>(
    sql`SELECT coalesce(sum(amount), 0)::float as total, count(*)::int as count FROM pot_contributions WHERE payment_status = 'completed'`
  );

  return NextResponse.json({
    weddings: weddingCount.count,
    guests: guestCount.count,
    rsvpAccepted: rsvpAccepted.count,
    contributionsTotal: contributionStats.total,
    contributionsCount: contributionStats.count,
  });
}
