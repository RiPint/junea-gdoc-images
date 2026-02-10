"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { createBudgetItemWithDeposit } from "@actions/budget";
import { useInvalidateBudget, useOptimisticBudgetUpdate, parseBudgetSortFromParams } from "@/hooks/use-budget";
import { useVendors, useInvalidateVendors } from "@/hooks/use-vendors";
import { createVendor } from "@actions/vendors";
import type { BudgetItemStatus, VendorCategory } from "@junea/database";

const VENDOR_CATEGORIES: VendorCategory[] = [
  "traiteur", "photographe", "videaste", "dj", "fleuriste", "lieu",
  "decoration", "wedding_planner", "patissier", "coiffure_maquillage",
  "animation", "transport", "papeterie", "officiant", "autre",
];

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
      .then(() => { invalidateAll(); invalidateVendors(); })
      .catch((err) => {
        console.error("Failed to create budget item:", err);
        invalidateAll(); invalidateVendors();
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

          <VendorField
            vendorId={formData.vendorId}
            vendors={vendorsData?.data ?? []}
            onChange={(id) => setFormData((prev) => ({ ...prev, vendorId: id }))}
            onVendorCreated={() => invalidateVendors()}
          />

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

type VendorFieldProps = {
  vendorId: string;
  vendors: Array<{ id: string; name: string; category: VendorCategory }>;
  onChange: (id: string) => void;
  onVendorCreated: () => void;
};

function VendorField({ vendorId, vendors, onChange, onVendorCreated }: VendorFieldProps) {
  const t = useTranslations("budget");
  const tv = useTranslations("vendors");
  const [showCreate, setShowCreate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<VendorCategory | "">("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showCreate && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [showCreate]);

  async function handleCreateVendor() {
    if (!newName.trim() || !newCategory) return;
    setIsCreating(true);

    try {
      const result = await createVendor({
        name: newName.trim(),
        category: newCategory as VendorCategory,
      });
      onChange(result.id as string);
      onVendorCreated();
      setShowCreate(false);
      setNewName("");
      setNewCategory("");
    } catch (err) {
      console.error("Failed to create vendor:", err);
    } finally {
      setIsCreating(false);
    }
  }

  const selectedVendor = vendors.find((v) => v.id === vendorId);

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-neutral-700">
        {t("form.vendor_label")}
      </label>

      {!showCreate ? (
        <div className="flex gap-2">
          <select
            value={vendorId}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          >
            <option value="">{t("form.vendor_placeholder")}</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1 rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-500 transition-colors hover:border-neutral-400 hover:text-neutral-700"
            title={t("form.vendor_create")}
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-neutral-300 bg-cream-50 p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-600">
              {t("form.vendor_create")}
            </span>
            <button
              type="button"
              onClick={() => { setShowCreate(false); setNewName(""); setNewCategory(""); }}
              className="rounded p-0.5 text-neutral-400 hover:text-neutral-600"
              title={t("form.cancel")}
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
          <input
            ref={nameInputRef}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={tv("form.name")}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as VendorCategory)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          >
            <option value="" disabled>{tv("form.category")}</option>
            {VENDOR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {tv(`categories.${cat}`)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCreateVendor}
            disabled={isCreating || !newName.trim() || !newCategory}
            className="w-full rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
          >
            {isCreating ? tv("form.saving") : tv("form.save")}
          </button>
        </div>
      )}
    </div>
  );
}
