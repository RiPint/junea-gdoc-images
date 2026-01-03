"use client";

import { useLocale } from "next-intl";
import { useBudgetSummary } from "@/hooks/use-budget";
import { formatCurrency } from "@/lib/format";

type BudgetCardProps = {
  isSelected?: boolean;
  onClick?: () => void;
};

export function BudgetCard({ isSelected = false, onClick }: BudgetCardProps) {
  const locale = useLocale();
  const { data: budgetSummary, isLoading } = useBudgetSummary();
  const totalBudget = budgetSummary?.totalEstimated ?? 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex-1 cursor-pointer overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-100 text-left transition-all hover:border-neutral-400"
    >
      {isSelected && (
        <>
          <div className="absolute -left-[76px] top-[84px] h-[135px] w-[135px] rounded-full bg-[#FF450D] opacity-50 blur-[56px]" />
          <div className="absolute -top-[54px] left-[80px] h-[109px] w-[174px] rounded-full bg-[#FFCE60] opacity-60 blur-[54px]" />
        </>
      )}

      <div className="relative flex flex-col gap-2.5 p-4">
        <div className="flex items-center justify-between">
          <span className="material-symbols-outlined text-xl text-neutral-700">
            payments
          </span>
          <span
            className="flex h-6 w-6 items-center justify-center"
            title="More options"
          >
            <span className="material-symbols-outlined text-base text-neutral-700">
              more_horiz
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
            Budget engagé
          </span>

          <div className="flex items-center justify-between gap-1">
            {isLoading ? (
              <div className="h-10 w-24 animate-pulse rounded bg-cream-50" />
            ) : (
              <span className="text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-700">
                {formatCurrency(totalBudget, locale)}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
