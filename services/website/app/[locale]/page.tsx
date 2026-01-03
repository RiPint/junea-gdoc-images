import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { DashboardHeader } from "./_components/dashboard-header/dashboard-header";
import { TableauDeBord } from "./_components/tableau-de-bord/tableau-de-bord";
import { CagnotteSection } from "./_components/cagnotte-section/cagnotte-section";
import { NextStepsSection } from "./_components/next-steps-section/next-steps-section";
import { TodoSidebar } from "./_components/todo-sidebar/todo-sidebar";

function DashboardSkeleton() {
  return (
    <div className="flex h-full w-full animate-pulse gap-4 p-4">
      <div className="flex-1 space-y-4">
        <div className="h-[296px] rounded-2xl bg-cream-100" />
        <div className="h-[400px] rounded-2xl bg-cream-100" />
      </div>
      <div className="h-[431px] w-[342px] rounded-2xl bg-neutral-700" />
    </div>
  );
}

function DashboardContent() {
  // In real implementation, this would come from user's wedding data
  const weddingData = {
    coupleName: "Yohan & Léa",
    weddingDate: new Date("2026-07-11"),
    location: "Provence",
  };

  return (
    <div className="flex min-h-full flex-1 flex-col gap-4 p-6">
      {/* Header Section */}
      <DashboardHeader
        coupleName={weddingData.coupleName}
        weddingDate={weddingData.weddingDate}
        location={weddingData.location}
      />

      {/* Main Dashboard Cards */}
      <div className="flex gap-4">
        {/* Left Column - Tableau de bord */}
        <TableauDeBord />

        {/* Right Column - Todo Sidebar */}
        <TodoSidebar />
      </div>

      {/* Bottom Row - Cagnotte and Next Steps */}
      <div className="flex flex-1 gap-4">
        <div className="flex flex-1">
          <CagnotteSection />
        </div>
        <div className="flex flex-1">
          <NextStepsSection />
        </div>
      </div>
    </div>
  );
}

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;

  setRequestLocale(locale);

  return (
    <ViewTransition>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </ViewTransition>
  );
}
