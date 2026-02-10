import { NextResponse } from "next/server";
import { getDatabase, sql, decodeIdOrThrow, encodeId, suspendWedding, unsuspendWedding, softDeleteWedding } from "@junea/database";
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
  const numericId = decodeIdOrThrow(id, "wedding");

  const db = getDatabase();

  const [wedding] = await db.execute<{
    id: number;
    name: string;
    organizer_id: string | null;
    wedding_date: string | null;
    location: string | null;
    status: string;
    created_at: string;
  }>(
    sql`
      SELECT id, name, organizer_id, wedding_date::text, location, status, created_at::text
      FROM weddings
      WHERE id = ${numericId} AND deleted_at IS NULL
    `
  );

  if (!wedding) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Guest stats by status
  const guestStats = await db.execute<{
    status: string;
    count: number;
  }>(
    sql`
      SELECT attendance_status AS status, count(*)::int AS count
      FROM guests
      WHERE wedding_id = ${numericId} AND deleted_at IS NULL
      GROUP BY attendance_status
    `
  );

  const [guestTotal] = await db.execute<{ count: number }>(
    sql`
      SELECT count(*)::int AS count
      FROM guests
      WHERE wedding_id = ${numericId} AND deleted_at IS NULL
    `
  );

  // Budget summary
  const [budgetSummary] = await db.execute<{
    estimated: number;
    paid: number;
    items_count: number;
  }>(
    sql`
      SELECT
        coalesce(sum(bi.estimated_amount), 0)::float AS estimated,
        coalesce(sum(pay.total_paid), 0)::float AS paid,
        count(bi.id)::int AS items_count
      FROM budget_items bi
      LEFT JOIN (
        SELECT budget_item_id, sum(amount) AS total_paid
        FROM payments
        WHERE deleted_at IS NULL
        GROUP BY budget_item_id
      ) pay ON pay.budget_item_id = bi.id
      WHERE bi.wedding_id = ${numericId} AND bi.deleted_at IS NULL
    `
  );

  // Pot info
  const [potInfo] = await db.execute<{
    id: number | null;
    title: string | null;
    goal: number | null;
    total_contributed: number;
    contributions_count: number;
  }>(
    sql`
      SELECT
        p.id,
        p.title,
        p.goal,
        coalesce(sum(pc.amount), 0)::float AS total_contributed,
        count(pc.id)::int AS contributions_count
      FROM pots p
      LEFT JOIN pot_contributions pc ON pc.pot_id = p.id AND pc.payment_status = 'completed'
      WHERE p.wedding_id = ${numericId} AND p.deleted_at IS NULL
      GROUP BY p.id, p.title, p.goal
    `
  );

  // Recent guests (top 10)
  const guests = await db.execute<{
    id: number;
    name: string;
    attendance_status: string;
    created_at: string;
  }>(
    sql`
      SELECT id, name, attendance_status, created_at::text
      FROM guests
      WHERE wedding_id = ${numericId} AND deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT 10
    `
  );

  // Recent budget items (top 10)
  const budgetItems = await db.execute<{
    id: number;
    title: string;
    estimated_amount: number | null;
    status: string;
    created_at: string;
  }>(
    sql`
      SELECT id, title, estimated_amount, status, created_at::text
      FROM budget_items
      WHERE wedding_id = ${numericId} AND deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT 10
    `
  );

  // Recent activity (last 10 RSVP events)
  const recentActivity = await db.execute<{
    id: number;
    event_type: string;
    guest_name: string;
    created_at: string;
  }>(
    sql`
      SELECT rh.id, rh.event_type, g.name AS guest_name, rh.created_at::text
      FROM rsvp_history rh
      JOIN guests g ON g.id = rh.guest_id
      WHERE rh.wedding_id = ${numericId} AND rh.deleted_at IS NULL
      ORDER BY rh.created_at DESC
      LIMIT 10
    `
  );

  const guestsByStatus: Record<string, number> = {};
  for (const row of guestStats) {
    guestsByStatus[row.status] = row.count;
  }

  return NextResponse.json({
    ...wedding,
    guests: {
      total: guestTotal.count,
      byStatus: guestsByStatus,
    },
    budget: {
      estimated: budgetSummary.estimated,
      paid: budgetSummary.paid,
      remaining: budgetSummary.estimated - budgetSummary.paid,
      itemsCount: budgetSummary.items_count,
    },
    pot: potInfo ?? null,
    recentGuests: guests,
    recentBudgetItems: budgetItems,
    recentActivity,
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const numericId = decodeIdOrThrow(id, "wedding");
  const body = await request.json();
  const db = getDatabase();

  if (body.status === "suspended") {
    const wedding = await suspendWedding(db, numericId);
    return NextResponse.json({ ...wedding, id: encodeId(wedding.id) });
  }

  if (body.status === "active") {
    const wedding = await unsuspendWedding(db, numericId);
    return NextResponse.json({ ...wedding, id: encodeId(wedding.id) });
  }

  return NextResponse.json({ error: "Invalid status" }, { status: 400 });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const numericId = decodeIdOrThrow(id, "wedding");
  const db = getDatabase();

  await softDeleteWedding(db, numericId);

  return NextResponse.json({ success: true });
}
