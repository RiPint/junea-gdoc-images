import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { DashboardContent, DashboardSkeleton } from "./_components/dashboard-content/dashboard-content";
import { fetchCagnotteData } from "./_components/cagnotte-section/cagnotte-data";

type PageProps = {
  params: Promise<{ locale: string }>;
};

async function DashboardWithData() {
  const cagnotteData = await fetchCagnotteData();
  return <DashboardContent cagnotteData={cagnotteData} />;
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardWithData />
      </Suspense>
    </ViewTransition>
  );
}
