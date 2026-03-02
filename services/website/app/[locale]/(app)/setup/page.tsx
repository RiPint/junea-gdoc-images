import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { DashboardContent, DashboardSkeleton } from "../(main)/_components/dashboard-content/dashboard-content";
import { SetupPopover } from "./_components/setup-popover";
import { fetchCagnotteData } from "../(main)/_components/cagnotte-section/cagnotte-data";

type PageProps = {
  params: Promise<{ locale: string }>;
};

async function DashboardWithData() {
  const cagnotteData = await fetchCagnotteData();
  return <DashboardContent cagnotteData={cagnotteData} />;
}

export default async function SetupPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardWithData />
      </Suspense>
      <Suspense fallback={null}>
        <SetupPopover />
      </Suspense>
    </ViewTransition>
  );
}
