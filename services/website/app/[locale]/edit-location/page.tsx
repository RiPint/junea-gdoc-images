import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { DashboardHeader } from "../_components/dashboard-header/dashboard-header";
import { TableauDeBord } from "../_components/tableau-de-bord/tableau-de-bord";
import { CagnotteSection } from "../_components/cagnotte-section/cagnotte-section";
import { NextStepsSection } from "../_components/next-steps-section/next-steps-section";
import { TodoSidebar } from "../_components/todo-sidebar/todo-sidebar";
import { EditLocationPopoverStandalone } from "./_components/edit-location-popover-standalone";

function DashboardSkeleton() {
  return (
    <div className="flex h-full w-full animate-pulse gap-4 p-4">
      <div className="flex-1 space-y-4">
        <div className="h-[296px] rounded-2xl bg-cream-100" />
        <div className="h-[400px] rounded-2xl bg-cream-100" />
      </div>
      <div className="h-[431px] w-[342px] rounded-2xl bg-cream-100" />
    </div>
  );
}

function DashboardContent() {
  return (
    <div className="flex min-h-full flex-1 flex-col gap-4 p-6">
      <DashboardHeader />

      <div className="flex gap-4">
        <div style={{ viewTransitionName: "tableau-de-bord" }}>
          <TableauDeBord />
        </div>
        <div style={{ viewTransitionName: "todo-sidebar" }}>
          <TodoSidebar />
        </div>
      </div>

      <div className="flex flex-1 gap-4">
        <div className="flex flex-1" style={{ viewTransitionName: "cagnotte" }}>
          <CagnotteSection />
        </div>
        <div className="flex flex-1" style={{ viewTransitionName: "next-steps" }}>
          <NextStepsSection />
        </div>
      </div>
    </div>
  );
}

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
