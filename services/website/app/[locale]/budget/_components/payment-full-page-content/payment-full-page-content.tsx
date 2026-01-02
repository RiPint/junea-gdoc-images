"use client";

import { useTranslations } from "next-intl";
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
  const { data: budgetItem } = useBudgetItem(budgetItemId);

  return (
    <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 shadow-medium">
      <div className="border-b border-[#E5DFD1] p-4">
        <h1 className="font-heading text-xl font-bold text-neutral-900">
          {t("title")}
        </h1>
        <p className="text-sm text-neutral-500">{budgetItem?.title}</p>
      </div>

      <div className="border-b border-[#E5DFD1] bg-white p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-neutral-500">{t("total_paid")}</span>
          <div className="text-right">
            <span className="text-lg font-bold text-neutral-900">
              {formatCurrency(budgetItem?.currentAmount ?? 0)}
            </span>
            <span className="ml-1 text-sm text-neutral-400">
              {t("of_total")} {formatCurrency(budgetItem?.totalAmount ?? 0)}
            </span>
          </div>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream-100">
          <div
            className="h-full rounded-full bg-[#FFDC8E] transition-all duration-300"
            style={{ width: `${budgetItem?.percentage ?? 0}%` }}
          />
        </div>
      </div>

      <div className="max-h-[400px] overflow-y-auto p-4">
        <PaymentList
          payments={budgetItem?.payments ?? []}
          budgetItemId={budgetItemId}
        />
      </div>

      <div className="border-t border-[#E5DFD1] bg-white p-4">
        <h3 className="mb-3 text-sm font-medium text-neutral-700">
          {t("add")}
        </h3>
        <PaymentForm budgetItemId={budgetItemId} />
      </div>
    </div>
  );
}
