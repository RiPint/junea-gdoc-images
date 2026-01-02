"use client";

import { useLocale } from "next-intl";
import { useBudgetSummary } from "@/hooks/use-budget";

export function BudgetCard() {
  const locale = useLocale();
  const { data: budgetSummary, isLoading } = useBudgetSummary();

  function formatCurrency(amount: number) {
    const hasDecimals = amount % 1 !== 0;
    return amount.toLocaleString(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: hasDecimals ? 2 : 0
    }) + " €";
  }
  const totalBudget = budgetSummary?.totalEstimated ?? 0;

  return (
    <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-100">
      <div className="relative flex flex-col gap-2.5 p-4">
        {/* Top row - Icon and menu */}
        <div className="flex items-center justify-between">
          <span className="material-symbols-outlined text-xl text-neutral-700">
            payments
          </span>
          <button
            className="flex h-6 w-6 items-center justify-center"
            title="More options"
          >
            <span className="material-symbols-outlined text-base text-neutral-700">
              more_horiz
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
            Budget engagé
          </span>

          <div className="flex items-center justify-between gap-1">
            {isLoading ? (
              <div className="h-10 w-24 animate-pulse rounded bg-cream-50" />
            ) : (
              <span className="text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-700">
                {formatCurrency(totalBudget)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
