"use client";

import { BudgetHeader } from "./budget-header";
import { BudgetList } from "./budget-list";
import { BudgetSummary } from "./budget-summary";

export function BudgetContent() {
  return (
    <div className="flex flex-col gap-6">
      <BudgetHeader />

      <div className="flex gap-6">
        <div className="min-w-0 flex-1">
          <BudgetList />
        </div>

        <div className="w-[308px] shrink-0">
          <BudgetSummary />
        </div>
      </div>
    </div>
  );
}
