"use client";

import { useMemo } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useBudgetItem } from "@/hooks/use-budget";
import { formatCurrency } from "@/lib/format";
import { PaymentList } from "../payment-list/payment-list";
import { PaymentForm } from "../payment-form/payment-form";

type PaymentDrawerContentProps = {
  budgetItemId: string;
};

export function PaymentDrawerContent({ budgetItemId }: PaymentDrawerContentProps) {
  const t = useTranslations("budget.payments");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: budgetItem, isLoading } = useBudgetItem(budgetItemId);

  // Preserve search params when navigating back
  const budgetHref = useMemo(() => {
    const params = searchParams.toString();
    return params ? `/budget?${params}` : "/budget";
  }, [searchParams]);

  function handleClose() {
    router.push(budgetHref);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col rounded-2xl bg-white shadow-xlarge animate-[fadeIn_100ms_ease-out]">
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-neutral-900">
              {t("title")}
            </h2>
            {isLoading ? (
              <div className="mt-1 h-4 w-32 animate-pulse rounded bg-cream-100" />
            ) : (
              <p className="text-sm text-neutral-500">{budgetItem?.title}</p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title="Fermer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="border-b border-[#E5DFD1] px-6 pb-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-neutral-500">{t("total_paid")}</span>
            {isLoading ? (
              <div className="h-5 w-28 animate-pulse rounded bg-cream-100" />
            ) : (
              <div className="text-right">
                <span className="font-bold text-neutral-900">
                  {formatCurrency(budgetItem?.currentAmount ?? 0, locale)}
                </span>
                <span className="ml-1 text-sm text-neutral-400">
                  {t("of_total")} {formatCurrency(budgetItem?.totalAmount ?? 0, locale)}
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

        <div className="p-6 pt-4">
          <h3 className="mb-3 text-sm font-medium text-neutral-700">
            {t("add")}
          </h3>
          <PaymentForm budgetItemId={budgetItemId} />
        </div>

        <div className="max-h-[240px] overflow-y-auto border-t border-[#E5DFD1] px-6 py-4">
          <h3 className="mb-3 text-sm font-medium text-neutral-700">
            {t("list_title")}
          </h3>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-cream-100" />
              ))}
            </div>
          ) : (
            <PaymentList
              payments={budgetItem?.payments ?? []}
              budgetItemId={budgetItemId}
            />
          )}
        </div>
      </div>
    </div>
  );
}
