import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { getDatabase, findWeddingsByOrganizer } from "@junea/database";

async function SetupGuard({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  const session = await auth();

  if (session?.user?.id) {
    const db = getDatabase();
    const weddings = await findWeddingsByOrganizer(db, session.user.id);
    const wedding = weddings[0];

    if (!wedding || !wedding.setupCompleted) {
      redirect({ href: "/setup", locale });
    }
  }

  return <>{children}</>;
}

export default async function MainLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <Suspense fallback={null}>
      <SetupGuard locale={locale}>{children}</SetupGuard>
    </Suspense>
  );
}
