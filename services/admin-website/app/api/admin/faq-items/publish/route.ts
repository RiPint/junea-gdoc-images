import { NextResponse } from "next/server";
import { getDatabase, findFaqItemsByLocale, upsertPublishedFaq } from "@junea/database";
import { auth } from "@/lib/auth";

const LOCALES = ["fr", "en"];

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const results: Record<string, string> = {};

  for (const locale of LOCALES) {
    const items = await findFaqItemsByLocale(db, locale);
    const serialized = items.map((item) => ({ question: item.question, answer: item.answer }));
    const result = await upsertPublishedFaq(db, locale, serialized);
    results[locale] = result.publishedAt.toISOString();
  }

  return NextResponse.json({ publishedAt: results });
}
