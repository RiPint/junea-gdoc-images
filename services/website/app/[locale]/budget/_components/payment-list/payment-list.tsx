"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { deletePayment } from "@actions/budget";
import { useInvalidateBudget, useOptimisticBudgetUpdate, type Payment } from "@/hooks/use-budget";
import { formatCurrency } from "@/lib/format";

type PaymentListProps = {
  payments: Payment[];
  budgetItemId: number;
};

export function PaymentList({ payments, budgetItemId }: PaymentListProps) {
  const t = useTranslations("budget.payments");
  const tMethods = useTranslations("budget.payments.methods");
  const locale = useLocale();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { invalidateAll } = useInvalidateBudget();
  const { removePayment: optimisticRemovePayment } = useOptimisticBudgetUpdate();

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function getMethodLabel(method: string | null) {
    if (!method) return null;
    const methodMap: Record<string, string> = {
      card: tMethods("card"),
      transfer: tMethods("transfer"),
      check: tMethods("check"),
      cash: tMethods("cash"),
    };
    return methodMap[method] || method;
  }

  async function handleDelete(paymentId: number) {
    const confirmed = window.confirm(t("delete_confirm"));
    if (!confirmed) return;

    // Optimistic update - instantly remove from UI
    optimisticRemovePayment(budgetItemId, paymentId);
    setDeletingId(paymentId);

    try {
      await deletePayment(paymentId, budgetItemId);
      // Sync with server
      invalidateAll();
    } catch (err) {
      console.error("Failed to delete payment:", err);
      // On error, invalidate to restore correct state
      invalidateAll();
    } finally {
      setDeletingId(null);
    }
  }

  if (payments.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-neutral-400">
        {t("no_payments")}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {payments.map((payment) => {
        const isDeleting = deletingId === payment.id;
        return (
          <div
            key={payment.id}
            className="group flex items-center justify-between rounded-lg border border-[#E5DFD1] bg-white p-3 transition-shadow hover:shadow-xsmall"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <span className="font-medium text-neutral-900">
                  {formatCurrency(payment.amount, locale)}
                </span>
                <span className="text-xs text-neutral-400">
                  {formatDate(payment.paidAt)}
                </span>
              </div>
              {(payment.method || payment.reference) && (
                <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                  {payment.method && (
                    <span>{getMethodLabel(payment.method)}</span>
                  )}
                  {payment.method && payment.reference && <span>•</span>}
                  {payment.reference && <span>{payment.reference}</span>}
                </div>
              )}
            </div>
            <button
              onClick={() => handleDelete(payment.id)}
              disabled={isDeleting}
              className="text-neutral-400 opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100 disabled:opacity-50"
              title={t("delete_confirm")}
            >
              <span className="material-symbols-outlined text-[20px]">
                {isDeleting ? "hourglass_empty" : "delete"}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
