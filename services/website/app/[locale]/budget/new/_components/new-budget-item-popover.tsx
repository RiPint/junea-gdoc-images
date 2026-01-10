"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { createBudgetItem } from "@actions/budget";
import { useInvalidateBudget, useOptimisticBudgetUpdate } from "@/hooks/use-budget";
import type { BudgetItemStatus } from "@junea/database";

export function NewBudgetItemPopover() {
  const router = useRouter();
  const t = useTranslations("budget");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { invalidateAll } = useInvalidateBudget();
  const { addItem: optimisticAddItem } = useOptimisticBudgetUpdate();

  const [formData, setFormData] = useState({
    title: "",
    vendor: "",
    estimatedAmount: "",
    status: "pending" as BudgetItemStatus,
    notes: "",
    dueDate: "",
  });

  function handleClose() {
    router.push("/budget");
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const itemData = {
      title: formData.title,
      vendor: formData.vendor || undefined,
      estimatedAmount: formData.estimatedAmount
        ? parseFloat(formData.estimatedAmount)
        : undefined,
      status: formData.status,
      notes: formData.notes || undefined,
      dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined,
    };

    // Optimistic update
    optimisticAddItem({
      title: itemData.title,
      vendor: itemData.vendor || null,
      totalAmount: itemData.estimatedAmount || 0,
      status: itemData.status,
    });

    // Fire and forget - don't await, navigate immediately
    createBudgetItem(itemData)
      .then(() => invalidateAll())
      .catch((err) => {
        console.error("Failed to create budget item:", err);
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
            {t("form.create_title")}
          </h2>
          <button
            onClick={handleClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title="Fermer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="title"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              {t("form.title_label")} *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={t("form.title_placeholder")}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>

          <div>
            <label
              htmlFor="vendor"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              {t("form.vendor_label")}
            </label>
            <input
              type="text"
              id="vendor"
              name="vendor"
              value={formData.vendor}
              onChange={handleChange}
              placeholder={t("form.vendor_placeholder")}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="estimatedAmount"
                className="mb-1 block text-sm font-medium text-neutral-700"
              >
                {t("form.amount_label")}
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="estimatedAmount"
                  name="estimatedAmount"
                  value={formData.estimatedAmount}
                  onChange={handleChange}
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
                htmlFor="status"
                className="mb-1 block text-sm font-medium text-neutral-700"
              >
                {t("form.status_label")}
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              >
                <option value="pending">{t("pending")}</option>
                <option value="to_pay">{t("to_pay")}</option>
                <option value="deposit_paid">{t("deposit_paid")}</option>
                <option value="paid">{t("paid")}</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="dueDate"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              {t("form.due_date_label")}
            </label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              lang="fr-FR"
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>

          <div>
            <label
              htmlFor="notes"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              {t("form.notes_label")}
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder={t("form.notes_placeholder")}
              rows={3}
              className="w-full resize-none rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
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
      </div>
    </div>
  );
}
