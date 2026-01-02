"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useBudgetItem } from "@/hooks/use-budget";
import { PaymentList } from "../payment-list/payment-list";
import { PaymentForm } from "../payment-form/payment-form";

type PaymentFullPageContentProps = {
  budgetItemId: number;
};

function formatCurrency(amount: number) {
  return amount.toLocaleString("fr-FR", { maximumFractionDigits: 0 }) + " €";
}

export function PaymentFullPageContent({ budgetItemId }: PaymentFullPageContentProps) {
  const t = useTranslations("budget.payments");
  const { data: budgetItem, isLoading } = useBudgetItem(budgetItemId);

  return (
    <div className="flex h-full flex-col p-8">
      <div className="mb-6">
        <Link
          href="/budget"
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Budget
        </Link>
      </div>

      <div className="mx-auto w-full max-w-lg">
        <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 shadow-medium">
          <div className="border-b border-[#E5DFD1] p-4">
            <h1 className="font-heading text-xl font-bold text-neutral-900">
              {t("title")}
            </h1>
            {isLoading ? (
              <div className="h-4 w-24 animate-pulse rounded bg-cream-100" />
            ) : (
              <p className="text-sm text-neutral-500">{budgetItem?.title}</p>
            )}
          </div>

          <div className="border-b border-[#E5DFD1] bg-white p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-neutral-500">{t("total_paid")}</span>
              {isLoading ? (
                <div className="h-6 w-32 animate-pulse rounded bg-cream-100" />
              ) : (
                <div className="text-right">
                  <span className="text-lg font-bold text-neutral-900">
                    {formatCurrency(budgetItem?.currentAmount ?? 0)}
                  </span>
                  <span className="ml-1 text-sm text-neutral-400">
                    {t("of_total")} {formatCurrency(budgetItem?.totalAmount ?? 0)}
                  </span>
                </div>
              )}
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream-100">
              <div
                className="h-full rounded-full bg-[#FFDC8E] transition-all duration-300"
                style={{ width: `${budgetItem?.percentage ?? 0}%` }}
              />
            </div>
          </div>

          <div className="max-h-[400px] overflow-y-auto p-4">
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-lg bg-cream-100" />
                ))}
              </div>
            ) : (
              <PaymentList
                payments={budgetItem?.payments ?? []}
                budgetItemId={budgetItemId}
              />
            )}
          </div>

          <div className="border-t border-[#E5DFD1] bg-white p-4">
            <h3 className="mb-3 text-sm font-medium text-neutral-700">
              {t("add")}
            </h3>
            <PaymentForm budgetItemId={budgetItemId} />
          </div>
        </div>
      </div>
    </div>
  );
}
