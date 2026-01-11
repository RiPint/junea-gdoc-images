"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { addPayment } from "@actions/budget";
import { useInvalidateBudget, useOptimisticBudgetUpdate } from "@/hooks/use-budget";

type PaymentFormProps = {
  budgetItemId: string;
};

export function PaymentForm({ budgetItemId }: PaymentFormProps) {
  const t = useTranslations("budget.payments");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { invalidateAll } = useInvalidateBudget();
  const { addPayment: optimisticAddPayment } = useOptimisticBudgetUpdate();

  const [formData, setFormData] = useState({
    amount: "",
    paidAt: new Date().toISOString().split("T")[0],
    method: "",
    reference: "",
    notes: "",
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    // Allow digits, comma, and dot for decimal input (French uses comma)
    const isValid = /^[0-9]*([,.][0-9]{0,2})?$/.test(value);
    if (value === "" || isValid) {
      setFormData((prev) => ({ ...prev, amount: value }));
    }
  }

  function parseAmount(value: string): number {
    // Convert comma to dot for parsing
    return parseFloat(value.replace(",", "."));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const paymentData = {
      budgetItemId,
      amount: parseAmount(formData.amount),
      paidAt: formData.paidAt || new Date().toISOString().split("T")[0],
      method: formData.method || null,
      reference: formData.reference || null,
      notes: formData.notes || null,
    };

    // Optimistic update - instantly update the UI
    optimisticAddPayment(budgetItemId, paymentData);

    // Reset form immediately for better UX
    setFormData({
      amount: "",
      paidAt: new Date().toISOString().split("T")[0],
      method: "",
      reference: "",
      notes: "",
    });

    try {
      await addPayment({
        budgetItemId,
        amount: paymentData.amount,
        paidAt: formData.paidAt ? new Date(formData.paidAt) : undefined,
        method: formData.method || undefined,
        reference: formData.reference || undefined,
        notes: formData.notes || undefined,
      });

      // Sync with server to get the real payment ID
      invalidateAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      // On error, invalidate to restore correct state
      invalidateAll();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="rounded-lg bg-red-50 p-2 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="amount"
            className="mb-1 block text-xs font-medium text-neutral-700"
          >
            {t("amount")} *
          </label>
          <div className="relative">
            <input
              type="text"
              inputMode="decimal"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleAmountChange}
              placeholder="0"
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 pr-8 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
              €
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="paidAt"
            className="mb-1 block text-xs font-medium text-neutral-700"
          >
            {t("date")}
          </label>
          <input
            type="date"
            id="paidAt"
            name="paidAt"
            value={formData.paidAt}
            onChange={handleChange}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="method"
            className="mb-1 block text-xs font-medium text-neutral-700"
          >
            {t("method")}
          </label>
          <select
            id="method"
            name="method"
            value={formData.method}
            onChange={handleChange}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          >
            <option value="">-</option>
            <option value="card">{t("methods.card")}</option>
            <option value="transfer">{t("methods.transfer")}</option>
            <option value="check">{t("methods.check")}</option>
            <option value="cash">{t("methods.cash")}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="reference"
            className="mb-1 block text-xs font-medium text-neutral-700"
          >
            {t("reference")}
          </label>
          <input
            type="text"
            id="reference"
            name="reference"
            value={formData.reference}
            onChange={handleChange}
            placeholder="REF-123"
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
      >
        <span className="material-symbols-outlined text-[18px]">add</span>
        {isSubmitting ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
