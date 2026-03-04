import { NextRequest, NextResponse } from "next/server";
import { getDatabase, updateFaqItem, deleteFaqItem, decodeIdOrThrow, encodeId } from "@junea/database";
import { auth } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  let numericId: number;
  try {
    numericId = decodeIdOrThrow(id, "faq-item");
  } catch {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const body = await request.json();
  const { question, answer } = body;

  const db = getDatabase();
  const result = await updateFaqItem(db, numericId, { question, answer });

  if (!result) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: encodeId(result.id),
    locale: result.locale,
    question: result.question,
    answer: result.answer,
    position: result.position,
  });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  let numericId: number;
  try {
    numericId = decodeIdOrThrow(id, "faq-item");
  } catch {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = getDatabase();
  await deleteFaqItem(db, numericId);

  return NextResponse.json({ success: true });
}
