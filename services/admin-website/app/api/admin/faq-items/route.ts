import { NextRequest, NextResponse } from "next/server";
import {
  getDatabase,
  findFaqItemsByLocale,
  createFaqItem,
  encodeId,
} from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const locale = request.nextUrl.searchParams.get("locale") || "fr";
  const db = getDatabase();
  const items = await findFaqItemsByLocale(db, locale);

  return NextResponse.json(
    items.map((item) => ({
      id: encodeId(item.id),
      locale: item.locale,
      question: item.question,
      answer: item.answer,
      position: item.position,
    })),
  );
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { locale, question, answer } = body;

  if (!locale || !question || !answer) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const VALID_LOCALES = new Set(["fr", "en"]);
  if (!VALID_LOCALES.has(locale)) {
    return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
  }

  const db = getDatabase();
  const existing = await findFaqItemsByLocale(db, locale);
  const nextPosition = existing.length > 0 ? Math.max(...existing.map((i) => i.position)) + 1 : 0;

  const item = await createFaqItem(db, { locale, question, answer, position: nextPosition });

  return NextResponse.json({
    id: encodeId(item.id),
    locale: item.locale,
    question: item.question,
    answer: item.answer,
    position: item.position,
  });
}
