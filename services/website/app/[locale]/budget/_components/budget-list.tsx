"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { useBudgetItems } from "@/hooks/use-budget";
import type { BudgetItemStatus } from "@junea/database";

type MenuPosition = { top: number; left: number };
type StatusFilter = BudgetItemStatus | "all";

const STATUS_OPTIONS: StatusFilter[] = ["all", "pending", "to_pay", "deposit_paid", "paid"];

export function BudgetList() {
  const t = useTranslations("budget");
  const locale = useLocale();
  const { data, isLoading, error } = useBudgetItems();
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterPosition, setFilterPosition] = useState<MenuPosition | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  const allItems = useMemo(() => data?.data ?? [], [data?.data]);

  // Filter items by status
  const items = useMemo(() => {
    if (statusFilter === "all") return allItems;
    return allItems.filter((item) => item.status === statusFilter);
  }, [allItems, statusFilter]);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpenId(null);
      }
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    }
    if (menuOpenId !== null || filterOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpenId, filterOpen]);

  function handleMenuClick(e: React.MouseEvent, itemId: number) {
    e.stopPropagation();
    e.preventDefault();
    if (menuOpenId === itemId) {
      setMenuOpenId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPosition({
      top: rect.bottom + 4,
      left: rect.right - 160,
    });
    setMenuOpenId(itemId);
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

  function formatCurrency(amount: number) {
    const hasDecimals = amount % 1 !== 0;
    return amount.toLocaleString(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: hasDecimals ? 2 : 0
    }) + " €";
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 pb-2">
          <div className="h-8 w-32 animate-pulse rounded-2xl bg-cream-100" />
        </div>
        <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8">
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
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-600">
        {t(`errors.${errorKey}`)}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 pb-2">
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

      <div className="overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-50">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-50 text-neutral-400">
              <tr>
                <th className="min-w-[200px] px-4 py-3 font-normal">
                  {t("title")}
                </th>
                <th className="min-w-[150px] px-4 py-3 font-normal">
                  {t("status")}
                </th>
                <th className="min-w-[180px] px-4 py-3 font-normal">
                  {t("amount")}
                </th>
                <th className="min-w-[200px] px-4 py-3 font-normal">
                  {t("progress")}
                </th>
                <th className="w-10 px-4 py-3 font-normal"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD1]">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-neutral-400"
                  >
                    {statusFilter === "all" ? t("no_items") : t("no_items_filter")}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    className="group bg-[#FFFCF5] transition-colors hover:bg-[#F6F2E9]"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/budget/items/${item.id}/payments`}
                        className="block font-medium text-neutral-900"
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/budget/items/${item.id}/payments`}>
                        <span
                          className={`rounded-full px-3 py-0.5 text-[11px] font-medium ${statusStyles[item.status]}`}
                        >
                          {statusLabels[item.status]}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/budget/items/${item.id}/payments`}>
                        <div className="flex items-baseline gap-1">
                          <span className="font-bold text-neutral-900">
                            {formatCurrency(item.currentAmount)}
                          </span>
                          <span className="text-neutral-400">
                            / {item.totalAmount ? formatCurrency(item.totalAmount) : "-"}
                          </span>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/budget/items/${item.id}/payments`}>
                        <div className="flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F6F2E9] transition-colors group-hover:bg-[#E5DFD1]">
                            <div
                              className="h-full rounded-full bg-[#FFDC8E]"
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                          <span className="w-8 text-xs text-neutral-400">
                            {item.percentage}%
                          </span>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        className="text-neutral-400 opacity-0 transition-opacity hover:text-neutral-600 group-hover:opacity-100"
                        title={t("modify")}
                        onClick={(e) => handleMenuClick(e, item.id)}
                      >
                        <span className="material-symbols-outlined">
                          more_horiz
                        </span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {menuOpenId !== null &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-50 min-w-[160px] rounded-lg border border-[#E5DFD1] bg-white py-1 shadow-medium"
            style={{ top: menuPosition.top, left: menuPosition.left }}
          >
            <Link
              href={`/budget/items/${menuOpenId}/payments`}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-neutral-700 hover:bg-cream-50"
              onClick={() => setMenuOpenId(null)}
            >
              <span className="material-symbols-outlined text-[18px]">
                payments
              </span>
              {t("payments.view")}
            </Link>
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
    </div>
  );
}
