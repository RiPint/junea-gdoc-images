import { NextRequest, NextResponse } from "next/server";
import { getDatabase, reorderFaqItems, decodeIdOrThrow } from "@junea/database";
import { auth } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { items } = body;

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Invalid items" }, { status: 400 });
  }

  let decoded: { id: number; position: number }[];
  try {
    decoded = items.map((item: { id: string; position: number }) => ({
      id: decodeIdOrThrow(item.id, "faq-item"),
      position: item.position,
    }));
  } catch {
    return NextResponse.json({ error: "Invalid ID in items" }, { status: 400 });
  }

  const db = getDatabase();
  await reorderFaqItems(db, decoded);

  return NextResponse.json({ success: true });
}
