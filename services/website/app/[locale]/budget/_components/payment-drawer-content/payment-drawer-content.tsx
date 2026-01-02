"use client";

import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useBudgetItem } from "@/hooks/use-budget";
import { PaymentList } from "../payment-list/payment-list";
import { PaymentForm } from "../payment-form/payment-form";

type PaymentDrawerContentProps = {
  budgetItemId: number;
};

export function PaymentDrawerContent({ budgetItemId }: PaymentDrawerContentProps) {
  const t = useTranslations("budget.payments");
  const locale = useLocale();
  const router = useRouter();
  const { data: budgetItem, isLoading } = useBudgetItem(budgetItemId);

  function formatCurrency(amount: number) {
    const hasDecimals = amount % 1 !== 0;
    return amount.toLocaleString(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: hasDecimals ? 2 : 0
    }) + " €";
  }

  function handleClose() {
    router.back();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream-50 shadow-xlarge animate-[slideInFromRight_100ms_ease-out]">
        <div className="flex items-center justify-between border-b border-[#E5DFD1] p-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-neutral-900">
              {t("title")}
            </h2>
            {isLoading ? (
              <div className="h-4 w-24 animate-pulse rounded bg-cream-100" />
            ) : (
              <p className="text-sm text-neutral-500">{budgetItem?.title}</p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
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

        <div className="flex-1 overflow-y-auto p-4">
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
  );
}
