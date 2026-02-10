import { NextRequest, NextResponse } from "next/server";
import { getDatabase, sql, encodeId } from "@junea/database";
import { auth } from "@/lib/auth";

type ContributionRow = {
  id: number;
  contributor_name: string;
  contributor_email: string;
  amount: number;
  payment_status: string;
  wha_transaction_id: string | null;
  created_at: string;
  paid_at: string | null;
  wedding_name: string;
  wedding_id: number;
};

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const status = request.nextUrl.searchParams.get("status");

  const statusFilter = status === "completed"
    ? sql`AND pc.payment_status = 'completed'`
    : status === "pending"
      ? sql`AND pc.payment_status = 'pending'`
      : sql``;

  const rows = await db.execute<ContributionRow>(
    sql`
      SELECT
        pc.id,
        pc.contributor_name,
        pc.contributor_email,
        pc.amount,
        pc.payment_status,
        pc.wha_transaction_id,
        pc.created_at::text,
        pc.paid_at::text,
        w.name as wedding_name,
        w.id as wedding_id
      FROM pot_contributions pc
      JOIN pots p ON p.id = pc.pot_id
      JOIN weddings w ON w.id = p.wedding_id
      WHERE w.deleted_at IS NULL
      ${statusFilter}
      ORDER BY pc.created_at DESC
    `
  );

  const contributions = rows.map((row) => ({
    id: encodeId(row.id),
    contributorName: row.contributor_name,
    contributorEmail: row.contributor_email,
    amount: row.amount,
    paymentStatus: row.payment_status,
    whaTransactionId: row.wha_transaction_id,
    createdAt: row.created_at,
    paidAt: row.paid_at,
    weddingName: row.wedding_name,
    weddingId: encodeId(row.wedding_id),
  }));

  return NextResponse.json(contributions);
}
