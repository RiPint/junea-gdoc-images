"use client";

import { useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { PaymentList } from "../payment-list/payment-list";
import { PaymentForm } from "../payment-form/payment-form";
import type { BudgetItem } from "@/hooks/use-budget";

type PaymentDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  budgetItem: BudgetItem | null;
};

export function PaymentDrawer({
  isOpen,
  onClose,
  budgetItem,
}: PaymentDrawerProps) {
  const t = useTranslations("budget.payments");

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || !budgetItem) return null;

  function formatCurrency(amount: number) {
    return amount.toLocaleString("fr-FR", { maximumFractionDigits: 0 }) + " €";
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream-50 shadow-xlarge">
        <div className="flex items-center justify-between border-b border-[#E5DFD1] p-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-neutral-900">
              {t("title")}
            </h2>
            <p className="text-sm text-neutral-500">{budgetItem.title}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="border-b border-[#E5DFD1] bg-white p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-neutral-500">{t("total_paid")}</span>
            <div className="text-right">
              <span className="text-lg font-bold text-neutral-900">
                {formatCurrency(budgetItem.currentAmount)}
              </span>
              <span className="ml-1 text-sm text-neutral-400">
                {t("of_total")} {formatCurrency(budgetItem.totalAmount)}
              </span>
            </div>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream-100">
            <div
              className="h-full rounded-full bg-[#FFDC8E]"
              style={{ width: `${budgetItem.percentage}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <PaymentList
            payments={budgetItem.payments}
            budgetItemId={budgetItem.id}
          />
        </div>

        <div className="border-t border-[#E5DFD1] bg-white p-4">
          <h3 className="mb-3 text-sm font-medium text-neutral-700">
            {t("add")}
          </h3>
          <PaymentForm budgetItemId={budgetItem.id} />
        </div>
      </div>
    </div>
  );
}
