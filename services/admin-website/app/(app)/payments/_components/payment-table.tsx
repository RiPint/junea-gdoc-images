'use client';

import { useState, useMemo } from "react";
import { usePaymentsList } from "@/hooks/use-payments";

const tabs = [
  { label: "Tous", value: undefined },
  { label: "Complétés", value: "completed" },
  { label: "En attente", value: "pending" },
] as const;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount);
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateStr));
}

function StatusBadge({ status }: { status: string }) {
  const isCompleted = status === "completed";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isCompleted
          ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
          : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
      }`}
    >
      {isCompleted ? "Complété" : "En attente"}
    </span>
  );
}

export function PaymentTable() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const { data: contributions, isLoading } = usePaymentsList(statusFilter);

  const filtered = useMemo(() => {
    if (!contributions || !search) return contributions ?? [];
    const lower = search.toLowerCase();
    return contributions.filter((c) =>
      c.contributorName.toLowerCase().includes(lower)
    );
  }, [contributions, search]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                statusFilter === tab.value
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">
            search
          </span>
          <input
            type="text"
            placeholder="Rechercher un contributeur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 sm:w-64"
          />
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Contributeur</th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Email</th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Montant</th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Statut</th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Mariage</th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Date</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-slate-100 dark:border-slate-800/50">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                  Aucune contribution trouvée
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/50">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{c.contributorName}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{c.contributorEmail}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{formatCurrency(c.amount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.paymentStatus} /></td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{c.weddingName}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatDate(c.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
