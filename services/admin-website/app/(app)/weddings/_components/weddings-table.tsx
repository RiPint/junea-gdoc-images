'use client';

import Link from "next/link";

type WeddingRow = {
  id: string;
  name: string;
  wedding_date: string | null;
  location: string | null;
  guest_count: number;
  budget_total: number;
  created_at: string;
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateStr));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
  }).format(value);
}

export function WeddingsTable({ weddings }: { weddings: WeddingRow[] }) {
  if (weddings.length === 0) {
    return (
      <div className="card-surface p-12 text-center">
        <span className="material-symbols-outlined mb-2 text-[36px] text-slate-300 dark:text-slate-600">
          favorite
        </span>
        <p className="text-[13px] text-slate-400">
          Aucun mariage trouv&eacute;
        </p>
      </div>
    );
  }

  return (
    <div className="card-surface overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-800/60">
            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Nom
            </th>
            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Date
            </th>
            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Lieu
            </th>
            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Invit&eacute;s
            </th>
            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Budget
            </th>
            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Cr&eacute;&eacute; le
            </th>
          </tr>
        </thead>
        <tbody>
          {weddings.map((wedding) => (
            <tr
              key={wedding.id}
              className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/80 dark:border-slate-800/30 dark:hover:bg-slate-800/40"
            >
              <td className="px-5 py-3.5">
                <Link
                  href={`/weddings/${wedding.id}` as `/weddings/${string}`}
                  className="text-[13px] font-medium text-slate-900 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                >
                  {wedding.name}
                </Link>
              </td>
              <td className="px-5 py-3.5 text-[13px] text-slate-500 dark:text-slate-400">
                {formatDate(wedding.wedding_date)}
              </td>
              <td className="px-5 py-3.5 text-[13px] text-slate-500 dark:text-slate-400">
                {wedding.location || "—"}
              </td>
              <td className="px-5 py-3.5 font-mono text-[13px] tabular-nums text-slate-500 dark:text-slate-400">
                {wedding.guest_count}
              </td>
              <td className="px-5 py-3.5 font-mono text-[13px] tabular-nums text-slate-500 dark:text-slate-400">
                {formatCurrency(wedding.budget_total)}
              </td>
              <td className="px-5 py-3.5 text-[13px] text-slate-400 dark:text-slate-500">
                {formatDate(wedding.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
