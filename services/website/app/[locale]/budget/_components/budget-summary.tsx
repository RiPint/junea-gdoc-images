"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type BudgetSummary = {
  totalEstimated: number;
  totalPaid: number;
  totalRemaining: number;
  itemCount: number;
};

export function BudgetSummary() {
  const t = useTranslations("budget");
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchSummary() {
      try {
        const response = await fetch("/api/budget/summary");

        if (!response.ok) {
          throw new Error("Failed to fetch budget summary");
        }

        const data: BudgetSummary = await response.json();
        setSummary(data);
      } catch (err) {
        console.error("Error fetching budget summary:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSummary();
  }, []);

  function formatCurrency(amount: number) {
    return (
      amount.toLocaleString("fr-FR", { maximumFractionDigits: 0 }) + "€"
    );
  }

  const totalEstimated = summary?.totalEstimated ?? 0;
  const totalPaid = summary?.totalPaid ?? 0;
  const totalRemaining = summary?.totalRemaining ?? 0;

  const progressPercentage =
    totalEstimated > 0
      ? Math.round((totalPaid / totalEstimated) * 100)
      : 0;

  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset =
    circumference - (progressPercentage / 100) * circumference;

  if (isLoading) {
    return (
      <div className="flex h-full flex-col gap-3">
        <div className="flex flex-col items-center gap-6 rounded-2xl bg-cream-50 p-6 shadow-sm">
          <div className="h-6 w-32 animate-pulse rounded bg-cream-100" />
          <div className="h-10 w-24 animate-pulse rounded bg-cream-100" />
          <div className="h-[140px] w-[140px] animate-pulse rounded-full bg-cream-100" />
          <div className="flex w-full gap-4">
            <div className="h-12 flex-1 animate-pulse rounded bg-cream-100" />
            <div className="h-12 flex-1 animate-pulse rounded bg-cream-100" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-col items-center gap-6 rounded-2xl bg-cream-50 p-6 shadow-sm">
        <div className="w-full space-y-1">
          <h3 className="font-heading text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-900">
            {t("total.title")}
          </h3>
          <p className="text-xs text-neutral-600">{t("total.subtitle")}</p>
        </div>

        <div className="flex w-full flex-col items-center gap-2">
          <h4 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
            {formatCurrency(totalEstimated)}
          </h4>
        </div>

        <div className="relative flex h-[140px] w-[140px] items-center justify-center">
          <svg
            width="140"
            height="140"
            viewBox="0 0 140 140"
            className="-rotate-90 transform"
          >
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="#F6F2E9"
              strokeWidth="33"
            />
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="#FF696C"
              strokeWidth="33"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-lg font-bold text-neutral-900">
            {progressPercentage}%
          </span>
        </div>

        <div className="flex w-full gap-4 border-t border-cream-100 pt-4">
          <div className="flex flex-1 flex-col items-center gap-1">
            <span className="font-heading text-2xl font-bold text-neutral-900">
              {formatCurrency(totalPaid)}
            </span>
            <span className="text-xs text-neutral-400">{t("total.paid")}</span>
          </div>
          <div className="h-full w-px bg-cream-100" />
          <div className="flex flex-1 flex-col items-center gap-1">
            <span className="font-heading text-base font-bold text-neutral-900">
              {formatCurrency(totalRemaining)}
            </span>
            <span className="text-xs text-neutral-400">
              {t("total.remaining")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
