"use client";

import { useState, useMemo } from "react";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { createBudgetItemWithDeposit } from "@actions/budget";
import { useInvalidateBudget, useOptimisticBudgetUpdate, parseBudgetSortFromParams } from "@/hooks/use-budget";
import { useVendors, useInvalidateVendors } from "@/hooks/use-vendors";
import { createVendor } from "@actions/vendors";
import type { BudgetItemStatus, VendorCategory } from "@junea/database";

const INITIAL_FORM_DATA = {
  title: "",
  vendorId: "",
  totalAmount: "",
  depositAmount: "",
};

export function NewBudgetItemPopover() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("budget");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { invalidateAll } = useInvalidateBudget();
  const { addItem: optimisticAddItem } = useOptimisticBudgetUpdate();
  const { data: vendorsData } = useVendors();
  const { invalidateAll: invalidateVendors } = useInvalidateVendors();

  // Get current sort config to insert new item at correct position
  const sortConfig = useMemo(() => parseBudgetSortFromParams(searchParams), [searchParams]);

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  // Preserve search params when navigating back
  const budgetHref = useMemo(() => {
    const params = searchParams.toString();
    return params ? `/budget?${params}` : "/budget";
  }, [searchParams]);

  function handleClose() {
    router.push(budgetHref);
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

    const totalAmount = formData.totalAmount
      ? parseFloat(formData.totalAmount)
      : undefined;
    const depositAmount = formData.depositAmount
      ? parseFloat(formData.depositAmount)
      : undefined;

    const selectedVendor = vendorsData?.data.find((v) => v.id === formData.vendorId);

    const itemData = {
      title: formData.title,
      vendorId: formData.vendorId || undefined,
      estimatedAmount: totalAmount,
      depositAmount,
    };

    // Determine the optimistic status based on amounts:
    // - If no amount is set → "pending" (Devis en attente)
    // - If amount is set → "to_pay" (A regler)
    const hasAmount = totalAmount !== undefined && totalAmount > 0;
    const optimisticStatus: BudgetItemStatus = hasAmount ? "to_pay" : "pending";

    // Optimistic update - insert at correct sorted position
    optimisticAddItem({
      title: itemData.title,
      vendorId: formData.vendorId || null,
      vendor: selectedVendor ? { id: selectedVendor.id, name: selectedVendor.name, category: selectedVendor.category } : null,
      totalAmount: totalAmount || 0,
      depositAmount: depositAmount || null,
      status: optimisticStatus,
    }, sortConfig);

    // Fire and forget - don't await, navigate immediately
    createBudgetItemWithDeposit(itemData)
      .then(() => invalidateAll())
      .catch((err) => {
        console.error("Failed to create budget item:", err);
        invalidateAll();
      });

    // Reset form before navigating
    setFormData(INITIAL_FORM_DATA);
    setIsSubmitting(false);
    setError(null);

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
              htmlFor="vendorId"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              {t("form.vendor_label")}
            </label>
            <select
              id="vendorId"
              name="vendorId"
              value={formData.vendorId}
              onChange={handleChange}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            >
              <option value="">{t("form.vendor_placeholder")}</option>
              {vendorsData?.data.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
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
                  value={formData.totalAmount}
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
                  value={formData.depositAmount}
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
