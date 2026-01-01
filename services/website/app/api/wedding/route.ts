import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  findWeddingsByOrganizer,
  createWedding,
} from "@junea/database";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  return NextResponse.json({ data: weddings });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  // Check if user already has a wedding
  const existingWeddings = await findWeddingsByOrganizer(db, session.user.id);

  if (existingWeddings.length > 0) {
    return NextResponse.json({
      data: existingWeddings[0],
      message: "Wedding already exists"
    });
  }

  // Create a new wedding
  const body = await request.json().catch(() => ({}));
  const name = body.name || `${session.user.name || "My"}'s Wedding`;

  const wedding = await createWedding(db, {
    name,
    organizerId: session.user.id,
  });

  return NextResponse.json({ data: wedding }, { status: 201 });
}
