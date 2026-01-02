import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/query-client";
import { budgetKeys } from "@/hooks/use-budget";
import { fetchBudgetSummaryServer } from "@/lib/budget-queries";
import { DashboardHeader } from "./_components/dashboard-header/dashboard-header";
import { DashboardStats } from "./_components/dashboard-stats/dashboard-stats";
import { ResponseSummary } from "./_components/response-summary/response-summary";
import { CagnotteSection } from "./_components/cagnotte-section/cagnotte-section";
import { NextStepsSection } from "./_components/next-steps-section/next-steps-section";
import { TodoSidebar } from "./_components/todo-sidebar/todo-sidebar";
import { Link } from "@/i18n/routing";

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

function DashboardContentInner() {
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
        <div className="flex flex-1 flex-col gap-5 rounded-2xl bg-cream-50 p-5">
          {/* Section Header */}
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-1">
              <h4 className="text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-700">
                Tableau de bord
              </h4>
              <p className="text-xs tracking-[-0.02em] text-black">
                Ensemble des données de votre mariage
              </p>
            </div>
            <Link
              href="/guests"
              className="flex items-center gap-0.5 rounded-2xl px-3 py-4 text-xs tracking-[-0.02em] text-neutral-400"
            >
              Gérer mes invités
              <span className="material-symbols-outlined -rotate-90 text-xs text-neutral-400">
                keyboard_arrow_down
              </span>
            </Link>
          </div>

          {/* Stats Cards */}
          <DashboardStats />

          {/* Response Summary */}
          <ResponseSummary />
        </div>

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

async function DashboardContent() {
  // Mark as dynamic before using Date.now() (via dehydrate)
  await connection();

  const queryClient = getQueryClient();

  // Start prefetch but DON'T await - fire and forget
  // BudgetCard in DashboardStats uses useBudgetSummary()
  void queryClient.prefetchQuery({
    queryKey: budgetKeys.summary(),
    queryFn: fetchBudgetSummaryServer,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardContentInner />
    </HydrationBoundary>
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
