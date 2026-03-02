import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { getDatabase, findWeddingsByOrganizer } from "@junea/database";
import { DashboardContent, DashboardSkeleton } from "../(main)/_components/dashboard-content/dashboard-content";
import { SetupPopover } from "./_components/setup-popover";
import { fetchCagnotteData } from "../(main)/_components/cagnotte-section/cagnotte-data";

type PageProps = {
  params: Promise<{ locale: string }>;
};

async function SetupRedirectGuard({ locale }: { locale: string }) {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);
  const wedding = weddings[0];

  if (wedding?.setupCompleted) {
    redirect({ href: "/", locale });
  }

  return null;
}

async function DashboardWithData() {
  const cagnotteData = await fetchCagnotteData();
  return <DashboardContent cagnotteData={cagnotteData} />;
}

export default async function SetupPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <Suspense fallback={null}>
        <SetupRedirectGuard locale={locale} />
      </Suspense>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardWithData />
      </Suspense>
      <Suspense fallback={null}>
        <SetupPopover />
      </Suspense>
    </ViewTransition>
  );
}
