import { NextResponse } from "next/server";
import { getDatabase, sql } from "@junea/database";
import { auth } from "@/lib/auth";

type AuthentikUser = {
  pk: number;
  email: string;
  username: string;
  name: string;
};

function getAuthentikBaseUrl(): string {
  const issuer = process.env.AUTH_AUTHENTIK_ISSUER || "";
  const match = issuer.match(/^(https?:\/\/[^/]+)/);
  return match ? match[1] : "http://localhost:9000";
}

async function fetchAuthentikUsers(pks: number[]): Promise<Map<number, AuthentikUser>> {
  const token = process.env.AUTH_AUTHENTIK_API_TOKEN;
  if (!token || pks.length === 0) return new Map();

  const baseUrl = getAuthentikBaseUrl();
  const map = new Map<number, AuthentikUser>();

  try {
    // Fetch all users in one call (paginated, but should be enough for most cases)
    const response = await fetch(`${baseUrl}/api/v3/core/users/?page_size=500`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) return map;

    const data = await response.json();
    const pkSet = new Set(pks);

    for (const user of data.results || []) {
      if (pkSet.has(user.pk)) {
        map.set(user.pk, {
          pk: user.pk,
          email: user.email,
          username: user.username,
          name: user.name,
        });
      }
    }
  } catch {
    // Silently fail — users will just lack email info
  }

  return map;
}

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const rows = await db.execute<{
    organizer_id: string;
    wedding_count: number;
    first_wedding: string;
  }>(
    sql`
      SELECT organizer_id,
             count(*)::int as wedding_count,
             min(created_at)::text as first_wedding
      FROM weddings
      WHERE deleted_at IS NULL AND organizer_id IS NOT NULL
      GROUP BY organizer_id
      ORDER BY min(created_at) DESC
    `
  );

  // Enrich with email from Authentik
  const pks = rows
    .map((r) => parseInt(r.organizer_id, 10))
    .filter((pk) => !isNaN(pk));

  const authentikUsers = await fetchAuthentikUsers(pks);

  const users = rows.map((row) => {
    const pk = parseInt(row.organizer_id, 10);
    const authentikUser = !isNaN(pk) ? authentikUsers.get(pk) : undefined;
    return {
      organizer_id: row.organizer_id,
      email: authentikUser?.email ?? null,
      wedding_count: row.wedding_count,
      first_wedding: row.first_wedding,
    };
  });

  return NextResponse.json({ users });
}
