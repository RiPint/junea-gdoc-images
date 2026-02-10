import { BudgetCard } from "./budget-card";
import { GuestCard } from "./guest-card";
import { VendorCard } from "./vendor-card";

export type DashboardTab = "guests" | "budget" | "contractors";

type DashboardStatsProps = {
  selectedTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
};

export function DashboardStats({ selectedTab, onTabChange }: DashboardStatsProps) {
  return (
    <div className="flex gap-4">
      <GuestCard
        isSelected={selectedTab === "guests"}
        onClick={() => onTabChange("guests")}
      />
      <BudgetCard
        isSelected={selectedTab === "budget"}
        onClick={() => onTabChange("budget")}
      />
      <VendorCard
        isSelected={selectedTab === "contractors"}
        onClick={() => onTabChange("contractors")}
      />
    </div>
  );
}

