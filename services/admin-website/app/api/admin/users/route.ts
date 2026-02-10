import { NextResponse } from "next/server";
import { getDatabase, sql } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const users = await db.execute<{
    organizer_id: string;
    wedding_count: number;
    first_wedding: string;
  }>(
    sql`
      SELECT DISTINCT organizer_id,
             count(*)::int as wedding_count,
             min(created_at)::text as first_wedding
      FROM weddings
      WHERE deleted_at IS NULL AND organizer_id IS NOT NULL
      GROUP BY organizer_id
      ORDER BY min(created_at) DESC
    `
  );

  return NextResponse.json({ users });
}
