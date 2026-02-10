"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { useVendors, useInvalidateVendors, type Vendor } from "@/hooks/use-vendors";
import { createVendor, updateVendor, deleteVendor } from "@actions/vendors";
import { formatCurrency } from "@/lib/format";
import { useLocale } from "next-intl";
import type { VendorCategory } from "@junea/database";

const VENDOR_CATEGORIES: VendorCategory[] = [
  "traiteur",
  "photographe",
  "videaste",
  "dj",
  "fleuriste",
  "lieu",
  "decoration",
  "wedding_planner",
  "patissier",
  "coiffure_maquillage",
  "animation",
  "transport",
  "papeterie",
  "officiant",
  "autre",
];

const CATEGORY_COLORS: Record<VendorCategory, { bg: string; text: string }> = {
  traiteur: { bg: "#FFF3E0", text: "#E65100" },
  photographe: { bg: "#E3F2FD", text: "#1565C0" },
  videaste: { bg: "#F3E5F5", text: "#7B1FA2" },
  dj: { bg: "#FCE4EC", text: "#C62828" },
  fleuriste: { bg: "#E8F5E9", text: "#2E7D32" },
  lieu: { bg: "#FFF8E1", text: "#F57F17" },
  decoration: { bg: "#FFEBEE", text: "#B71C1C" },
  wedding_planner: { bg: "#E8EAF6", text: "#283593" },
  patissier: { bg: "#FBE9E7", text: "#BF360C" },
  coiffure_maquillage: { bg: "#FCE4EC", text: "#AD1457" },
  animation: { bg: "#E0F7FA", text: "#00695C" },
  transport: { bg: "#ECEFF1", text: "#37474F" },
  papeterie: { bg: "#FFF3E0", text: "#E65100" },
  officiant: { bg: "#F1F8E9", text: "#33691E" },
  autre: { bg: "#F5F5F5", text: "#616161" },
};

function CategoryBadge({ category, t }: { category: VendorCategory; t: (key: string) => string }) {
  const colors = CATEGORY_COLORS[category];
  return (
    <span
      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {t(`categories.${category}`)}
    </span>
  );
}

export function VendorsList() {
  const t = useTranslations("vendors");
  const locale = useLocale();
  const { data, isLoading, error } = useVendors();
  const { invalidateAll } = useInvalidateVendors();
  const [categoryFilter, setCategoryFilter] = useState<VendorCategory | "all">("all");
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (deleteDialogRef.current && !deleteDialogRef.current.contains(event.target as Node)) {
        setDeleteConfirmId(null);
      }
    }
    if (deleteConfirmId !== null) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [deleteConfirmId]);

  async function handleDelete(vendorId: string) {
    setIsDeleting(true);
    try {
      await deleteVendor(vendorId);
      invalidateAll();
    } catch (err) {
      console.error("Failed to delete vendor:", err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 animate-pulse rounded-2xl border border-[#E5DFD1] bg-cream-50" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-600">
        {t("errors.fetch_failed")}
      </div>
    );
  }

  const vendors = data?.data ?? [];
  const filteredVendors = categoryFilter === "all"
    ? vendors
    : vendors.filter((v) => v.category === categoryFilter);

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as VendorCategory | "all")}
            className="rounded-2xl border border-[#E5DFD1] bg-cream-50 px-3 py-1.5 text-xs text-neutral-900 transition-colors hover:bg-cream-100"
          >
            <option value="all">{t("all_categories")}</option>
            {VENDOR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`)}
              </option>
            ))}
          </select>
        </div>

        {filteredVendors.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#E5DFD1] bg-cream-50 p-12 text-center">
            <span className="material-symbols-outlined text-4xl text-neutral-300">
              handshake
            </span>
            <p className="text-sm text-neutral-400">
              {vendors.length === 0 ? t("empty") : t("no_results")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-4 transition-colors hover:border-neutral-400"
              >
                <div className="flex items-start justify-between">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-sm font-bold tracking-[-0.02em] text-neutral-900">
                      {vendor.name}
                    </h3>
                    <CategoryBadge category={vendor.category} t={t} />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingVendor(vendor)}
                      className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
                      title={t("form.edit_title")}
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(vendor.id)}
                      className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-500"
                      title={t("delete_confirm")}
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-xs text-neutral-500">
                  {vendor.contact && (
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">person</span>
                      <span>{vendor.contact}</span>
                    </div>
                  )}
                  {vendor.email && (
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">mail</span>
                      <span>{vendor.email}</span>
                    </div>
                  )}
                  {vendor.phone && (
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">phone</span>
                      <span>{vendor.phone}</span>
                    </div>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[#E5DFD1] pt-3 text-xs text-neutral-500">
                  <span>
                    {vendor.budgetItemsCount} {t("budget_items")}
                  </span>
                  <span className="font-medium text-neutral-700">
                    {formatCurrency(vendor.totalBudget, locale)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingVendor && (
        <VendorForm
          vendor={editingVendor}
          onClose={() => setEditingVendor(null)}
        />
      )}

      {deleteConfirmId !== null &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
              onClick={() => setDeleteConfirmId(null)}
              aria-hidden="true"
            />
            <div
              ref={deleteDialogRef}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xlarge animate-[fadeIn_100ms_ease-out]"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                  <span className="material-symbols-outlined text-red-500">warning</span>
                </div>
                <h3 className="font-heading text-lg font-bold text-neutral-900">
                  {t("delete")}
                </h3>
              </div>
              <p className="mb-6 text-sm text-neutral-600">{t("delete_confirm")}</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={isDeleting}
                  className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
                >
                  {t("form.cancel")}
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  disabled={isDeleting}
                  className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                >
                  {t("delete")}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

type VendorFormProps = {
  vendor?: Vendor;
  onClose: () => void;
};

export function VendorForm({ vendor, onClose }: VendorFormProps) {
  const t = useTranslations("vendors");
  const { invalidateAll } = useInvalidateVendors();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: vendor?.name ?? "",
    category: vendor?.category ?? ("" as VendorCategory | ""),
    contact: vendor?.contact ?? "",
    email: vendor?.email ?? "",
    phone: vendor?.phone ?? "",
    notes: vendor?.notes ?? "",
  });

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

    try {
      const input = {
        name: formData.name,
        category: formData.category as VendorCategory,
        contact: formData.contact || undefined,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        notes: formData.notes || undefined,
      };

      if (vendor) {
        await updateVendor(vendor.id, input);
      } else {
        await createVendor(input);
      }

      await invalidateAll();
      onClose();
    } catch (err) {
      console.error("Failed to save vendor:", err);
      setError(t("errors.save_failed"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xlarge animate-[fadeIn_100ms_ease-out]">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-neutral-900">
            {vendor ? t("form.edit_title") : t("form.create_title")}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title={t("form.cancel")}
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
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-neutral-700">
              {t("form.name")} *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>

          <div>
            <label htmlFor="category" className="mb-1 block text-sm font-medium text-neutral-700">
              {t("form.category")} *
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            >
              <option value="" disabled>
                {t("form.category")}
              </option>
              {VENDOR_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`categories.${cat}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="contact" className="mb-1 block text-sm font-medium text-neutral-700">
              {t("form.contact")}
            </label>
            <input
              type="text"
              id="contact"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-neutral-700">
                {t("form.email")}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-medium text-neutral-700">
                {t("form.phone")}
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="mb-1 block text-sm font-medium text-neutral-700">
              {t("form.notes")}
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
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
    </div>,
    document.body
  );
}
