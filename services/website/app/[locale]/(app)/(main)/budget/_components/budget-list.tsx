"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useBudgetItems, useOptimisticBudgetUpdate, useInvalidateBudget, sortBudgetItems, parseBudgetSortFromParams, type BudgetSortKey, type BudgetSortConfig } from "@/hooks/use-budget";
import { useInvalidateVendors } from "@/hooks/use-vendors";
import { formatCurrency } from "@/lib/format";
import { updateBudgetItem, deleteBudgetItem } from "@actions/budget";
import { Tooltip } from "@/components/tooltip/tooltip";
import type { BudgetItemStatus } from "@junea/database";

type MenuPosition = { top: number; left: number };
type StatusFilter = BudgetItemStatus | "all";

const STATUS_OPTIONS: StatusFilter[] = ["all", "pending", "to_pay", "deposit_paid", "paid"];

const BUDGET_STATUSES: BudgetItemStatus[] = ["pending", "to_pay", "deposit_paid", "paid"];

function SortIcon({ columnKey, sortConfig }: { columnKey: BudgetSortKey; sortConfig: BudgetSortConfig }) {
  if (sortConfig?.key !== columnKey) return null;
  return (
    <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
      {sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
    </span>
  );
}

export function BudgetList() {
  const t = useTranslations("budget");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data, isLoading, error } = useBudgetItems();
  const { updateItemStatus, deleteItem: optimisticDeleteItem } = useOptimisticBudgetUpdate();
  const { invalidateAll } = useInvalidateBudget();
  const { invalidateAll: invalidateVendors } = useInvalidateVendors();
  const [statusMenuOpenId, setStatusMenuOpenId] = useState<string | null>(null);
  const [statusMenuPosition, setStatusMenuPosition] = useState<MenuPosition | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterPosition, setFilterPosition] = useState<MenuPosition | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const statusMenuRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  // Get sort config from URL params
  const sortConfig = useMemo(() => parseBudgetSortFromParams(searchParams), [searchParams]);

  // Helper to build hrefs that preserve search params
  const buildHref = useCallback((path: string) => {
    const params = searchParams.toString();
    return params ? `${path}?${params}` : path;
  }, [searchParams]);

  const allItems = useMemo(() => data?.data ?? [], [data?.data]);

  // Filter items by status
  const filteredItems = useMemo(() => {
    if (statusFilter === "all") return allItems;
    return allItems.filter((item) => item.status === statusFilter);
  }, [allItems, statusFilter]);

  // Sort filtered items
  const items = useMemo(() => {
    return sortBudgetItems(filteredItems, sortConfig);
  }, [filteredItems, sortConfig]);

  const handleSort = useCallback((key: BudgetSortKey) => {
    const params = new URLSearchParams(searchParams.toString());
    const currentKey = params.get("sort");
    const currentOrder = params.get("order");

    if (currentKey === key) {
      if (currentOrder === "asc") {
        params.set("order", "desc");
      } else {
        // Remove sort params to go back to default
        params.delete("sort");
        params.delete("order");
      }
    } else {
      params.set("sort", key);
      params.set("order", "asc");
    }

    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, router, pathname]);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (statusMenuRef.current && !statusMenuRef.current.contains(event.target as Node)) {
        setStatusMenuOpenId(null);
      }
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterOpen(false);
      }
      if (deleteDialogRef.current && !deleteDialogRef.current.contains(event.target as Node)) {
        setDeleteConfirmId(null);
      }
    }
    if (statusMenuOpenId !== null || filterOpen || deleteConfirmId !== null) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [statusMenuOpenId, filterOpen, deleteConfirmId]);

  function handleStatusClick(e: React.MouseEvent, itemId: string) {
    e.stopPropagation();
    e.preventDefault();
    if (statusMenuOpenId === itemId) {
      setStatusMenuOpenId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setStatusMenuPosition({
      top: rect.bottom + 4,
      left: rect.left,
    });
    setStatusMenuOpenId(itemId);
  }

  function handleFilterClick(e: React.MouseEvent) {
    if (filterOpen) {
      setFilterOpen(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setFilterPosition({
      top: rect.bottom + 4,
      left: rect.left,
    });
    setFilterOpen(true);
  }

  async function handleStatusChange(itemId: string, newStatus: BudgetItemStatus) {
    // Optimistic update - instantly update the UI
    updateItemStatus(itemId, newStatus);
    setStatusMenuOpenId(null);

    try {
      await updateBudgetItem(itemId, { status: newStatus });
      // Sync with server
      invalidateAll();
    } catch (err) {
      console.error("Failed to update status:", err);
      // On error, invalidate to restore correct state
      invalidateAll();
    }
  }

  async function handleDelete(itemId: string) {
    setIsDeleting(true);

    // Optimistic update - instantly remove from UI
    optimisticDeleteItem(itemId);
    setDeleteConfirmId(null);

    try {
      await deleteBudgetItem(itemId);
      // Sync with server
      invalidateAll();
      invalidateVendors();
    } catch (err) {
      console.error("Failed to delete budget item:", err);
      // On error, invalidate to restore correct state
      invalidateAll();
      invalidateVendors();
    } finally {
      setIsDeleting(false);
    }
  }

  function getCurrentItemStatus(itemId: string): BudgetItemStatus | null {
    const item = allItems.find((i) => i.id === itemId);
    return item?.status ?? null;
  }

  function getStatusLabel(status: StatusFilter) {
    return status === "all" ? t("all") : t(status);
  }

  const statusStyles = {
    deposit_paid: "bg-[#FAE19E] text-[#BA8100]",
    paid: "bg-[#DDFFCB] text-[#48782E]",
    pending: "bg-[#FFC2C3] text-[#FF696C]",
    to_pay: "bg-[#F6F2E9] text-[#7E7C77]",
  };

  const statusLabels = {
    deposit_paid: t("deposit_paid"),
    paid: t("paid"),
    pending: t("pending"),
    to_pay: t("to_pay"),
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4" style={{ viewTransitionName: "budget-list-container" }}>
        <div className="flex items-center gap-2 pb-2" style={{ viewTransitionName: "budget-filter-bar" }}>
          <div className="h-8 w-32 animate-pulse rounded-2xl bg-cream-100" />
        </div>
        <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8" style={{ viewTransitionName: "budget-table" }}>
          <div className="flex items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    const errorKey = error instanceof Error ? error.message : "generic";
    return (
      <div className="flex flex-col gap-4" style={{ viewTransitionName: "budget-list-container" }}>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-600" style={{ viewTransitionName: "budget-table" }}>
          {t(`errors.${errorKey}`)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4" style={{ viewTransitionName: "budget-list-container" }}>
      <div className="flex items-center gap-2 pb-2" style={{ viewTransitionName: "budget-filter-bar" }}>
        <button
          className="flex items-center gap-1 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-3 py-1.5 text-xs text-neutral-900 transition-colors hover:bg-cream-100"
          onClick={handleFilterClick}
        >
          <span>
            {t("status")} : {getStatusLabel(statusFilter)}
          </span>
          <span className="material-symbols-outlined text-[12px]">
            keyboard_arrow_down
          </span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-50" style={{ viewTransitionName: "budget-table" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-50 text-neutral-400">
              <tr>
                <th className="min-w-[200px] font-normal p-0">
                  <button
                    type="button"
                    className="flex w-full items-center gap-1 px-4 py-3 select-none hover:text-neutral-600 transition-colors"
                    onClick={() => handleSort("title")}
                  >
                    {t("title")}
                    <SortIcon columnKey="title" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[140px] font-normal p-0">
                  <button
                    type="button"
                    className="flex w-full items-center gap-1 px-4 py-3 select-none hover:text-neutral-600 transition-colors"
                    onClick={() => handleSort("vendor")}
                  >
                    {t("vendor")}
                    <SortIcon columnKey="vendor" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[150px] font-normal p-0">
                  <button
                    type="button"
                    className="flex w-full items-center gap-1 px-4 py-3 select-none hover:text-neutral-600 transition-colors"
                    onClick={() => handleSort("status")}
                  >
                    {t("status")}
                    <SortIcon columnKey="status" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[180px] font-normal p-0">
                  <button
                    type="button"
                    className="flex w-full items-center gap-1 px-4 py-3 select-none hover:text-neutral-600 transition-colors"
                    onClick={() => handleSort("amount")}
                  >
                    {t("amount")}
                    <SortIcon columnKey="amount" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[200px] font-normal p-0">
                  <button
                    type="button"
                    className="flex w-full items-center gap-1 px-4 py-3 select-none hover:text-neutral-600 transition-colors"
                    onClick={() => handleSort("progress")}
                  >
                    {t("progress")}
                    <SortIcon columnKey="progress" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="w-10 px-4 py-3 font-normal"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD1]">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-neutral-400"
                  >
                    {statusFilter === "all" ? t("no_items") : t("no_items_filter")}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    className="bg-[#FFFCF5] transition-colors hover:bg-[#F6F2E9]"
                    style={{ viewTransitionName: `budget-item-${item.id}` }}
                  >
                    <td className="px-4 py-3" style={{ viewTransitionName: `budget-title-${item.id}` }}>
                      <span className="font-medium text-neutral-900">
                        {item.title}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-500">
                      {item.vendor?.name ?? "\u2014"}
                    </td>
                    <td className="px-4 py-3" style={{ viewTransitionName: `budget-status-${item.id}` }}>
                      <Tooltip content={t("change_status")}>
                        <button
                          onClick={(e) => handleStatusClick(e, item.id)}
                          className={`rounded-full px-3 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80 ${statusStyles[item.status]}`}
                        >
                          {statusLabels[item.status]}
                        </button>
                      </Tooltip>
                    </td>
                    <td className="px-4 py-3" style={{ viewTransitionName: `budget-amount-${item.id}` }}>
                      <Tooltip content={t("form.edit_amount_title")}>
                        <Link
                          href={buildHref(`/budget/items/${item.id}/edit-amount`)}
                          prefetch={false}
                          className="inline-flex items-baseline gap-1 rounded-lg px-2 py-1 -mx-2 -my-1 transition-colors hover:bg-cream-100"
                        >
                          <span className="font-bold text-neutral-900">
                            {formatCurrency(item.currentAmount, locale)}
                          </span>
                          <span className="text-neutral-400">
                            / {item.totalAmount ? formatCurrency(item.totalAmount, locale) : "-"}
                          </span>
                        </Link>
                      </Tooltip>
                    </td>
                    <td className="px-4 py-3" style={{ viewTransitionName: `budget-progress-${item.id}` }}>
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5DFD1]">
                          <div
                            className="h-full rounded-full bg-[#FFDC8E]"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                        <span className="w-8 text-xs text-neutral-400">
                          {item.percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3" style={{ viewTransitionName: `budget-actions-${item.id}` }}>
                      <div className="flex items-center gap-1">
                        <Tooltip content={t("payments.view")}>
                          <Link
                            href={buildHref(`/budget/items/${item.id}/payments`)}
                            prefetch={false}
                            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              payments
                            </span>
                          </Link>
                        </Tooltip>
                        <Tooltip content={t("form.edit_amount_title")}>
                          <Link
                            href={buildHref(`/budget/items/${item.id}/edit-amount`)}
                            prefetch={false}
                            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              edit
                            </span>
                          </Link>
                        </Tooltip>
                        <Tooltip content={t("delete")}>
                          <button
                            onClick={() => setDeleteConfirmId(item.id)}
                            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-500"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              delete
                            </span>
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {statusMenuOpenId !== null &&
        statusMenuPosition &&
        createPortal(
          <div
            ref={statusMenuRef}
            className="fixed z-50 min-w-[160px] rounded-lg border border-[#E5DFD1] bg-white py-1 shadow-medium"
            style={{ top: statusMenuPosition.top, left: statusMenuPosition.left }}
          >
            {BUDGET_STATUSES.map((status) => {
              const isCurrentStatus = getCurrentItemStatus(statusMenuOpenId) === status;
              return (
                <button
                  key={status}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-cream-50 ${
                    isCurrentStatus ? "text-neutral-900 font-medium" : "text-neutral-700"
                  }`}
                  onClick={() => handleStatusChange(statusMenuOpenId, status)}
                  disabled={isCurrentStatus}
                >
                  {isCurrentStatus && (
                    <span className="material-symbols-outlined text-[16px]">
                      check
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusStyles[status]} ${
                      isCurrentStatus ? "" : "ml-6"
                    }`}
                  >
                    {statusLabels[status]}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}

      {filterOpen &&
        filterPosition &&
        createPortal(
          <div
            ref={filterRef}
            className="fixed z-50 min-w-[160px] rounded-lg border border-[#E5DFD1] bg-white py-1 shadow-medium"
            style={{ top: filterPosition.top, left: filterPosition.left }}
          >
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-cream-50 ${
                  statusFilter === status ? "text-neutral-900 font-medium" : "text-neutral-700"
                }`}
                onClick={() => {
                  setStatusFilter(status);
                  setFilterOpen(false);
                }}
              >
                {statusFilter === status && (
                  <span className="material-symbols-outlined text-[16px]">
                    check
                  </span>
                )}
                <span className={statusFilter === status ? "" : "ml-6"}>
                  {getStatusLabel(status)}
                </span>
              </button>
            ))}
          </div>,
          document.body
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
                  <span className="material-symbols-outlined text-red-500">
                    warning
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-neutral-900">
                  {t("delete")}
                </h3>
              </div>
              <p className="mb-6 text-sm text-neutral-600">
                {t("delete_confirm")}
              </p>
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
                  {isDeleting ? t("deleting") : t("delete")}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
