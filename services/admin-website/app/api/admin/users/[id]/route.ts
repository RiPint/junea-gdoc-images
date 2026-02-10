import { NextResponse } from "next/server";
import { getDatabase, sql, encodeId } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDatabase();

  const weddings = await db.execute<{
    id: number;
    name: string;
    wedding_date: string | null;
    created_at: string;
    guest_count: number;
    budget_total: number;
  }>(
    sql`
      SELECT w.id,
             w.name,
             w.wedding_date::text,
             w.created_at::text,
             coalesce(g.guest_count, 0)::int as guest_count,
             coalesce(b.budget_total, 0)::float as budget_total
      FROM weddings w
      LEFT JOIN (
        SELECT wedding_id, count(*)::int as guest_count
        FROM guests
        WHERE deleted_at IS NULL
        GROUP BY wedding_id
      ) g ON g.wedding_id = w.id
      LEFT JOIN (
        SELECT wedding_id, sum(estimated_amount)::float as budget_total
        FROM budget_items
        WHERE deleted_at IS NULL
        GROUP BY wedding_id
      ) b ON b.wedding_id = w.id
      WHERE w.deleted_at IS NULL AND w.organizer_id = ${id}
      ORDER BY w.created_at DESC
    `
  );

  const firstWedding = weddings.length > 0
    ? weddings.reduce((earliest, w) =>
        w.created_at < earliest.created_at ? w : earliest
      ).created_at
    : null;

  return NextResponse.json({
    organizerId: id,
    weddingCount: weddings.length,
    firstWedding,
    weddings: weddings.map((w) => ({ ...w, id: encodeId(w.id) })),
  });
}
