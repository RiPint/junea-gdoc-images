"use client";

import { DashboardHeader } from "../dashboard-header/dashboard-header";
import { TableauDeBord } from "../tableau-de-bord/tableau-de-bord";
import { CagnotteSection, type CagnotteSectionProps } from "../cagnotte-section/cagnotte-section";
import { NextStepsSection } from "../next-steps-section/next-steps-section";
import { TodoSidebar } from "../todo-sidebar/todo-sidebar";

export function DashboardSkeleton() {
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

type DashboardContentProps = {
  cagnotteData?: CagnotteSectionProps;
};

export function DashboardContent({ cagnotteData }: DashboardContentProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col gap-4 p-6">
      <DashboardHeader />

      <div className="flex items-stretch gap-4">
        <div className="flex-[2]" style={{ viewTransitionName: "tableau-de-bord" }}>
          <TableauDeBord />
        </div>
        <div className="flex flex-[1]" style={{ viewTransitionName: "todo-sidebar" }}>
          <TodoSidebar />
        </div>
      </div>

      <div className="flex flex-1 gap-4">
        <div className="flex flex-1" style={{ viewTransitionName: "cagnotte" }}>
          <CagnotteSection
            stats={cagnotteData?.stats ?? null}
            contributions={cagnotteData?.contributions ?? []}
          />
        </div>
        <div className="flex flex-1" style={{ viewTransitionName: "next-steps" }}>
          <NextStepsSection />
        </div>
      </div>
    </div>
  );
}
