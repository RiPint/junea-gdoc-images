import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { getDatabase, findWeddingsByOrganizer } from "@junea/database";
import { SetupPopoverProvider } from "@/components/setup-popover/setup-popover-provider";

async function SetupGuard({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect({ href: "/login", locale });
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, userId!);
  const wedding = weddings[0];

  if (!wedding || !wedding.setupCompleted) {
    redirect({ href: "/setup", locale });
  }

  return <SetupPopoverProvider>{children}</SetupPopoverProvider>;
}

function MainLayoutFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
    </div>
  );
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
    <Suspense fallback={<MainLayoutFallback />}>
      <SetupGuard locale={locale}>{children}</SetupGuard>
    </Suspense>
  );
}
