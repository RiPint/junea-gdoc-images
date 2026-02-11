import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  findWeddingsByOrganizer,
  encodeId,
} from "@junea/database";

// Transform wedding object to encode ID before sending to frontend
function transformWeddingForResponse<T extends { id: number }>(wedding: T) {
  return {
    ...wedding,
    id: encodeId(wedding.id),
  };
}

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return NextResponse.json({ data: null });
  }

  return NextResponse.json({ data: transformWeddingForResponse(weddings[0]) });
}
