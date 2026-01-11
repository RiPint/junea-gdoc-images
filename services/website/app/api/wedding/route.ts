import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getDatabase,
  findWeddingsByOrganizer,
  createWedding,
  updateWedding,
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
      data: transformWeddingForResponse(existingWeddings[0]),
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

  return NextResponse.json({ data: transformWeddingForResponse(wedding) }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return NextResponse.json({ error: "No wedding found" }, { status: 404 });
  }

  const weddingId = weddings[0].id;
  const body = await request.json();

  const updateData: { weddingDate?: Date; location?: string; name?: string } = {};

  if (body.weddingDate !== undefined) {
    updateData.weddingDate = body.weddingDate ? new Date(body.weddingDate) : undefined;
  }

  if (body.location !== undefined) {
    updateData.location = body.location;
  }

  if (body.name !== undefined) {
    updateData.name = body.name;
  }

  const updatedWedding = await updateWedding(db, weddingId, updateData);

  return NextResponse.json({ data: transformWeddingForResponse(updatedWedding) });
}
