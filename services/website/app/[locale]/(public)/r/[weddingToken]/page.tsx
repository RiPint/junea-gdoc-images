import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import {
  getDatabase,
  decodeId,
  encodeId,
  findWeddingById,
  findRsvpFormConfigByWeddingId,
  findMenusByWedding,
} from "@junea/database";
import { PublicRsvpForm } from "./_components/public-rsvp-form/public-rsvp-form";
import { migrateQuestions } from "../../../(app)/(main)/rsvp/_components/rsvp-types";

type PageProps = {
  params: Promise<{ locale: string; weddingToken: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, weddingToken } = await params;
  const weddingId = decodeId(weddingToken);

  if (weddingId === null) {
    return { title: "RSVP" };
  }

  const db = getDatabase();
  const [wedding, rsvpConfig] = await Promise.all([
    findWeddingById(db, weddingId),
    findRsvpFormConfigByWeddingId(db, weddingId),
  ]);

  if (!wedding || !rsvpConfig) {
    return { title: "RSVP" };
  }

  const title = rsvpConfig.title || `RSVP - ${wedding.name}`;
  const description = rsvpConfig.subtitle || "Confirmez votre présence";
  const ogImageUrl = `/${locale}/r/${weddingToken}/og`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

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

  const [wedding, rsvpConfig, menus, t] = await Promise.all([
    findWeddingById(db, weddingId),
    findRsvpFormConfigByWeddingId(db, weddingId),
    findMenusByWedding(db, weddingId),
    getTranslations("rsvp.unavailable"),
  ]);

  if (!wedding || !rsvpConfig) {
    notFound();
  }

  // Block public access if wedding is suspended
  if (wedding.status === 'suspended') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50">
        <div className="max-w-sm px-6 text-center">
          <span className="material-symbols-outlined mb-4 block text-[48px] text-neutral-300">
            block
          </span>
          <h1 className="font-heading mb-2 text-xl font-bold text-neutral-900">
            {t("title")}
          </h1>
          <p className="text-sm text-neutral-500">
            {t("description")}
          </p>
        </div>
      </div>
    );
  }

  if (!rsvpConfig.isPublished) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="text-center max-w-sm px-6">
          <span className="material-symbols-outlined text-[48px] text-neutral-300 mb-4 block">
            lock
          </span>
          <h1 className="font-heading text-xl font-bold text-neutral-900 mb-2">
            {t("title")}
          </h1>
          <p className="text-sm text-neutral-500">
            {t("description")}
          </p>
        </div>
      </div>
    );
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
        questions: migrateQuestions(rsvpConfig.questions as unknown[]).questions,
        allowPlusOne: rsvpConfig.allowPlusOne,
        allowChildren: rsvpConfig.allowChildren,
        titleFont: rsvpConfig.titleFont,
        backgroundColor: rsvpConfig.backgroundColor,
        textColor: rsvpConfig.textColor,
        accentColor: rsvpConfig.accentColor,
        hasPassword: rsvpConfig.password !== null && rsvpConfig.password.length > 0,
        coverImageHeight: rsvpConfig.coverImageHeight ?? 200,
        coverImagePosition: rsvpConfig.coverImagePosition ?? "center",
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
