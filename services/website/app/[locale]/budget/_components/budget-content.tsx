"use client";

import { useState, useCallback } from "react";
import { BudgetHeader } from "./budget-header";
import { BudgetList } from "./budget-list";
import { BudgetSummary } from "./budget-summary";

export function BudgetContent() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <BudgetHeader onItemCreated={handleRefresh} />

      <div className="flex gap-6">
        <div className="flex-1">
          <BudgetList key={refreshKey} />
        </div>

        <div className="w-[308px] shrink-0">
          <BudgetSummary key={`summary-${refreshKey}`} />
        </div>
      </div>
    </div>
  );
}
