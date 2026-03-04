import { setRequestLocale } from "next-intl/server";
import { getDatabase, findLegalPage } from "@junea/database";
import type { LegalPageSlug } from "@junea/database";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

const SLUG_MAP: Record<string, LegalPageSlug> = {
  "mentions-legales": "mentions_legales",
  cgu: "cgu",
  cgv: "cgv",
  "privacy-policy": "privacy_policy",
};

const ALL_SLUGS = ["mentions-legales", "cgu", "cgv", "privacy-policy"];

export function generateStaticParams() {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale, slug } = await params;
  const dbSlug = SLUG_MAP[slug];
  if (!dbSlug) return {};
  const db = getDatabase();
  const page = await findLegalPage(db, dbSlug, locale);
  return { title: page?.title ?? slug };
}

export default async function LegalPage({ params }: PageProps) {
  "use cache";
  cacheLife("minutes");

  const { locale, slug } = await params;
  setRequestLocale(locale);

  const dbSlug = SLUG_MAP[slug];
  if (!dbSlug) notFound();

  const db = getDatabase();
  const page = await findLegalPage(db, dbSlug, locale);
  if (!page) notFound();

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="mb-8">{page.title}</h1>
      <div
        className="legal-content"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </main>
  );
}
