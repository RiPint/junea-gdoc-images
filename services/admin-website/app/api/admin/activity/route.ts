import { NextResponse } from "next/server";
import { getDatabase, sql } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  // Weddings created per day (last 30 days)
  const weddingActivity = await db.execute<{ date: string; count: number }>(
    sql`
      SELECT date_trunc('day', created_at)::date::text as date, count(*)::int as count
      FROM weddings
      WHERE deleted_at IS NULL AND created_at >= now() - interval '30 days'
      GROUP BY date_trunc('day', created_at)
      ORDER BY date
    `
  );

  // RSVPs per day (last 30 days)
  const rsvpActivity = await db.execute<{ date: string; count: number }>(
    sql`
      SELECT date_trunc('day', created_at)::date::text as date, count(*)::int as count
      FROM rsvp_history
      WHERE deleted_at IS NULL AND created_at >= now() - interval '30 days'
      GROUP BY date_trunc('day', created_at)
      ORDER BY date
    `
  );

  return NextResponse.json({
    weddings: weddingActivity,
    rsvps: rsvpActivity,
  });
}
