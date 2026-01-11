"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import { DashboardStats, type DashboardTab } from "../dashboard-stats/dashboard-stats";
import { ResponseSummary } from "../response-summary/response-summary";
import { BudgetSummary } from "../budget-summary/budget-summary";
import { ContractorsSummary } from "../contractors-summary/contractors-summary";

const tabConfig: Record<DashboardTab, { linkText: string; linkHref: string }> = {
  guests: {
    linkText: "Gérer mes invités",
    linkHref: "/guests",
  },
  budget: {
    linkText: "Gérer mon budget",
    linkHref: "/budget",
  },
  contractors: {
    linkText: "Gérer mes prestataires",
    linkHref: "/budget",
  },
};

function TabContent({ selectedTab }: { selectedTab: DashboardTab }) {
  switch (selectedTab) {
    case "guests":
      return <ResponseSummary />;
    case "budget":
      return <BudgetSummary />;
    case "contractors":
      return <ContractorsSummary />;
  }
}

export function TableauDeBord() {
  const [selectedTab, setSelectedTab] = useState<DashboardTab>("guests");

  const currentConfig = tabConfig[selectedTab];

  return (
    <div className="flex h-[465px] flex-col gap-5 rounded-2xl bg-cream-50 p-5">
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
          href={currentConfig.linkHref}
          className="flex items-center gap-0.5 rounded-2xl px-3 py-4 text-xs tracking-[-0.02em] text-neutral-400"
        >
          {currentConfig.linkText}
          <span className="material-symbols-outlined -rotate-90 text-xs text-neutral-400">
            keyboard_arrow_down
          </span>
        </Link>
      </div>

      <DashboardStats selectedTab={selectedTab} onTabChange={setSelectedTab} />

      <TabContent selectedTab={selectedTab} />
    </div>
  );
}
