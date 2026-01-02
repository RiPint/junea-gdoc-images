"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useBudgetItems } from "@/hooks/use-budget";
import { PaymentDrawer } from "./payment-drawer/payment-drawer";

export function BudgetList() {
  const t = useTranslations("budget");
  const { data, isLoading, error } = useBudgetItems();
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

  const items = useMemo(() => data?.data ?? [], [data?.data]);

  // Derive selected item from items array
  const selectedItem = useMemo(() => {
    if (!selectedItemId) return null;
    return items.find((item) => item.id === selectedItemId) ?? null;
  }, [items, selectedItemId]);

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
    return amount.toLocaleString("fr-FR", { maximumFractionDigits: 0 }) + " €";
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
        <button className="flex items-center gap-1 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-3 py-1.5 text-xs text-neutral-900">
          <span>
            {t("status")} : {t("all")}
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
                    {t("no_items")}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    className="group bg-[#FFFCF5] transition-colors hover:bg-[#F6F2E9]"
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium text-neutral-900">
                        {item.title}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-medium ${statusStyles[item.status]}`}
                      >
                        {statusLabels[item.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-baseline gap-1">
                        <span className="font-bold text-neutral-900">
                          {formatCurrency(item.currentAmount)}
                        </span>
                        <span className="text-neutral-400">
                          / {item.totalAmount ? formatCurrency(item.totalAmount) : "-"}
                        </span>
                      </div>
                    </td>
                    <td
                      className="cursor-pointer px-4 py-3 transition-colors hover:bg-cream-100"
                      onClick={() => setSelectedItemId(item.id)}
                      title={t("payments.view")}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F6F2E9]">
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
                    <td className="px-4 py-3">
                      <button
                        className="text-neutral-400 opacity-0 transition-opacity hover:text-neutral-600 group-hover:opacity-100"
                        title={t("modify")}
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

      <PaymentDrawer
        isOpen={selectedItemId !== null}
        onClose={() => setSelectedItemId(null)}
        budgetItem={selectedItem}
      />
    </div>
  );
}
