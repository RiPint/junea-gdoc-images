import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { DashboardContent, DashboardSkeleton } from "../_components/dashboard-content/dashboard-content";
import { EditLocationPopoverStandalone } from "./_components/edit-location-popover-standalone";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function EditLocationPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
      <Suspense fallback={null}>
        <EditLocationPopoverStandalone />
      </Suspense>
    </ViewTransition>
  );
}
