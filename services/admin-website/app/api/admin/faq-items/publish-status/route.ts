import { NextResponse } from "next/server";
import { getDatabase, findFaqItemsByLocale, findAllPublishedFaq } from "@junea/database";
import { auth } from "@/lib/auth";

const LOCALES = ["fr", "en"];

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const published = await findAllPublishedFaq(db);
  const publishedMap = new Map(published.map((p) => [p.locale, p]));

  let hasUnpublishedChanges = false;
  let latestPublishedAt: string | null = null;

  for (const locale of LOCALES) {
    const draftItems = await findFaqItemsByLocale(db, locale);
    const draftSerialized = draftItems.map((item) => ({ question: item.question, answer: item.answer }));

    const pub = publishedMap.get(locale);
    if (!pub) {
      if (draftItems.length > 0) hasUnpublishedChanges = true;
      continue;
    }

    if (latestPublishedAt === null || pub.publishedAt.toISOString() > latestPublishedAt) {
      latestPublishedAt = pub.publishedAt.toISOString();
    }

    const pubItems = pub.items as { question: string; answer: string }[];
    if (draftSerialized.length !== pubItems.length) {
      hasUnpublishedChanges = true;
    } else {
      for (let i = 0; i < draftSerialized.length; i++) {
        if (draftSerialized[i].question !== pubItems[i].question || draftSerialized[i].answer !== pubItems[i].answer) {
          hasUnpublishedChanges = true;
          break;
        }
      }
    }
  }

  return NextResponse.json({ publishedAt: latestPublishedAt, hasUnpublishedChanges });
}
