import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import {
  getDatabase,
  decodeId,
  encodeId,
  findWeddingById,
  findRsvpFormConfigByWeddingId,
  findMenusByWedding,
} from "@junea/database";
import { PublicRsvpForm } from "./_components/public-rsvp-form/public-rsvp-form";

type PageProps = {
  params: Promise<{ locale: string; weddingToken: string }>;
};

function RsvpFormSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  );
}

async function RsvpContent({ weddingToken }: { weddingToken: string }) {
  const weddingId = decodeId(weddingToken);

  if (weddingId === null) {
    notFound();
  }

  const db = getDatabase();

  const [wedding, rsvpConfig, menus] = await Promise.all([
    findWeddingById(db, weddingId),
    findRsvpFormConfigByWeddingId(db, weddingId),
    findMenusByWedding(db, weddingId),
  ]);

  if (!wedding || !rsvpConfig) {
    notFound();
  }

  // Encode menu IDs for frontend
  const encodedMenus = menus.map((menu) => ({
    id: encodeId(menu.id),
    name: menu.name,
  }));

  return (
    <PublicRsvpForm
      weddingToken={weddingToken}
      config={{
        theme: rsvpConfig.theme,
        coverImage: rsvpConfig.coverImage,
        title: rsvpConfig.title,
        subtitle: rsvpConfig.subtitle,
        questions: rsvpConfig.questions,
        allowPlusOne: rsvpConfig.allowPlusOne,
        allowChildren: rsvpConfig.allowChildren,
        titleFont: rsvpConfig.titleFont,
        backgroundColor: rsvpConfig.backgroundColor,
        textColor: rsvpConfig.textColor,
        password: rsvpConfig.password,
      }}
      menus={encodedMenus}
    />
  );
}

export default async function PublicRsvpPage({ params }: PageProps) {
  const { locale, weddingToken } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<RsvpFormSkeleton />}>
      <RsvpContent weddingToken={weddingToken} />
    </Suspense>
  );
}
