import { NextResponse } from "next/server";
import { getDatabase, sql, encodeId } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const weddings = await db.execute<{
    id: number;
    name: string;
    organizer_id: string | null;
    wedding_date: string | null;
    location: string | null;
    created_at: string;
    guest_count: number;
    budget_total: number;
    contribution_total: number;
  }>(
    sql`
      SELECT
        w.id,
        w.name,
        w.organizer_id,
        w.wedding_date::text,
        w.location,
        w.created_at::text,
        coalesce(g.cnt, 0)::int AS guest_count,
        coalesce(b.total, 0)::float AS budget_total,
        coalesce(c.total, 0)::float AS contribution_total
      FROM weddings w
      LEFT JOIN (
        SELECT wedding_id, count(*) AS cnt
        FROM guests
        WHERE deleted_at IS NULL
        GROUP BY wedding_id
      ) g ON g.wedding_id = w.id
      LEFT JOIN (
        SELECT wedding_id, sum(estimated_amount) AS total
        FROM budget_items
        WHERE deleted_at IS NULL
        GROUP BY wedding_id
      ) b ON b.wedding_id = w.id
      LEFT JOIN (
        SELECT p.wedding_id, sum(pc.amount) AS total
        FROM pot_contributions pc
        JOIN pots p ON p.id = pc.pot_id
        WHERE pc.payment_status = 'completed'
        GROUP BY p.wedding_id
      ) c ON c.wedding_id = w.id
      WHERE w.deleted_at IS NULL
      ORDER BY w.created_at DESC
    `
  );

  return NextResponse.json(weddings.map((w) => ({ ...w, id: encodeId(w.id) })));
}
