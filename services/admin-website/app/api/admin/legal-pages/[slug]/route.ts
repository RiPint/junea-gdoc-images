import { NextRequest, NextResponse } from "next/server";
import { getDatabase, findLegalPage, upsertLegalPage } from "@junea/database";
import type { LegalPageSlug } from "@junea/database";
import { auth } from "@/lib/auth";

const VALID_SLUGS: Set<string> = new Set([
  "mentions_legales",
  "cgu",
  "cgv",
  "privacy_policy",
]);

function isValidSlug(slug: string): slug is LegalPageSlug {
  return VALID_SLUGS.has(slug);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  const locale = request.nextUrl.searchParams.get("locale") || "fr";

  const db = getDatabase();
  const page = await findLegalPage(db, slug, locale);

  if (!page) return NextResponse.json(null);

  return NextResponse.json({
    slug: page.slug,
    locale: page.locale,
    title: page.title,
    content: page.content,
    updatedAt: page.updatedAt,
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  const body = await request.json();
  const { locale, title, content } = body;

  const VALID_LOCALES = new Set(["fr", "en"]);
  if (!locale || !title || !VALID_LOCALES.has(locale)) {
    return NextResponse.json({ error: "Missing or invalid required fields" }, { status: 400 });
  }

  const db = getDatabase();
  const result = await upsertLegalPage(db, {
    slug,
    locale,
    title,
    content: content ?? "",
  });

  return NextResponse.json({
    slug: result.slug,
    locale: result.locale,
    title: result.title,
    content: result.content,
    updatedAt: result.updatedAt,
  });
}
