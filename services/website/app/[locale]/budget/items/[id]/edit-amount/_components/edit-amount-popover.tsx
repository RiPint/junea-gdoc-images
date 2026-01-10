"use client";

import { useState, useMemo } from "react";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { updateBudgetItem, addPayment } from "@actions/budget";
import { useBudgetItem, useInvalidateBudget, useOptimisticBudgetUpdate } from "@/hooks/use-budget";

type EditAmountPopoverProps = {
  budgetItemId: number;
};

export function EditAmountPopover({ budgetItemId }: EditAmountPopoverProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("budget");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: budgetItem, isLoading } = useBudgetItem(budgetItemId);
  const { invalidateAll } = useInvalidateBudget();
  const { addPayment: optimisticAddPayment } = useOptimisticBudgetUpdate();

  // Track if user has modified fields
  const [titleModified, setTitleModified] = useState(false);
  const [titleValue, setTitleValue] = useState("");
  const [totalAmountModified, setTotalAmountModified] = useState(false);
  const [totalAmountValue, setTotalAmountValue] = useState("");
  const [depositAmount, setDepositAmount] = useState("");

  // Use the stored value if modified, otherwise use the data from the query
  const displayTitle = titleModified
    ? titleValue
    : (budgetItem?.title ?? "");
  const displayTotalAmount = totalAmountModified
    ? totalAmountValue
    : (budgetItem?.totalAmount?.toString() ?? "");

  // Preserve search params when navigating back
  const budgetHref = useMemo(() => {
    const params = searchParams.toString();
    return params ? `/budget?${params}` : "/budget";
  }, [searchParams]);

  function handleClose() {
    router.push(budgetHref);
  }

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTitleModified(true);
    setTitleValue(e.target.value);
  }

  function handleTotalAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTotalAmountModified(true);
    setTotalAmountValue(e.target.value);
  }

  function handleDepositChange(e: React.ChangeEvent<HTMLInputElement>) {
    setDepositAmount(e.target.value);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    const newTitle = displayTitle.trim();
    const newTotalAmount = displayTotalAmount
      ? parseFloat(displayTotalAmount)
      : undefined;
    const newDepositAmount = depositAmount
      ? parseFloat(depositAmount)
      : undefined;

    // Optimistic update for deposit if provided
    if (newDepositAmount && newDepositAmount > 0) {
      optimisticAddPayment(budgetItemId, {
        budgetItemId,
        amount: newDepositAmount,
        paidAt: new Date().toISOString(),
        method: null,
        reference: null,
        notes: null,
      });
    }

    // Build update object only with changed fields
    const updates: { title?: string; estimatedAmount?: number } = {};
    if (newTitle && newTitle !== budgetItem?.title) {
      updates.title = newTitle;
    }
    if (newTotalAmount !== budgetItem?.totalAmount) {
      updates.estimatedAmount = newTotalAmount;
    }

    // Fire and forget - don't await, navigate immediately
    Promise.all([
      // Update budget item if any fields changed
      Object.keys(updates).length > 0
        ? updateBudgetItem(budgetItemId, updates)
        : Promise.resolve(),
      // Add deposit payment if provided
      newDepositAmount && newDepositAmount > 0
        ? addPayment({ budgetItemId, amount: newDepositAmount })
        : Promise.resolve(),
    ])
      .then(() => invalidateAll())
      .catch((err) => {
        console.error("Failed to update budget item:", err);
        invalidateAll();
      });

    // Navigate immediately
    handleClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xlarge animate-[fadeIn_100ms_ease-out]">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-neutral-900">
            {t("form.edit_title")}
          </h2>
          <button
            onClick={handleClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title="Fermer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-16 animate-pulse rounded-lg bg-cream-100" />
            <div className="h-16 animate-pulse rounded-lg bg-cream-100" />
            <div className="h-16 animate-pulse rounded-lg bg-cream-100" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="title"
                className="mb-1 block text-sm font-medium text-neutral-700"
              >
                {t("form.title_label")}
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={displayTitle}
                onChange={handleTitleChange}
                placeholder={t("form.title_placeholder")}
                required
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              />
            </div>

            <div>
              <label
                htmlFor="totalAmount"
                className="mb-1 block text-sm font-medium text-neutral-700"
              >
                {t("form.total_amount_label")}
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="totalAmount"
                  name="totalAmount"
                  value={displayTotalAmount}
                  onChange={handleTotalAmountChange}
                  placeholder={t("form.amount_placeholder")}
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 pr-8 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                  €
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="depositAmount"
                className="mb-1 block text-sm font-medium text-neutral-700"
              >
                {t("form.deposit_amount_label")}
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="depositAmount"
                  name="depositAmount"
                  value={depositAmount}
                  onChange={handleDepositChange}
                  placeholder={t("form.amount_placeholder")}
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 pr-8 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                  €
                </span>
              </div>
              <p className="mt-1 text-xs text-neutral-400">
                {t("payments.add")}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                {t("form.cancel")}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
              >
                {isSubmitting ? t("form.saving") : t("form.save")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
