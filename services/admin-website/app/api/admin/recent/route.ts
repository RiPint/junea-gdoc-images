import { NextResponse } from "next/server";
import { getDatabase, sql, encodeId } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  // Recent weddings
  const recentWeddings = await db.execute<{
    id: number;
    name: string;
    created_at: string;
    organizer_id: string | null;
  }>(
    sql`
      SELECT id, name, created_at::text, organizer_id
      FROM weddings
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT 10
    `
  );

  // Recent contributions
  const recentContributions = await db.execute<{
    id: number;
    contributor_name: string;
    amount: number;
    payment_status: string;
    created_at: string;
    wedding_name: string | null;
  }>(
    sql`
      SELECT pc.id, pc.contributor_name, pc.amount, pc.payment_status,
             pc.created_at::text, w.name as wedding_name
      FROM pot_contributions pc
      JOIN pots p ON p.id = pc.pot_id
      JOIN weddings w ON w.id = p.wedding_id
      ORDER BY pc.created_at DESC
      LIMIT 10
    `
  );

  // Recent RSVP events
  const recentRsvps = await db.execute<{
    id: number;
    event_type: string;
    created_at: string;
    guest_name: string;
    wedding_name: string | null;
  }>(
    sql`
      SELECT rh.id, rh.event_type, rh.created_at::text,
             g.name as guest_name, w.name as wedding_name
      FROM rsvp_history rh
      JOIN guests g ON g.id = rh.guest_id
      LEFT JOIN weddings w ON w.id = rh.wedding_id
      WHERE rh.deleted_at IS NULL
      ORDER BY rh.created_at DESC
      LIMIT 10
    `
  );

  return NextResponse.json({
    weddings: recentWeddings.map((w) => ({ ...w, id: encodeId(w.id) })),
    contributions: recentContributions.map((c) => ({ ...c, id: encodeId(c.id) })),
    rsvps: recentRsvps.map((r) => ({ ...r, id: encodeId(r.id) })),
  });
}
