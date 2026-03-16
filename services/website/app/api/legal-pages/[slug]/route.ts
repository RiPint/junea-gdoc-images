import { NextResponse, type NextRequest } from "next/server";
import { getDatabase, findLegalPage } from "@junea/database";
import type { LegalPageSlug } from "@junea/database";
import { sanitizeHtml } from "@/lib/sanitize";

const SLUG_MAP: Record<string, LegalPageSlug> = {
  "mentions-legales": "mentions_legales",
  "mentions_legales": "mentions_legales",
  "privacy-policy": "privacy_policy",
  "privacy_policy": "privacy_policy",
  cgu: "cgu",
  cgv: "cgv",
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const locale = request.nextUrl.searchParams.get("locale") || "fr";

  const dbSlug = SLUG_MAP[slug];
  if (!dbSlug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const db = getDatabase();
  const page = await findLegalPage(db, dbSlug, locale);

  if (!page) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    title: page.title,
    content: sanitizeHtml(page.content),
    updatedAt: page.updatedAt,
  });
}
